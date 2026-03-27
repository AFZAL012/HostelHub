import React from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { LogIn, LogOut, QrCode, Clock } from 'lucide-react';
import { getEntryExitLogs } from '../services/entryExitService';
import CardSkeleton from '../components/CardSkeleton';
import EmptyState from '../components/EmptyState';

const EntryExitPage = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['entry-exit'],
    queryFn: () => getEntryExitLogs(),
  });

  const logs = data?.data?.records || data?.data || [];

  const entries = Array.isArray(logs) ? logs.filter(l => l.entry_type === 'entry') : [];
  const exits = Array.isArray(logs) ? logs.filter(l => l.entry_type === 'exit') : [];

  const stats = [
    { label: 'Total Check-ins', value: entries.length, icon: LogIn, color: 'bg-emerald-500' },
    { label: 'Total Check-outs', value: exits.length, icon: LogOut, color: 'bg-rose-600' },
    { label: 'Currently Inside', value: Math.max(0, entries.length - exits.length), icon: Clock, color: 'bg-primary' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-main tracking-tight">Entry / Exit Logs</h1>
          <p className="text-sm text-muted mt-1">Real-time gatepass tracking</p>
        </div>
        <button className="btn-primary flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-bold shadow-lg shadow-primary/20 transition-all">
          <QrCode className="w-4 h-4" /> Scan QR
        </button>
      </div>

      {/* Stats */}
      {!isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card p-5 border-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400 font-medium">{s.label}</p>
                  <p className="text-2xl font-bold text-white mt-1 uppercase tracking-tighter">{s.value}</p>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color} shadow-lg shadow-black/20`}>
                  <s.icon className={`w-5 h-5 ${s.color === 'bg-primary' || s.color === 'bg-emerald-500' ? 'text-[#0F172A]' : 'text-white'}`} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Timeline */}
      {isLoading ? (
        <CardSkeleton count={4} />
      ) : !Array.isArray(logs) || logs.length === 0 ? (
        <EmptyState
          icon={LogIn}
          title="No entry/exit logs"
          description="Gate activity will appear here once students start checking in and out."
        />
      ) : (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 border-slate-800">
          <h3 className="text-base font-bold text-white mb-6 uppercase tracking-wider">Recent Activity</h3>
          <div className="space-y-4">
            {logs.map((log, i) => {
              const isEntry = log.entry_type === 'entry';
              return (
                <div key={log.record_id || i} className="flex items-center gap-4 group">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isEntry ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-rose-500/10 border border-rose-500/20'}`}>
                    {isEntry ? <LogIn className="w-5 h-5 text-emerald-400" /> : <LogOut className="w-5 h-5 text-rose-400" />}
                  </div>
                  <div className="flex-1 flex items-center justify-between py-4 border-b border-slate-800 group-last:border-0">
                    <div>
                      <p className="text-sm font-bold text-white group-hover:text-primary transition-colors">{log.student_name || 'Student'}</p>
                      <p className="text-xs text-slate-500 font-medium">{log.roll_number || ''} • {log.method || 'Manual'}</p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${isEntry ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                        {isEntry ? 'Entry' : 'Exit'}
                      </span>
                      <p className="text-[10px] text-slate-500 mt-1 font-bold">{log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : ''}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default EntryExitPage;
