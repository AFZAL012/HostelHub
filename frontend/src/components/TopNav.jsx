import { useNavigate, Link } from 'react-router-dom';
import { Search, Bell, Settings, LogOut, Menu, Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

const TopNav = ({ onMenuToggle }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate(`/dashboard/students?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <header className="h-16 flex items-center justify-between px-4 sm:px-8 bg-[#0F172A]/80 backdrop-blur-xl border-b border-slate-800/50 sticky top-0 z-10">
      <div className="flex items-center gap-3">
        {/* Mobile menu button */}
        <button onClick={onMenuToggle} className="md:hidden p-2 text-slate-400 hover:text-primary hover:bg-slate-800/50 rounded-xl transition-colors">
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:flex items-center bg-slate-900 px-4 py-2 rounded-full w-72 lg:w-96 border border-slate-700 focus-within:border-primary/50 focus-within:bg-slate-800 focus-within:shadow-[0_0_15px_rgba(245,158,11,0.1)] focus-within:ring-4 focus-within:ring-primary/5 transition-all duration-300">
          <Search className="w-4 h-4 text-slate-500 mr-2" />
          <input 
            type="text" 
            placeholder="Search students, rooms, or complaints..." 
            className="bg-transparent border-none outline-none text-sm w-full text-white placeholder:text-slate-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearch}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <Link to="/" className="p-2 text-slate-400 hover:text-primary hover:bg-slate-800 rounded-full transition-colors" title="Back to Landing Page">
          <Home className="w-5 h-5" />
        </Link>
        <Link to="/dashboard/notifications" className="p-2 text-slate-400 hover:text-primary hover:bg-slate-800 rounded-full transition-colors relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full border-2 border-[#0F172A] animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.5)]"></span>
        </Link>
        <Link to="/dashboard/settings" className="hidden sm:block p-2 text-slate-400 hover:text-primary hover:bg-slate-800 rounded-full transition-colors">
          <Settings className="w-5 h-5" />
        </Link>
        
        <div className="flex items-center gap-3 pl-2 sm:pl-4 border-l border-slate-800">
          <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=F59E0B&color=0F172A&size=32`} alt="Profile" className="w-8 h-8 rounded-full ring-2 ring-primary/20 shadow-lg shadow-primary/10" />
          <div className="hidden lg:block">
            <p className="text-sm font-semibold text-white">{user?.name || 'User'}</p>
            <p className="text-xs text-slate-400 capitalize font-medium">{user?.role || 'admin'}</p>
          </div>
          <button onClick={logout} className="hidden sm:block p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors" title="Logout">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default TopNav;
