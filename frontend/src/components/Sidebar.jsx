import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Users, DoorOpen, Home, AlertCircle, 
  CalendarRange, LogIn, CreditCard, Bell, Activity, Settings, LogOut, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ mobile, onClose }) => {
  const { user, logout } = useAuth();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', roles: ['admin', 'warden', 'student'] },
    { icon: Users, label: 'Students', path: '/dashboard/students', roles: ['admin', 'warden'] },
    { icon: DoorOpen, label: 'Rooms', path: '/dashboard/rooms', roles: ['admin', 'warden', 'student'] },
    { icon: Home, label: 'Room Allocation', path: '/dashboard/allocations', roles: ['admin', 'warden', 'student'] },
    { icon: AlertCircle, label: 'Complaints', path: '/dashboard/complaints', roles: ['admin', 'warden', 'student'] },
    { icon: CalendarRange, label: 'Leave Requests', path: '/dashboard/leaves', roles: ['admin', 'warden', 'student'] },
    { icon: LogIn, label: 'Entry / Exit Logs', path: '/dashboard/logs', roles: ['admin', 'warden'] },
    { icon: CreditCard, label: 'Payments', path: '/dashboard/payments', roles: ['admin', 'warden', 'student'] },
    { icon: Bell, label: 'Notifications', path: '/dashboard/notifications', roles: ['admin', 'warden', 'student'] },
    { icon: Activity, label: 'Analytics', path: '/dashboard/analytics', roles: ['admin', 'warden'] },
    { icon: Settings, label: 'Settings', path: '/dashboard/settings', roles: ['admin', 'warden', 'student'] },
  ].filter(item => item.roles.includes(user?.role));

  const baseClass = mobile
    ? 'w-full flex flex-col sidebar-bg text-white h-full shadow-2xl z-50'
    : 'w-[16%] hidden md:flex flex-col sidebar-bg text-white h-screen sticky top-0 border-r border-slate-800/50';

  return (
    <div className={baseClass}>
      <div className="p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center font-bold text-xl text-[#0F172A] shadow-lg shadow-primary/20">
            H
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">HostelHub</h1>
        </div>
        {mobile && (
          <button onClick={onClose} className="p-1.5 hover:bg-slate-800 rounded-lg transition-colors">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        )}
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/dashboard'}
            onClick={mobile ? onClose : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 group ${
                isActive 
                  ? 'bg-primary text-[#0F172A] font-bold shadow-lg shadow-primary/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-primary'
              }`
            }
          >
            <item.icon className="w-5 h-5 transition-transform group-hover:scale-110" />
            <span className="text-sm">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5 space-y-2">
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
          <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=F59E0B&color=0F172A`} alt="Profile" className="w-9 h-9 rounded-full ring-2 ring-primary/20" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate text-white">{user?.name || 'User'}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email || ''}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200 group"
        >
          <LogOut className="w-5 h-5 transition-transform group-hover:scale-110" />
          <span className="text-sm font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
