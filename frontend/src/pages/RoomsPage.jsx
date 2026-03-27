import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DoorOpen, Search, Plus, Building2, Users, X } from 'lucide-react';
import { getRooms, createRoom, getBlocks, createBlock } from '../services/roomService';
import { useAuth } from '../context/AuthContext';
import CardSkeleton from '../components/CardSkeleton';
import EmptyState from '../components/EmptyState';
import toast from 'react-hot-toast';

const RoomsPage = () => {
  const { user } = useAuth();
  const isAdmin = ['admin', 'warden'].includes(user?.role);
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [form, setForm] = useState({ room_number: '', block_id: '', capacity: 2, room_type: 'double', floor: 1, monthly_fee: 3000 });
  const [blockForm, setBlockForm] = useState({ name: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['rooms'],
    queryFn: () => getRooms(),
  });

  const { data: blocksData } = useQuery({
    queryKey: ['blocks'],
    queryFn: () => getBlocks(),
    enabled: isAdmin,
  });

  const rooms = data?.data || [];
  const blocks = blocksData?.data || [];
  const filtered = rooms.filter(r =>
    (r.room_number || '').toString().includes(search) ||
    (r.block_name || '').toLowerCase().includes(search.toLowerCase())
  );

  const totalBeds = rooms.reduce((a, r) => a + (r.capacity || 0), 0);
  const occupiedBeds = rooms.reduce((a, r) => a + (r.occupied || 0), 0);

  const createMutation = useMutation({
    mutationFn: createRoom,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      toast.success('Room created successfully');
      setShowModal(false);
      setForm({ room_number: '', block_id: '', capacity: 2, room_type: 'double', floor: 1, monthly_fee: 3000 });
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to create room'),
  });

  const createBlockMutation = useMutation({
    mutationFn: createBlock,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blocks'] });
      toast.success('Block created successfully');
      setShowBlockModal(false);
      setBlockForm({ name: '' });
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to create block'),
  });

  const stats = [
    { label: 'Total Blocks', value: blocks.length, icon: Building2, color: 'bg-primary' },
    { label: 'Total Rooms', value: rooms.length, icon: DoorOpen, color: 'bg-secondary' },
    { label: 'Occupancy', value: `${occupiedBeds}/${totalBeds}`, icon: Users, color: 'bg-accent' },
    { label: 'Maintenance', value: rooms.filter(r => r.status === 'maintenance').length, icon: Building2, color: 'bg-orange-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-main tracking-tight">Rooms & Blocks</h1>
          <p className="text-sm text-muted mt-1">{rooms.length} rooms across {blocks.length} blocks</p>
        </div>
        {isAdmin && (
          <div className="flex items-center gap-3">
            <button onClick={() => setShowBlockModal(true)} className="flex items-center gap-2 px-4 py-2 border border-slate-800 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white text-sm font-semibold transition-all bg-[#111827]">
              <Plus className="w-4 h-4" /> Add Block
            </button>
            <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-bold shadow-lg shadow-primary/20 transition-all">
              <Plus className="w-4 h-4" /> Add Room
            </button>
          </div>
        )}
      </div>

      {/* Stats */}
      {!isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card p-5 border-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400 font-medium">{stat.label}</p>
                  <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color} shadow-lg shadow-black/20`}>
                  <stat.icon className={`w-5 h-5 ${stat.color === 'bg-primary' ? 'text-[#0F172A]' : 'text-white'}`} />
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
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by room number or block..." className="bg-transparent border-none outline-none text-sm w-full text-white placeholder:text-slate-500" />
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <CardSkeleton count={8} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={DoorOpen}
          title="No rooms found"
          description={search ? 'Try a different search.' : 'Add your first room to get started.'}
          actionLabel={(!search && isAdmin) ? 'Add Room' : undefined}
          onAction={(!search && isAdmin) ? () => setShowModal(true) : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((room, i) => (
            <motion.div key={room.room_id || i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card p-5 cursor-pointer border-slate-800 hover:border-primary/40 group">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xl font-bold text-white group-hover:text-primary transition-colors tracking-tight">Room {room.room_number}</span>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  room.status === 'available' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                  room.status === 'full' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                  'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                }`}>{room.status}</span>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center"><span className="text-slate-400 font-medium">Block</span><span className="font-bold text-white">{room.block_name || `Block ${room.block_id}`}</span></div>
                <div className="flex justify-between items-center"><span className="text-slate-400 font-medium">Floor</span><span className="font-bold text-white">{room.floor}</span></div>
                <div className="flex justify-between items-center"><span className="text-slate-400 font-medium">Type</span><span className="font-bold text-white capitalize">{room.room_type}</span></div>
                <div className="flex justify-between items-center"><span className="text-slate-400 font-medium">Occupancy</span><span className="font-bold text-white">{room.occupied}/{room.capacity}</span></div>
                <div className="flex justify-between items-center"><span className="text-slate-400 font-medium">Monthly Fee</span><span className="font-bold text-primary">₹{(room.monthly_fee || 0).toLocaleString()}</span></div>
              </div>
              <div className="mt-5">
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-500 ${room.occupied === room.capacity ? 'bg-rose-500' : room.occupied > 0 ? 'bg-primary shadow-[0_0_8px_rgba(245,158,11,0.4)]' : 'bg-slate-700'}`} style={{ width: `${room.capacity > 0 ? (room.occupied / room.capacity) * 100 : 0}%` }}></div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add Block Modal */}
      {showBlockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/80 backdrop-blur-md px-4" onClick={() => setShowBlockModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#1E293B] border border-slate-800 rounded-3xl shadow-2xl p-8 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-white tracking-tight">Add New Block</h2>
              <button onClick={() => setShowBlockModal(false)} className="p-2 hover:bg-slate-800 rounded-xl transition-colors"><X className="w-6 h-6 text-slate-400" /></button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); createBlockMutation.mutate(blockForm); }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-main mb-1">Block Name</label>
                <input type="text" value={blockForm.name} onChange={(e) => setBlockForm({ ...blockForm, name: e.target.value })} className="form-input bg-gray-50 border-gray-100 text-main" placeholder="Block A, Girls Wing, etc." required />
              </div>
              <div className="flex justify-end gap-4 pt-4">
                <button type="button" onClick={() => setShowBlockModal(false)} className="px-5 py-2 text-sm font-bold text-slate-400 hover:text-white transition-colors">Cancel</button>
                <button type="submit" disabled={createBlockMutation.isPending} className="btn-primary px-8 py-2.5 text-sm font-bold rounded-xl transition-all disabled:opacity-50">
                  {createBlockMutation.isPending ? 'Processing...' : 'Create Block'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Add Room Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/80 backdrop-blur-md px-4" onClick={() => setShowModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#1E293B] border border-slate-800 rounded-3xl shadow-2xl p-8 w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-white tracking-tight">Add New Room</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-800 rounded-xl transition-colors"><X className="w-6 h-6 text-slate-400" /></button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(form); }} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Room Number</label>
                  <input type="text" value={form.room_number} onChange={(e) => setForm({ ...form, room_number: e.target.value })} className="form-input" placeholder="101" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Block</label>
                  <select value={form.block_id} onChange={(e) => setForm({ ...form, block_id: e.target.value })} className="form-input" required>
                    <option value="">Select Block</option>
                    {blocks.map((b) => (
                      <option key={b.block_id} value={b.block_id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Room Type</label>
                  <select value={form.room_type} onChange={(e) => setForm({ ...form, room_type: e.target.value })} className="form-input">
                    <option value="single">Single</option>
                    <option value="double">Double</option>
                    <option value="triple">Triple</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Capacity</label>
                  <input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} className="form-input" min={1} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Floor</label>
                  <input type="number" value={form.floor} onChange={(e) => setForm({ ...form, floor: Number(e.target.value) })} className="form-input" min={1} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Fee (₹)</label>
                <input type="number" value={form.monthly_fee} onChange={(e) => setForm({ ...form, monthly_fee: Number(e.target.value) })} className="form-input" />
              </div>
              <div className="flex justify-end gap-4 pt-6">
                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2.5 text-sm font-bold text-slate-400 hover:text-white transition-colors">Cancel</button>
                <button type="submit" disabled={createMutation.isPending} className="btn-primary px-8 py-2.5 text-sm font-bold rounded-xl transition-all disabled:opacity-50">
                  {createMutation.isPending ? 'Processing...' : 'Create Room'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default RoomsPage;
