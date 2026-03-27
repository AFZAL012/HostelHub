import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Plus, IndianRupee, TrendingUp, Clock, X } from 'lucide-react';
import { getPayments, generateFee } from '../services/paymentService';
import { useAuth } from '../context/AuthContext';
import TableSkeleton from '../components/TableSkeleton';
import EmptyState from '../components/EmptyState';
import toast from 'react-hot-toast';

const statusColors = { 
  paid: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20', 
  pending: 'bg-amber-500/10 text-amber-500 border border-amber-500/20', 
  overdue: 'bg-rose-500/10 text-rose-400 border border-rose-500/20' 
};

const PaymentsPage = () => {
  const { user } = useAuth();
  const isAdmin = ['admin', 'warden'].includes(user?.role);
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ student_id: '', amount: '', payment_type: 'hostel_fee', month_year: '', due_date: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['payments'],
    queryFn: () => getPayments(),
  });

  const payments = data?.data?.payments || [];

  const filtered = payments.filter(p =>
    (p.student_name || '').toLowerCase().includes(search.toLowerCase()) ||
    (p.roll_number || '').toLowerCase().includes(search.toLowerCase())
  );

  const totalCollected = payments.filter(p => p.status === 'paid').reduce((a, p) => a + (p.amount || 0), 0);
  const totalPending = payments.filter(p => p.status === 'pending').reduce((a, p) => a + (p.amount || 0), 0);
  const totalOverdue = payments.filter(p => p.status === 'overdue').reduce((a, p) => a + (p.amount || 0), 0);

  const generateMutation = useMutation({
    mutationFn: generateFee,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      toast.success('Fee generated successfully');
      setShowModal(false);
      setForm({ student_id: '', amount: '', payment_type: 'hostel_fee', month_year: '', due_date: '' });
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to generate fee'),
  });

  const stats = [
    { label: 'Total Collected', value: `₹${totalCollected.toLocaleString()}`, icon: IndianRupee, color: 'bg-emerald-500', sub: `${payments.filter(p => p.status === 'paid').length} payments` },
    { label: 'Pending Amount', value: `₹${totalPending.toLocaleString()}`, icon: Clock, color: 'bg-primary', sub: `${payments.filter(p => p.status === 'pending').length} pending` },
    { label: 'Overdue', value: `₹${totalOverdue.toLocaleString()}`, icon: TrendingUp, color: 'bg-rose-600', sub: `${payments.filter(p => p.status === 'overdue').length} overdue` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-main tracking-tight">Payments</h1>
          <p className="text-sm text-muted mt-1">Payment tracking and fee management</p>
        </div>
        {isAdmin && (
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-bold shadow-lg shadow-primary/20 transition-all">
            <Plus className="w-4 h-4" /> Generate Fee
          </button>
        )}
      </div>

      {/* Revenue Stats */}
      {!isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card p-5 border-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400 font-medium">{s.label}</p>
                  <p className="text-2xl font-bold text-white mt-1 uppercase">{s.value}</p>
                  <p className="text-xs text-slate-500 mt-1 font-medium">{s.sub}</p>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color} shadow-lg shadow-black/20`}>
                  <s.icon className={`w-5 h-5 ${s.color === 'bg-primary' || s.color === 'bg-emerald-500' ? 'text-[#0F172A]' : 'text-white'}`} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Search */}
      <div className="glass-card p-4">
        <div className="flex items-center bg-slate-900 px-4 py-2.5 rounded-xl border border-slate-800 focus-within:border-primary/50 transition-all">
          <Search className="w-4 h-4 text-slate-500 mr-2" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by student name or roll number..." className="bg-transparent border-none outline-none text-sm w-full text-white placeholder:text-slate-500" />
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={IndianRupee}
          title="No payments found"
          description={search ? 'Try a different search.' : 'No payment records yet. Generate fees for students to get started.'}
          actionLabel={!search && isAdmin ? 'Generate Fee' : undefined}
          onAction={!search && isAdmin ? () => setShowModal(true) : undefined}
        />
      ) : (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-900 border-b border-slate-800">
                  <th className="text-left text-xs font-bold text-primary uppercase tracking-wider px-6 py-4">Student</th>
                  <th className="text-left text-xs font-bold text-slate-300 uppercase tracking-wider px-6 py-4">Type</th>
                  <th className="text-left text-xs font-bold text-slate-300 uppercase tracking-wider px-6 py-4">Amount</th>
                  <th className="text-left text-xs font-bold text-slate-300 uppercase tracking-wider px-6 py-4">Month</th>
                  <th className="text-left text-xs font-bold text-slate-300 uppercase tracking-wider px-6 py-4">Method</th>
                  <th className="text-left text-xs font-bold text-slate-300 uppercase tracking-wider px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.map(p => (
                  <tr key={p.payment_id} className="hover:bg-slate-800/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={`https://ui-avatars.com/api/?name=${(p.student_name || 'Student').replace(' ', '+')}&background=F59E0B&color=0F172A&size=32`} alt="" className="w-8 h-8 rounded-full ring-2 ring-primary/10" />
                        <div>
                          <p className="text-sm font-semibold text-white">{p.student_name || 'Student'}</p>
                          <p className="text-xs text-slate-500">{p.roll_number || ''}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400 font-medium capitalize">{p.payment_type || '—'}</td>
                    <td className="px-6 py-4 text-sm font-bold text-white tracking-tight">₹{(p.amount || 0).toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm text-slate-400">{p.month_year || '—'}</td>
                    <td className="px-6 py-4 text-sm text-slate-400">{p.payment_method || '—'}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusColors[p.status] || 'bg-slate-800 text-slate-400'}`}>{p.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Generate Fee Modal */}
      {showModal && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/80 backdrop-blur-md px-4" onClick={() => setShowModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#1E293B] border border-slate-800 rounded-3xl shadow-2xl p-8 w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-white tracking-tight">Generate Fee</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-800 rounded-xl transition-colors"><X className="w-6 h-6 text-slate-400" /></button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); generateMutation.mutate(form); }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Student ID</label>
                <input type="number" value={form.student_id} onChange={(e) => setForm({ ...form, student_id: e.target.value })} className="form-input" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
                  <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="form-input" placeholder="Auto from room fee" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select value={form.payment_type} onChange={(e) => setForm({ ...form, payment_type: e.target.value })} className="form-input">
                    <option value="hostel_fee">Hostel Fee</option>
                    <option value="mess_fee">Mess Fee</option>
                    <option value="fine">Fine</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Month/Year</label>
                  <input type="text" value={form.month_year} onChange={(e) => setForm({ ...form, month_year: e.target.value })} className="form-input" placeholder="March 2024" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                  <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} className="form-input" />
                </div>
              </div>
              <div className="flex justify-end gap-4 pt-6">
                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2.5 text-sm font-bold text-slate-400 hover:text-white transition-colors">Cancel</button>
                <button type="submit" disabled={generateMutation.isPending} className="btn-primary px-8 py-2.5 text-sm font-bold rounded-xl transition-all disabled:opacity-50">
                  {generateMutation.isPending ? 'Processing...' : 'Generate Fee'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default PaymentsPage;
