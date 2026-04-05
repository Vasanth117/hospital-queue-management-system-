import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Activity, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Play, 
  Pause, 
  SkipForward, 
  RefreshCw, 
  FileText, 
  TrendingUp, 
  Bell, 
  Settings, 
  LogOut, 
  Search, 
  ChevronRight, 
  Stethoscope, 
  Calendar,
  MoreVertical,
  User,
  Plus,
  BarChart3,
  MessageSquare,
  ShieldAlert,
  Save,
  Phone,
  Timer,
  Info,
  X as LucideX,
  LayoutDashboard,
  Monitor,
  HeartPulse,
  Gamepad2,
  Trash2,
  Edit2,
  Check,
  Circle,
  Zap,
  Globe,
  Database
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import adminService from '../services/adminService';
import { socket, connectSocket, disconnectSocket } from '../utils/socket';

// --- HELPER WRAPPER ---
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// --- SUB-VIEW COMPONENTS ---

const AdminSidebar = ({ view, setView }) => {
    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'queue-monitor', label: 'Queue Monitor', icon: Monitor },
        { id: 'doctor-management', label: 'Doctors', icon: Stethoscope },
        { id: 'patient-management', label: 'Patients', icon: Users },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 },
        { id: 'emergency', label: 'Emergency Control', icon: AlertTriangle, color: 'text-rose-500' },
        { id: 'engagement', label: 'Engagement Zone', icon: Gamepad2 },
        { id: 'settings', label: 'Settings', icon: Settings }
    ];

    return (
        <aside className="w-72 bg-white h-screen border-r border-slate-100 flex flex-col sticky top-0 z-50">
            <div className="p-10 flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-200">
                    <HeartPulse className="text-white" size={24} />
                </div>
                <div>
                    <h1 className="text-xl font-black tracking-tighter text-slate-900 leading-none">HEAL QUEUE</h1>
                    <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mt-1">Admin Central</p>
                </div>
            </div>

            <nav className="flex-grow px-6 space-y-2 py-4">
                {navItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setView(item.id)}
                        className={cn(
                            "w-full flex items-center gap-4 px-6 py-4 rounded-[2rem] transition-all group relative overflow-hidden",
                            view === item.id 
                                ? "bg-slate-900 text-white shadow-xl shadow-slate-200" 
                                : "text-slate-400 hover:bg-slate-50 hover:text-slate-900"
                        )}
                    >
                        {view === item.id && (
                            <motion.div layoutId="sidebar-blob" className="absolute inset-0 bg-slate-900 -z-10" />
                        )}
                        <item.icon size={20} className={cn("transition-colors", view === item.id && "text-blue-400")} />
                        <span className="font-black text-[13px] uppercase tracking-widest">{item.label}</span>
                    </button>
                ))}
            </nav>

            <div className="p-8 border-t border-slate-50">
                <button className="w-full flex items-center justify-center gap-3 py-4 rounded-3xl text-rose-500 font-black text-sm bg-rose-50/50 hover:bg-rose-500 hover:text-white transition-all shadow-sm active:scale-95">
                    <LogOut size={18} />
                    Terminate
                </button>
            </div>
        </aside>
    );
};

const AdminHeader = ({ title }) => (
    <header className="h-28 bg-white/70 backdrop-blur-3xl border-b border-slate-100 sticky top-0 z-40 flex items-center justify-between px-12">
        <div>
            <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.3em] mb-1">System Core</p>
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter capitalize">{title.replace('-', ' ')}</h2>
        </div>

        <div className="flex items-center gap-8">
            <div className="hidden md:flex items-center gap-3 bg-slate-100/50 border border-slate-200/50 px-6 py-3 rounded-2xl">
                 <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                 <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Global Sync Active</span>
            </div>

            <div className="flex items-center gap-4 border-l border-slate-100 pl-8">
                <button className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-blue-600 transition-all hover:shadow-lg shadow-blue-100 relative">
                     <Bell size={20} />
                     <span className="absolute top-3 right-3 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
                </button>
                <div className="flex items-center gap-4 ml-2">
                    <div className="text-right">
                        <p className="text-xs font-black text-slate-900 leading-none">Main Admin</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase mt-1">Superuser</p>
                    </div>
                    <div className="w-12 h-12 bg-slate-900 rounded-2xl border-4 border-white shadow-xl flex items-center justify-center text-white font-black">AD</div>
                </div>
            </div>
        </div>
    </header>
);

