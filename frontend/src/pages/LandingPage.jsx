import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Zap, 
  MessageSquare, 
  PieChart, 
  CreditCard, 
  ArrowRight, 
  CheckCircle2, 
  Menu, 
  X,
  LayoutDashboard,
  Smartphone,
  Lock,
  Globe,
  ShieldCheck,
  BarChart3,
  Search,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LandingPage = () => {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const features = [
    {
      title: "Smart Room Allocation",
      description: "Automated bed and room assignment logic tailored for complex hostel layouts.",
      icon: LayoutDashboard,
    },
    {
      title: "QR Security System",
      description: "Secure, contactless entry and exit tracking using encrypted dynamic QR codes.",
      icon: Smartphone,
    },
    {
      title: "Management Hub",
      description: "Streamlined categorization and automated routing of maintenance issues.",
      icon: MessageSquare,
    },
    {
      title: "Leave Automation",
      description: "One-click leave approvals with automated institutional notifications.",
      icon: ShieldCheck,
    },
    {
      title: "Advanced Analytics",
      description: "Deep insights into occupancy trends, revenue, and infrastructure performance.",
      icon: PieChart,
    },
    {
      title: "Digital Payment Suite",
      description: "Integrated gateways for hassle-free fee collection and real-time tracking.",
      icon: CreditCard,
    }
  ];

  const testimonials = [
    {
      name: "Dr. Rajesh Kumar",
      role: "Dean of Student Affairs",
      content: "HostelHub has transformed our administrative overhead. What used to take days now happens in minutes.",
      avatar: "RK"
    },
    {
      name: "Sarah Jenkins",
      role: "Senior Warden",
      content: "The QR entry system provides a level of security we never thought possible. Exceptional performance.",
      avatar: "SJ"
    }
  ];

  return (
    <div className="min-h-screen bg-[#0F172A] font-sans selection:bg-[#F59E0B]/20 selection:text-white">
      {/* 🧭 NAVIGATION */}
      <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${scrolled ? 'bg-[#111827]/80 backdrop-blur-xl border-b border-[#334155] py-3 shadow-2xl' : 'bg-transparent py-5'}`}>
        <div className="max-w-7xl mx-auto px-6 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-10 h-10 bg-[#F59E0B] rounded-xl flex items-center justify-center text-[#0F172A] shadow-lg shadow-[#F59E0B]/20 transition-transform group-hover:scale-110">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">HostelHub</span>
          </div>

          <div className="hidden md:flex items-center gap-10">
            {['Features', 'How it Works', 'Security', 'Contact'].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase().replace(/ /g, '-')}`} 
                className="relative text-[15px] font-semibold text-[#94A3B8] hover:text-[#F59E0B] transition-colors group py-1"
              >
                {item}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#F59E0B] transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-5">
            {user ? (
               <Link to="/dashboard" className="px-6 py-2.5 bg-[#F59E0B] text-[#0F172A] text-[15px] font-bold rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-[#F59E0B]/20">
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-[15px] font-bold text-[#94A3B8] hover:text-white transition-colors px-2">
                  Sign In
                </Link>
                <Link to="/register" className="px-6 py-2.5 bg-[#F59E0B] text-[#0F172A] text-[15px] font-bold rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-[#F59E0B]/20">
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button onClick={() => setMobileMenuOpen(true)} className="md:hidden p-2 text-white hover:bg-white/10 rounded-lg transition-colors">
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </nav>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="fixed inset-0 z-[60] bg-[#0F172A] md:hidden">
            <div className="p-8 flex flex-col h-full">
              <div className="flex items-center justify-between mb-12">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#F59E0B] rounded-xl flex items-center justify-center text-[#0F172A]">
                    <Zap className="w-5 h-5" />
                  </div>
                  <span className="text-xl font-bold text-white">HostelHub</span>
                </div>
                <button onClick={() => setMobileMenuOpen(false)} className="p-2 text-[#94A3B8]"><X className="w-7 h-7" /></button>
              </div>
              <div className="space-y-8 flex-1">
                {['Features', 'How it Works', 'Security', 'Contact'].map((item) => (
                  <a key={item} href={`#${item.toLowerCase().replace(/ /g, '-')}`} onClick={() => setMobileMenuOpen(false)} className="block text-3xl font-bold text-white hover:text-[#F59E0B] transition-colors">{item}</a>
                ))}
              </div>
              <div className="space-y-4 pt-8 border-t border-[#334155]">
                <Link to="/login" className="block w-full text-center py-4 bg-[#111827] border border-[#334155] text-white rounded-2xl font-bold">Sign In</Link>
                <Link to="/register" className="block w-full text-center py-4 bg-[#F59E0B] text-[#0F172A] rounded-2xl font-bold shadow-xl">Get Started</Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🦸 HERO SECTION */}
      <section className="relative pt-32 lg:pt-48 pb-24 px-6 sm:px-8 lg:px-12 overflow-hidden bg-[#0F172A]">
        {/* Subtle Animated Background Elements */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#F59E0B]/5 rounded-full blur-[120px] -z-10 animate-pulse" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#3B82F6]/5 rounded-full blur-[100px] -z-10" />

        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-20">
          <div className="flex-1 text-center lg:text-left">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F59E0B]/10 border border-[#F59E0B]/20 text-[#F59E0B] text-sm font-bold mb-8">
                <Globe className="w-4 h-4" /> 
                <span className="tracking-wide uppercase text-[10px]">Trusted by 50+ Modern Institutions</span>
              </div>
              <h1 className="text-5xl md:text-6xl xl:text-7xl font-extrabold text-white mb-8 leading-[1.05] tracking-tight">
                Manage Your<br /><span className="text-[#F59E0B]">Hostel Operations</span><br />Effortlessly
              </h1>
              <p className="text-lg md:text-xl text-[#94A3B8] max-w-xl mx-auto lg:mx-0 mb-11 leading-relaxed font-medium">
                Streamline your entire hostel ecosystem—from smart allocations to digital payments. Built for scale, designed for administrative precision.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-5">
                <Link to={user ? "/dashboard" : "/register"} className="group w-full sm:w-auto px-10 py-4.5 bg-[#F59E0B] text-[#0F172A] font-bold rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-2xl shadow-[#F59E0B]/20 py-4">
                  {user ? 'View Dashboard' : 'Get Started Free'} <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <button className="w-full sm:w-auto px-10 py-4.5 bg-[#111827] text-white border-2 border-[#334155] font-bold rounded-2xl hover:bg-[#1E293B] transition-all text-center py-4">
                  Request Demo
                </button>
              </div>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2, duration: 0.8 }} className="flex-1 w-full max-w-[650px] relative">
            <div className="absolute inset-0 bg-[#F59E0B]/10 to-transparent blur-[80px] -z-10" />
            <div className="rounded-2xl border border-[#334155] bg-[#111827] p-3 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] overflow-hidden">
              <div className="bg-[#0F172A] rounded-xl overflow-hidden aspect-[4/3] relative group shadow-2xl">
                <img 
                  src="/branding-image.jpg" 
                  alt="Hostel Life Visual" 
                  className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-700" 
                />
                <div className="absolute inset-0 bg-[#0F172A]/20 group-hover:bg-transparent transition-colors" />
                {/* Floating Mockup Element */}
                <div className="absolute top-6 right-6 bg-[#111827]/80 backdrop-blur-md p-5 rounded-2xl shadow-2xl border border-[#334155] hidden sm:block">
                  <div className="w-12 h-1 bg-[#F59E0B] rounded mb-3" />
                  <div className="w-8 h-1 bg-[#3B82F6] rounded" />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="features" className="py-32 bg-[#111827]/30 border-y border-[#334155]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="text-center mb-24">
            <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6 tracking-tight">Engineered for Excellence</h2>
            <p className="text-[#94A3B8] max-w-2xl mx-auto text-lg font-medium">Everything you need to manage thousands of student records and room allocations without breaking a sweat.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {features.map((feature, idx) => (
              <motion.div 
                key={idx} 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="group p-10 rounded-3xl bg-[#111827] border border-[#334155] hover:border-[#F59E0B]/40 hover:shadow-2xl hover:shadow-[#F59E0B]/5 hover:-translate-y-2 transition-all duration-300"
              >
                <div className="w-16 h-16 rounded-2xl bg-[#F59E0B]/5 flex items-center justify-center mb-8 border border-[#334155] transition-colors group-hover:bg-[#F59E0B] group-hover:text-[#0F172A]">
                  <feature.icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4 tracking-tight">{feature.title}</h3>
                <p className="text-[#94A3B8] leading-relaxed font-medium">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-32 bg-[#0F172A]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="flex flex-col lg:flex-row items-end justify-between mb-24 gap-8">
            <div className="max-w-2xl">
              <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6 tracking-tight leading-tight text-center lg:text-left">Simple Setup.<br /><span className="text-[#F59E0B]">Powerful Outcomes.</span></h2>
            </div>
            <p className="text-[#94A3B8] text-lg font-medium max-w-sm mb-2 text-center lg:text-left">Get your campus running on HostelHub in three simple steps.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16 relative">
            {[
              { id: "01", title: "Smart Onboarding", desc: "Batch import student data via secure CSV or live institutional API sync.", icon: Users },
              { id: "02", title: "Define Protocol", desc: "Establish your custom allocation logic and biometric security rules.", icon: ShieldCheck },
              { id: "03", title: "Live Dashboard", desc: "Gain instant visibility into occupancy rates, fee status, and logistics.", icon: BarChart3 }
            ].map((item, idx) => (
              <div key={idx} className="relative group">
                <div className="mb-10 relative">
                  <div className="w-20 h-20 bg-[#111827] border-2 border-[#334155] rounded-3xl flex items-center justify-center relative z-10 shadow-sm group-hover:border-[#F59E0B]/40 transition-colors">
                    <item.icon className="w-8 h-8 text-[#F59E0B]" />
                  </div>
                  <div className="absolute -top-4 -right-2 text-6xl font-black text-[#F59E0B]/5 z-0 select-none">{item.id}</div>
                </div>
                <h3 className="text-2xl font-bold text-white mb-4 tracking-tight">{item.title}</h3>
                <p className="text-[#94A3B8] font-medium leading-relaxed">{item.desc}</p>
                {idx < 2 && (
                  <div className="hidden lg:block absolute top-10 -right-8 w-16 border-t-2 border-dashed border-[#334155]" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 🛡️ SECURITY SECTION */}
      <section id="security" className="py-32 bg-[#111827] relative overflow-hidden border-t border-[#334155]">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#F59E0B]/[0.03] rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-[#3B82F6]/[0.02] rounded-full blur-[80px] translate-y-1/2 -translate-x-1/2" />

        <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[#F59E0B] text-[11px] font-black uppercase tracking-[0.2em] mb-8">
                <ShieldCheck className="w-4 h-4" /> Enterprise-Grade Security
              </div>
              <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-8 tracking-tight leading-tight">
                Your Data Is Locked<br />Behind <span className="text-[#F59E0B]">Bank-Grade</span> Infrastructure.
              </h2>
              <p className="text-[#94A3B8] text-lg font-medium leading-relaxed opacity-80 mb-12">
                HostelHub is built with a security-first architecture. We employ the same encryption standards used by global financial institutions to ensure your student records and institutional data remain private and protected.
              </p>
              
              <div className="space-y-6">
                {[
                  { title: "256-bit AES Encryption", desc: "Military-grade protection for all data at rest and in transit." },
                  { title: "Regular Security Audits", desc: "Third-party penetration testing to ensure zero vulnerabilities." },
                  { title: "MFA Compliance", desc: "Multi-factor authentication for all administrative access points." }
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="mt-1 w-5 h-5 rounded-full bg-white/5 flex items-center justify-center text-[#F59E0B]">
                      <CheckCircle2 className="w-3 h-3" />
                    </div>
                    <div>
                      <h4 className="text-white font-bold text-base mb-1">{item.title}</h4>
                      <p className="text-[#94A3B8] opacity-60 text-sm font-medium">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-[#F59E0B]/5 blur-[100px] -z-10" />
              <div className="rounded-[32px] border border-[#334155] bg-[#0F172A]/50 backdrop-blur-md p-8 sm:p-12 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.6)] relative">
                <div className="grid grid-cols-2 gap-6">
                  {[
                    { label: "Uptime", value: "99.99%", desc: "High availability" },
                    { label: "Latency", value: "<15ms", desc: "Real-time sync" },
                    { label: "Backups", value: "24/7", desc: "Off-site storage" },
                    { label: "SLA", value: "Tier 1", desc: "Enterprise support" }
                  ].map((stat, i) => (
                    <div key={i} className="space-y-2">
                      <p className="text-[#F59E0B] opacity-50 text-[10px] uppercase font-black tracking-widest">{stat.label}</p>
                      <p className="text-3xl font-bold text-white">{stat.value}</p>
                      <p className="text-[#94A3B8] opacity-40 text-[11px] font-medium">{stat.desc}</p>
                    </div>
                  ))}
                </div>
                
                <div className="mt-12 pt-10 border-t border-[#334155] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-white font-bold text-sm">Proactive Monitoring</p>
                      <p className="text-[#94A3B8] opacity-50 text-[11px] font-medium">Automatic threat mitigation active</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-[10px] font-black text-green-400 uppercase tracking-tighter">Secure</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 💬 TESTIMONIALS */}
      <section className="py-32 bg-[#0F172A] border-y border-[#334155]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-8">
              <h2 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">Trusted by<br /><span className="text-[#F59E0B]">Institutional Leaders</span></h2>
              <p className="text-[#94A3B8] text-lg font-medium leading-relaxed">
                We empower university deans and hostel wardens to reclaim their time and focus on student well-being.
              </p>
              <div className="flex items-center gap-6">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-12 h-12 rounded-full border-4 border-[#0F172A] bg-[#1E293B] flex items-center justify-center text-xs text-[#F59E0B] font-bold">
                      {i}
                    </div>
                  ))}
                </div>
                <span className="text-[#94A3B8] font-bold text-sm tracking-wide">Rated 4.9/5 by Administrators</span>
              </div>
            </div>

            <div className="space-y-8">
              {testimonials.map((t, idx) => (
                <motion.div 
                  key={idx} 
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.2 }}
                  className="bg-[#111827] p-8 rounded-3xl border border-[#334155] shadow-2xl"
                >
                  <p className="text-white italic font-medium text-lg leading-relaxed mb-8">"{t.content}"</p>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#1E293B] rounded-full flex items-center justify-center font-bold text-[#F59E0B] text-sm">
                      {t.avatar}
                    </div>
                    <div>
                      <h4 className="font-bold text-white">{t.name}</h4>
                      <p className="text-[#94A3B8] text-xs font-bold uppercase tracking-wider">{t.role}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 💰 CTA SECTION */}
      <section className="py-32 px-6 sm:px-8 bg-[#0F172A]">
        <div className="max-w-6xl mx-auto rounded-[40px] p-12 lg:p-24 bg-[#111827] border border-[#334155] relative overflow-hidden text-center text-white shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#F59E0B]/[0.05] rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#3B82F6]/[0.03] rounded-full blur-[80px] translate-y-1/2 -translate-x-1/2" />
          
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-4xl md:text-6xl font-extrabold mb-10 tracking-tight leading-[1.1]">
              Transform your hostel<br /><span className="text-[#F59E0B]">management today.</span>
            </h2>
            <p className="text-[#94A3B8] text-lg md:text-xl mb-14 max-w-2xl mx-auto font-medium opacity-90 leading-relaxed">
              Start managing students, rooms, and billing in one unified, high-performance platform built for scaling campuses.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link to="/register" className="w-full sm:w-auto px-12 py-5 bg-[#F59E0B] text-[#0F172A] font-extrabold rounded-2xl hover:scale-[1.05] transition-all shadow-2xl py-4 text-center">
                Get Started Free
              </Link>
              <button className="w-full sm:w-auto px-12 py-5 bg-[#1E293B] text-white border border-[#334155] font-extrabold rounded-2xl hover:bg-[#111827] transition-all py-4 text-center">
                Request a Demo
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 🔚 FOOTER */}
      <footer id="contact" className="bg-[#111827] pt-32 pb-16 text-white overflow-hidden border-t border-[#334155]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 relative">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-20 mb-20">
            <div className="space-y-8">
              <div className="flex items-center gap-3">
                <Zap className="w-8 h-8 text-[#F59E0B]" />
                <span className="text-2xl font-bold tracking-tight">HostelHub</span>
              </div>
              <p className="text-[#94A3B8] opacity-70 leading-relaxed font-medium">
                Modernizing institutional logistics with high-performance administrative tools.
              </p>
            </div>

            <div className="space-y-8">
              <h4 className="text-[13px] font-black uppercase tracking-[0.15em] text-[#F59E0B]">PRODUCT</h4>
              <ul className="space-y-5 flex flex-col items-start font-medium text-[15px]">
                <li><a href="#features" className="text-[#94A3B8] hover:text-white transition-colors">Features</a></li>
                <li><a href="#security" className="text-[#94A3B8] hover:text-white transition-colors">Security</a></li>
                <li><a href="mailto:support@hostelhub.com" className="text-[#F59E0B] font-bold hover:brightness-110 transition-all">Enterprise</a></li>
                <li><a href="#" className="text-[#94A3B8] hover:text-white transition-colors">Changelog</a></li>
              </ul>
            </div>

            <div className="space-y-8">
              <h4 className="text-[13px] font-black uppercase tracking-[0.15em] text-[#F59E0B]">DASHBOARD</h4>
              <ul className="space-y-5 flex flex-col items-start font-medium text-[15px]">
                <li><Link to="/login" className="text-[#94A3B8] hover:text-white transition-colors">Admin Portal</Link></li>
                <li><Link to="/login" className="text-[#94A3B8] hover:text-white transition-colors">Student Login</Link></li>
                <li><Link to="/login" className="text-[#94A3B8] hover:text-white transition-colors">Warden Access</Link></li>
                <li><Link to="/login" className="text-[#94A3B8] hover:text-white transition-colors">Staff Sync</Link></li>
              </ul>
            </div>

            <div className="space-y-8">
              <h4 className="text-[13px] font-black uppercase tracking-[0.15em] text-[#F59E0B]">CONTACT</h4>
              <p className="text-[#94A3B8] font-medium leading-relaxed max-w-[240px]">Have questions? Reach out to our dedicated support team any time.</p>
              <a href="mailto:support@hostelhub.com" className="block text-white font-bold text-[15px] mt-4 hover:underline">
                support@hostelhub.com
              </a>
            </div>
          </div>
          
          <div className="pt-12 border-t border-[#334155] flex flex-col md:flex-row items-center justify-between gap-6">
            <p className="text-[#94A3B8] opacity-50 text-[13px] font-medium">
              © 2026 HostelHub Enterprise. Developed for Smart Campuses.
            </p>
            <div className="flex gap-10">
              <a href="#" className="text-[#94A3B8] opacity-50 hover:opacity-100 text-[13px] font-medium transition-all">Privacy</a>
              <a href="#" className="text-[#94A3B8] opacity-50 hover:opacity-100 text-[13px] font-medium transition-all">Security</a>
              <a href="#" className="text-[#94A3B8] opacity-50 hover:opacity-100 text-[13px] font-medium transition-all">Terms</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;

