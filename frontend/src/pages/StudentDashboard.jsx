import React from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { 
  Home, AlertCircle, CalendarRange, IndianRupee, 
  User, Clock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getComplaints } from '../services/complaintService';
import { getLeaves } from '../services/leaveService';
import { mapLeave } from '../utils/mappers';

const QuickAction = ({ icon: Icon, label, color, onClick }) => (
  <button 
    onClick={onClick}
    className="flex flex-col items-center gap-2 p-4 glass-card hover:border-violet-200 transition-all group w-full"
  >
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color} group-hover:scale-110 transition-transform shadow-lg shadow-${color.split('-')[1]}-500/20`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <span className="text-xs font-semibold text-muted">{label}</span>
  </button>
);

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: complaintsData } = useQuery({
    queryKey: ['my-complaints'],
    queryFn: () => getComplaints({ limit: 3 }),
  });

  const { data: leavesData } = useQuery({
    queryKey: ['my-leaves'],
    queryFn: () => getLeaves({ limit: 3 }),
  });

  const complaints = complaintsData?.data?.complaints || [];
  const rawLeaves = leavesData?.data?.leaves || [];
  const leaves = rawLeaves.map(mapLeave);

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-main tracking-tight">Howdy, {user?.name}!</h1>
          <p className="text-sm text-muted mt-1">Here's a quick look at your hostel life today.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Room & Quick Actions */}
        <div className="lg:col-span-1 space-y-6">
          {/* Room Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card bg-violet-600 text-white p-6 relative overflow-hidden shadow-xl shadow-violet-500/20"
          >
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-violet-100 text-xs font-medium mb-4">
                <Home className="w-4 h-4" />
                <span>CURRENT RESIDENCE</span>
              </div>
              <h2 className="text-4xl font-black mb-1">
                {user?.student?.room_number ? `Room ${user.student.room_number}` : 'Unassigned'}
              </h2>
              <p className="text-violet-100/80 text-sm font-medium">
                {user?.student?.block ? `${user.student.block} Block` : 'No Block'} • {user?.student?.room_type || 'Student Room'}
              </p>
              
              <div className="mt-8 space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <User className="w-4 h-4 text-violet-200" />
                  <span>Roommate: {user?.student?.roommate || 'None'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Clock className="w-4 h-4 text-violet-200" />
                  <span>Entry: {user?.student?.entry_time || '9:00 PM'}</span>
                </div>
              </div>
            </div>
            {/* Decorative pattern */}
            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
          </motion.div>

          {/* Quick Actions — wired up with navigate */}
          <div className="grid grid-cols-3 gap-3">
            <QuickAction icon={AlertCircle} label="New Complaint" color="bg-orange-500" onClick={() => navigate('/dashboard/complaints')} />
            <QuickAction icon={CalendarRange} label="Request Leave" color="bg-blue-500" onClick={() => navigate('/dashboard/leaves')} />
            <QuickAction icon={IndianRupee} label="My Payments" color="bg-emerald-600" onClick={() => navigate('/dashboard/payments')} />
          </div>
        </div>

        {/* Right Columns: Activity Blocks */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recent Complaints */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-semibold text-main">Recent Complaints</h3>
              <button onClick={() => navigate('/dashboard/complaints')} className="text-xs font-bold text-violet-600 hover:text-violet-700">View All</button>
            </div>
            <div className="space-y-4">
              {complaints.length > 0 ? complaints.map((c, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-gray-100/10 hover:bg-gray-100/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${c.status === 'resolved' ? 'bg-emerald-500' : 'bg-orange-400'}`} />
                    <div>
                      <p className="text-sm font-medium text-main">{c.title}</p>
                      <p className="text-xs text-muted mt-0.5">{c.category}</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    c.status === 'resolved' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {c.status}
                  </span>
                </div>
              )) : (
                <div className="text-center py-6">
                  <AlertCircle className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">No active complaints</p>
                  <button onClick={() => navigate('/dashboard/complaints')} className="mt-2 text-xs text-violet-600 font-semibold hover:underline">File one now</button>
                </div>
              )}
            </div>
          </div>

          {/* Recent Leaves */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-semibold text-main">Upcoming Leaves</h3>
              <button onClick={() => navigate('/dashboard/leaves')} className="text-xs font-bold text-violet-600 hover:text-violet-700">New Request</button>
            </div>
            <div className="space-y-4">
              {leaves.length > 0 ? leaves.map((l, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-gray-100/10 hover:bg-gray-100/50 transition-colors">
                  <div className="flex items-start gap-4">
                    <CalendarRange className="w-5 h-5 text-muted mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-main">{l.reason}</p>
                      {/* FIXED: use from_date / to_date (mapped) */}
                      <p className="text-xs text-muted mt-0.5">{l.from_date} to {l.to_date}</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    l.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                    l.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {l.status}
                  </span>
                </div>
              )) : (
                <div className="text-center py-6">
                  <CalendarRange className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">No leave history</p>
                  <button onClick={() => navigate('/dashboard/leaves')} className="mt-2 text-xs text-violet-600 font-semibold hover:underline">Apply for leave</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
