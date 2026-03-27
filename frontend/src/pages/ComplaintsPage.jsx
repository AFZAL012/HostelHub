import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Plus, AlertCircle, Clock, CheckCircle, XCircle, X } from 'lucide-react';
import { getComplaints, createComplaint, updateComplaint } from '../services/complaintService';
import { useAuth } from '../context/AuthContext';
import CardSkeleton from '../components/CardSkeleton';
import EmptyState from '../components/EmptyState';
import toast from 'react-hot-toast';

const priorityColors = { 
  urgent: 'bg-rose-500/10 text-rose-400 border border-rose-500/20', 
  high: 'bg-orange-500/10 text-orange-400 border border-orange-500/20', 
  medium: 'bg-primary/10 text-primary border border-primary/20', 
  low: 'bg-slate-700 text-slate-300' 
};
const statusColors = { 
  pending: 'bg-amber-500/10 text-amber-500 border border-amber-500/20', 
  in_progress: 'bg-blue-500/10 text-blue-400 border border-blue-500/20', 
  resolved: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20', 
  rejected: 'bg-rose-500/10 text-rose-400 border border-rose-500/20' 
};
const statusIcons = { pending: Clock, in_progress: AlertCircle, resolved: CheckCircle, rejected: XCircle };
const statusLabels = { pending: 'Pending', in_progress: 'In Progress', resolved: 'Resolved', rejected: 'Rejected' };

