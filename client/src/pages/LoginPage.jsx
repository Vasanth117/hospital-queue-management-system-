import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Stethoscope, 
  ShieldCheck, 
  Mail, 
  Lock, 
  Phone, 
  ArrowRight,
  Activity,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import authService from '../services/authService';

// Helper for Tailwind classes
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const LoginPage = () => {
    const [role, setRole] = useState('patient'); // 'admin', 'doctor', 'patient'
    const [mode, setMode] = useState('login'); // 'login', 'signup'
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [ageGroup, setAgeGroup] = useState('adult');
    const [securityKey, setSecurityKey] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleAuth = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            let response;
            if (mode === 'signup' && role === 'patient') {
                response = await authService.register(name, email, password, role, phone, ageGroup);
            } else {
                // For admin login, verify security key if you want extra security
                if (role === 'admin' && securityKey !== 'ADMIN777') { // Optional: replace with a more secure check or just handle on backend
                    throw new Error('Invalid Admin Security Key');
                }
                response = await authService.login(email, password);
            }

            if (response.success) {
                // Success - Redirect based on role
                localStorage.setItem('name', response.name);
                localStorage.setItem('email', response.email);
                
                const userRole = response.role;
                if (userRole === 'patient') navigate('/patient/dashboard');
                else if (userRole === 'doctor') navigate('/doctor/dashboard');
                else if (userRole === 'admin') navigate('/admin/dashboard');
            } else {
                setError(response.error || 'Authentication Failed');
            }
        } catch (err) {
            setError(err.response?.data?.error || err.message || 'Server connection error');
        } finally {
            setLoading(false);
        }
    };

    const roles = [
        { id: 'patient', label: 'Patient', icon: Users, color: '#2563EB', theme: 'blue' },
        { id: 'doctor', label: 'Doctor', icon: Stethoscope, color: '#10B981', theme: 'green' },
        { id: 'admin', label: 'Admin', icon: ShieldCheck, color: '#6366F1', theme: 'indigo' },
    ];

    const getDynamicContent = () => {
        switch(role) {
            case 'admin': return { title: "Control Hospital Flow Efficiently", subtext: "Master dashboard to manage queues, doctors, and real-time hospital operations." };
            case 'doctor': return { title: "Manage Patients Seamlessly", subtext: "Optimized workspace for doctors to handle consultations and real-time queues." };
            default: return { title: "Your Care Starts Here", subtext: "Smart queue management system for a faster, stress-free healthcare experience." };
        }
    };

    const content = getDynamicContent();

  return (
    <div className="min-h-screen w-full flex bg-[#F9FAFB] overflow-hidden font-outfit">
      {/* LEFT PANEL - BRANDING (Desktop only) */}
      <motion.div 
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className={cn(
          "hidden lg:flex w-1/2 flex-col justify-between p-16 relative overflow-hidden transition-all duration-700",
          role === 'patient' ? "bg-blue-600" : role === 'doctor' ? "bg-emerald-600" : "bg-indigo-600"
        )}
      >
        {/* Animated Background Decorative Elements */}
        <motion.div 
          animate={{ scale: [1, 1.1, 1], rotate: [0, 90, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -top-32 -left-32 w-[30rem] h-[30rem] bg-white/10 rounded-full blur-3xl"
        />
        <motion.div 
          animate={{ y: [0, 50, 0], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 15, repeat: Infinity }}
          className="absolute bottom-0 right-0 w-[40rem] h-[40rem] bg-black/10 rounded-full blur-[100px]"
        />

        {/* Logo Section */}
        <div className="z-10 flex items-center gap-4">
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 10 }}
            className="bg-white p-3 rounded-2xl shadow-2xl flex items-center justify-center"
          >
             <Activity className={cn("w-8 h-8", role === 'patient' ? "text-blue-600" : role === 'doctor' ? "text-emerald-600" : "text-indigo-600")} />
          </motion.div>
          <span className="text-white text-3xl font-extrabold tracking-tight">HEAL QUEUE</span>
        </div>

        {/* Content Section */}
        <div className="z-10 max-w-xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={role}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-white text-5xl font-bold leading-[1.2] mb-6">
                {content.title}
              </h1>
              <p className="text-white/80 text-xl leading-relaxed mb-12">
                {content.subtext}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Dynamic Trust Badges */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-3xl text-white">
              <Calendar className="w-6 h-6 mb-3 text-white/50" />
              <p className="text-sm opacity-60 mb-1">Live Update</p>
              <p className="font-bold text-xl leading-none">Instant Booking</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-3xl text-white">
              <Clock className="w-6 h-6 mb-3 text-white/50" />
              <p className="text-sm opacity-60 mb-1">Average Wait</p>
              <p className="font-bold text-xl leading-none">&lt; 15 Mins</p>
            </div>
          </div>
        </div>

        <div className="z-10 text-white/40 text-sm font-medium">
          © 2026 HEAL QUEUE • Smart Healthcare Experience
        </div>
      </motion.div>

      {/* RIGHT PANEL - AUTH FORM */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 lg:p-20 relative bg-white">
        
        {/* Mobile Header */}
        <div className="lg:hidden absolute top-8 left-8 flex items-center gap-3">
            <Activity className="text-blue-600 w-7 h-7" />
            <span className="text-[#1F2937] text-2xl font-bold tracking-tight">HEAL QUEUE</span>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="w-full max-w-md"
        >
          {/* Header Text */}
          <div className="mb-10 mt-12 lg:mt-0">
            <h2 className="text-4xl font-extrabold text-[#1F2937] mb-3 tracking-tight">
              {mode === 'login' ? 'Welcome Back' : 'Join Heal Queue'}
            </h2>
            <p className="text-gray-500 font-medium">
              {mode === 'login' ? 'Please enter your credentials to continue.' : 'Create your secure account in seconds.'}
            </p>
          </div>

          {/* ROLE SELECTOR (PREMIUM TABS) */}
          <div className="bg-gray-100 p-1.5 rounded-2xl flex gap-1 mb-8 shadow-inner border border-gray-200">
            {roles.map((r) => (
              <button
                key={r.id}
                onClick={() => setRole(r.id)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-xl transition-all duration-400 font-bold text-sm",
                  role === r.id 
                    ? "bg-white text-[#1F2937] shadow-xl scale-[1.02]" 
                    : "text-gray-400 hover:text-gray-600 hover:bg-gray-200/50"
                )}
              >
                <r.icon className={cn("w-4 h-4", role === r.id ? (role === 'patient' ? "text-blue-600" : role === 'doctor' ? "text-emerald-600" : "text-indigo-600") : "grayscale opacity-50")} />
                {r.label}
              </button>
            ))}
          </div>

          {/* THE FORM */}
          <form onSubmit={handleAuth} className="space-y-6">
            <AnimatePresence>
                {error && (
                    <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex items-center gap-3 text-rose-600 text-sm font-bold"
                    >
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        {error}
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${role}-${mode}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-5"
              >
                {/* Name field (Patient Signup only) */}
                {mode === 'signup' && role === 'patient' && (
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center">
                       <Users className="w-5 h-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                    </div>
                    <input 
                      type="text" 
                      placeholder="Your Full Name"
                      value={name}
                      autoFocus
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 pl-14 pr-4 outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-100 transition-all font-medium text-[#1F2937]"
                    />
                  </div>
                )}

                {/* Main Identifier (Email/ID) */}
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center">
                    <Mail className="w-5 h-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                  </div>
                  <input 
                    type="email" 
                    placeholder={role === 'doctor' ? 'Work Email or Doctor ID' : 'Email Address'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 pl-14 pr-4 outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-100 transition-all font-medium text-[#1F2937]"
                  />
                </div>

                {/* Extra Patient Fields */}
                {mode === 'signup' && role === 'patient' && (
                  <>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center">
                        <Phone className="w-5 h-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                      </div>
                      <input 
                        type="tel" 
                        placeholder="Phone Number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 pl-14 pr-4 outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-100 transition-all font-medium text-[#1F2937]"
                      />
                    </div>
                    
                    <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center">
                          <CheckCircle className="w-5 h-5 text-gray-400" />
                        </div>
                        <select 
                            value={ageGroup}
                            onChange={(e) => setAgeGroup(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 pl-14 pr-10 outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-100 transition-all font-medium text-[#1F2937] appearance-none cursor-pointer"
                        >
                            <option value="kid">Kid (0-12 years)</option>
                            <option value="adult">Adult (13-59 years)</option>
                            <option value="senior">Senior Citizen (60+)</option>
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                            <ArrowRight className="w-4 h-4 text-gray-400 rotate-90" />
                        </div>
                    </div>
                  </>
                )}

                {/* Admin Security Key */}
                {role === 'admin' && mode === 'login' && (
                   <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center">
                      <AlertCircle className="w-5 h-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
                    </div>
                    <input 
                      type="password" 
                      placeholder="Admin Security Key"
                      value={securityKey}
                      onChange={(e) => setSecurityKey(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 pl-14 pr-4 outline-none focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition-all font-medium text-[#1F2937]"
                    />
                  </div>
                )}

                {/* Password field */}
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center">
                    <Lock className="w-5 h-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                  </div>
                  <input 
                    type="password" 
                    placeholder="Enter Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 pl-14 pr-4 outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-100 transition-all font-medium text-[#1F2937]"
                  />
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Helper links */}
            <div className="flex items-center justify-between py-1">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input 
                  type="checkbox" 
                  className={cn(
                    "w-5 h-5 rounded-lg border-gray-300 focus:ring-offset-2 transition-all cursor-pointer",
                    role === 'patient' ? "text-blue-600" : role === 'doctor' ? "text-emerald-600" : "text-indigo-600"
                  )} 
                />
                <span className="text-sm font-semibold text-gray-500 group-hover:text-gray-700">Stay Logged In</span>
              </label>
              <button type="button" className="text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors">
                Recover Access?
              </button>
            </div>

            {/* Main CTA */}
            <motion.button 
              disabled={loading}
              whileHover={!loading ? { y: -2, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" } : {}}
              whileTap={!loading ? { scale: 0.98 } : {}}
              className={cn(
                "w-full text-white rounded-3xl py-5 font-bold text-xl transition-all flex items-center justify-center gap-3 shadow-xl",
                loading ? "bg-gray-400 cursor-not-allowed" : (role === 'patient' ? "bg-blue-600 shadow-blue-200" : role === 'doctor' ? "bg-emerald-600 shadow-emerald-200" : "bg-indigo-600 shadow-indigo-200")
              )}
            >
              {loading ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
              ) : (
                  <>
                    {mode === 'login' ? 'Log Into Portal' : 'Create Care Account'}
                    <ArrowRight className="w-5 h-5" />
                  </>
              )}
            </motion.button>
          </form>

          {/* Toggle Login/Signup (Only for Patients) */}
          {role === 'patient' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-10 text-center"
            >
              <p className="text-gray-500 font-medium">
                {mode === 'login' ? "New to Heal Queue?" : "Already have an account?"} {' '}
                <button 
                  onClick={() => setMode(mode === 'login' ? 'signup' : 'login')} 
                  className="text-blue-600 font-extrabold hover:underline underline-offset-4 decoration-2"
                >
                  {mode === 'login' ? 'Sign Up Now' : 'Sign In Here'}
                </button>
              </p>
            </motion.div>
          )}

          {/* Extra Info for Staff */}
          {role !== 'patient' && (
            <div className="mt-10 p-5 bg-gray-50 border border-dashed border-gray-300 rounded-3xl text-center">
               <p className="text-sm text-gray-500 font-medium leading-relaxed">
                 Use your hospital-issued credentials. Contact IT support if you face login issues.
               </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
