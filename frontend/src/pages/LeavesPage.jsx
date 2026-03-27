import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CalendarRange, CheckCircle, XCircle, Clock, Plus, X } from 'lucide-react';
import { getLeaves, applyLeave, reviewLeave } from '../services/leaveService';
import { useAuth } from '../context/AuthContext';
import { mapLeave } from '../utils/mappers';
import CardSkeleton from '../components/CardSkeleton';
import EmptyState from '../components/EmptyState';
import toast from 'react-hot-toast';

const statusConfig = {
  pending:  { color: 'bg-amber-500/10 text-amber-500 border border-amber-500/20', icon: Clock },
  approved: { color: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',   icon: CheckCircle },
  rejected: { color: 'bg-rose-500/10 text-rose-400 border border-rose-500/20',       icon: XCircle },
};

const LeavesPage = () => {
  const { user } = useAuth();
  const isAdmin = ['admin', 'warden'].includes(user?.role);
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ leave_type: 'home', from_date: '', to_date: '', reason: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['leaves', statusFilter],
    queryFn: () => getLeaves({ status: statusFilter || undefined }),
  });

  const rawLeaves = data?.data?.leaves || [];
  const leaves = rawLeaves.map(mapLeave);

  const reviewMutation = useMutation({
    mutationFn: ({ id, action }) => reviewLeave(id, { status: action }),
    onSuccess: (_, { action }) => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-overview'] });
      toast.success(`Leave ${action}`);
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to update leave'),
  });

  const applyMutation = useMutation({
    mutationFn: applyLeave,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-overview'] });
      toast.success('Leave request submitted!');
      setShowModal(false);
      setForm({ leave_type: 'home', from_date: '', to_date: '', reason: '' });
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to apply for leave'),
  });

  const handleApply = (e) => {
    e.preventDefault();
    if (!form.from_date) { toast.error('Start date is required'); return; }
    if (!form.to_date)   { toast.error('End date is required');   return; }
    if (new Date(form.to_date) < new Date(form.from_date)) {
      toast.error('End date must be after start date');
      return;
    }
    if (!form.reason.trim()) { toast.error('Please provide a reason'); return; }
    applyMutation.mutate(form);
  };

  const stats = [
    { label: 'Pending',  value: leaves.filter(l => l.status === 'pending').length,  color: 'bg-primary' },
    { label: 'Approved', value: leaves.filter(l => l.status === 'approved').length, color: 'bg-emerald-500' },
    { label: 'Rejected', value: leaves.filter(l => l.status === 'rejected').length, color: 'bg-rose-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-main tracking-tight">Leave Requests</h1>
          <p className="text-sm text-muted mt-1">{leaves.filter(l => l.status === 'pending').length} pending approvals</p>
        </div>
        {!isAdmin && (
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-bold shadow-lg shadow-primary/20 transition-all"
          >
            <Plus className="w-4 h-4" /> Apply for Leave
          </button>
        )}
      </div>

      {/* Stats */}
      {!isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card p-5 border-slate-800">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${s.color} shadow-lg shadow-primary/20`}></div>
                <span className="text-sm text-slate-400 font-medium">{s.label}</span>
              </div>
              <p className="text-3xl font-extrabold text-white mt-3 tracking-tight">{s.value}</p>
            </motion.div>
          ))}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {[{ label: 'All', value: '' }, { label: 'Pending', value: 'pending' }, { label: 'Approved', value: 'approved' }, { label: 'Rejected', value: 'rejected' }].map(tab => (
          <button key={tab.value} onClick={() => setStatusFilter(tab.value)} className={`px-5 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${statusFilter === tab.value ? 'bg-primary text-[#0F172A] shadow-lg shadow-primary/20' : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800 hover:text-white'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Leave Cards */}
      {isLoading ? (
        <CardSkeleton count={4} />
      ) : leaves.length === 0 ? (
        <EmptyState
          icon={CalendarRange}
          title="No leave requests"
          description={statusFilter ? 'No leaves found for this status.' : 'No leave requests have been submitted yet.'}
          actionLabel={!isAdmin && !statusFilter ? 'Apply for Leave' : undefined}
          onAction={!isAdmin && !statusFilter ? () => setShowModal(true) : undefined}
        />
      ) : (
        <div className="space-y-3">
          {leaves.map((l, i) => {
            const status = l.status || 'pending';
            const config = statusConfig[status] || statusConfig.pending;
            const StatusIcon = config.icon;
            return (
              <motion.div key={l.leave_id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <img src={`https://ui-avatars.com/api/?name=${(l.student_name || 'Student').replace(' ', '+')}&background=F59E0B&color=0F172A&size=40`} alt="" className="w-10 h-10 rounded-full ring-2 ring-primary/10" />
                    <div>
                      <h3 className="text-base font-bold text-white group-hover:text-primary transition-colors tracking-tight">{l.student_name || 'Student'}</h3>
                      <p className="text-xs text-slate-400 mt-1 font-medium">{l.roll_number || ''} • {l.leave_type || 'Leave'}</p>
                      <p className="text-sm text-slate-400/80 mt-2 italic">"{l.reason}"</p>
                    </div>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${config.color}`}>
                    <StatusIcon className="w-3.5 h-3.5" /> {status}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-4 text-xs font-bold text-slate-500">
                    <span className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-slate-400"><CalendarRange className="w-4 h-4 text-primary" /> {l.from_date} <span className="text-slate-700">→</span> {l.to_date}</span>
                  </div>
                  {isAdmin && status === 'pending' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => reviewMutation.mutate({ id: l.leave_id, action: 'approved' })}
                        disabled={reviewMutation.isPending}
                        className="px-4 py-2 bg-emerald-500/10 text-emerald-400 rounded-xl text-xs font-bold hover:bg-emerald-500 hover:text-[#0F172A] transition-all disabled:opacity-50"
                      >Approve</button>
                      <button
                        onClick={() => reviewMutation.mutate({ id: l.leave_id, action: 'rejected' })}
                        disabled={reviewMutation.isPending}
                        className="px-4 py-2 bg-rose-500/10 text-rose-400 rounded-xl text-xs font-bold hover:bg-rose-500 hover:text-white transition-all disabled:opacity-50"
                      >Reject</button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Apply for Leave Modal (Students) */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/80 backdrop-blur-md px-4" onClick={() => setShowModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#1E293B] border border-slate-800 rounded-3xl shadow-2xl p-8 w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-white tracking-tight">Apply for Leave</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-800 rounded-xl transition-colors"><X className="w-6 h-6 text-slate-400" /></button>
            </div>
            <form onSubmit={handleApply} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
                <select value={form.leave_type} onChange={(e) => setForm({ ...form, leave_type: e.target.value })} className="form-input">
                  <option value="home">Home Visit</option>
                  <option value="medical">Medical</option>
                  <option value="emergency">Emergency</option>
                  <option value="personal">Personal</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">From Date <span className="text-red-500">*</span></label>
                  <input
                    type="date"
                    value={form.from_date}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setForm({ ...form, from_date: e.target.value })}
                    className="form-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">To Date <span className="text-red-500">*</span></label>
                  <input
                    type="date"
                    value={form.to_date}
                    min={form.from_date || new Date().toISOString().split('T')[0]}
                    onChange={(e) => setForm({ ...form, to_date: e.target.value })}
                    className="form-input"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason <span className="text-red-500">*</span></label>
                <textarea
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  className="form-input resize-none"
                  rows={3}
                  placeholder="Briefly describe the reason for your leave..."
                  required
                />
              </div>
              <div className="flex justify-end gap-4 pt-6">
                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2.5 text-sm font-bold text-slate-400 hover:text-white transition-colors">Cancel</button>
                <button type="submit" disabled={applyMutation.isPending} className="btn-primary flex items-center gap-2 px-8 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50">
                  {applyMutation.isPending ? <><div className="w-4 h-4 border-2 border-[#0F172A]/30 border-t-[#0F172A] rounded-full animate-spin" /> Processing...</> : 'Submit Request'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default LeavesPage;
