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
  X as LucideX
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import doctorService from '../services/doctorService';
import { socket, connectSocket, disconnectSocket } from '../utils/socket';

// --- HELPER COMPONENTS ---
const LayoutGrid = ({ size, className }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <rect x="3" y="3" width="7" height="7"></rect>
        <rect x="14" y="3" width="7" height="7"></rect>
        <rect x="14" y="14" width="7" height="7"></rect>
        <rect x="3" y="14" width="7" height="7"></rect>
    </svg>
);

const X = ({ size, className }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M18 6 6 18"></path>
        <path d="m6 6 12 12"></path>
    </svg>
);

// Helper for Tailwind Class Merging
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// --- SUB-VIEW COMPONENTS ---

const DashboardOverview = ({ queue, currentPatient, completedToday, emergenciesHandled, formatTime, consultationTime, handleNextPatient, handleFinishConsultation, handleActiveEmergency, handleSkipPatient, handleEmergencyMove, filteredQueue, filterCategory, setFilterCategory, sortBy, setSortBy, notes, setNotes }) => (
    <div className="space-y-10">
        {/* 📊 TOP METRIC CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {[
                { label: 'Waiting', value: queue.length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
                { label: 'Current Token', value: currentPatient?.token || '--', icon: Activity, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                { label: 'Completed Today', value: completedToday, icon: CheckCircle, color: 'text-purple-600', bg: 'bg-purple-50' },
                { label: 'Avg Time', value: '14m', icon: Timer, color: 'text-amber-600', bg: 'bg-amber-50' },
                { label: 'Emergencies', value: emergenciesHandled, icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-50' }
            ].map((stat, i) => (
                <motion.div 
                    key={i} 
                    whileHover={{ y: -5 }}
                    className="bg-white p-7 rounded-[2.5rem] border border-slate-50 shadow-sm flex flex-col justify-between transition-all hover:shadow-xl hover:shadow-slate-100 cursor-default"
                >
                    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-4 shadow-inner", stat.bg, stat.color)}>
                        <stat.icon size={22} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">{stat.label}</p>
                        <p className="text-3xl font-black text-slate-900 tracking-tighter">{stat.value}</p>
                    </div>
                </motion.div>
            ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* 📋 LIVE QUEUE PANEL */}
            <div className="lg:col-span-8 space-y-6">
                <div className="bg-white rounded-[3.5rem] shadow-xl border border-slate-100 overflow-hidden">
                    <div className="p-10 pb-6 flex items-center justify-between border-b border-slate-50 bg-white/50 backdrop-blur-md">
                        <div className="flex items-center gap-4">
                            <div className="w-2 h-8 bg-blue-600 rounded-full"></div>
                            <div>
                                <h4 className="text-2xl font-black tracking-tight text-slate-900">Live Traffic Control</h4>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">Real-time Patient Flow Sync</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                             <div className="flex bg-slate-50 p-1.5 rounded-2xl gap-1">
                                {['All', 'Emergency', 'Senior'].map(f => (
                                    <button 
                                        key={f}
                                        onClick={() => setFilterCategory(f)}
                                        className={cn(
                                            "px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all",
                                            filterCategory === f ? "bg-white text-slate-900 shadow-sm" : "text-slate-400 hover:text-slate-600"
                                        )}
                                    >
                                        {f}
                                    </button>
                                ))}
                             </div>
                        </div>
                    </div>
                    <div className="p-4 overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50">
                                    <th className="px-8 py-5">Token #</th>
                                    <th className="px-8 py-5">Patient Identity</th>
                                    <th className="px-8 py-5">Condition</th>
                                    <th className="px-8 py-5 text-center">Protocol Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredQueue.map((p) => (
                                    <tr key={p.token} className="hover:bg-slate-50/50 group transition-all">
                                        <td className="px-8 py-6">
                                            <span className="font-black text-lg text-slate-900 bg-slate-100 px-4 py-2 rounded-2xl">{p.token}</span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-black text-xs uppercase shadow-inner">{p.name[0]}</div>
                                                <div>
                                                    <p className="font-bold text-slate-900">{p.name}</p>
                                                    <p className="text-[10px] font-black text-slate-400 uppercase">{p.age} • {p.group}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={cn(
                                                "px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest leading-none border",
                                                p.priority === 'Emergency' ? "bg-rose-50 border-rose-100 text-rose-500" : "bg-blue-50 border-blue-100 text-blue-500"
                                            )}>
                                                {p.priority}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0">
                                                <button onClick={() => handleEmergencyMove(p.token)} className="p-3 bg-rose-50 text-rose-500 rounded-2xl hover:bg-rose-500 hover:text-white transition-all shadow-md shadow-rose-100"><AlertTriangle size={16} /></button>
                                                <button onClick={() => handleSkipPatient(p.token)} className="p-3 bg-slate-100 text-slate-600 rounded-2xl hover:bg-slate-900 hover:text-white transition-all shadow-md shadow-slate-100"><SkipForward size={16} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* 🧑⚕️ CURRENT PATIENT SIDEBAR (DASHBOARD VERSION) */}
            <div className="lg:col-span-4 space-y-8">
                <div className="bg-slate-900 rounded-[4rem] p-12 text-white shadow-2xl relative overflow-hidden group">
                    <div className="absolute -top-10 -right-10 opacity-5 scale-150 rotate-45 transition-transform group-hover:scale-110 shadow-emerald-500"><Stethoscope size={200} /></div>
                    <div className="relative z-10 space-y-10">
                        <div className="flex items-center justify-between">
                            <div className="bg-blue-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest animate-pulse">Live Link</div>
                            <div className="flex items-center gap-3 text-rose-400 font-black text-sm">
                                <Timer size={18} />
                                {currentPatient ? formatTime(consultationTime) : "0:00"}
                            </div>
                        </div>

                        {currentPatient ? (
                            <div className="space-y-8">
                                <div>
                                    <h3 className="text-4xl font-black tracking-tighter leading-none mb-3">{currentPatient.name}</h3>
                                    <p className="text-white/40 text-xs font-black uppercase tracking-[0.2em]">{currentPatient.token} • Room 102</p>
                                </div>
                                <div className="p-6 bg-white/5 rounded-[2rem] border border-white/5 space-y-4">
                                    <div className="flex justify-between items-center text-[10px] font-black uppercase text-white/30 tracking-widest"><span>Chief Complaint</span> <Info size={14} /></div>
                                    <p className="text-sm font-bold leading-relaxed">{currentPatient.symptoms}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <button onClick={handleFinishConsultation} className="col-span-2 py-6 bg-emerald-500 rounded-[2.5rem] text-white font-black text-lg hover:bg-emerald-600 transition-all shadow-2xl shadow-emerald-500/30 flex items-center justify-center gap-3 active:scale-95">
                                        End Session <CheckCircle size={24} />
                                    </button>
                                    <button onClick={handleActiveEmergency} className="py-4 bg-white/5 rounded-[1.5rem] text-xs font-black uppercase tracking-widest hover:bg-rose-500 transition-all flex items-center justify-center gap-2">
                                        SOS Call
                                    </button>
                                    <button onClick={() => {}} className="py-4 bg-white/5 rounded-[1.5rem] text-xs font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                                        Recall
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="py-20 text-center space-y-8">
                                <Activity className="text-white/10 mx-auto animate-pulse" size={80} />
                                <div>
                                    <p className="text-xl font-black text-white/40 uppercase tracking-widest">Idle Protocol</p>
                                    <p className="text-xs font-bold text-white/20 mt-2">Waiting for next patient handoff...</p>
                                </div>
                                <button onClick={handleNextPatient} className="px-12 py-5 bg-blue-600 rounded-[2.5rem] text-white font-black text-sm uppercase tracking-[0.2em] shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all active:scale-95">
                                    Call System
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-white rounded-[3.5rem] p-10 shadow-xl border border-slate-100">
                    <div className="flex items-center justify-between mb-6">
                        <h5 className="text-xl font-black text-slate-800">Quick Notes</h5>
                        <Save size={18} className="text-slate-300" />
                    </div>
                    <textarea 
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Type findings here..."
                        className="w-full h-32 bg-slate-50 rounded-3xl p-6 font-medium text-slate-600 outline-none focus:ring-4 focus:ring-blue-100 transition-all resize-none"
                    />
                </div>
            </div>
        </div>
    </div>
);

const LiveQueueView = ({ filteredQueue, handleEmergencyMove, handleSkipPatient }) => (
    <div className="bg-white rounded-[4rem] p-12 shadow-2xl border border-slate-100 h-full overflow-hidden flex flex-col">
        <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-6">
                <div className="bg-blue-600 p-4 rounded-3xl text-white shadow-xl shadow-blue-200"><Users size={32} /></div>
                <div>
                    <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Global Queue Console</h2>
                    <div className="flex items-center gap-3 mt-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        <p className="text-slate-400 font-black text-[10px] uppercase tracking-widest">Master Network Synchronized</p>
                    </div>
                </div>
            </div>
            <div className="flex gap-4">
                <button className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-200">Export Log</button>
            </div>
        </div>

        <div className="flex-grow overflow-x-auto">
            <table className="w-full text-left">
                <thead>
                    <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 bg-slate-50/50 backdrop-blur-md sticky top-0 z-10">
                        <th className="px-8 py-6">Token ID</th>
                        <th className="px-8 py-6">Identity</th>
                        <th className="px-8 py-6">Vitals/Symptoms</th>
                        <th className="px-8 py-6">Priority</th>
                        <th className="px-8 py-6">Wait</th>
                        <th className="px-8 py-6 text-center">Protocol Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                    {filteredQueue.map((p, i) => (
                        <motion.tr 
                            key={p.token} 
                            initial={{ opacity: 0, y: 10 }} 
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className={cn("group hover:bg-blue-50/30 transition-all cursor-default", p.priority === 'Emergency' && "bg-rose-50/50")}
                        >
                            <td className="px-8 py-7 font-black text-slate-900 text-lg">{p.token}</td>
                            <td className="px-8 py-7">
                                <div>
                                    <p className="font-bold text-slate-900">{p.name}</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase">{p.age} • {p.group}</p>
                                </div>
                            </td>
                            <td className="px-8 py-7">
                                <p className="text-xs font-medium text-slate-500 max-w-[200px] line-clamp-1 italic">"{p.symptoms}"</p>
                            </td>
                            <td className="px-8 py-7">
                                <span className={cn(
                                    "px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border",
                                    p.priority === 'Emergency' ? "bg-rose-500 border-rose-600/20 text-white shadow-lg shadow-rose-200" : 
                                    p.priority === 'High' ? "bg-amber-50 border-amber-200 text-amber-600" : "bg-emerald-50 border-emerald-200 text-emerald-600"
                                )}>
                                    {p.priority}
                                </span>
                            </td>
                            <td className="px-8 py-7 font-black text-slate-400 text-sm">{p.wait}</td>
                            <td className="px-8 py-7">
                                <div className="flex items-center justify-center gap-3">
                                    <button onClick={() => handleEmergencyMove(p.token)} className="p-3 bg-white text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all shadow-sm border border-slate-100">
                                        <AlertTriangle size={18} />
                                    </button>
                                    <button onClick={() => handleSkipPatient(p.token)} className="p-3 bg-white text-slate-400 rounded-xl hover:bg-slate-900 hover:text-white transition-all shadow-sm border border-slate-100">
                                        <SkipForward size={18} />
                                    </button>
                                </div>
                            </td>
                        </motion.tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

const ConsultationView = ({ currentPatient, consultationTime, formatTime, handleFinishConsultation, handleActiveEmergency, medications, handleAddMedication, handleRemoveMedication, handleAuthorizeTransmit, newMed, setNewMed }) => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-8">
           <div className="bg-white rounded-[4rem] p-12 shadow-2xl border border-slate-100">
                <div className="flex items-center justify-between mb-12">
                     <div className="flex items-center gap-6">
                        <div className="bg-blue-600 p-4 rounded-3xl text-white shadow-lg shadow-blue-200"><Stethoscope size={32} /></div>
                        <div>
                            <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Clinical Console</h2>
                            <p className="text-slate-400 font-black text-[10px] uppercase tracking-widest mt-1">Authorized Medical Assessment</p>
                        </div>
                     </div>
                     {currentPatient && (
                         <div className="flex bg-rose-50 px-6 py-3 rounded-2xl border border-rose-100 gap-3 items-center">
                            <Timer className="text-rose-500" size={18} />
                            <span className="font-black text-xl text-rose-600 tracking-tighter">{formatTime(consultationTime)}</span>
                         </div>
                     )}
                </div>

                {currentPatient ? (
                    <div className="space-y-12">
                        <div className="flex flex-col md:flex-row md:items-center gap-10 p-10 bg-slate-50 rounded-[3rem] border border-slate-100">
                             <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-4xl font-black text-blue-600 shadow-xl border-4 border-white">{currentPatient.name[0]}</div>
                             <div className="flex-grow space-y-2">
                                 <h3 className="text-3xl font-black text-slate-900">{currentPatient.name}</h3>
                                 <div className="flex flex-wrap gap-3">
                                    {['Token: ' + currentPatient.token, currentPatient.age, currentPatient.group].map(tag => (
                                        <span key={tag} className="px-4 py-1.5 bg-blue-100/50 text-blue-700 text-[10px] font-black uppercase rounded-lg border border-blue-200/50 tracking-widest">{tag}</span>
                                    ))}
                                 </div>
                             </div>
                             <button className="px-8 py-4 bg-white rounded-2xl text-slate-900 font-black text-xs uppercase tracking-widest shadow-sm hover:scale-105 transition-all">Patient Chart</button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="space-y-4">
                                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block ml-6">Diagnosis & Vitals</label>
                                <div className="p-8 bg-slate-50 rounded-[3rem] border border-slate-100 space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        {['BP: 120/80', 'Temp: 98.6F', 'SpO2: 98%', 'Pulse: 72'].map(v => (
                                            <div key={v} className="bg-white p-4 rounded-2xl text-xs font-bold text-slate-600 shadow-sm border border-slate-100/50">{v}</div>
                                        ))}
                                    </div>
                                    <textarea className="w-full h-48 bg-white rounded-[2rem] p-8 font-medium text-slate-700 outline-none focus:ring-4 focus:ring-blue-100 transition-all shadow-sm border border-slate-100/50" placeholder="Clinical observations..."></textarea>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block ml-6">Digital Prescription</label>
                                <div className="p-8 bg-slate-50 rounded-[3rem] border border-slate-100 space-y-4 h-[352px] flex flex-col relative">
                                    <div className="flex-grow space-y-2 overflow-y-auto pr-2 custom-scrollbar">
                                        {medications.map((m, idx) => (
                                            <div key={idx} className="bg-white p-4 rounded-2xl flex items-center justify-between shadow-sm group">
                                                <div className="flex items-center gap-3">
                                                    <Plus size={14} className="text-blue-500" />
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-800">{m.name} {m.dosage}</p>
                                                        <p className="text-[10px] font-black text-slate-300 uppercase">{m.frequency} • {m.duration}</p>
                                                    </div>
                                                </div>
                                                <button onClick={() => handleRemoveMedication(idx)} className="text-slate-200 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"><LucideX size={14} /></button>
                                            </div>
                                        ))}
                                        {medications.length === 0 && (
                                            <div className="h-full flex flex-col items-center justify-center opacity-20 text-center grayscale">
                                                <FileText size={40} className="mb-2" />
                                                <p className="text-[10px] font-black uppercase tracking-widest">No Meds Authorized</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Add Med Form (Mini) */}
                                    {currentPatient && (
                                        <div className="mt-4 grid grid-cols-2 gap-2 p-4 bg-white rounded-2xl border border-slate-100 shadow-inner">
                                            <input value={newMed.name} onChange={e=>setNewMed({...newMed, name:e.target.value})} placeholder="Med Name" className="col-span-2 px-4 py-2 text-[10px] font-bold rounded-xl bg-slate-50 outline-none focus:ring-2 focus:ring-blue-100" />
                                            <input value={newMed.dosage} onChange={e=>setNewMed({...newMed, dosage:e.target.value})} placeholder="Dosage" className="px-4 py-2 text-[10px] font-bold rounded-xl bg-slate-50 outline-none focus:ring-2 focus:ring-blue-100" />
                                            <input value={newMed.frequency} onChange={e=>setNewMed({...newMed, frequency:e.target.value})} placeholder="Freq" className="px-4 py-2 text-[10px] font-bold rounded-xl bg-slate-50 outline-none focus:ring-2 focus:ring-blue-100" />
                                            <button onClick={handleAddMedication} className="col-span-2 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all">Stage Entry</button>
                                        </div>
                                    )}
                                    
                                    <button onClick={handleAuthorizeTransmit} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-200 mt-4 h-16 shrink-0 active:scale-95 transition-all">Authorize Transmit</button>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="py-20 text-center space-y-8">
                        <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto ring-8 ring-slate-50/50"><Stethoscope size={40} className="text-slate-200" /></div>
                        <p className="text-slate-400 font-bold max-w-sm mx-auto italic">No active consultation protocol running. Please initialize a patient handoff from the dashboard console.</p>
                    </div>
                )}
           </div>
        </div>

        <div className="lg:col-span-4 space-y-10">
            <div className="bg-slate-900 rounded-[3.5rem] p-12 text-white shadow-2xl relative overflow-hidden group">
                 <h4 className="text-2xl font-black mb-10 tracking-tight">Active Protocol</h4>
                 <div className="space-y-8">
                    {[
                        { l: 'Last Assessment', v: '12-Oct-2023', i: Calendar },
                        { l: 'Physician Notes', v: 'Stable Cardiac Output', i: FileText },
                        { l: 'Risk Profile', v: 'Low Priority', i: ShieldAlert, c: 'text-emerald-400' }
                    ].map((item, i) => (
                        <div key={i} className="flex gap-6">
                            <div className="bg-white/5 p-4 rounded-2xl"><item.i size={20} className={item.c || 'text-blue-400'} /></div>
                            <div>
                                <p className="text-[10px] font-black uppercase text-white/30 tracking-widest mb-1">{item.l}</p>
                                <p className="font-bold text-white/80">{item.v}</p>
                            </div>
                        </div>
                    ))}
                 </div>
                 <div className="mt-12 pt-12 border-t border-white/5 space-y-4">
                    <button onClick={handleFinishConsultation} className="w-full py-6 bg-emerald-500 rounded-[2.5rem] text-white font-black text-lg hover:shadow-2xl hover:shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-3">
                        Commit & Finish <CheckCircle size={24} />
                    </button>
                    <button onClick={handleActiveEmergency} className="w-full py-5 bg-white/5 border border-white/5 rounded-[2rem] text-rose-400 font-black text-sm uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all">
                        Broadcast Emergency
                    </button>
                 </div>
            </div>
        </div>
    </div>
);

const HistoryView = ({ history }) => (
    <div className="bg-white rounded-[4rem] p-12 shadow-2xl border border-slate-100 min-h-[70vh]">
        <div className="flex items-center justify-between mb-12">
            <div className="flex items-center gap-6">
                 <div className="bg-slate-900 p-4 rounded-3xl text-white shadow-xl shadow-slate-200"><FileText size={32} /></div>
                 <div>
                    <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Consultation Logs</h2>
                    <p className="text-slate-400 font-black text-[10px] uppercase tracking-widest mt-1">Historical Medical Records Database</p>
                 </div>
            </div>
            <div className="flex gap-4">
                <div className="relative group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                    <input type="text" placeholder="Search by name, ID or date..." className="pl-16 pr-8 py-5 bg-slate-50 border-none rounded-[2rem] font-bold w-80 text-sm focus:ring-8 focus:ring-blue-100 outline-none transition-all" />
                </div>
            </div>
        </div>
        
        <div className="grid grid-cols-1 gap-6">
            {history && history.length > 0 ? history.map((h, i) => (
                <div key={h._id} className="group p-10 bg-slate-50 rounded-[3.5rem] border border-slate-100 hover:bg-white hover:shadow-2xl transition-all duration-500 flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-10">
                        <span className="text-2xl font-black text-slate-300 group-hover:text-blue-200 transition-colors">{h.tokenId}</span>
                        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-xl font-black text-blue-600 shadow-sm">
                            {h.patientId?.name?.[0]}
                        </div>
                        <div>
                            <h5 className="text-2xl font-black text-slate-900 group-hover:text-blue-600 transition-colors">
                                {h.patientId?.name} 
                                <span className="ml-3 px-3 py-1 bg-slate-200 rounded-lg text-[9px] uppercase tracking-widest align-middle text-slate-500">
                                    {h.patientId?.ageGroup || 'Adult'}
                                </span>
                            </h5>
                            <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">
                                {h.patientId?.symptoms || 'Consultation'} • {new Date(h.createdAt).toLocaleDateString()}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-10">
                        <p className="text-sm font-bold text-slate-500 italic max-w-xs group-hover:text-slate-800 transition-colors">"Prescription & notes successfully transmitted."</p>
                        <div className="p-5 bg-white rounded-3xl text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm border border-slate-100"><ChevronRight size={24} /></div>
                    </div>
                </div>
            )) : (
                <div className="py-20 text-center space-y-6">
                    <FileText className="mx-auto text-slate-100" size={100} />
                    <p className="text-slate-400 font-bold italic">No historical records identified for the current physician identity.</p>
                </div>
            )}
        </div>
    </div>
);

const AnalyticsView = ({ stats }) => (
    <div className="space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="bg-slate-900 rounded-[4rem] p-12 text-white shadow-2xl relative overflow-hidden flex flex-col justify-between h-[450px]">
                <div className="absolute top-0 right-0 p-12 opacity-5 scale-[2]"><TrendingUp size={150} /></div>
                <div>
                    <h3 className="text-3xl font-black tracking-tight mb-4">Clinic Velocity</h3>
                    <p className="text-white/40 text-xs font-bold max-w-[200px] leading-relaxed uppercase tracking-widest">Live Performance Telemetry & Diagnostic Efficiency.</p>
                </div>
                <div className="space-y-10 relative z-10">
                    <div>
                         <div className="flex justify-between font-black text-[10px] uppercase tracking-widest mb-4"><span>Patient Satisfaction</span><span>{stats?.satisfactionScore * 20}%</span></div>
                         <div className="h-4 bg-white/10 rounded-full overflow-hidden p-1"><div className="h-full bg-blue-500 rounded-full" style={{ width: `${stats?.satisfactionScore * 20}%` }}></div></div>
                    </div>
                    <div>
                         <div className="flex justify-between font-black text-[10px] uppercase tracking-widest mb-4"><span>Protocol Adherence</span><span>{stats?.protocolAdherence}%</span></div>
                         <div className="h-4 bg-white/10 rounded-full overflow-hidden p-1"><div className="h-full bg-emerald-500 rounded-full" style={{ width: `${stats?.protocolAdherence}%` }}></div></div>
                    </div>
                </div>
            </div>
            <div className="lg:col-span-2 bg-white rounded-[4rem] p-12 shadow-2xl border border-slate-100 flex flex-col">
                 <div className="flex items-center justify-between mb-12">
                    <div>
                        <h3 className="text-3xl font-black text-slate-900 tracking-tighter">Volume Intelligence</h3>
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Real-time Traffic Visualization</p>
                    </div>
                    <div className="flex bg-slate-100 p-1.5 rounded-2xl gap-1">
                        {['Day', 'Week', 'Month'].map(t => <button key={t} className={cn("px-5 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all", t === 'Day' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400 hover:text-slate-800')}>{t}</button>)}
                    </div>
                 </div>
                 <div className="flex-grow bg-slate-50 rounded-[3rem] border border-slate-100 flex items-center justify-center relative overflow-hidden group">
                     {/* Dynamic Visual Mockup */}
                     <div className="flex items-end gap-3 h-48">
                        {[40, 70, 45, 90, 65, 80, 55, 95, 75, 85].map((h, i) => (
                            <motion.div 
                                key={i}
                                initial={{ height: 0 }}
                                animate={{ height: `${h}%` }}
                                transition={{ delay: i * 0.1 }}
                                className="w-10 bg-blue-600 rounded-t-2xl opacity-20 group-hover:opacity-100 transition-opacity"
                            />
                        ))}
                     </div>
                     <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/10 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all cursor-default">
                        <p className="text-slate-900 font-black text-2xl tracking-tighter">Live Traffic Data: {stats?.completedToday} Patients Today</p>
                     </div>
                 </div>
            </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {[
                { label: 'Patient Satisfaction', val: stats?.satisfactionScore || '0.0', trend: 'PEAK', icon: MessageSquare, color: 'text-rose-500' },
                { label: 'Avg Session Time', val: `${stats?.avgTimePerPatient || 0}m`, trend: '-2m', icon: Clock, color: 'text-emerald-500' },
                { label: 'Completed Today', val: stats?.completedToday || 0, trend: 'Protocol', icon: CheckCircle, color: 'text-purple-500' },
                { label: 'Total Career Handled', val: stats?.totalPatientsHandled || 0, trend: 'Master', icon: ShieldAlert, color: 'text-blue-600' }
            ].map((stat, i) => (
                <div key={i} className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl flex flex-col justify-between hover:-translate-y-2 transition-all group">
                    <div className="flex justify-between items-start mb-6">
                        <div className="p-4 bg-slate-50 rounded-2xl group-hover:bg-slate-900 group-hover:text-white transition-all"><stat.icon size={20} /></div>
                        <span className={cn("text-[10px] font-black px-3 py-1 bg-white rounded-lg shadow-sm border border-slate-50", stat.color)}>{stat.trend}</span>
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                        <p className="text-3xl font-black text-slate-900 tracking-tighter">{stat.val}</p>
                    </div>
                </div>
            ))}
        </div>
    </div>
);

const AlertCenterView = ({ notifications, setNotifications, onBroadcastSOS }) => (
    <div className="bg-slate-50 rounded-[4rem] p-4 shadow-2xl border border-slate-200 min-h-[70vh] flex flex-col">
        <div className="bg-white rounded-[3.5rem] p-12 shadow-sm border border-slate-100 flex-grow">
            <div className="flex items-center justify-between mb-12">
                <div className="flex items-center gap-6">
                    <div className="bg-rose-500 p-5 rounded-3xl text-white shadow-2xl shadow-rose-200 animate-pulse"><Bell size={32} /></div>
                    <div>
                        <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Command Center</h2>
                        <p className="text-slate-400 font-black text-[10px] uppercase tracking-widest mt-1">Global Hospital Alert Protocol</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <button onClick={onBroadcastSOS} className="px-10 py-5 bg-rose-600 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-rose-200 hover:bg-rose-700 transition-all flex items-center gap-3">
                         Broadcast SOS <Activity size={18} />
                    </button>
                </div>
            </div>

            <div className="space-y-6">
                {notifications.length > 0 ? (
                    notifications.map(notif => (
                        <motion.div 
                            key={notif.id} 
                            layout
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="p-10 rounded-[3.5rem] border border-slate-100 bg-white hover:bg-slate-50 hover:shadow-2xl transition-all group flex items-center gap-10"
                        >
                            <div className={cn(
                                "w-20 h-20 rounded-[1.5rem] flex items-center justify-center shadow-lg transform transition-transform group-hover:scale-110 group-hover:rotate-6",
                                notif.type === 'emergency' ? 'bg-rose-500 text-white shadow-rose-200' : 'bg-blue-600 text-white shadow-blue-200'
                            )}>
                                {notif.type === 'emergency' ? <AlertTriangle size={32} /> : <Info size={32} />}
                            </div>
                            <div className="flex-grow">
                                <div className="flex justify-between items-center mb-2">
                                    <span className={cn("text-xs font-black uppercase tracking-[0.2em]", notif.type === 'emergency' ? 'text-rose-500' : 'text-blue-600')}>
                                        {notif.type} protocol triggered
                                    </span>
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{notif.time}</span>
                                </div>
                                <p className="text-2xl font-black text-slate-900 leading-tight">{notif.msg}</p>
                            </div>
                            <button 
                                onClick={() => setNotifications(prev => prev.filter(n => n.id !== notif.id))} 
                                className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all opacity-0 group-hover:opacity-100"
                            >
                                <LucideX size={24} />
                            </button>
                        </motion.div>
                    ))
                ) : (
                    <div className="py-40 flex flex-col items-center justify-center text-center space-y-6">
                         <div className="w-40 h-40 bg-emerald-50 rounded-full flex items-center justify-center"><CheckCircle size={80} className="text-emerald-500/20" /></div>
                         <div>
                            <p className="text-3xl font-black text-slate-900 tracking-tighter">System Clear</p>
                            <p className="text-slate-400 font-bold max-w-sm mx-auto mt-2 italic">All departments operating within nominal parameters. No critical protocol triggers active.</p>
                         </div>
                    </div>
                )}
            </div>
        </div>
    </div>
);

const DoctorDashboard = () => {
    // --- STATE MANAGEMENT ---
    const [view, setView] = useState(() => {
        return sessionStorage.getItem('doctorView') || 'dashboard';
    }); // dashboard, live-queue, consultation, history, analytics

    useEffect(() => {
        sessionStorage.setItem('doctorView', view);
    }, [view]);
    const [status, setStatus] = useState('available'); // available, busy, break
    const [loading, setLoading] = useState(true);
    const [completedToday, setCompletedToday] = useState(0);
    const [emergenciesHandled, setEmergenciesHandled] = useState(0);
    const [currentPatient, setCurrentPatient] = useState(null);
    const [queue, setQueue] = useState([]);
    const [history, setHistory] = useState([]);
    const [statsData, setStatsData] = useState(null);
    const [consultationTime, setConsultationTime] = useState(0); // in seconds
    const [isTimerRunning, setIsTimerRunning] = useState(true);
    const [notes, setNotes] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [filterCategory, setFilterCategory] = useState("All");
    const [sortBy, setSortBy] = useState("Position");
    const [notifications, setNotifications] = useState([]);
    
    // Prescription State
    const [medications, setMedications] = useState([]);
    const [newMed, setNewMed] = useState({ name: '', dosage: '', frequency: '', duration: '' });
    
    const [doctorInfo, setDoctorInfo] = useState({
        name: localStorage.getItem('name') || 'Medical Officer',
        email: localStorage.getItem('email') || 'doctor@healqueue.com'
    });

    useEffect(() => {
        fetchDoctorData();

        // Connect and listen for clinical events
        connectSocket(); 

        socket.on('queueUpdated', (data) => {
            fetchDoctorData();
            setNotifications(prev => [{ id: Date.now(), type: 'system', msg: data.message, time: 'Just now' }, ...prev]);
        });

        socket.on('emergency', (data) => {
            setNotifications(prev => [{ id: Date.now(), type: 'emergency', msg: `🚨 ${data.message}`, time: 'Just now' }, ...prev]);
        });

        return () => {
            socket.off('queueUpdated');
            socket.off('emergency');
            disconnectSocket();
        };
    }, []);

    const fetchDoctorData = async () => {
        try {
            const [queueRes, historyRes, statsRes] = await Promise.all([
                doctorService.getQueue(),
                doctorService.getHistory(),
                doctorService.getStats()
            ]);

            if (queueRes.success) {
                const activeToken = queueRes.data.find(t => t.status === 'active');
                if (activeToken) {
                    setCurrentPatient(activeToken.patientId);
                } else {
                    setCurrentPatient(null);
                }
                setQueue(queueRes.data.filter(t => t.status === 'waiting').map(t => ({
                    token: t.tokenId,
                    name: t.patientId.name,
                    age: t.patientId.ageGroup || 'Adult',
                    priority: t.priority || 'Normal',
                    symptoms: t.patientId.symptoms || 'General Checkup',
                    wait: '12m',
                    status: 'Waiting'
                })));
            }

            if (historyRes.success) {
                setHistory(historyRes.data);
            }

            if (statsRes.success) {
                setStatsData(statsRes.data);
                setCompletedToday(statsRes.data.completedToday);
            }
        } catch (error) {
            console.error('Doctor data fetch failed:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleNextPatient = async () => {
        try {
            setLoading(true);
            const res = await doctorService.nextPatient();
            if (res.success) {
                setCurrentPatient(res.data.patientDetails);
                setConsultationTime(0);
                setNotes("");
                fetchDoctorData(); // Refresh queue
            }
        } catch (err) {
            console.error('Queue transition failed:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (newStatus) => {
        try {
            const res = await doctorService.updateStatus(newStatus);
            if (res.success) setStatus(newStatus);
        } catch (err) {
            console.error('Status update failed:', err);
        }
    };

    // --- LOGIC ---
    useEffect(() => {
        let interval;
        if (isTimerRunning && view === 'consultation') {
            interval = setInterval(() => setConsultationTime(prev => prev + 1), 1000);
        }
        return () => clearInterval(interval);
    }, [isTimerRunning, view]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };


    const handleFinishConsultation = async () => {
        try {
            setLoading(true);
            const res = await doctorService.finishConsultation();
            if (res.success) {
                setNotifications(prev => [{ id: Date.now(), type: 'system', msg: `Consultation for ${currentPatient?.name} completed successfully.`, time: 'Just now' }, ...prev]);
                setCompletedToday(prev => prev + 1);
                setCurrentPatient(null);
                setMedications([]);
                setIsTimerRunning(false);
                fetchDoctorData();
            }
        } catch (err) {
            console.error('Failed to complete consultation:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAuthorizeTransmit = async () => {
        if (!currentPatient) return;
        if (medications.length === 0) {
            alert('Please add at least one medication before authorizing transmit.');
            return;
        }

        try {
            setLoading(true);
            const res = await doctorService.addPrescription({
                patientId: currentPatient._id,
                medications: medications,
                notes: notes
            });

            if (res.success) {
                setNotifications(prev => [{ id: Date.now(), type: 'system', msg: `Prescription transmitted to ${currentPatient.name}.`, time: 'Just now' }, ...prev]);
                // Automatically finish consultation after transmitting
                handleFinishConsultation();
            }
        } catch (err) {
            console.error('Prescription transmission failed:', err);
            alert('Failed to authorize transmission protocol.');
        } finally {
            setLoading(false);
        }
    };

    const handleAddMedication = (e) => {
        e.preventDefault();
        if (!newMed.name || !newMed.dosage) return;
        setMedications([...medications, newMed]);
        setNewMed({ name: '', dosage: '', frequency: '', duration: '' });
    };

    const handleRemoveMedication = (index) => {
        setMedications(medications.filter((_, i) => i !== index));
    };

    const handleActiveEmergency = () => {
        const msg = `EMERGENCY ALERT: Immediate assistance required for ${currentPatient?.name || 'current room'}.`;
        socket.emit('emergency', { 
            department: 'Cardiology', // Should be dynamic
            message: msg,
            patient: currentPatient?.name,
            token: currentPatient?.token
        });
        setNotifications(prev => [{ id: Date.now(), type: 'emergency', msg: msg, time: 'Just now' }, ...prev]);
        setEmergenciesHandled(prev => prev + 1);
    };

    const handleSkipPatient = (token) => {
        const p = queue.find(x => x.token === token);
        setNotifications(prev => [{ id: Date.now(), type: 'system', msg: `${p?.name} moved to the end of queue.`, time: 'Just now' }, ...prev]);
        setQueue(prev => {
           const pIndex = prev.findIndex(p => p.token === token);
           if (pIndex === -1) return prev;
           const newQueue = [...prev];
           const [skipped] = newQueue.splice(pIndex, 1);
           return [...newQueue, skipped];
        });
    };

    const handleEmergencyMove = (token) => {
        const p = queue.find(x => x.token === token);
        setNotifications(prev => [{ id: Date.now(), type: 'emergency', msg: `${p?.name} upgraded to TOP PRIORITY.`, time: 'Just now' }, ...prev]);
        setQueue(prev => {
            const pIndex = prev.findIndex(p => p.token === token);
            if (pIndex <= 0) return prev;
            const newQueue = [...prev];
            const [urgent] = newQueue.splice(pIndex, 1);
            return [{ ...urgent, priority: 'Emergency' }, ...newQueue];
        });
    };

    const filteredQueue = queue.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.token.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterCategory === "All" || p.age === filterCategory;
        return matchesSearch && matchesFilter;
    }).sort((a, b) => {
        if (sortBy === "Priority") {
            const score = { 'Emergency': 4, 'High': 3, 'Normal': 2, 'Senior': 1 };
            return (score[b.priority] || 0) - (score[a.priority] || 0);
        }
        return 0; // Default position
    });

    const StatusColors = {
        available: 'bg-emerald-500',
        busy: 'bg-amber-500',
        break: 'bg-rose-500'
    };

    return (
        <div className="flex min-h-screen bg-[#F8FAFC] font-outfit text-slate-800">
            
            {/* 🧭 SIDEBAR */}
            <aside className="w-72 bg-white border-r border-slate-100 flex flex-col fixed h-screen z-50 overflow-y-auto hidden lg:flex">
                <div className="p-8 flex items-center gap-3">
                    <div className="bg-blue-600 p-2.5 rounded-2xl shadow-lg shadow-blue-200">
                        <Activity className="text-white w-6 h-6" />
                    </div>
                    <div className="flex flex-col">
                        <span className="font-black text-2xl tracking-tighter text-slate-900 leading-none">HEAL QUEUE</span>
                        <span className="text-[10px] font-bold text-blue-500 tracking-[0.2em] uppercase">Doctor Console</span>
                    </div>
                </div>

                <nav className="flex-grow px-4 pb-4">
                    <div className="space-y-2">
                        {[
                            { id: 'dashboard', label: 'Overview', icon: LayoutGrid },
                            { id: 'live-queue', label: 'Live Queue', icon: Clock },
                            { id: 'consultation', label: 'Active Consultation', icon: Stethoscope },
                            { id: 'history', label: 'Patient History', icon: FileText },
                            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
                            { id: 'notifications', label: 'Alert Center', icon: Bell }
                        ].map((item) => (
                            <button
                                key={item.id}
                                onClick={() => setView(item.id)}
                                className={cn(
                                    "w-full flex items-center gap-3 px-6 py-4 rounded-3xl transition-all font-bold text-sm text-left",
                                    view === item.id 
                                        ? "bg-blue-600 text-white shadow-xl shadow-blue-200" 
                                        : "text-slate-500 hover:bg-slate-50 hover:text-blue-600"
                                )}
                            >
                                <item.icon size={18} />
                                {item.label}
                            </button>
                        ))}
                    </div>

                    <div className="mt-12 pt-12 border-t border-slate-50 px-4 space-y-6">
                        <div className="bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100">
                           <div className="flex items-center gap-2 mb-3">
                              <ShieldAlert size={14} className="text-blue-600" />
                              <p className="text-[10px] font-black uppercase text-slate-400">Decision Engine</p>
                           </div>
                           <p className="text-xs font-semibold text-slate-500 leading-relaxed">Queue is currently <span className="text-emerald-600">Stable</span>. Efficiency score: 94%</p>
                        </div>
                    </div>
                </nav>

                <div className="p-8 border-t border-slate-50">
                    <button className="w-full flex items-center justify-center gap-3 py-4 rounded-3xl text-rose-500 font-black text-sm bg-rose-50/50 hover:bg-rose-100 transition-all">
                        <LogOut size={18} />
                        Terminate Session
                    </button>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="flex-grow lg:ml-72 flex flex-col">
                
                {/* 📌 HEADER */}
                <header className="h-24 bg-white/70 backdrop-blur-2xl border-b border-slate-100 sticky top-0 z-40 flex items-center justify-between px-10">
                    <div className="flex items-center gap-8">
                        <div className="flex items-center gap-4">
                                 <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-md">
                                    <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(doctorInfo.name)}&background=2563eb&color=fff`} alt="Profile" />
                                </div>
                                <div>
                                    <h3 className="font-black text-lg text-slate-900 leading-none">{doctorInfo.name}</h3>
                                    <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1">Authorized Physician</p>
                                </div>
                        </div>

                        {/* STATUS TOGGLE */}
                        <div className="bg-slate-100 p-1.5 rounded-[1.5rem] flex gap-1">
                            {['available', 'busy', 'break'].map((s) => (
                                <button
                                    key={s}
                                    onClick={() => handleUpdateStatus(s)}
                                    className={cn(
                                        "px-4 py-2 rounded-2xl text-[10px] font-black uppercase transition-all",
                                        status === s ? "bg-white text-slate-900 shadow-sm scale-105" : "text-slate-400 hover:bg-white/50"
                                    )}
                                >
                                    <span className={cn("inline-block w-2 h-2 rounded-full mr-2", StatusColors[s])}></span>
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="relative group hidden md:block">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input 
                                    type="text" 
                                    placeholder="Search patient or token..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="bg-slate-50 pl-12 pr-6 py-3 rounded-2xl border-none outline-none focus:ring-4 focus:ring-blue-100 font-bold transition-all w-64" 
                                />
                        </div>
                        <div className="flex items-center gap-2 text-slate-400 font-black text-xs">
                             <Clock size={16} />
                             {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="bg-slate-100 p-3 rounded-2xl text-slate-500 hover:text-blue-600 transition-colors cursor-pointer relative">
                             <Bell size={20} />
                             <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-rose-500 border-2 border-white rounded-full"></span>
                        </div>
                    </div>
                </header>

                <div className="p-10 pb-20">
                    <AnimatePresence mode="wait">
                        {view === 'dashboard' && (
                            <motion.div key="dashboard" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                                <DashboardOverview 
                                    queue={queue} 
                                    currentPatient={currentPatient} 
                                    completedToday={completedToday} 
                                    emergenciesHandled={emergenciesHandled} 
                                    formatTime={formatTime} 
                                    consultationTime={consultationTime} 
                                    handleNextPatient={handleNextPatient} 
                                    handleFinishConsultation={handleFinishConsultation} 
                                    handleActiveEmergency={handleActiveEmergency} 
                                    handleSkipPatient={handleSkipPatient} 
                                    handleEmergencyMove={handleEmergencyMove} 
                                    filteredQueue={filteredQueue} 
                                    filterCategory={filterCategory} 
                                    setFilterCategory={setFilterCategory} 
                                    sortBy={sortBy} 
                                    setSortBy={setSortBy} 
                                    notes={notes} 
                                    setNotes={setNotes} 
                                />
                            </motion.div>
                        )}

                        {view === 'live-queue' && (
                            <motion.div key="live-queue" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="h-full">
                                <LiveQueueView 
                                    filteredQueue={filteredQueue} 
                                    handleEmergencyMove={handleEmergencyMove} 
                                    handleSkipPatient={handleSkipPatient} 
                                />
                            </motion.div>
                        )}

                        {view === 'consultation' && (
                            <motion.div key="consultation" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
                                <ConsultationView 
                                    currentPatient={currentPatient} 
                                    consultationTime={consultationTime} 
                                    formatTime={formatTime} 
                                    handleFinishConsultation={handleFinishConsultation} 
                                    handleActiveEmergency={handleActiveEmergency}
                                    medications={medications}
                                    handleAddMedication={handleAddMedication}
                                    handleRemoveMedication={handleRemoveMedication}
                                    handleAuthorizeTransmit={handleAuthorizeTransmit}
                                    newMed={newMed}
                                    setNewMed={setNewMed}
                                />
                            </motion.div>
                        )}

                        {view === 'history' && (
                            <motion.div key="history" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                                <HistoryView history={history} />
                            </motion.div>
                        )}

                        {view === 'analytics' && (
                            <motion.div key="analytics" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                                <AnalyticsView stats={statsData} />
                            </motion.div>
                        )}

                        {view === 'notifications' && (
                            <motion.div key="notifications" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                                <AlertCenterView 
                                    notifications={notifications} 
                                    setNotifications={setNotifications} 
                                    onBroadcastSOS={handleActiveEmergency}
                                />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </main>

            {/* 🔔 FLOATING ALERTS (BOTTOM RIGHT) */}
            <AnimatePresence>
                <div className="fixed bottom-10 right-10 z-[60] space-y-4">
                    {notifications.map((notif) => (
                        <motion.div
                            key={notif.id}
                            initial={{ opacity: 0, x: 50, scale: 0.9 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: 50, scale: 0.9 }}
                            className="bg-slate-900 text-white p-6 rounded-[2.5rem] shadow-2xl border border-slate-800 w-80 relative overflow-hidden group"
                        >
                            <div className={cn("absolute top-0 left-0 w-1.5 h-full", notif.type === 'emergency' ? 'bg-rose-500' : 'bg-blue-500')}></div>
                            <div className="flex gap-4">
                                <div className={cn("p-2.5 rounded-xl", notif.type === 'emergency' ? 'bg-rose-500/20 text-rose-500' : 'bg-blue-500/20 text-blue-500')}>
                                    {notif.type === 'emergency' ? <AlertTriangle size={20} /> : <Info size={20} />}
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase text-blue-400 tracking-widest leading-none mb-2">{notif.type} Alert</p>
                                    <p className="text-xs font-bold leading-snug">{notif.msg}</p>
                                    <p className="mt-3 text-[10px] font-black text-white/30 uppercase">{notif.time}</p>
                                </div>
                                <button 
                                    onClick={() => setNotifications(prev => prev.filter(n => n.id !== notif.id))}
                                    className="text-white/20 hover:text-white transition-colors"
                                >
                                    <LucideX size={14} />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </AnimatePresence>

        </div>
    );
};

export default DoctorDashboard;
