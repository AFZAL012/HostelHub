import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { Users, Search, Plus, Download, MoreHorizontal, X } from 'lucide-react';
import { getStudents, createStudent, deleteStudent } from '../services/studentService';
import { useAuth } from '../context/AuthContext';
import TableSkeleton from '../components/TableSkeleton';
import EmptyState from '../components/EmptyState';
import toast from 'react-hot-toast';

const StudentsPage = () => {
  const { user } = useAuth();
  const isAdmin = ['admin', 'warden'].includes(user?.role);
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);

  // Debounce search input
  React.useEffect(() => {
    if (!search.trim()) {
      setDebouncedSearch('');
      return;
    }
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  // Sync state with URL search param
  React.useEffect(() => {
    const query = searchParams.get('search');
    if (query !== null) {
      setSearch(query);
    }
  }, [searchParams]);

  const handleSearchChange = (val) => {
    setSearch(val);
    if (val) {
      setSearchParams({ search: val }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', roll_number: '', phone: '', course: '', year: 1, password: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['students', debouncedSearch],
    queryFn: () => getStudents({ search: debouncedSearch }),
  });

  const students = data?.data?.students || [];
  const total = data?.data?.total || 0;

  const createMutation = useMutation({
    mutationFn: createStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Student added successfully');
      setShowModal(false);
      setForm({ name: '', email: '', roll_number: '', phone: '', course: '', year: 1, password: '' });
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to create student'),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Student removed');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to delete student'),
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-main tracking-tight">Students</h1>
          <p className="text-sm text-muted mt-1">{total} students registered</p>
        </div>
        {isAdmin && (
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 border border-slate-800 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white text-sm font-semibold transition-all bg-[#111827]">
              <Download className="w-4 h-4" /> Export
            </button>
            <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold shadow-lg shadow-primary/20 transition-all">
              <Plus className="w-4 h-4" /> Add Student
            </button>
          </div>
        )}
      </div>

      {/* Search */}
      <div className="glass-card p-4">
        <div className="flex items-center bg-slate-900 px-4 py-2.5 rounded-xl border border-slate-800 focus-within:border-primary/50 transition-all">
          <Search className="w-4 h-4 text-slate-500 mr-2" />
          <input type="text" value={search} onChange={(e) => handleSearchChange(e.target.value)} placeholder="Search by name, roll number, or email..." className="bg-transparent border-none outline-none text-sm w-full text-white placeholder:text-slate-500" />
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <TableSkeleton rows={6} cols={5} />
      ) : students.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No students found"
          description={search ? 'Try adjusting your search query.' : 'Get started by adding your first student to the hostel.'}
          actionLabel={(!search && isAdmin) ? 'Add Student' : undefined}
          onAction={(!search && isAdmin) ? () => setShowModal(true) : undefined}
        />
      ) : (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-900 border-b border-slate-800">
                  <th className="text-left text-xs font-bold text-primary uppercase tracking-wider px-6 py-4">Student</th>
                  <th className="text-left text-xs font-bold text-primary uppercase tracking-wider px-6 py-4">Roll Number</th>
                  <th className="text-left text-xs font-bold text-primary uppercase tracking-wider px-6 py-4">Course</th>
                  <th className="text-left text-xs font-bold text-primary uppercase tracking-wider px-6 py-4">Room</th>
                   <th className="text-left text-xs font-bold text-primary uppercase tracking-wider px-6 py-4">Status</th>
                  {isAdmin && <th className="px-6 py-4"></th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {students.map((s) => (
                  <tr key={s.student_id} className="hover:bg-slate-800/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={`https://ui-avatars.com/api/?name=${(s.user_name || s.name || '').replace(' ', '+')}&background=F59E0B&color=0F172A&size=36`} alt="" className="w-9 h-9 rounded-full ring-2 ring-primary/10" />
                        <div>
                          <p className="text-sm font-semibold text-white">{s.user_name || s.name}</p>
                          <p className="text-xs text-slate-400">{s.user_email || s.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400 font-mono tracking-tighter">{s.roll_number}</td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-white font-medium">{s.course || '—'}</p>
                      <p className="text-xs text-slate-500">Year {s.year || '—'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-300 font-medium">{s.room_number || 'Not assigned'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${s.is_active !== false ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {s.is_active !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                     {isAdmin && (
                      <td className="px-6 py-4">
                        <button onClick={() => { if (confirm('Remove this student?')) deleteMutation.mutate(s.student_id); }} className="opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-500/10 rounded-lg text-red-400">
                          <X className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800">
            <p className="text-sm text-slate-400">Showing <span className="text-white font-semibold">{students.length}</span> of <span className="text-white font-semibold">{total}</span> students</p>
          </div>
        </motion.div>
      )}

      {/* Add Student Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/80 backdrop-blur-md px-4" onClick={() => setShowModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#1E293B] border border-slate-800 rounded-3xl shadow-2xl p-8 w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-white tracking-tight">Add New Student</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-800 rounded-xl transition-colors"><X className="w-6 h-6 text-slate-400" /></button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(form); }} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-main mb-1">Full Name</label>
                  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="form-input bg-gray-50 border-gray-100 text-main" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Roll Number</label>
                  <input type="text" value={form.roll_number} onChange={(e) => setForm({ ...form, roll_number: e.target.value })} className="form-input" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="form-input" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="form-input" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
                  <input type="text" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} placeholder="B.Tech CSE" className="form-input" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                  <select value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} className="form-input">
                    <option value={1}>Year 1</option>
                    <option value={2}>Year 2</option>
                    <option value={3}>Year 3</option>
                    <option value={4}>Year 4</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Leave blank to use roll number as default" className="form-input" />
              </div>
              <div className="flex justify-end gap-4 pt-6">
                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2.5 text-sm font-bold text-slate-400 hover:text-white transition-colors">Cancel</button>
                <button type="submit" disabled={createMutation.isPending} className="btn-primary px-8 py-2.5 text-sm font-bold rounded-xl transition-all disabled:opacity-50">
                  {createMutation.isPending ? 'Processing...' : 'Add Student'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default StudentsPage;
