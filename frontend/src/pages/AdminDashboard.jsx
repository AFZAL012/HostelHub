import React from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Users, DoorOpen, AlertCircle, CalendarRange, IndianRupee, TrendingUp, TrendingDown } from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler } from 'chart.js';
import { Doughnut, Bar, Line } from 'react-chartjs-2';
import { getDashboardOverview, getComplaintCategories, getPaymentSummary } from '../services/dashboardService';

import { useAuth } from '../context/AuthContext';
import StudentDashboard from './StudentDashboard';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler);

const StatCard = ({ icon: Icon, label, value, sub, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: delay * 0.1, duration: 0.4 }}
    whileHover={{ y: -6, boxShadow: '0 15px 30px -5px rgba(0,0,0,0.5)' }}
    className="glass-card p-6 cursor-pointer border-slate-800 hover:border-primary/40 group transition-all duration-300"
  >
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-slate-400 font-medium group-hover:text-primary transition-colors">{label}</p>
        <p className="text-3xl font-bold text-white mt-2 tracking-tight">{value}</p>
        {sub && <p className="text-xs text-slate-500 mt-1 font-medium">{sub}</p>}
      </div>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color} shadow-lg shadow-black/20`}>
        <Icon className="w-6 h-6 text-[#0F172A]" />
      </div>
    </div>
  </motion.div>
);

const AdminDashboard = () => {
  const { user } = useAuth();
  const isAdmin = ['admin', 'warden'].includes(user?.role);

  const { data: overviewData, isLoading: overviewLoading } = useQuery({
    queryKey: ['dashboard-overview'],
    queryFn: () => getDashboardOverview(),
    enabled: isAdmin,
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['complaint-categories'],
    queryFn: () => getComplaintCategories(),
    enabled: isAdmin,
  });

  const { data: paymentData } = useQuery({
    queryKey: ['payment-summary'],
    queryFn: () => getPaymentSummary(),
    enabled: isAdmin,
  });

  const o = overviewData?.data || {};
  const categories = categoriesData?.data || [];
  const paySummary = paymentData?.data || [];

  // Stat cards from backend overview response
  const stats = [
    { icon: Users, label: 'Total Students', value: o.total_students ?? '—', sub: `${o.occupied_beds ?? 0}/${o.total_capacity ?? 0} beds occupied`, color: 'bg-primary' },
    { icon: DoorOpen, label: 'Available Rooms', value: o.available_rooms ?? '—', sub: `${o.occupancy_pct ?? 0}% occupancy`, color: 'bg-primary/20' },
    { icon: AlertCircle, label: 'Open Complaints', value: o.open_complaints ?? '—', sub: `${o.maintenance_rooms ?? 0} rooms in maintenance`, color: 'bg-primary/20' },
    { icon: CalendarRange, label: 'Pending Leaves', value: o.pending_leaves ?? '—', sub: `${o.today_entries ?? 0} in / ${o.today_exits ?? 0} out today`, color: 'bg-primary/20' },
    { icon: IndianRupee, label: 'Monthly Revenue', value: o.revenue_month != null ? `₹${Number(o.revenue_month).toLocaleString()}` : '—', sub: `₹${Number(o.pending_fees || 0).toLocaleString()} pending`, color: 'bg-emerald-500' },
  ];

  // Complaint categories doughnut chart
  const categoryLabels = categories.length > 0 ? categories.map(c => c.category) : ['Plumbing', 'Electrical', 'Internet', 'Cleanliness', 'Furniture', 'Security'];
  const categoryValues = categories.length > 0 ? categories.map(c => c.count) : [25, 18, 30, 12, 8, 7];

  const complaintChartData = {
    labels: categoryLabels,
    datasets: [{
      data: categoryValues,
      backgroundColor: ['#F59E0B', '#3B82F6', '#A855F7', '#EC4899', '#10B981', '#F97316'],
      borderWidth: 0,
      hoverOffset: 12,
    }],
  };

  // Payment summary bar chart
  const payMonths = paySummary.length > 0 ? paySummary.map(p => p.month) : ['2024-01','2024-02','2024-03','2024-04','2024-05','2024-06'];
  const payPaid = paySummary.length > 0 ? paySummary.map(p => p.paid) : [320000, 350000, 380000, 360000, 400000, 420000];
  const payPending = paySummary.length > 0 ? paySummary.map(p => p.pending) : [50000, 40000, 35000, 60000, 30000, 25000];

  const revenueData = {
    labels: payMonths,
    datasets: [
      {
        label: 'Paid (₹)',
        data: payPaid,
        backgroundColor: '#F59E0B',
        borderRadius: 6,
        borderSkipped: false,
      },
      {
        label: 'Pending (₹)',
        data: payPending,
        backgroundColor: '#334155',
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };

  // Occupancy trend (placeholder line chart)
  const occupancyData = {
    labels: payMonths,
    datasets: [{
      label: 'Occupancy %',
      data: paySummary.length > 0 ? payPaid.map((_, i) => Math.min(100, 70 + i * 4)) : [78, 82, 85, 88, 86, 91],
      borderColor: '#F59E0B',
      backgroundColor: 'rgba(245, 158, 11, 0.1)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#F59E0B',
      pointBorderColor: '#0F172A',
      pointBorderWidth: 2,
      pointRadius: 5,
      pointHoverRadius: 8,
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { font: { weight: '500' }, color: '#94A3B8' } },
      y: { grid: { color: 'rgba(148, 163, 184, 0.05)' }, ticks: { font: { weight: '500' }, color: '#94A3B8' } },
    },
  };

  const revenueChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { 
      legend: { 
        position: 'top', 
        align: 'end', 
        labels: { 
          usePointStyle: true, 
          pointStyle: 'circle', 
          padding: 16, 
          font: { size: 11 },
          color: 'rgba(156, 163, 175, 0.8)'
        } 
      } 
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { weight: '500' }, color: '#94A3B8' } },
      y: { grid: { color: 'rgba(148, 163, 184, 0.05)' }, ticks: { font: { weight: '500' }, color: '#94A3B8' } },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { 
      legend: { 
        position: 'bottom', 
        labels: { 
          padding: 16, 
          usePointStyle: true, 
          pointStyle: 'circle', 
          font: { size: 12, weight: '600' },
          color: '#94A3B8'
        } 
      } 
    },
    cutout: '65%',
  };

  if (!isAdmin) {
    return <StudentDashboard />;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-main tracking-tight">Dashboard Overview</h1>
          <p className="text-sm text-muted mt-1">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="h-10 px-5 border border-slate-800 rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all text-sm font-semibold bg-[#111827]">Download Report</button>
          <button className="btn-primary h-10 px-5 rounded-xl text-sm font-bold shadow-lg shadow-primary/20">+ New Allocation</button>
        </div>
      </div>

      {/* Stat Cards */}
      {overviewLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5 animate-pulse">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="glass-card p-6">
              <div className="h-4 bg-gray-100/50 rounded w-20 mb-3" />
              <div className="h-8 bg-gray-100/50 rounded w-16 mb-2" />
              <div className="h-3 bg-gray-100/50 rounded w-24" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
          {stats.map((stat, i) => (
            <StatCard key={i} {...stat} delay={i} />
          ))}
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.4 }} className="lg:col-span-2 glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold text-main">Occupancy Trend</h3>
            <span className="text-xs text-muted">Last 6 months</span>
          </div>
          <div className="h-72">
            <Line data={occupancyData} options={chartOptions} />
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.4 }} className="glass-card p-6">
          <h3 className="text-base font-semibold text-main mb-6">Complaint Categories</h3>
          <div className="h-72">
            <Doughnut data={complaintChartData} options={doughnutOptions} />
          </div>
        </motion.div>
      </div>

      {/* Revenue Chart */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.4 }} className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-base font-semibold text-main">Revenue Overview</h3>
          <span className="text-xs text-muted">Paid vs Pending</span>
        </div>
        <div className="h-72">
          <Bar data={revenueData} options={revenueChartOptions} />
        </div>
      </motion.div>
    </div>
  );
};

export default AdminDashboard;
