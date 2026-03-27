import React from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { 
  TrendingUp, TrendingDown, Users, DoorOpen, IndianRupee, 
  AlertCircle, CalendarRange, Filter, Download, ArrowUpRight,
  ArrowDownRight, MoreHorizontal
} from 'lucide-react';
import { 
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, 
  LineElement, BarElement, ArcElement, Tooltip, Legend, Filler,
  RadialLinearScale
} from 'chart.js';
import { Bar, Line, Doughnut, PolarArea } from 'react-chartjs-2';
import { useAuth } from '../context/AuthContext';
import { 
  getDashboardOverview, getComplaintCategories, getPaymentSummary, 
  getComplaintsTrend, getLeaveAnalytics, getRoomOccupancy 
} from '../services/dashboardService';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, 
  BarElement, ArcElement, Tooltip, Legend, Filler, 
  RadialLinearScale
);

const AnalysisPage = () => {
  const { user } = useAuth();
  const isAdmin = ['admin', 'warden'].includes(user?.role);
  // Queries
  const { data: overview } = useQuery({ queryKey: ['dashboard-overview'], queryFn: getDashboardOverview });
  const { data: trend } = useQuery({ 
    queryKey: ['complaints-trend'], 
    queryFn: () => getComplaintsTrend(14),
    enabled: isAdmin 
  });
  const { data: leaveData } = useQuery({ 
    queryKey: ['leave-analytics'], 
    queryFn: getLeaveAnalytics,
    enabled: isAdmin 
  });
  const { data: occupancy } = useQuery({ 
    queryKey: ['room-occupancy'], 
    queryFn: getRoomOccupancy,
    enabled: isAdmin 
  });
  const { data: paymentSum } = useQuery({ queryKey: ['payment-summary'], queryFn: getPaymentSummary });
  const { data: categories } = useQuery({ queryKey: ['complaint-categories'], queryFn: getComplaintCategories });

  const o = overview?.data || {};
  const t = trend?.data || [];
  const l = leaveData?.data || [];
  const occ = occupancy?.data || [];
  const pay = paymentSum?.data || [];
  const cats = categories?.data || [];

  // Charts Config
  const complaintsLineData = {
    labels: t.map(x => x.date ? x.date.split('-').slice(1).join('/') : ''),
    datasets: [{
      label: 'Complaints',
      data: t.map(x => x.count),
      borderColor: '#F59E0B',
      backgroundColor: 'rgba(245, 158, 11, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 4,
      pointHoverRadius: 6,
      borderWidth: 3,
    }]
  };

  const revenueBarData = {
    labels: pay.map(p => p.month),
    datasets: [
      { label: 'Paid', data: pay.map(p => p.paid), backgroundColor: '#F59E0B', borderRadius: 8 },
      { label: 'Pending', data: pay.map(p => p.pending), backgroundColor: 'rgba(51, 65, 85, 0.8)', borderRadius: 8 }
    ]
  };

  const occupancyDonutData = {
    labels: occ.map(b => b.block),
    datasets: [{
      data: occ.map(b => b.occupied),
      backgroundColor: ['#F59E0B', '#3B82F6', '#22D3EE', '#A855F7', '#EC4899', '#F97316'],
      borderWidth: 2,
      borderColor: '#1E293B',
      hoverOffset: 12
    }]
  };

  const leafPolarData = {
    labels: l.map(x => x.status),
    datasets: [{
      data: l.map(x => x.count),
      backgroundColor: [
        'rgba(245, 158, 11, 0.6)',
        'rgba(59, 130, 246, 0.6)',
        'rgba(245, 158, 11, 0.2)',
        'rgba(239, 68, 68, 0.6)'
      ],
      borderColor: 'rgba(255, 255, 255, 0.1)',
      borderWidth: 1
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { 
      legend: { 
        display: false 
      },
      tooltip: {
        backgroundColor: '#1E293B',
        titleColor: '#F59E0B',
        bodyColor: '#CBD5F5',
        borderColor: '#334155',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 12
      }
    },
    scales: {
      x: { 
        grid: { display: false }, 
        ticks: { color: '#94A3B8', font: { size: 11, weight: '500' } } 
      },
      y: { 
        grid: { color: 'rgba(51, 65, 85, 0.3)' }, 
        beginAtZero: true,
        ticks: { color: '#94A3B8', font: { size: 11, weight: '500' } }
      }
    }
  };

  return (
    <div className="space-y-8 p-0 sm:p-2">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">System Analytics</h1>
          <p className="text-slate-400 mt-1 font-medium italic">Deep dive into hostel performance, occupancy and trends.</p>
        </div>
        {isAdmin && (
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 border border-slate-800 rounded-2xl text-sm font-bold text-slate-400 hover:bg-slate-800 hover:text-white transition-all">
              <Filter className="w-4 h-4" /> Filter
            </button>
            <button className="btn-primary flex items-center gap-2 px-6 py-2.5 rounded-2xl text-sm font-bold shadow-lg shadow-primary/20 transition-all">
              <Download className="w-4 h-4" /> Export Data
            </button>
          </div>
        )}
      </div>

      {/* Metric Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Avg Occupancy', value: `${o.occupancy_pct || 0}%`, icon: DoorOpen, color: 'emerald', trend: '+2.4%' },
          { label: 'Rev. Goal', value: '92%', icon: IndianRupee, color: 'primary', trend: '+5.1%' },
          { label: 'Resolv. Time', value: '18h', icon: AlertCircle, color: 'orange', trend: '-12%' },
          { label: 'Active Students', value: o.total_students || 0, icon: Users, color: 'secondary', trend: '+14' },
        ].map((m, i) => (
          <motion.div
            key={m.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-6 border-slate-800"
          >
            <div className="flex justify-between items-start">
              <div className={`p-3 rounded-2xl ${m.color === 'emerald' ? 'bg-emerald-500 shadow-lg shadow-emerald-500/20' : m.color === 'primary' ? 'bg-primary shadow-lg shadow-primary/20' : m.color === 'orange' ? 'bg-orange-500 shadow-lg shadow-orange-500/20' : 'bg-blue-500 shadow-lg shadow-blue-500/20'} text-[#0F172A]`}>
                <m.icon className="w-6 h-6" />
              </div>
              <div className={`flex items-center gap-1 text-xs font-bold ${m.trend.startsWith('+') ? 'text-emerald-400' : 'text-rose-400'}`}>
                {m.trend} {m.trend.startsWith('+') ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
              </div>
            </div>
            <div className="mt-5">
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">{m.label}</p>
              <h3 className="text-3xl font-extrabold text-white mt-2 tracking-tighter">{m.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue Chart - Admin Only */}
        {isAdmin && (
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-6 min-h-[400px] border-slate-800">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-bold text-white uppercase tracking-wider">Revenue Multi-Trend</h3>
              <div className="p-1 px-3 bg-slate-900 border border-slate-800 rounded-lg text-xs font-bold text-slate-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span> Current Year
              </div>
            </div>
            <div className="h-72 flex items-center justify-center">
              {pay.length > 0 ? (
                <Bar 
                  data={revenueBarData} 
                  options={{
                    ...chartOptions, 
                    plugins: { 
                      ...chartOptions.plugins,
                      legend: { 
                        display: true, 
                        position: 'bottom', 
                        labels: { 
                          usePointStyle: true, 
                          boxWidth: 8, 
                          font: { size: 12, weight: '700' },
                          color: '#94A3B8'
                        }
                      } 
                    }
                  }} 
                />
              ) : (
                <p className="text-gray-400 italic text-sm">No revenue data available</p>
              )}
            </div>
          </motion.div>
        )}

        {/* Complaints Trend */}
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-6 min-h-[400px] border-slate-800">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-white uppercase tracking-wider">Complaint Velocity</h3>
            <button className="text-slate-500 hover:text-primary transition-colors"><MoreHorizontal className="w-5 h-5"/></button>
          </div>
          <div className="h-72 flex items-center justify-center">
            {t.length > 0 ? (
              <Line data={complaintsLineData} options={{...chartOptions, scales: { ...chartOptions.scales, y: { ...chartOptions.scales.y, grid: { color: 'rgba(51, 65, 85, 0.2)' }}}}} />
            ) : (
              <p className="text-gray-400 italic text-sm">No complaint data available</p>
            )}
          </div>
        </motion.div>

        {/* Occupancy Distribution */}
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-6 min-h-[400px] border-slate-800">
          <h3 className="text-lg font-bold text-white uppercase tracking-wider mb-8">Occupancy share by Block</h3>
          <div className="h-72 relative flex items-center justify-center">
             {occ.length > 0 ? (
               <>
                 <Doughnut 
                   data={occupancyDonutData} 
                   options={{
                     responsive: true,
                     maintainAspectRatio: false,
                     cutout: '70%',
                     plugins: { legend: { position: 'bottom', labels: { padding: 20, usePointStyle: true }}}
                   }} 
                 />
                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[60%] text-center pointer-events-none">
                    <p className="text-3xl font-extrabold text-main">{o.occupied_beds || 0}</p>
                    <p className="text-[10px] uppercase tracking-widest font-bold text-muted">Total BEDS</p>
                 </div>
               </>
             ) : (
               <p className="text-gray-400 italic text-sm">No occupancy data available</p>
             )}
          </div>
        </motion.div>

        {/* Leave Requests */}
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-6 min-h-[400px] border-slate-800">
          <h3 className="text-lg font-bold text-white uppercase tracking-wider mb-8">Leave Request status</h3>
          <div className="h-72 flex items-center justify-center">
             {l.length > 0 ? (
               <PolarArea 
                 data={leafPolarData} 
                 options={{
                   responsive: true,
                   maintainAspectRatio: false,
                  scales: { 
                    r: { 
                      grid: { color: 'rgba(51, 65, 85, 0.3)' }, 
                      angleLines: { color: 'rgba(51, 65, 85, 0.3)' }, 
                      ticks: { display: false } 
                    } 
                  },
                  plugins: { 
                    legend: { 
                      position: 'bottom', 
                      labels: { 
                        padding: 24, 
                        usePointStyle: true,
                        color: '#94A3B8',
                        font: { size: 12, weight: '700' }
                      }
                    } 
                  }
                 }} 
               />
             ) : (
               <p className="text-gray-400 italic text-sm">No leave data available</p>
             )}
          </div>
        </motion.div>
      </div>

      {/* Block Performance Table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card overflow-hidden border-slate-800">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
            <h3 className="text-lg font-bold text-white uppercase tracking-wider">Block Performance Index</h3>
            <span className="text-[10px] px-3 py-1 bg-primary/10 text-primary font-black rounded-lg uppercase tracking-[0.1em] border border-primary/20">Live Performance</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#0F172A] border-b border-slate-800">
              <tr>
                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-[0.15em]">Block Name</th>
                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-[0.15em]">Total capacity</th>
                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-[0.15em]">Occupied</th>
                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-[0.15em]">Available</th>
                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-[0.15em]">Fill rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {occ && occ.length > 0 ? occ.map((b) => {
                const fillRate = b.capacity ? Math.round((b.occupied / b.capacity) * 100) : 0;
                return (
                   <tr key={b.block} className="hover:bg-slate-800/30 border-b border-slate-800/50 transition-colors">
                    <td className="px-6 py-5 whitespace-nowrap text-sm font-bold text-white">Block {b.block}</td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-400 font-medium">{b.capacity} beds</td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-400 font-medium">{b.occupied}</td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm text-emerald-400 font-bold">{b.available}</td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-4">
                        <div className="flex-1 min-w-[120px] h-2 bg-slate-800 rounded-full overflow-hidden shadow-inner">
                          <div className={`h-full ${fillRate > 90 ? 'bg-rose-500' : fillRate > 70 ? 'bg-primary' : 'bg-emerald-500'} shadow-lg`} style={{ width: `${fillRate}%` }} />
                        </div>
                        <span className="font-black text-white tabular-nums w-10 text-right">{fillRate}%</span>
                      </div>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-500 italic">No block data available</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default AnalysisPage;