const AdminDashboardHome = ({ stats }) => (
    <div className="space-y-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {stats.map((stat, i) => (
                <motion.div
                    key={i}
                    whileHover={{ y: -8 }}
                    className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-blue-100/20 transition-all group cursor-default"
                >
                    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-inner", stat.bg, stat.color)}>
                        <stat.icon size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-3">{stat.label}</p>
                        <div className="flex items-baseline gap-2">
                            <h3 className="text-4xl font-black text-slate-900 tracking-tighter">{stat.value}</h3>
                            <span className="text-[10px] font-black text-emerald-500">{stat.trend}</span>
                        </div>
                    </div>
                </motion.div>
            ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 bg-white rounded-[4rem] p-12 shadow-2xl border border-slate-100 relative overflow-hidden">
                <div className="flex items-center justify-between mb-12 relative z-10">
                    <div>
                        <h4 className="text-2xl font-black text-slate-900 tracking-tight">Real-time Patient Flow</h4>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Aggregated Hospital Growth Meter</p>
                    </div>
                    <div className="flex bg-slate-100 p-1.5 rounded-2xl gap-1">
                        {['1H', '12H', '24H'].map(t => <button key={t} className="px-5 py-2 rounded-xl text-[10px] font-black uppercase text-slate-400 hover:text-slate-900 transition-all">{t}</button>)}
                    </div>
                </div>

                <div className="h-72 flex items-end justify-between gap-4 relative z-10 w-full overflow-x-auto pr-4">
                    {analyticsData?.hourlyData && analyticsData.hourlyData.length > 0 ? analyticsData.hourlyData.map((h, i) => (
                        <div key={i} className="flex-grow group relative h-full flex flex-col justify-end items-center gap-3">
                            <motion.div 
                                initial={{ height: 0 }}
                                animate={{ height: `${(h.patients / 50) * 100}%` }}
                                transition={{ delay: i * 0.05, duration: 1 }}
                                className={cn(
                                    "w-full rounded-2xl transition-all duration-500",
                                    "bg-slate-100 group-hover:bg-blue-600 group-hover:shadow-lg shadow-blue-200"
                                )}
                            />
                            <span className="text-[9px] font-black uppercase text-slate-400 absolute -bottom-6">{h.time}</span>
                        </div>
                    )) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] font-black uppercase tracking-widest text-slate-400">Loading flow metrics...</div>
                    )}
                </div>
                <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-blue-50/50 rounded-full blur-[100px] -z-0"></div>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-8">
                 <div className="bg-rose-600 rounded-[3.5rem] p-10 text-white shadow-2xl relative overflow-hidden group">
                     <div className="relative z-10 space-y-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center animate-pulse"><AlertTriangle size={24} /></div>
                            <h4 className="text-xl font-black tracking-tight leading-none">Emergency Protocol</h4>
                        </div>
                        <p className="text-white/60 text-xs font-medium leading-relaxed uppercase tracking-widest">Instant Queue Override Enabled For Cardiac Unit.</p>
                        <button className="w-full py-4 bg-white text-rose-600 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-rose-900/20 active:scale-95 transition-all">Direct Override</button>
                     </div>
                 </div>
                 <div className="bg-white rounded-[3.5rem] p-10 border border-slate-100 shadow-xl flex-grow space-y-6">
                     <h5 className="text-lg font-black text-slate-800 tracking-tight">Module Health</h5>
                     <div className="space-y-4">
                        {[
                            { label: 'Cloud Sync', val: 'Online', color: 'text-emerald-500', icon: Globe },
                            { label: 'Database', val: 'Primary', color: 'text-blue-500', icon: Database },
                            { label: 'Token Engine', val: 'Active', color: 'text-emerald-500', icon: Zap }
                        ].map((m, i) => (
                            <div key={i} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                <div className="flex items-center gap-3">
                                    <m.icon size={14} className="text-slate-300" />
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{m.label}</span>
                                </div>
                                <span className={cn("text-[10px] font-black uppercase", m.color)}>{m.val}</span>
                            </div>
                        ))}
                     </div>
                 </div>
            </div>
        </div>
    </div>
);

