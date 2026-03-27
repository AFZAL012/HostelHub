import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Users, Home, Search, Filter, ArrowRight, CheckCircle2, 
  AlertCircle, Building2, UserPlus, Info
} from 'lucide-react';
import { getStudents, allocateRoom, getRecommendations } from '../services/studentService';
import { getRooms, getRoomRequests, createRoomRequest, updateRoomRequest } from '../services/roomService';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import TableSkeleton from '../components/TableSkeleton';
import EmptyState from '../components/EmptyState';

const AllocationsPage = () => {
  const { user } = useAuth();
  const isAdmin = ['admin', 'warden'].includes(user?.role);
  const queryClient = useQueryClient();
  const [studentSearch, setStudentSearch] = useState('');
  const [roomSearch, setRoomSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [activeTab, setActiveTab] = useState('manual');
  const [reqForm, setReqForm] = useState({ preferred_room_id: '', reason: '' });

  // Fetch unallocated students (room_id is null)
  const { data: studentsData, isLoading: studentsLoading } = useQuery({
    queryKey: ['students', 'unallocated'],
    queryFn: () => getStudents({ is_active: true }),
    select: (res) => (res.data?.students || []).filter(s => !s.room_id),
    enabled: isAdmin,
  });

  // Fetch available rooms (occupied < capacity) - Now including students for compatibility
  const { data: roomsData, isLoading: roomsLoading } = useQuery({
    queryKey: ['rooms', 'available'],
    queryFn: () => getRooms({ available: 'true', include_students: 'true' }),
    select: (res) => res.data || []
  });

  // Fetch AI Recommendations for selected student
  const { data: recsData } = useQuery({
    queryKey: ['recommendations', selectedStudent?.student_id],
    queryFn: () => getRecommendations(selectedStudent.student_id),
    enabled: !!selectedStudent
  });
  
  // Fetch All Room Requests (Admin/Warden only)
  const { data: reqsData } = useQuery({
    queryKey: ['room-requests', 'pending'],
    queryFn: () => getRoomRequests('pending'),
    enabled: isAdmin
  });

  // Fetch My Room Request (Student only)
  const { data: myReqData } = useQuery({
    queryKey: ['room-requests', 'mine'],
    queryFn: () => getRoomRequests(), 
    enabled: !isAdmin
  });

  const students = studentsData || [];
  const rooms = roomsData || [];
  const recommendations = recsData?.data || [];

  const filteredStudents = students.filter(s => {
    const name = (s.user_name || s.name || '').toLowerCase();
    const roll = (s.roll_number || '').toLowerCase();
    const q = studentSearch.toLowerCase();
    return name.includes(q) || roll.includes(q);
  });

  const filteredRooms = rooms.filter(r => {
    const rNum = String(r.room_number || '').toLowerCase();
    const block = (r.block_name || r.block || '').toLowerCase();
    const q = roomSearch.toLowerCase();
    return rNum.includes(q) || block.includes(q);
  });

  const getCompatibility = (room) => {
    if (!selectedStudent || !room.students || room.students.length === 0) return null;
    const occupantId = room.students[0].student_id;
    const rec = recommendations.find(r => r.student_id === occupantId);
    return rec ? rec.match_score : null;
  };

  const allocateMutation = useMutation({
    mutationFn: ({ studentId, roomId }) => allocateRoom(studentId, { room_id: roomId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Room allocated successfully');
      setSelectedStudent(null);
      setSelectedRoom(null);
    },
    onError: (err) => {
      toast.error(err.response?.data?.error || 'Failed to allocate room');
    }
  });

  const handleAllocate = () => {
    if (!selectedStudent || !selectedRoom) return;
    allocateMutation.mutate({ 
      studentId: selectedStudent.student_id, 
      roomId: selectedRoom.room_id 
    });
  };

  const submitReqMutation = useMutation({
    mutationFn: createRoomRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['room-requests'] });
      toast.success('Room request submitted!');
      setReqForm({ preferred_room_id: '', reason: '' });
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to submit request')
  });

  const handleReqMutation = useMutation({
    mutationFn: ({ id, status, roomId }) => updateRoomRequest(id, { status, allocated_room_id: roomId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['room-requests'] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      toast.success('Request updated');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Action failed')
  });

  const roomRequests = reqsData?.data || [];
  const myRequest = myReqData?.data?.[0]; // Get most recent

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-main tracking-tight">Room Allocation</h1>
          <p className="text-sm text-muted mt-1">Assign students to available rooms and managed occupancy.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Step 1: Select Student / Requests - Restricted visibility if not admin */}
        {isAdmin ? (
          <div className="glass-card flex flex-col h-[600px] border-slate-800">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary text-[#0F172A] flex items-center justify-center shadow-lg shadow-primary/20">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Allocation Control</h3>
                  <div className="flex items-center gap-4 mt-1">
                    <button onClick={() => setActiveTab('manual')} className={`text-xs font-bold transition-colors ${activeTab === 'manual' ? 'text-primary' : 'text-slate-500 hover:text-slate-300'}`}>MANUAL</button>
                    <button onClick={() => setActiveTab('requests')} className={`text-xs font-bold relative transition-colors ${activeTab === 'requests' ? 'text-primary' : 'text-slate-500 hover:text-slate-300'}`}>
                      REQUESTS
                      {roomRequests.length > 0 && <span className="absolute -top-1 -right-3 w-2 h-2 bg-rose-500 rounded-full" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            {activeTab === 'manual' ? (
              <>
                <div className="p-4 border-b border-slate-800">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input 
                      type="text" 
                      placeholder="Search by name or roll number..."
                      className="w-full pl-10 pr-4 h-10 rounded-xl bg-slate-900 border border-slate-800 text-sm outline-none focus:ring-2 focus:ring-primary/20 text-white placeholder:text-slate-500"
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                  {studentsLoading ? (
                    <div className="p-4 space-y-3">
                      {[1, 2, 3, 4].map(i => <div key={i} className="h-16 bg-gray-50 rounded-xl animate-pulse" />)}
                    </div>
                  ) : filteredStudents.length === 0 ? (
                    <div className="p-8 text-center text-gray-400 text-sm">No students found</div>
                  ) : (
                    filteredStudents.map(student => (
                      <button
                        key={student.student_id}
                        onClick={() => setSelectedStudent(student)}
                        className={`w-full text-left p-4 rounded-xl transition-all border ${
                          selectedStudent?.student_id === student.student_id
                            ? 'bg-primary text-[#0F172A] border-primary shadow-lg shadow-primary/20'
                            : 'bg-transparent border-transparent hover:bg-slate-800 text-white'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                            selectedStudent?.student_id === student.student_id ? 'bg-[#0F172A] text-primary' : 'bg-primary text-[#0F172A]'
                          }`}>
                            {student.name.charAt(0)}
                          </div>
                          <div>
                            <p className={`text-sm font-bold ${selectedStudent?.student_id === student.student_id ? 'text-[#0F172A]' : 'text-white'}`}>{student.name}</p>
                            <p className={`text-xs ${selectedStudent?.student_id === student.student_id ? 'text-[#0F172A]/70' : 'text-slate-500'}`}>{student.roll_number}</p>
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 overflow-y-auto p-2 space-y-3">
                {roomRequests.length === 0 ? (
                   <div className="p-12 flex flex-col items-center justify-center text-center">
                      <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
                        <CheckCircle2 className="w-8 h-8 text-slate-500" />
                      </div>
                      <p className="text-sm font-bold text-white">No pending requests</p>
                      <p className="text-xs text-slate-500 mt-1">All room allocation requests are handled.</p>
                   </div>
                ) : (
                  roomRequests.map(req => (
                    <div key={req.request_id} className="glass-card p-4 border-slate-800 bg-slate-900/30">
                       <div className="flex items-start justify-between">
                         <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-sm">{req.student_name.charAt(0)}</div>
                            <div>
                               <p className="text-sm font-bold text-white leading-none">{req.student_name}</p>
                               <p className="text-[10px] text-slate-500 mt-1">{req.roll_number}</p>
                            </div>
                         </div>
                         <div className="flex gap-1">
                            <button onClick={() => handleReqMutation.mutate({ id: req.request_id, status: 'rejected' })} className="p-1.5 hover:bg-rose-500/10 text-rose-500 rounded-lg transition-colors"><AlertCircle className="w-4 h-4" /></button>
                            <button onClick={() => {
                               if (!selectedRoom) { toast.error('Select a room first'); return; }
                               handleReqMutation.mutate({ id: req.request_id, status: 'approved', roomId: selectedRoom.room_id });
                            }} className="p-1.5 hover:bg-emerald-500/10 text-emerald-500 rounded-lg transition-colors"><CheckCircle2 className="w-4 h-4" /></button>
                         </div>
                       </div>
                       <div className="mt-3 p-3 rounded-xl bg-slate-900/50 border border-slate-800/50">
                          <p className="text-xs text-slate-400 font-medium leading-relaxed italic">"{req.reason || 'No reason provided'}"</p>
                          {req.preferred_room_num && (
                            <p className="text-[10px] font-bold text-primary uppercase mt-2">Pref: Room {req.preferred_room_num} ({req.preferred_block_name})</p>
                          )}
                       </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="glass-card p-8 border-slate-800 flex flex-col items-center justify-center text-center space-y-6">
             <div className="w-24 h-24 rounded-[2.5rem] bg-violet-600 flex items-center justify-center shadow-2xl shadow-violet-500/20">
               <Home className="w-10 h-10 text-white" />
             </div>
             <div className="space-y-2">
               <h3 className="text-2xl font-black text-white uppercase tracking-tight">Your Residence</h3>
               <p className="text-sm text-slate-400 font-medium">Room Allocation Details</p>
             </div>
             
             {user?.student?.room_id ? (
               <div className="w-full max-w-sm p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                 <div className="flex items-center justify-between">
                   <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Room Number</span>
                   <span className="text-lg font-black text-primary uppercase">{user.student.room_number}</span>
                 </div>
                 <div className="flex items-center justify-between">
                   <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Block</span>
                   <span className="text-sm font-bold text-white">{user.student.block || '—'}</span>
                 </div>
                 <div className="pt-4 border-t border-slate-800 flex flex-col gap-1 items-start">
                    <span className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.2em] mb-2">Amenities & Notes</span>
                    <p className="text-xs text-slate-400 text-left leading-relaxed">
                      Assigned since {new Date(user.student.admitted_on).toLocaleDateString()}. 
                      Please contact warden if you need a room change.
                    </p>
                 </div>
               </div>
              ) : (
                <div className="w-full max-w-sm space-y-4">
                  <div className="p-6 rounded-3xl bg-amber-500/10 border border-amber-500/20">
                    <p className="text-sm text-amber-500 font-bold leading-relaxed">
                      You haven't been allocated a room yet.
                    </p>
                  </div>
                  
                  {myRequest ? (
                     <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-left">
                        <div className="flex items-center justify-between mb-4">
                           <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Your Request</span>
                           <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              myRequest.status === 'pending' ? 'bg-amber-500/10 text-amber-500' : 'bg-rose-500/10 text-rose-500'
                           }`}>{myRequest.status}</span>
                        </div>
                        <p className="text-xs text-white font-medium italic">"{myRequest.reason}"</p>
                        {myRequest.preferred_room_num && <p className="text-[10px] text-primary font-bold mt-2 uppercase">Preferred: Room {myRequest.preferred_room_num}</p>}
                     </div>
                  ) : (
                    <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 text-left">
                      <h4 className="text-sm font-bold text-white">Request Allocation</h4>
                      <div className="space-y-3">
                         <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Preferred Room (Optional)</label>
                            <select 
                              value={reqForm.preferred_room_id} 
                              onChange={(e) => setReqForm({...reqForm, preferred_room_id: e.target.value})}
                              className="w-full h-9 rounded-xl bg-slate-800 border-none text-xs text-white outline-none focus:ring-2 focus:ring-primary/20 px-2"
                            >
                               <option value="">Any Available Room</option>
                               {rooms.map(r => <option key={r.room_id} value={r.room_id}>Room {r.room_number} ({r.block})</option>)}
                            </select>
                         </div>
                         <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Reason / Notes</label>
                            <textarea 
                               value={reqForm.reason}
                               onChange={(e) => setReqForm({...reqForm, reason: e.target.value})}
                               placeholder="e.g. need window side, medical reasons..."
                               className="w-full p-3 rounded-xl bg-slate-800 border-none text-xs text-white outline-none focus:ring-2 focus:ring-primary/20 resize-none h-20"
                            />
                         </div>
                         <button 
                           onClick={() => submitReqMutation.mutate(reqForm)}
                           disabled={submitReqMutation.isPending}
                           className="w-full py-2.5 bg-primary text-[#0F172A] rounded-xl text-xs font-bold hover:bg-amber-400 transition-all disabled:opacity-50"
                         >
                            {submitReqMutation.isPending ? 'Sending...' : 'Submit Request'}
                         </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
          </div>
        )}

        {/* Step 2: Select Room */}
        <div className={`glass-card flex flex-col h-[600px] border-slate-800 ${!isAdmin ? 'lg:col-span-1' : ''}`}>
          <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500 text-white flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Home className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Step 2: Select Room</h3>
                <p className="text-xs text-slate-500 font-medium">{rooms.length} available rooms {selectedStudent && "• AI Scoring Active"}</p>
              </div>
            </div>
          </div>
          <div className="p-4 border-b border-slate-800">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search room number or block..."
                className="w-full pl-10 pr-4 h-10 rounded-xl bg-slate-900 border border-slate-800 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-white placeholder:text-slate-500"
                value={roomSearch}
                onChange={(e) => setRoomSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {roomsLoading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3, 4].map(i => <div key={i} className="h-16 bg-gray-50 rounded-xl animate-pulse" />)}
              </div>
            ) : filteredRooms.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-sm">No available rooms found</div>
            ) : (
              filteredRooms.map(room => (
                <button
                  key={room.room_id}
                  onClick={() => setSelectedRoom(room)}
                  className={`w-full text-left p-4 rounded-xl transition-all border ${
                    selectedRoom?.room_id === room.room_id
                      ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/20'
                      : 'bg-transparent border-transparent hover:bg-slate-800 text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-sm">Room {room.room_number}</div>
                    <div className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${
                      selectedRoom?.room_id === room.room_id ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {room.capacity - room.occupied} beds left
                    </div>
                  </div>
                  <div className={`text-xs mt-1 font-medium ${selectedRoom?.room_id === room.room_id ? 'text-blue-100' : 'text-slate-500'}`}>
                    {room.block} Block • {room.room_type} • Floor {room.floor}
                  </div>
                  {getCompatibility(room) !== null && (
                    <div className={`mt-2 flex items-center gap-1.5 text-[11px] font-bold ${
                      selectedRoom?.room_id === room.room_id ? 'text-white/80' :
                      getCompatibility(room) >= 80 ? 'text-emerald-500' :
                      getCompatibility(room) >= 60 ? 'text-secondary' : 'text-orange-500'
                    }`}>
                      <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                        selectedRoom?.room_id === room.room_id ? 'bg-white' :
                        getCompatibility(room) >= 80 ? 'bg-emerald-500' :
                        getCompatibility(room) >= 60 ? 'bg-secondary' : 'bg-orange-500'
                      }`} />
                      AI Match Score: {getCompatibility(room)}%
                    </div>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Panel - Only for Admins */}
      {isAdmin && (
        <AnimatePresence>
          {(selectedStudent || selectedRoom) && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-4xl px-4 z-40"
            >
              <div className="bg-[#1E293B]/90 rounded-3xl shadow-2xl border border-slate-800 p-8 flex flex-col md:flex-row items-center justify-between gap-8 backdrop-blur-xl">
                <div className="flex-1 flex items-center gap-10 overflow-hidden w-full">
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-2">Selected Student</p>
                    {selectedStudent ? (
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-primary text-[#0F172A] flex items-center justify-center font-bold text-lg shadow-lg shadow-primary/20">
                          {selectedStudent.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-base font-bold text-white truncate">{selectedStudent.name}</p>
                          <p className="text-xs text-slate-400 font-medium truncate">{selectedStudent.roll_number}</p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm italic text-slate-600">Pending selection...</p>
                    )}
                  </div>
                  
                  <div className="hidden md:flex flex-shrink-0 w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 items-center justify-center shadow-lg">
                    <ArrowRight className="w-6 h-6 text-primary" />
                  </div>
 
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-2">Target Room</p>
                    {selectedRoom ? (
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold text-lg shadow-lg shadow-blue-600/20">
                          {selectedRoom.room_number}
                        </div>
                        <div>
                          <p className="text-base font-bold text-white truncate">Room {selectedRoom.room_number}</p>
                          <p className="text-xs text-slate-400 font-medium truncate">{selectedRoom.block} Block • {selectedRoom.room_type}</p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm italic text-slate-600">Pending selection...</p>
                    )}
                  </div>
                </div>
 
                <button
                  onClick={handleAllocate}
                  disabled={!selectedStudent || !selectedRoom || allocateMutation.isPending}
                  className="w-full md:w-auto flex items-center justify-center gap-3 px-10 py-4 bg-primary text-[#0F172A] rounded-2xl hover:bg-amber-400 transition-all font-bold text-base shadow-xl shadow-primary/20 disabled:opacity-50 disabled:shadow-none"
                >
                  {allocateMutation.isPending ? (
                    <div className="w-6 h-6 border-3 border-[#0F172A]/30 border-t-[#0F172A] rounded-full animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-6 h-6" />
                  )}
                  Finalize Allocation
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
};

export default AllocationsPage;
