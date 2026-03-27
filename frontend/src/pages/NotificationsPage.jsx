import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck, Send, Trash2, X, Plus, Megaphone, AlertTriangle, Clock, Calendar } from 'lucide-react';
import { getNotifications, markRead, markAllRead, sendNotification, deleteNotification, getUnreadCount } from '../services/notificationService';
import { useAuth } from '../context/AuthContext';
import EmptyState from '../components/EmptyState';
import toast from 'react-hot-toast';

const typeConfig = {
  announcement: { icon: Megaphone, color: 'bg-primary/10 text-primary border border-primary/20' },
  reminder: { icon: Clock, color: 'bg-blue-500/10 text-blue-400 border border-blue-500/20' },
  alert: { icon: AlertTriangle, color: 'bg-rose-500/10 text-rose-400 border border-rose-500/20' },
  maintenance: { icon: Calendar, color: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' },
  event: { icon: Bell, color: 'bg-purple-500/10 text-purple-400 border border-purple-500/20' },
};

const NotificationsPage = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin' || user?.role === 'warden';
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', notif_type: 'announcement', target_role: 'all', is_email: false });

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => getNotifications(),
  });

  const { data: unreadData } = useQuery({
    queryKey: ['unread-count'],
    queryFn: () => getUnreadCount(),
  });

  const notifications = data?.data?.notifications || [];
  const unread = unreadData?.data?.unread || 0;

  const markReadMutation = useMutation({
    mutationFn: markRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-count'] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: markAllRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-count'] });
      toast.success('All marked as read');
    },
  });

  const sendMutation = useMutation({
    mutationFn: sendNotification,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('Notification sent!');
      setShowModal(false);
      setForm({ title: '', message: '', notif_type: 'announcement', target_role: 'all', is_email: false });
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to send'),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteNotification,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('Notification deleted');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to delete'),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Notifications</h1>
          <p className="text-sm font-medium text-slate-400 mt-1 uppercase tracking-widest">{unread > 0 ? `${unread} unread messages` : 'Inbox cleared'}</p>
        </div>
        <div className="flex items-center gap-3">
          {unread > 0 && (
            <button onClick={() => markAllMutation.mutate()} className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 border border-slate-800 text-slate-400 rounded-xl hover:bg-slate-800 hover:text-white text-sm font-bold transition-all">
              <CheckCheck className="w-4 h-4" /> Mark All Read
            </button>
          )}
          {isAdmin && (
            <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-primary/20 transition-all">
              <Plus className="w-4 h-4" /> Send Notification
            </button>
          )}
        </div>
      </div>

      {/* Notifications list */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="glass-card p-5 border-slate-800 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-slate-800 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-800 rounded w-48" />
                  <div className="h-3 bg-slate-900 rounded w-72" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="You're all caught up! New notifications will appear here."
        />
      ) : (
        <div className="space-y-2">
          {notifications.map((n, i) => {
            const config = typeConfig[n.notif_type] || typeConfig.announcement;
            const TypeIcon = config.icon;
            return (
              <motion.div
                key={n.notif_id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className={`glass-card p-5 border-slate-800 ${!n.is_read ? 'ring-1 ring-primary/30 bg-primary/5 shadow-lg shadow-primary/5' : ''}`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${config.color} shadow-lg shadow-black/20`}>
                    <TypeIcon className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className={`text-base font-bold tracking-tight ${!n.is_read ? 'text-white' : 'text-slate-400'}`}>{n.title}</h3>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-slate-900 text-slate-500 border border-slate-800">{n.target_role}</span>
                      {!n.is_read && <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse shadow-lg shadow-primary/50 flex-shrink-0" />}
                    </div>
                    <p className={`text-sm mt-1.5 leading-relaxed ${!n.is_read ? 'text-slate-300' : 'text-slate-500 italic'}`}>{n.message}</p>
                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{n.sender_name || 'System'}</span>
                      </div>
                      <span className="text-xs text-slate-700 font-bold">•</span>
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{new Date(n.created_at).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {!n.is_read && (
                      <button onClick={() => markReadMutation.mutate(n.notif_id)} className="p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-xl transition-all" title="Mark as read">
                        <CheckCheck className="w-5 h-5" />
                      </button>
                    )}
                    {isAdmin && (
                      <button onClick={() => { if (confirm('Delete this notification?')) deleteMutation.mutate(n.notif_id); }} className="p-2 text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all" title="Delete">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Send Notification Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/80 backdrop-blur-md px-4" onClick={() => setShowModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#1E293B] border border-slate-800 rounded-3xl shadow-2xl p-8 w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-white tracking-tight">Send Notification</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-800 rounded-xl transition-colors"><X className="w-6 h-6 text-slate-400" /></button>
            </div>
            
            <form onSubmit={(e) => { e.preventDefault(); sendMutation.mutate(form); }} className="space-y-6">
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Notification Title</label>
                <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 text-white placeholder:text-slate-600 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium" placeholder="Urgent Announcement..." required />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Detailed Message</label>
                <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={4} className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 text-white placeholder:text-slate-600 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium resize-none leading-relaxed" placeholder="Write the notification content here..." required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Category</label>
                  <select value={form.notif_type} onChange={(e) => setForm({ ...form, notif_type: e.target.value })} className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 text-white outline-none focus:border-primary transition-all font-bold appearance-none cursor-pointer">
                    <option value="announcement">Announcement</option>
                    <option value="reminder">Reminder</option>
                    <option value="alert">Alert</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="event">Event</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Target Audience</label>
                  <select value={form.target_role} onChange={(e) => setForm({ ...form, target_role: e.target.value })} className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 text-white outline-none focus:border-primary transition-all font-bold appearance-none cursor-pointer">
                    <option value="all">Everyone</option>
                    <option value="student">Students Only</option>
                    <option value="warden">Wardens Only</option>
                    <option value="admin">Admins Only</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-slate-900/50 border border-slate-800 p-5 rounded-3xl">
                <input type="checkbox" id="sendEmail" checked={form.is_email} onChange={(e) => setForm({ ...form, is_email: e.target.checked })} className="w-6 h-6 rounded-lg border-slate-700 bg-slate-800 text-primary focus:ring-primary focus:ring-offset-0" />
                <label htmlFor="sendEmail" className="text-sm font-bold text-slate-300 cursor-pointer">Push notification + Email copy</label>
              </div>

              <div className="flex justify-end gap-5 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="px-8 py-3 text-sm font-bold text-slate-500 hover:text-white transition-colors">Dismiss</button>
                <button type="submit" disabled={sendMutation.isPending} className="btn-primary flex items-center gap-3 px-12 py-3 rounded-2xl text-sm font-bold shadow-xl shadow-primary/20 transition-all disabled:opacity-50">
                  {sendMutation.isPending ? <div className="w-5 h-5 border-3 border-[#0F172A]/30 border-t-[#0F172A] rounded-full animate-spin" /> : <Send className="w-5 h-5" />}
                  Dispatch Now
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