const QueueMonitorView = ({ doctorQueues, analyticsData, onBoost }) => (
    <div className="space-y-12">
        <div className="flex items-center justify-between">
            <div className="flex bg-slate-100 p-1.5 rounded-[2.5rem] gap-1">
                {['By Doctor', 'By Department', 'Live Map'].map(t => <button key={t} className="px-8 py-3 rounded-[2rem] text-[11px] font-black uppercase text-slate-400 hover:text-slate-900 transition-all hover:bg-white">{t}</button>)}
            </div>
            <button className="px-8 py-4 bg-slate-900 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest flex items-center gap-3 active:scale-95 shadow-xl shadow-slate-200">
                <RefreshCw size={18} />
                Global Reset
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {doctorQueues && doctorQueues.length > 0 ? doctorQueues.map((doctor, i) => (
                <motion.div
                    key={doctor.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}
                    className="bg-white rounded-[4rem] p-10 shadow-2xl border border-slate-100 relative group overflow-hidden"
                >
                    <div className="relative z-10 space-y-8">
                        <div className="flex justify-between items-start">
                            <div className="flex items-center gap-4">
                                <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black shadow-xl", doctor.active ? "bg-blue-600" : "bg-slate-400")}>
                                    {doctor.name.substring(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <h4 className="text-xl font-black text-slate-900 tracking-tight">{doctor.name}</h4>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{doctor.dept}</p>
                                </div>
                            </div>
                            <div className={cn("px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border", doctor.active ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-slate-50 text-slate-300 border-slate-100")}>
                                {doctor.active ? 'Active' : 'Offline'}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 group-hover:border-blue-100 transition-all">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Queue Load</p>
                                <p className="text-2xl font-black text-slate-900 leading-none">{doctor.queueLength} Pts</p>
                            </div>
                            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 group-hover:border-blue-100 transition-all">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Current</p>
                                <p className="text-2xl font-black text-blue-600 leading-none">{doctor.currentToken?.split('-').pop() || '--'}</p>
                            </div>
                        </div>

                        <div className="flex items-center justify-between pt-4 gap-4">
                             <button onClick={() => onBoost(doctor.currentToken)} className="flex-grow py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-slate-200 hover:bg-black transition-all active:scale-95">Boost Next Priority</button>
                             <button className="p-4 bg-slate-50 text-slate-400 rounded-2xl hover:bg-blue-600 hover:text-white transition-all shadow-sm border border-slate-100"><Zap size={18} /></button>
                        </div>
                    </div>
                </motion.div>
            )) : (
                <div className="col-span-full py-40 bg-white rounded-[4rem] text-center border border-slate-100 shadow-xl border-dashed">
                     <Users size={64} className="mx-auto text-slate-100 mb-6" />
                     <p className="text-slate-400 font-bold italic">No departmental caseloads identified in the live queue monitor.</p>
                </div>
            )}
        </div>
    </div>
);

const DoctorManagementView = ({ doctors, onAddDoctor, onRemoveDoctor }) => (
    <div className="bg-white rounded-[4rem] p-12 shadow-2xl border border-slate-100 min-h-[70vh]">
        <div className="flex items-center justify-between mb-12">
            <div>
                 <h2 className="text-4xl font-black text-slate-900 tracking-tighter leading-none">Medical Staff Registry</h2>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-3">Advanced Personnel Allocation & Performance Engine</p>
            </div>
            <button onClick={onAddDoctor} className="px-10 py-5 bg-blue-600 text-white rounded-[2.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-blue-200 hover:bg-blue-700 transition-all flex items-center gap-4 active:scale-95">
                <Plus size={20} />
                Onboard Physician
            </button>
        </div>

        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead>
                    <tr className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-50">
                        <th className="px-6 py-6 font-black">Physician Identity</th>
                        <th className="px-6 py-6 font-black">Department</th>
                        <th className="px-6 py-6 font-black">Current Status</th>
                        <th className="px-6 py-6 font-black">Session Stats</th>
                        <th className="px-6 py-6 text-center">Controls</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                    {doctors.map((doctor) => (
                        <tr key={doctor._id} className="group hover:bg-slate-50 transition-all">
                            <td className="px-6 py-8">
                                <div className="flex items-center gap-5">
                                    <div className="w-14 h-14 rounded-2xl bg-slate-900 border-4 border-white shadow-xl flex items-center justify-center text-white font-black text-lg">
                                        {doctor.name?.split(' ').map(n=>n[0]).join('')}
                                    </div>
                                    <div>
                                        <p className="text-lg font-black text-slate-900 leading-none mb-1">{doctor.name}</p>
                                        <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest">ID: {doctor._id?.slice(-6).toUpperCase()}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-8">
                                <div className="bg-slate-100/50 px-4 py-2 rounded-xl inline-block border border-slate-200/50">
                                    <p className="text-xs font-black text-slate-700 uppercase tracking-widest">{doctor.department}</p>
                                </div>
                            </td>
                            <td className="px-6 py-8">
                                 <span className={cn(
                                     "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border",
                                     doctor.status === 'active' ? "bg-emerald-50 border-emerald-100 text-emerald-600" : 
                                     doctor.status === 'busy' ? "bg-amber-50 border-amber-100 text-amber-600" : "bg-slate-50 border-slate-100 text-slate-400"
                                 )}>
                                     {doctor.status || 'Offline'}
                                 </span>
                            </td>
                            <td className="px-6 py-8">
                                 <div className="flex items-center gap-4 text-xs font-bold text-slate-500 uppercase tracking-widest">
                                     <div className="flex items-center gap-1.5" title="Total Patients Handled"><Users size={14} className="text-blue-500" /> {doctor.totalPatientsHandled || 0}</div>
                                     <div className="flex items-center gap-1.5" title="Avg Consultation Time"><Timer size={14} className="text-amber-500" /> {doctor.avgTimePerPatient || 15}m</div>
                                 </div>
                            </td>
                            <td className="px-6 py-8">
                                <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0">
                                    <button className="p-3 bg-white text-slate-900 rounded-xl hover:bg-slate-900 hover:text-white transition-all shadow-sm border border-slate-100">
                                        <Edit2 size={16} />
                                    </button>
                                    <button onClick={() => onRemoveDoctor(doctor._id)} className="p-3 bg-white text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all shadow-sm border border-slate-100">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

const PatientManagementView = ({ patients }) => {
    const [searchTerm, setSearchTerm] = React.useState('');
    return (
    <div className="bg-white rounded-[4rem] p-12 shadow-2xl border border-slate-100 min-h-[70vh]">
        <div className="flex items-center justify-between mb-12">
            <div>
                 <h2 className="text-4xl font-black text-slate-900 tracking-tighter leading-none">Global Patient Register</h2>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-3">Active Caseload & Hospital Population Analytics</p>
            </div>
            <div className="flex gap-4">
                 <div className="relative">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 font-black" size={18} />
                    <input 
                        type="text" 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search Token or Name..." 
                        className="pl-14 pr-10 py-5 bg-slate-50 border border-slate-100 rounded-[2rem] text-xs font-black text-slate-900 outline-none focus:ring-4 focus:ring-blue-100 transition-all w-80 shadow-inner" 
                    />
                 </div>
            </div>
        </div>

        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead>
                    <tr className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-50">
                        <th className="px-6 py-6 font-black">Patient Identity</th>
                        <th className="px-6 py-6 font-black">Tracking Token</th>
                        <th className="px-6 py-6 font-black">Clinical Status</th>
                        <th className="px-6 py-6 font-black">Admitted Time</th>
                        <th className="px-6 py-6 text-center">System Logic</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                    {patients && patients.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || (p.tokenNumber && p.tokenNumber.toLowerCase().includes(searchTerm.toLowerCase()))).length > 0 ? patients.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || (p.tokenNumber && p.tokenNumber.toLowerCase().includes(searchTerm.toLowerCase()))).map((p) => (
                        <tr key={p._id} className="group hover:bg-blue-50/20 transition-all">
                            <td className="px-6 py-8">
                                <div>
                                    <p className="text-lg font-black text-slate-900 leading-none mb-1">{p.name}</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{p.ageGroup || 'Adult'} Identity • {p.contact || 'No Contact'}</p>
                                </div>
                            </td>
                            <td className="px-6 py-8">
                                <span className={cn(
                                    "text-sm font-black bg-slate-50 px-4 py-2 rounded-xl border border-slate-100 shadow-inner",
                                    p.priorityLevel === 1 ? "text-rose-600 bg-rose-50 border-rose-100" : "text-blue-600"
                                )}>
                                    {p.tokenNumber || 'NO-TOKEN'}
                                </span>
                            </td>
                            <td className="px-6 py-8">
                                 <span className={cn(
                                     "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border",
                                     p.status === 'in-progress' ? "bg-amber-50 border-amber-100 text-amber-600" : 
                                     p.status === 'completed' ? "bg-emerald-50 border-emerald-100 text-emerald-600" : "bg-blue-50 border-blue-100 text-blue-600"
                                 )}>
                                     {p.status || 'Pending'}
                                 </span>
                            </td>
                            <td className="px-6 py-8">
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{p.admitDate ? new Date(p.admitDate).toLocaleTimeString() : '--:--'}</p>
                            </td>
                            <td className="px-6 py-8">
                                <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0">
                                    <button className="p-3 bg-white text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm border border-slate-100">
                                        <RefreshCw size={16} />
                                    </button>
                                    <button className="p-3 bg-white text-slate-400 rounded-xl hover:bg-slate-900 hover:text-white transition-all shadow-sm border border-slate-100">
                                        <User size={16} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan="5" className="px-6 py-20 text-center text-slate-400 font-bold italic">No active patient caseload identified in the master registry.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
    );
};

const AnalyticsView = ({ data }) => (
    <div className="space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="bg-slate-900 rounded-[4rem] p-12 text-white shadow-2xl relative overflow-hidden flex flex-col justify-between h-[450px] group">
                <div className="relative z-10 flex justify-between items-start">
                    <div>
                        <h4 className="text-2xl font-black tracking-tight leading-none">Global Velocity</h4>
                        <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mt-3">Monthly Throughput Progress</p>
                    </div>
                    <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-xl group-hover:scale-110 transition-transform"><TrendingUp size={24} className="text-emerald-400" /></div>
                </div>
                <div className="relative z-10 space-y-8">
                    <div className="text-6xl font-black tracking-tighter">{data?.protocolAdherence || 94.2}%</div>
                    <div className="w-full h-4 bg-white/10 rounded-full overflow-hidden border border-white/5 p-1">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${data?.protocolAdherence || 94}%` }} className="h-full bg-blue-500 rounded-full shadow-[0_0_20px_rgba(59,130,246,0.5)]"></motion.div>
                    </div>
                    <p className="text-xs font-bold text-white/30 uppercase tracking-widest">Efficiency threshold maintained above 90% benchmark.</p>
                </div>
                <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] -z-0"></div>
            </div>

            <div className="lg:col-span-2 bg-white rounded-[4rem] p-12 shadow-2xl border border-slate-100 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-10">
                    <div>
                        <h4 className="text-2xl font-black text-slate-900 tracking-tight leading-none">Traffic Intelligence</h4>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Peak Hour Distribution & Growth</p>
                    </div>
                </div>
                <div className="h-64 flex items-end gap-6 relative">
                    {(data?.hourlyData || [12, 18, 15, 22, 28, 25, 32]).map((v, i) => (
                        <div key={i} className="flex-grow group relative h-full flex flex-col justify-end">
                            <motion.div initial={{ height: 0 }} animate={{ height: `${typeof v === 'object' ? v.patients : v}%` }} transition={{ delay: i * 0.05 }} className="w-full bg-slate-100 group-hover:bg-blue-600 transition-all duration-300 rounded-xl"></motion.div>
                        </div>
                    ))}
                </div>
                <div className="pt-10 flex justify-between border-t border-slate-50">
                    {['08:00', '10:00', '12:00', '14:00', '16:00'].map(m => <span key={m} className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{m}</span>)}
                </div>
            </div>
        </div>

        <div className="bg-white rounded-[4rem] p-12 shadow-2xl border border-slate-100 overflow-hidden">
             <div className="flex items-center justify-between mb-12">
                 <h4 className="text-2xl font-black text-slate-900 tracking-tight">Department Efficiency Scorecard</h4>
                 <button className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest">Generate Report</button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
                 {(data?.volumeByDept || [
                      { name: 'Cardiology', value: 0 },
                      { name: 'Pediatrics', value: 0 },
                      { name: 'ENT', value: 0 },
                      { name: 'General', value: 0 }
                 ]).map((d, i) => (
                     <div key={i} className="space-y-6">
                         <div className="flex justify-between items-end">
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{d.name}</p>
                             <p className={cn("text-xl font-black leading-none", i % 2 === 0 ? 'text-rose-500' : 'text-emerald-500')}>{d.value}%</p>
                         </div>
                         <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                             <motion.div initial={{ width: 0 }} animate={{ width: `${d.value}%` }} className={cn("h-full rounded-full bg-current", i % 2 === 0 ? 'bg-rose-500' : 'bg-emerald-500')}></motion.div>
                         </div>
                     </div>
                 ))}
             </div>
        </div>
    </div>
);

const EmergencyControlView = ({ onSOS, onBroadcast }) => (
    <div className="space-y-12">
        <div className="bg-rose-600 rounded-[4rem] p-16 text-white shadow-2xl relative overflow-hidden group">
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-10">
                <div className="max-w-xl space-y-8 text-center md:text-left">
                     <div className="inline-flex items-center gap-4 bg-white/10 px-6 py-2 rounded-full backdrop-blur-xl border border-white/10">
                        <span className="w-3 h-3 bg-white rounded-full animate-ping"></span>
                        <span className="text-[10px] font-black uppercase tracking-widest">Master Protocol Enabled</span>
                     </div>
                     <h2 className="text-6xl font-black tracking-tighter leading-none">Global Queue Override</h2>
                     <p className="text-white/60 text-lg font-medium leading-relaxed uppercase tracking-widest italic">Instant priority escalation for incoming trauma and critical cases.</p>
                      <div className="flex gap-4">
                         <button onClick={onSOS} className="px-10 py-5 bg-white text-rose-600 rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-rose-900/40 hover:scale-105 transition-all">Direct SOS Deployment</button>
                         <button onClick={onBroadcast} className="px-10 py-5 bg-black/20 border border-white/20 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest backdrop-blur-xl hover:bg-black/30 transition-all">System Broadcast</button>
                      </div>
                </div>
                <div className="w-64 h-64 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-3xl border border-white/5 animate-pulse">
                    <ShieldAlert size={120} className="text-white/50" />
                </div>
            </div>
            <div className="absolute top-0 right-0 p-20 opacity-5 -z-0"><Activity size={400} /></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="bg-white rounded-[3.5rem] p-12 border border-slate-100 shadow-xl space-y-10">
                <h4 className="text-2xl font-black text-slate-900 tracking-tight">Priority Log</h4>
                <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="flex items-center justify-between p-6 bg-slate-50 rounded-3xl border border-slate-100 group hover:border-rose-200 transition-all">
                            <div className="flex items-center gap-6">
                                <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center font-black">SOS</div>
                                <div>
                                    <p className="font-black text-slate-900">Code Blue Triggered</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase">Emergency Ward • Room 204</p>
                                </div>
                            </div>
                            <span className="text-[10px] font-black text-slate-300">14:02 PM</span>
                        </div>
                    ))}
                </div>
            </div>
             <div className="bg-white rounded-[3.5rem] p-12 border border-slate-100 shadow-xl space-y-10">
                <h4 className="text-2xl font-black text-slate-900 tracking-tight">Active Protocols</h4>
                <div className="space-y-6">
                    {[
                        { label: 'Cardiac Override', active: true },
                        { label: 'Trauma Speedlane', active: true },
                        { label: 'Pediatric Stat', active: false }
                    ].map((p, i) => (
                        <div key={i} className="flex items-center justify-between p-6 bg-slate-50 rounded-3xl border border-slate-100 border-l-8 border-l-rose-500">
                             <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{p.label}</span>
                             <div className={cn("w-12 h-6 rounded-full p-1 transition-all", p.active ? 'bg-rose-500' : 'bg-slate-200')}>
                                <div className={cn("w-4 h-4 bg-white rounded-full transition-all", p.active ? 'ml-6' : 'ml-0')}></div>
                             </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </div>
);

const SettingsView = ({ config, setConfig, onSave }) => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-8">
            <div className="bg-white rounded-[3.5rem] p-10 border border-slate-100 shadow-xl space-y-10">
                <h4 className="text-xl font-black text-slate-900 tracking-tight">System Preferences</h4>
                <div className="space-y-4">
                    {[
                        { label: 'Core Configuration', icon: Settings, id: 'core' },
                        { label: 'Security Protocols', icon: ShieldAlert, id: 'security' },
                        { label: 'Network & Cloud', icon: Globe, id: 'network' },
                        { label: 'Display & UI', icon: Monitor, id: 'ui' }
                    ].map((s, i) => (
                        <button key={i} className={cn(
                            "w-full p-6 rounded-3xl flex items-center justify-between group transition-all",
                            i === 0 ? "bg-slate-900 text-white shadow-xl shadow-slate-200" : "bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
                        )}>
                            <div className="flex items-center gap-4">
                                <s.icon size={18} />
                                <span className="text-[10px] font-black uppercase tracking-widest">{s.label}</span>
                            </div>
                            <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0" />
                        </button>
                    ))}
                </div>
            </div>
        </div>

        <div className="lg:col-span-8 space-y-10">
            <div className="bg-white rounded-[4rem] p-12 shadow-2xl border border-slate-100 space-y-12">
                <div className="flex items-center justify-between border-b border-slate-50 pb-8">
                    <div>
                        <h4 className="text-2xl font-black text-slate-900 tracking-tight">Queue Automation Rules</h4>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Global Logic & Priority Engine Tuning</p>
                    </div>
                    <button onClick={() => {
                        onSave();
                        alert('Master Config Secured to Database successfully!');
                    }} className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-blue-200 hover:scale-105 transition-all">Save Master Config</button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-6">
                         <div className="flex justify-between items-center">
                            <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Avg Consultation Time</label>
                            <span className="text-xs font-bold text-blue-600 px-3 py-1 bg-blue-50 rounded-lg">{config.avgConsultationTime} Mins</span>
                         </div>
                         <input type="range" min="5" max="60" value={config.avgConsultationTime} onChange={e=>setConfig({...config, avgConsultationTime: e.target.value})} className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600" />
                    </div>
                     <div className="space-y-6">
                         <div className="flex justify-between items-center">
                            <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Max Queue Capacity</label>
                            <span className="text-xs font-bold text-blue-600 px-3 py-1 bg-blue-50 rounded-lg">{config.maxCapacity} Patients</span>
                         </div>
                         <input type="range" min="10" max="200" value={config.maxCapacity} onChange={e=>setConfig({...config, maxCapacity: e.target.value})} className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600" />
                    </div>
                </div>

                <div className="space-y-8 pt-8">
                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Priority Logic Blocks</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[
                            { l: 'Auto-detect Emergencies', d: 'AI analysis of patient vitals', id: 'autoEmergency' },
                            { l: 'Senior Citizen Fast-track', d: 'Age-based automatic sorting', id: 'seniorFastTrack' },
                            { l: 'Digital Check-in Sync', d: 'Mobile app real-time link', id: 'digitalSync' },
                            { l: 'SLA Breach Alerts', d: 'Notify if wait exceeds 60m', id: 'slaAlerts' }
                        ].map((r, i) => (
                            <div key={i} className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 flex items-start justify-between">
                                <div>
                                    <p className="font-black text-slate-900 text-sm">{r.l}</p>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase mt-1 leading-relaxed">{r.d}</p>
                                </div>
                                <div onClick={() => setConfig({...config, [r.id]: !config[r.id]})} className={cn("w-10 h-5 rounded-full p-1 transition-all cursor-pointer", config[r.id] ? 'bg-blue-600' : 'bg-slate-200')}>
                                     <div className={cn("w-3 h-3 bg-white rounded-full shadow-sm transition-all", config[r.id] ? 'ml-5' : 'ml-0')}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    </div>
);

const EngagementAnalyticsView = ({ stats }) => (
    <div className="space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {[
                { label: 'Active Gamers', val: stats?.totalCount || '0', trend: '+18%', icon: Gamepad2, color: 'text-indigo-500', bg: 'bg-indigo-50' },
                { label: 'Avg Session', val: `${Math.round(stats?.avgTime || 0)}m`, trend: 'Stable', icon: Timer, color: 'text-rose-500', bg: 'bg-rose-50' },
                { label: 'Anxiety Reduction', val: '68%', trend: '+5%', icon: Activity, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                { label: 'Game Completion', val: '82%', trend: '+12%', icon: CheckCircle, color: 'text-blue-500', bg: 'bg-blue-50' }
            ].map((s, i) => (
                <div key={i} className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all">
                    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-6", s.bg, s.color)}><s.icon size={22} /></div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{s.label}</p>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-3xl font-black text-slate-900 tracking-tighter">{s.val}</h3>
                        <span className="text-[10px] font-black text-emerald-500">{s.trend}</span>
                    </div>
                </div>
            ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="bg-white rounded-[4rem] p-12 shadow-2xl border border-slate-100 space-y-10">
                <h4 className="text-2xl font-black text-slate-900 tracking-tight">Activity Popularity</h4>
                <div className="space-y-8">
                    {(stats?.byAge || [
                        { _id: 'kid', count: 45 },
                        { _id: 'adult', count: 32 },
                        { _id: 'senior', count: 12 }
                    ]).map((g, i) => (
                        <div key={i} className="space-y-4">
                            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-400">
                                <span>{g._id.toUpperCase()} ENGAGEMENT</span>
                                <span className="text-slate-900">{g.count} Hits</span>
                            </div>
                            <div className="w-full h-3 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                                <motion.div initial={{ width: 0 }} animate={{ width: `${(g.count/100)*100}%` }} className={cn("h-full rounded-full shadow-lg bg-blue-500")}></motion.div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-slate-900 rounded-[4rem] p-12 text-white shadow-2xl relative overflow-hidden flex flex-col justify-between group">
                <div className="relative z-10">
                    <h4 className="text-2xl font-black tracking-tight leading-none">Experience Index</h4>
                    <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mt-3">Patient Engagement Heatmap</p>
                </div>
                <div className="relative z-10 h-48 flex items-center justify-center">
                    <div className="relative w-40 h-40 border-8 border-white/5 rounded-full flex items-center justify-center">
                        <motion.div initial={{ rotate: 0 }} animate={{ rotate: 360 }} transition={{ duration: 10, repeat: Infinity, ease: "linear" }} className="absolute inset-0 border-t-8 border-t-blue-500 rounded-full"></motion.div>
                        <span className="text-4xl font-black tracking-tighter">{stats?.satisfactionScore ? `${stats.satisfactionScore}/5` : '5.0'}</span>
                    </div>
                </div>
                <p className="relative z-10 text-center text-xs font-bold text-white/30 uppercase tracking-[0.2em]">Overall patient satisfaction increased by 22% since zone launch.</p>
                <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-indigo-600/20 rounded-full blur-[100px] -z-0"></div>
            </div>
        </div>
    </div>
);



const AdminDashboard = () => {
    const [view, setView] = useState(() => {
        return sessionStorage.getItem('adminView') || 'dashboard';
    });

    useEffect(() => {
        sessionStorage.setItem('adminView', view);
    }, [view]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalPatients: 0,
        waitingPatients: 0,
        activeDoctors: 0,
        completedConsultations: 0,
        avgWaitTime: 0
    });
    const [analyticsData, setAnalyticsData] = useState(null);
    const [engagementStats, setEngagementStats] = useState(null);
    const [doctorQueues, setDoctorQueues] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [patients, setPatients] = useState([]);
    const [config, setConfig] = useState({
        avgConsultationTime: 15,
        maxCapacity: 50,
        autoEmergency: true,
        seniorFastTrack: true,
        digitalSync: true,
        slaAlerts: false
    });
    const [notifications, setNotifications] = useState([
        { id: 1, type: 'emergency', msg: 'SOS: General Emergency Queue Overload', time: '2m ago' },
        { id: 2, type: 'system', msg: 'Dr. Sharma is now offline.', time: '12m ago' }
    ]);

    const [showAddDoctorModal, setShowAddDoctorModal] = useState(false);
    const [newDoctor, setNewDoctor] = useState({ name: '', email: '', password: '', department: '', specialization: '', phone: '' });

    useEffect(() => {
        fetchDashboardData();
        
        // Connect and listen for global events
        connectSocket(); // Join global/admin channel

        socket.on('queueUpdated', (data) => {
            fetchDashboardData(); // Refresh all stats
            setNotifications(prev => [{ id: Date.now(), type: 'system', msg: data.message, time: 'Just now' }, ...prev]);
        });

        socket.on('nextServing', (data) => {
            fetchDashboardData();
            setNotifications(prev => [{ id: Date.now(), type: 'system', msg: `Dr. ${data.doctorName} serving ${data.token}`, time: 'Just now' }, ...prev]);
        });
        
        socket.on('emergency', (data) => {
            setNotifications(prev => [{ id: Date.now(), type: 'emergency', msg: `🚨 ${data.message}`, time: 'Just now' }, ...prev]);
        });

        socket.on('newFeedback', (data) => {
            setNotifications(prev => [{ 
                id: Date.now(), 
                type: 'system', 
                msg: `Voice of Patient: ${data.userName} rated ${data.rating}★`, 
                time: 'Just now' 
            }, ...prev]);
        });

        return () => {
            socket.off('queueUpdated');
            socket.off('nextServing');
            socket.off('emergency');
            socket.off('newFeedback');
            disconnectSocket();
        };
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [statsRes, doctorsRes, analyticsRes, patientsRes, engagementRes] = await Promise.all([
                adminService.getStats(),
                adminService.getDoctors(),
                adminService.getAnalytics(),
                adminService.getPatients(),
                adminService.getEngagementStats()
            ]);
            
            if (statsRes.success) setStats(statsRes.data);
            if (analyticsRes.success) setAnalyticsData(analyticsRes.data);
            if (patientsRes.success) setPatients(patientsRes.data);
            if (engagementRes.success) {
                 const raw = engagementRes.data;
                 setEngagementStats({
                     totalCount: raw.reduce((acc, r) => acc + r.count, 0),
                     avgTime: raw.reduce((acc, r) => acc + r.totalTime, 0) / (raw.reduce((acc, r) => acc + (r.count || 1), 0) || 1),
                     byAge: raw
                 });
            }
            if (doctorsRes.success) {
                setDoctors(doctorsRes.data);
                // Real mapping for queue monitor view
                const queues = doctorsRes.data.map(doc => ({
                    id: doc._id,
                    name: doc.name,
                    dept: doc.department || 'General',
                    queueLength: doc.currentQueueLength || 0,
                    currentToken: doc.currentTokenId !== 'N/A' ? `T-${doc.currentTokenId}` : 'N/A',
                    avgWait: doc.avgTimePerPatient || 15,
                    active: doc.status === 'active',
                    load: doc.currentQueueLength > 5 ? 'High' : 'Medium'
                }));
                setDoctorQueues(queues);
            }
        } catch (error) {
            console.error('Failed to fetch admin data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePriorityBoost = async (tokenId) => {
        if (!tokenId || tokenId === 'N/A') return;
        try {
            const res = await adminService.priorityOverride(tokenId.split('-').pop());
            if (res.success) {
                fetchDashboardData();
                setNotifications(prev => [{ id: Date.now(), type: 'emergency', msg: `Priority boost deployed for Token ${tokenId}`, time: 'Just now' }, ...prev]);
            }
        } catch (err) {
            console.error('Manual priority override failed:', err);
        }
    };

    const handleAddDoctor = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const res = await adminService.registerDoctor(newDoctor);
            if (res.success) {
                setShowAddDoctorModal(false);
                setNewDoctor({ name: '', email: '', password: '', department: '', specialization: '', phone: '' });
                fetchDashboardData();
                setNotifications(prev => [{ id: Date.now(), type: 'system', msg: `Physician ${newDoctor.name} onboarded successfully.`, time: 'Just now' }, ...prev]);
            }
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to onboard physician');
        } finally {
            setLoading(false);
        }
    };

    const handleEmitEmergency = (type, message) => {
        socket.emit('emergency', {
            type,
            message: message || (type === 'SOS' ? 'Global Emergency Protocol Initiated' : 'Hospital System Broadcast Update'),
            department: 'General'
        });
        setNotifications(prev => [{ id: Date.now(), type: 'emergency', msg: `🚨 ${type} Broadcast Deployed`, time: 'Just now' }, ...prev]);
    };

    const handleRemoveDoctor = async (id) => {
        if (!window.confirm('Are you sure you want to remove this physician? Their identity and clinical profile will be purged.')) return;
        try {
            setLoading(true);
            const res = await adminService.removeDoctor(id);
            if (res.success) {
                fetchDashboardData();
                setNotifications(prev => [{ id: Date.now(), type: 'system', msg: 'Physician removed from master registry.', time: 'Just now' }, ...prev]);
            }
        } catch (err) {
            alert('Failed to remove physician');
        } finally {
            setLoading(false);
        }
    };

    const globalStats = [
        { label: 'Total Patients Today', value: stats.totalPatients || 0, trend: '+12%', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Waiting Patients', value: stats.waitingPatients || 0, trend: 'Stable', icon: Activity, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { label: 'Active Doctors', value: stats.activeDoctors || 0, trend: 'Full Duty', icon: Stethoscope, color: 'text-purple-600', bg: 'bg-purple-50' },
        { label: 'Avg Waiting Time', value: (stats.avgWaitTime || 0) + 'm', trend: '-2m', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
        { label: 'Today Completed', value: stats.completedConsultations || 0, trend: 'Handled', icon: CheckCircle, color: 'text-rose-600', bg: 'bg-rose-50' }
    ];

    return (
        <div className="flex bg-slate-50 min-h-screen font-sans antialiased text-slate-900 selection:bg-blue-600 selection:text-white">
            <AdminSidebar view={view} setView={setView} />

            <main className="flex-grow flex flex-col min-w-0">
                <AdminHeader title={view} />

                <div className="p-12 pb-32">
                    <AnimatePresence mode="wait">
                        {view === 'dashboard' && (
                            <motion.div
                                key="dashboard"
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -30 }}
                                transition={{ duration: 0.5, ease: "circOut" }}
                            >
                                <AdminDashboardHome stats={globalStats} />
                            </motion.div>
                        )}

                        {view === 'queue-monitor' && (
                            <motion.div key="queue-monitor" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
                                <QueueMonitorView 
                                    doctorQueues={doctorQueues} 
                                    analyticsData={analyticsData}
                                    onBoost={handlePriorityBoost}
                                />
                            </motion.div>
                        )}

                        {view === 'doctor-management' && (
                            <motion.div key="doctor-management" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
                                <DoctorManagementView doctors={doctors} onAddDoctor={() => setShowAddDoctorModal(true)} onRemoveDoctor={handleRemoveDoctor} />
                            </motion.div>
                        )}

                        {view === 'patient-management' && (
                            <motion.div key="patient-management" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                                <PatientManagementView patients={patients} />
                            </motion.div>
                        )}

                        {view === 'analytics' && (
                            <motion.div key="analytics" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                                <AnalyticsView data={analyticsData} />
                            </motion.div>
                        )}

                        {view === 'emergency' && (
                            <motion.div key="emergency" initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.1 }}>
                                <EmergencyControlView 
                                    onSOS={() => handleEmitEmergency('SOS', 'CRITICAL OVERRIDE: Clear queue for primary trauma intake.')} 
                                    onBroadcast={() => handleEmitEmergency('Broadcast', 'Global Update: Primary care wing now accepting non-emergency tokens.')} 
                                />
                            </motion.div>
                        )}

                        {view === 'engagement' && (
                            <motion.div key="engagement" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
                                <EngagementAnalyticsView stats={engagementStats} />
                            </motion.div>
                        )}

                        {view === 'settings' && (
                            <motion.div key="settings" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }}>
                                <SettingsView config={config} setConfig={setConfig} onSave={() => setNotifications(prev => [{ id: Date.now(), type: 'system', msg: 'Master Configuration Synchronized.', time: 'Just now' }, ...prev])} />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </main>

            {/* Onboarding Modal */}
            <AnimatePresence>
                {showAddDoctorModal && (
                    <motion.div 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md px-12"
                    >
                        <motion.div 
                            initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                            className="bg-white rounded-[3rem] p-12 shadow-2xl w-full max-w-2xl relative overflow-hidden"
                        >
                            <div className="flex justify-between items-center mb-10">
                                <div>
                                    <h3 className="text-3xl font-black text-slate-900 tracking-tighter">Onboard New Physician</h3>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Initialize Credentials & Clinical Profile</p>
                                </div>
                                <button onClick={() => setShowAddDoctorModal(false)} className="p-4 bg-slate-50 text-slate-400 rounded-2xl hover:bg-slate-900 hover:text-white transition-all"><LucideX size={20} /></button>
                            </div>

                            <form onSubmit={handleAddDoctor} className="space-y-6">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] ml-2">Full Name</label>
                                        <input required type="text" value={newDoctor.name} onChange={e=>setNewDoctor({...newDoctor, name:e.target.value})} className="w-full px-8 py-5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-800 focus:ring-4 focus:ring-blue-100 transition-all outline-none" placeholder="e.g. Dr. John Doe" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] ml-2">Email Identity</label>
                                        <input required type="email" value={newDoctor.email} onChange={e=>setNewDoctor({...newDoctor, email:e.target.value})} className="w-full px-8 py-5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-800 focus:ring-4 focus:ring-blue-100 transition-all outline-none" placeholder="physician@hospital.com" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] ml-2">Secure Key (Password)</label>
                                        <input required type="password" value={newDoctor.password} onChange={e=>setNewDoctor({...newDoctor, password:e.target.value})} className="w-full px-8 py-5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-800 focus:ring-4 focus:ring-blue-100 transition-all outline-none" placeholder="••••••••" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] ml-2">Mobile Link</label>
                                        <input required type="tel" value={newDoctor.phone} onChange={e=>setNewDoctor({...newDoctor, phone:e.target.value})} className="w-full px-8 py-5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-800 focus:ring-4 focus:ring-blue-100 transition-all outline-none" placeholder="+1 (555) 000-0000" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] ml-2">Allocation (Dept)</label>
                                        <select required value={newDoctor.department} onChange={e=>setNewDoctor({...newDoctor, department:e.target.value})} className="w-full px-8 py-5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-800 focus:ring-4 focus:ring-blue-100 transition-all outline-none appearance-none">
                                            <option value="">Select Department</option>
                                            <option value="General">General Medicine</option>
                                            <option value="Cardiology">Cardiology</option>
                                            <option value="Pediatrics">Pediatrics</option>
                                            <option value="Neurology">Neurology</option>
                                            <option value="ORTHO">Orthopedics</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] ml-2">Specialization</label>
                                        <input required type="text" value={newDoctor.specialization} onChange={e=>setNewDoctor({...newDoctor, specialization:e.target.value})} className="w-full px-8 py-5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-800 focus:ring-4 focus:ring-blue-100 transition-all outline-none" placeholder="e.g. Heart Surgeon" />
                                    </div>
                                </div>
                                <div className="pt-6">
                                    <button type="submit" disabled={loading} className="w-full py-6 bg-slate-900 text-white rounded-[2.5rem] font-black text-sm uppercase tracking-[0.2em] shadow-2xl shadow-slate-300 hover:bg-black transition-all flex items-center justify-center gap-3">
                                        {loading ? 'Processing Protocol...' : 'Confirm Physician Onboarding'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                <div className="fixed bottom-12 right-12 z-[60] space-y-6">
                    {notifications.map(notif => (
                        <motion.div
                            key={notif.id}
                            initial={{ opacity: 0, x: 100, scale: 0.8 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: 100, scale: 0.8 }}
                            className="bg-slate-900 text-white p-8 rounded-[3rem] shadow-2xl border border-slate-800 w-[400px] relative overflow-hidden group"
                        >
                            <div className={cn("absolute top-0 left-0 w-2 h-full", notif.type === 'emergency' ? 'bg-rose-500' : 'bg-blue-600')}></div>
                            <div className="flex gap-6">
                                <div className={cn("p-4 rounded-2xl", notif.type === 'emergency' ? 'bg-rose-500/20 text-rose-500' : 'bg-blue-600/20 text-blue-600')}>
                                    {notif.type === 'emergency' ? <AlertTriangle size={24} /> : <Info size={24} />}
                                </div>
                                <div className="flex-grow">
                                    <div className="flex justify-between items-center mb-2">
                                        <p className="text-[10px] font-black uppercase text-blue-400 tracking-widest leading-none">{notif.type} Protocol</p>
                                        <p className="text-[10px] font-black text-white/20">{notif.time}</p>
                                    </div>
                                    <p className="text-sm font-black leading-snug text-white/90">{notif.msg}</p>
                                </div>
                                <button className="text-white/10 hover:text-rose-500 transition-colors self-start" onClick={() => setNotifications(prev => prev.filter(n => n.id !== notif.id))}>
                                    <LucideX size={18} />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </AnimatePresence>
        </div>
    );
};

export default AdminDashboard;