const ComplaintsPage = () => {
  const { user } = useAuth();
  const isAdmin = ['admin', 'warden'].includes(user?.role);
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', category: 'Plumbing', priority: 'medium' });

  const { data, isLoading } = useQuery({
    queryKey: ['complaints', statusFilter],
    queryFn: () => getComplaints({ status: statusFilter || undefined }),
  });

  const complaints = data?.data?.complaints || [];

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateComplaint(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-overview'] });
      toast.success('Complaint updated');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to update'),
  });

  const createMutation = useMutation({
    mutationFn: createComplaint,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-overview'] });
      toast.success('Complaint filed successfully!');
      setShowModal(false);
      setForm({ title: '', description: '', category: 'Plumbing', priority: 'medium' });
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to file complaint'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    if (form.title.trim().length < 5) { toast.error('Title must be at least 5 characters'); return; }
    if (!form.description.trim()) { toast.error('Description is required'); return; }
    createMutation.mutate(form);
  };

  const filtered = complaints.filter(c =>
    (c.title || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.student_name || '').toLowerCase().includes(search.toLowerCase())
  );

  const tabs = [
    { label: 'All', value: '' },
    { label: 'Pending', value: 'pending' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'Resolved', value: 'resolved' },
    { label: 'Rejected', value: 'rejected' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-main tracking-tight">Complaints</h1>
          <p className="text-sm text-muted mt-1">{complaints.length} complaints</p>
        </div>
        {!isAdmin && (
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-bold shadow-lg shadow-primary/20 transition-all"
          >
            <Plus className="w-4 h-4" /> File Complaint
          </button>
        )}
      </div>

      {/* Status Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {tabs.map(tab => (
          <button key={tab.value} onClick={() => setStatusFilter(tab.value)} className={`px-5 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${statusFilter === tab.value ? 'bg-primary text-[#0F172A] shadow-lg shadow-primary/20' : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800 hover:text-white'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="glass-card p-4">
        <div className="flex items-center bg-slate-900 px-4 py-2.5 rounded-xl border border-slate-800 focus-within:border-primary/50 transition-all">
          <Search className="w-4 h-4 text-slate-500 mr-2" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search complaints..." className="bg-transparent border-none outline-none text-sm w-full text-white placeholder:text-slate-500" />
        </div>
      </div>

      {/* Cards */}
      {isLoading ? (
        <CardSkeleton count={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={AlertCircle}
          title="No complaints found"
          description={search || statusFilter ? 'Try adjusting your filters.' : 'No complaints have been submitted yet.'}
          actionLabel={!isAdmin && !search && !statusFilter ? 'File a Complaint' : undefined}
          onAction={!isAdmin && !search && !statusFilter ? () => setShowModal(true) : undefined}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((c, i) => {
            const status = c.status || 'pending';
            const StatusIcon = statusIcons[status] || Clock;
            return (
              <motion.div key={c.complaint_id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${status === 'resolved' ? 'bg-emerald-500/10 border border-emerald-500/20' : status === 'rejected' ? 'bg-rose-500/10 border border-rose-500/20' : 'bg-primary/10 border border-primary/20 shadow-lg shadow-primary/5'}`}>
                      <StatusIcon className={`w-6 h-6 ${status === 'resolved' ? 'text-emerald-400' : status === 'rejected' ? 'text-rose-400' : 'text-primary'}`} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white group-hover:text-primary transition-colors tracking-tight">{c.title}</h3>
                      <p className="text-xs text-slate-400 mt-1 font-medium">{c.student_name || 'Student'} • {c.created_at ? new Date(c.created_at).toLocaleDateString() : ''}</p>
                      {c.description && <p className="text-sm text-slate-400/80 mt-2 line-clamp-2 leading-relaxed">{c.description}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${priorityColors[c.priority] || 'bg-slate-800 text-slate-400'}`}>{c.priority}</span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusColors[status] || 'bg-slate-800 text-slate-400'}`}>{statusLabels[status] || status}</span>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="inline-flex items-center px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-slate-800 text-slate-300 border border-slate-700">{c.category}</span>
                  {isAdmin && status === 'pending' && (
                    <div className="flex items-center gap-2">
                       <button onClick={() => updateMutation.mutate({ id: c.complaint_id, data: { status: 'in_progress' } })} disabled={updateMutation.isPending} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-700 hover:text-white transition-all disabled:opacity-50">In Progress</button>
                       <button onClick={() => updateMutation.mutate({ id: c.complaint_id, data: { status: 'resolved' } })} disabled={updateMutation.isPending} className="px-4 py-2 bg-emerald-500/10 text-emerald-400 rounded-xl text-xs font-bold hover:bg-emerald-500 hover:text-[#0F172A] transition-all disabled:opacity-50">Resolve</button>
                    </div>
                  )}
                  {isAdmin && status === 'in_progress' && (
                    <button onClick={() => updateMutation.mutate({ id: c.complaint_id, data: { status: 'resolved' } })} disabled={updateMutation.isPending} className="px-4 py-2 bg-emerald-500/10 text-emerald-400 rounded-xl text-xs font-bold hover:bg-emerald-500 hover:text-[#0F172A] transition-all disabled:opacity-50">Mark Resolved</button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* File Complaint Modal (Students) */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/80 backdrop-blur-md px-4" onClick={() => setShowModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#1E293B] border border-slate-800 rounded-3xl shadow-2xl p-8 w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-white tracking-tight">File a Complaint</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-800 rounded-xl transition-colors"><X className="w-6 h-6 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="form-input"
                  placeholder="Brief summary of your issue"
                  minLength={5}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description <span className="text-red-500">*</span></label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="form-input resize-none"
                  rows={3}
                  placeholder="Describe the issue in detail..."
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="form-input">
                    {['Plumbing', 'Electrical', 'Internet', 'Cleanliness', 'Furniture', 'Security', 'Other'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                  <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="form-input">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-4 pt-6">
                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2.5 text-sm font-bold text-slate-400 hover:text-white transition-colors">Cancel</button>
                <button type="submit" disabled={createMutation.isPending} className="btn-primary flex items-center gap-2 px-8 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50">
                  {createMutation.isPending ? <><div className="w-4 h-4 border-2 border-[#0F172A]/30 border-t-[#0F172A] rounded-full animate-spin" /> Processing...</> : 'Submit Complaint'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ComplaintsPage;
