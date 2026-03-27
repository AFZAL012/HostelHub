import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, Phone, ArrowRight, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'student', roll_number: '' });
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Full name is required';
    if (!form.email) errs.email = 'Email address is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Please enter a valid email';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Minimum 6 characters required';
    if (form.role === 'student' && !form.roll_number.trim()) errs.roll_number = 'Roll number is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    setErrors({});
    try {
      await register(form);
      toast.success('Your HostelHub account is ready!');
      navigate('/', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.error || 'Registration failed. Please check your details.';
      toast.error(msg);
      setErrors({ api: msg });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#0F172A] transition-colors duration-500 font-sans">
      {/* ─── LEFT PANEL (Branding Section) ─── */}
      <div
        className="hidden lg:flex lg:w-[45%] xl:w-[40%] p-12 lg:p-16 flex-col justify-between relative overflow-hidden bg-[#111827] border-r border-[#334155]"
      >
        {/* User-Provided Branding Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="/branding-image.jpg" 
            alt="Branding Visual" 
            className="w-full h-full object-cover opacity-40 grayscale-[0.2]"
          />
          {/* Midnight Gold Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/40 to-transparent" />
        </div>

        {/* Subtle Depth Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-1">
          <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-[#F59E0B] opacity-[0.03] blur-[100px]" />
          <div className="absolute bottom-[-5%] left-[-5%] w-[400px] h-[400px] rounded-full bg-[#3B82F6] opacity-[0.05] blur-[80px]" />
        </div>

        {/* Logo */}
        <div className="relative z-10">
          <div className="w-12 h-12 rounded-xl bg-[#1E293B] flex items-center justify-center border border-[#334155] shadow-xl overflow-hidden group hover:border-[#F59E0B]/50 transition-all">
            <div className="w-6 h-6 rounded-md bg-[#F59E0B] flex items-center justify-center font-bold text-[#0F172A] transform group-hover:rotate-12 transition-transform">H</div>
          </div>
        </div>

        {/* Branding Text */}
        <div className="relative z-10 max-w-sm">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl xl:text-5xl font-bold text-white leading-[1.15] mb-6 tracking-tight"
          >
            Manage Your<br /><span className="text-[#F59E0B]">Hostel Operations</span><br />Effortlessly.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-[#94A3B8] text-lg leading-relaxed font-medium"
          >
            A high-performance platform for room allocation, student records, and seamless billing — all in one place.
          </motion.p>
        </div>

        {/* Trust Text */}
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-[#334155] bg-[#1E293B] flex items-center justify-center text-[10px] text-[#F59E0B] font-bold">
                  {i}
                </div>
              ))}
            </div>
            <p className="text-[#94A3B8] text-sm font-medium tracking-wide">
              Join 5000+ students already using HostelHub
            </p>
          </div>
        </div>
      </div>

      {/* ─── RIGHT PANEL (Register Card Section) ─── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-[#0F172A]">
        {/* Mobile Logo Branding (Shown only on small screens) */}
        <div className="lg:hidden absolute top-8 left-8 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F59E0B] flex items-center justify-center text-[#0F172A] font-bold">H</div>
          <span className="font-bold text-lg tracking-tight text-white">HostelHub</span>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-[420px]"
        >
          {/* Main Card */}
          <div className="bg-[#111827] rounded-3xl p-8 sm:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-[#334155] hover:border-[#F59E0B]/20 transition-all duration-500">
            <div className="mb-8 text-center lg:text-left">
              <h2 className="text-3xl font-bold text-white tracking-tight mb-2">Create Account</h2>
              <p className="text-[#94A3B8] font-medium">Join the most advanced hostel ecosystem</p>
            </div>

            {/* API Error Alert */}
            {errors.api && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-6 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold flex items-center gap-2"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                {errors.api}
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div className="space-y-2">
                <label htmlFor="name" className="block text-sm font-bold text-white tracking-wide">Full Name</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors duration-200">
                    <User className={`w-[18px] h-[18px] ${errors.name ? 'text-red-400' : 'text-[#94A3B8]/50 group-focus-within:text-[#F59E0B]'}`} />
                  </div>
                  <input
                    id="name"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    required
                    className={`w-full h-12 pl-12 pr-4 rounded-xl border bg-[#1E293B] text-white text-[15px] font-medium transition-all duration-200 outline-none placeholder:text-[#94A3B8]/30 ${errors.name
                        ? 'border-red-500/50 focus:border-red-500 focus:ring-4 focus:ring-red-500/10'
                        : 'border-[#334155] focus:border-[#F59E0B] focus:ring-4 focus:ring-[#F59E0B]/10'
                      }`}
                  />
                </div>
                {errors.name && <p className="text-xs text-red-400 font-bold mt-1.5">{errors.name}</p>}
              </div>

              {/* Email Address */}
              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-bold text-white tracking-wide">Email Address</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors duration-200">
                    <Mail className={`w-[18px] h-[18px] ${errors.email ? 'text-red-400' : 'text-[#94A3B8]/50 group-focus-within:text-[#F59E0B]'}`} />
                  </div>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="john@hostelhub.com"
                    required
                    className={`w-full h-12 pl-12 pr-4 rounded-xl border bg-[#1E293B] text-white text-[15px] font-medium transition-all duration-200 outline-none placeholder:text-[#94A3B8]/30 ${errors.email
                        ? 'border-red-500/50 focus:border-red-500 focus:ring-4 focus:ring-red-500/10'
                        : 'border-[#334155] focus:border-[#F59E0B] focus:ring-4 focus:ring-[#F59E0B]/10'
                      }`}
                  />
                </div>
                {errors.email && <p className="text-xs text-red-400 font-bold mt-1.5">{errors.email}</p>}
              </div>

              {/* Phone Number */}
              <div className="space-y-2">
                <label htmlFor="phone" className="block text-sm font-bold text-white tracking-wide">Phone Number</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors duration-200">
                    <Phone className={`w-[18px] h-[18px] ${errors.phone ? 'text-red-400' : 'text-[#94A3B8]/50 group-focus-within:text-[#F59E0B]'}`} />
                  </div>
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 9876543210"
                    className={`w-full h-12 pl-12 pr-4 rounded-xl border bg-[#1E293B] text-white text-[15px] font-medium transition-all duration-200 outline-none placeholder:text-[#94A3B8]/30 ${errors.phone
                        ? 'border-red-500/50 focus:border-red-500 focus:ring-4 focus:ring-red-500/10'
                        : 'border-[#334155] focus:border-[#F59E0B] focus:ring-4 focus:ring-[#F59E0B]/10'
                      }`}
                  />
                </div>
                {errors.phone && <p className="text-xs text-red-400 font-bold mt-1.5">{errors.phone}</p>}
              </div>

              {/* User Role & Roll Number */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="role" className="block text-sm font-bold text-white tracking-wide">User Role</label>
                  <select
                    id="role"
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    className={`w-full h-12 px-4 rounded-xl border bg-[#1E293B] text-white text-[15px] font-medium transition-all duration-200 outline-none border-[#334155] focus:border-[#F59E0B] focus:ring-4 focus:ring-[#F59E0B]/10`}
                  >
                    <option value="student">Student</option>
                    <option value="warden">Warden</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                {form.role === 'student' && (
                  <div className="space-y-2">
                    <label htmlFor="roll_number" className="block text-sm font-bold text-white tracking-wide">Roll Number</label>
                    <input
                      id="roll_number"
                      type="text"
                      name="roll_number"
                      value={form.roll_number}
                      onChange={handleChange}
                      placeholder="CS2024001"
                      required
                      className={`w-full h-12 px-4 rounded-xl border bg-[#1E293B] text-white text-[15px] font-medium transition-all duration-200 outline-none placeholder:text-[#94A3B8]/30 ${errors.roll_number
                          ? 'border-red-500/50 focus:border-red-500 focus:ring-4 focus:ring-red-500/10'
                          : 'border-[#334155] focus:border-[#F59E0B] focus:ring-4 focus:ring-[#F59E0B]/10'
                        }`}
                    />
                    {errors.roll_number && <p className="text-xs text-red-400 font-bold mt-1.5">{errors.roll_number}</p>}
                  </div>
                )}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label htmlFor="password" className="block text-sm font-bold text-white tracking-wide">Password</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors duration-200">
                    <Lock className={`w-[18px] h-[18px] ${errors.password ? 'text-red-400' : 'text-[#94A3B8]/50 group-focus-within:text-[#F59E0B]'}`} />
                  </div>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    required
                    className={`w-full h-12 pl-12 pr-12 rounded-xl border bg-[#1E293B] text-white text-[15px] font-medium transition-all duration-200 outline-none placeholder:text-[#94A3B8]/30 ${errors.password
                        ? 'border-red-500/50 focus:border-red-500 focus:ring-4 focus:ring-red-500/10'
                        : 'border-[#334155] focus:border-[#F59E0B] focus:ring-4 focus:ring-[#F59E0B]/10'
                      }`}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#94A3B8]/50 hover:text-[#F59E0B] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-400 font-bold mt-1.5">{errors.password}</p>}
              </div>

              {/* Submit Button */}
              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98, y: 0 }}
                type="submit"
                disabled={isLoading}
                className="group w-full h-13 rounded-xl bg-[#F59E0B] text-[#0F172A] text-base font-bold flex items-center justify-center gap-2 shadow-lg shadow-[#F59E0B]/20 hover:shadow-xl hover:shadow-[#F59E0B]/30 transition-all duration-300 disabled:opacity-70 disabled:pointer-events-none py-3.5"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-[3px] border-[#0F172A]/30 border-t-[#0F172A] rounded-full animate-spin" />
                    <span>Processing...</span>
                  </div>
                ) : (
                  <>
                    Register Account
                    <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </motion.button>
            </form>
          </div>

          {/* Footer Link */}
          <p className="text-center text-[15px] text-[#94A3B8] font-medium mt-10">
            Already have an account?{' '}
            <Link to="/login" className="text-white hover:text-[#F59E0B] font-extrabold transition-colors decoration-2 underline-offset-4 hover:underline">
              Sign in here
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
