import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Lock, Save, Shield, Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { updateProfile, changePassword } from '../services/authService';
import toast from 'react-hot-toast';

const SettingsPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  const [passwords, setPasswords] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(profile);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.new_password !== passwords.confirm_password) {
      toast.error('Passwords do not match');
      return;
    }
    if (passwords.new_password.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    setSaving(true);
    try {
      await changePassword({
        current_password: passwords.current_password,
        new_password: passwords.new_password,
      });
      toast.success('Password changed successfully');
      setPasswords({ current_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  const inputClass = 'w-full h-12 px-5 rounded-2xl bg-slate-900 border border-slate-800 text-white text-sm transition-all outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 placeholder:text-slate-600 font-medium';
  const iconInputClass = 'w-full h-12 pl-12 pr-5 rounded-2xl bg-slate-900 border border-slate-800 text-white text-sm transition-all outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 placeholder:text-slate-600 font-medium';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Settings</h1>
        <p className="text-sm font-medium text-slate-400 mt-1 uppercase tracking-widest">Manage your account and preferences</p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Tabs */}
        <div className="w-64 flex-shrink-0">
          <div className="glass-card p-3 space-y-2 border-slate-800">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl text-sm font-bold transition-all ${
                  activeTab === tab.id
                    ? 'bg-primary text-[#0F172A] shadow-lg shadow-primary/20'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? 'text-[#0F172A]' : 'text-slate-500'}`} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeTab === 'profile' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-10 border-slate-800">
              <h2 className="text-xl font-bold text-white tracking-tight mb-8">Profile Information</h2>
 
              {/* Avatar */}
              <div className="flex items-center gap-8 mb-10 pb-10 border-b border-slate-800">
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-tr from-primary to-amber-300 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-500"></div>
                  <img
                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=F59E0B&color=0F172A&size=100&bold=true`}
                    alt="Avatar"
                    className="relative w-24 h-24 rounded-2xl object-cover ring-2 ring-slate-800"
                  />
                  <button className="absolute -bottom-2 -right-2 w-9 h-9 bg-primary rounded-xl flex items-center justify-center text-[#0F172A] shadow-xl hover:bg-amber-400 transition-all">
                    <Camera className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <h3 className="text-2xl font-black text-white leading-tight">{user?.name || 'User'}</h3>
                  <p className="text-sm text-slate-400 font-medium mt-1">{user?.email || ''}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-primary/10 text-primary border border-primary/20">{user?.role || 'admin'}</span>
                    <span className="inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-blue-500/10 text-blue-400 border border-blue-500/20">Verified</span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleProfileSave} className="space-y-5">
                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Full Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <User className="w-5 h-5 text-slate-600" />
                    </div>
                    <input type="text" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className={iconInputClass} />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Email Address</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Mail className="w-5 h-5 text-slate-600" />
                    </div>
                    <input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} className={iconInputClass} />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Phone Number</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Phone className="w-5 h-5 text-slate-600" />
                    </div>
                    <input type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className={iconInputClass} />
                  </div>
                </div>

                <div className="flex justify-end pt-6">
                  <button type="submit" disabled={saving} className="btn-primary flex items-center gap-3 px-10 py-3.5 rounded-2xl text-sm font-black shadow-xl shadow-primary/20 transition-all disabled:opacity-50">
                    {saving ? <div className="w-5 h-5 border-3 border-[#0F172A]/30 border-t-[#0F172A] rounded-full animate-spin" /> : <Save className="w-5 h-5" />}
                    Update Profile
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {activeTab === 'security' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-10 border-slate-800">
              <h2 className="text-xl font-bold text-white tracking-tight mb-2">Change Password</h2>
              <p className="text-sm font-medium text-slate-400 mb-10">Ensure your account is using a strong password for maximum protection.</p>

              <form onSubmit={handlePasswordChange} className="space-y-6 max-w-lg">
                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Current Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="w-5 h-5 text-slate-600" />
                    </div>
                    <input type="password" value={passwords.current_password} onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })} className={iconInputClass} required />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-3">New Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="w-5 h-5 text-slate-600" />
                    </div>
                    <input type="password" value={passwords.new_password} onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })} className={iconInputClass} required />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Confirm New Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="w-5 h-5 text-slate-600" />
                    </div>
                    <input type="password" value={passwords.confirm_password} onChange={(e) => setPasswords({ ...passwords, confirm_password: e.target.value })} className={iconInputClass} required />
                  </div>
                </div>
                <div className="flex justify-end pt-6">
                  <button type="submit" disabled={saving} className="btn-primary flex items-center gap-3 px-10 py-3.5 rounded-2xl text-sm font-black shadow-xl shadow-primary/20 transition-all disabled:opacity-50">
                    {saving ? <div className="w-5 h-5 border-3 border-[#0F172A]/30 border-t-[#0F172A] rounded-full animate-spin" /> : <Shield className="w-5 h-5" />}
                    Protect Account
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
