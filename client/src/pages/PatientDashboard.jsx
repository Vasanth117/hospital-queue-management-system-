import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Activity, 
  Clock, 
  User, 
  Search, 
  LogOut, 
  ChevronRight, 
  X, 
  CheckCircle,
  Bell,
  Gamepad2,
  Calendar,
  FileText,
  MessageSquare,
  Star,
  MapPin,
  TrendingDown,
  ArrowRight,
  Stethoscope,
  Smile,
  AlertTriangle,
  Zap,
  Info,
  Smartphone,
  Navigation2,
  Mail,
  Phone,
  Baby,
  Play,
  Volume2,
  Brush,
  Brain,
  Wind,
  Music,
  Heart,
  Award,
  Type,
  Pause,
  ArrowLeft,
  LayoutGrid,
  Sun,
  Coffee,
  Ear,
  Pill,
  ShieldAlert,
  Thermometer
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import patientSvc from '../services/patientService';
import { socket, connectSocket, disconnectSocket } from '../utils/socket';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// ==================== GAME COMPONENTS (DECOUPLED FROM DASHBOARD RENDER) ====================

const BreathingBubble = () => {
  const phases = ['inhale', 'hold', 'exhale', 'pause'];
  const durations = { inhale: 4, hold: 4, exhale: 4, pause: 2 };
  const labels = { inhale: 'Breathe In...', hold: 'Hold...', exhale: 'Breathe Out...', pause: 'Rest...' };
  const [phase, setPhase] = useState('inhale');

  useEffect(() => {
    const t = setTimeout(() => setPhase(p => phases[(phases.indexOf(p) + 1) % 4]), durations[phase] * 1000);
    return () => clearTimeout(t);
  }, [phase]);

  const scale = phase === 'inhale' ? 1.8 : phase === 'exhale' ? 1 : phase === 'hold' ? 1.8 : 1;
  return (
    <div className="flex flex-col items-center justify-center h-full bg-gradient-to-b from-blue-50 to-slate-50 space-y-12 p-10">
      <motion.div animate={{ scale }} transition={{ duration: durations[phase], ease: 'easeInOut' }}
        className="w-48 h-48 bg-blue-600 rounded-full flex items-center justify-center shadow-[0_0_60px_rgba(37,99,235,0.5)] cursor-default">
        <motion.p animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 2, repeat: Infinity }} className="text-white font-black text-lg text-center px-4">{labels[phase]}</motion.p>
      </motion.div>
      <div className="text-center space-y-3">
        <p className="text-3xl font-black text-blue-900 uppercase tracking-tight">{labels[phase]}</p>
        <p className="text-slate-500 font-bold">4-4-4 Box Breathing • Reduces anxiety by 40%</p>
      </div>
      <div className="flex gap-3">
        {phases.map(p => <div key={p} className={cn("px-5 py-2 rounded-full text-xs font-black border", phase === p ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-400 border-slate-100")}>{p.toUpperCase()}</div>)}
      </div>
    </div>
  );
};

const MemoryMatchGame = ({ setGameScore }) => {
  const Icons = [Stethoscope, Pill, Heart, Brain, Activity, Zap, ShieldAlert, Thermometer];
  const [cards, setCards] = useState(() => {
    const all = [...Icons, ...Icons].map((Icon, i) => ({ id: i, Icon, val: i % Icons.length, flipped: false, matched: false }));
    return all.sort(() => Math.random() - 0.5);
  });
  const [selected, setSelected] = useState([]);
  const [matches, setMatches] = useState(0);

  const flip = (card) => {
    if (card.flipped || card.matched || selected.length === 2) return;
    const updated = cards.map(c => c.id === card.id ? { ...c, flipped: true } : c);
    const sel = [...selected, { ...card, flipped: true }];
    setCards(updated); setSelected(sel);
    if (sel.length === 2) {
      if (sel[0].val === sel[1].val) {
        setTimeout(() => {
          setCards(c => c.map(x => x.val === sel[0].val ? { ...x, matched: true } : x));
          setSelected([]); setMatches(m => m + 1); setGameScore(s => s + 100);
        }, 500);
      } else {
        setTimeout(() => {
          setCards(c => c.map(x => sel.find(s => s.id === x.id) ? { ...x, flipped: false } : x));
          setSelected([]);
        }, 800);
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 bg-slate-50 space-y-6">
      <div className="text-center"><h3 className="text-2xl font-black text-slate-900">Cognitive Focus</h3><p className="text-slate-400 text-sm font-bold">{matches}/{Icons.length} pairs matched • +100 pts each</p></div>
      <div className="grid grid-cols-4 gap-4">
        {cards.map(card => (
          <motion.div key={card.id} whileTap={{ scale: 0.9 }} onClick={() => flip(card)}
            className={cn("w-16 h-16 sm:w-20 sm:h-20 rounded-3xl flex items-center justify-center cursor-pointer shadow-xl transition-all border-4",
              card.matched ? "bg-emerald-500 border-emerald-300 text-white" : card.flipped ? "bg-blue-600 border-blue-400 shadow-blue-200 text-white" : "bg-white border-slate-100 hover:border-blue-300 text-slate-200"
            )}>
            {card.flipped || card.matched ? <card.Icon size={32} /> : <div className="w-8 h-8 rounded-full bg-slate-100 animate-pulse" />}
          </motion.div>
        ))}
      </div>
      {matches === Icons.length && <div className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black text-xl shadow-2xl animate-bounce">Protocol Complete! +800 pts</div>}
    </div>
  );
};

const HealthQuizGame = ({ setGameScore, gameScore }) => {
  const questions = [
    { q: "How many bones are in the adult human body?", opts: ["206", "186", "250", "320"], ans: 0 },
    { q: "Which organ pumps blood throughout the body?", opts: ["Liver", "Lungs", "Heart", "Kidney"], ans: 2 },
    { q: "What vitamin do we get from sunlight?", opts: ["Vitamin A", "Vitamin B", "Vitamin C", "Vitamin D"], ans: 3 },
    { q: "Normal human body temperature is:", opts: ["35°C", "37°C", "39°C", "40°C"], ans: 1 },
    { q: "Which food is highest in Vitamin C?", opts: ["Apple", "Orange", "Banana", "Grape"], ans: 1 },
  ];
  const [qIdx, setQIdx] = useState(0);
  const [chosen, setChosen] = useState(null);
  const [correct, setCorrect] = useState(0);
  const q = questions[qIdx];

  const answer = (i) => {
    if (chosen !== null) return;
    setChosen(i);
    if (i === q.ans) { setCorrect(c => c + 1); setGameScore(s => s + 200); }
    setTimeout(() => { if (qIdx < questions.length - 1) { setQIdx(x => x + 1); setChosen(null); } }, 1200);
  };

  return (
    <div className="flex flex-col justify-center h-full p-10 space-y-8 bg-gradient-to-b from-amber-50 to-white">
      <div className="flex justify-between items-center"><span className="text-xs font-black text-amber-500 uppercase tracking-widest">Question {qIdx + 1}/{questions.length}</span><span className="text-xs font-black text-emerald-600">✅ {correct} Correct</span></div>
      <div className="bg-white rounded-3xl p-8 shadow-xl border border-amber-100">
        <h3 className="text-xl font-black text-slate-900 leading-snug">{q.q}</h3>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {q.opts.map((opt, i) => (
          <motion.button key={i} whileTap={{ scale: 0.95 }} onClick={() => answer(i)}
            className={cn("p-5 rounded-2xl font-black text-sm border-2 transition-all text-left",
              chosen === null ? "bg-white border-slate-100 hover:border-blue-400 hover:bg-blue-50" :
                i === q.ans ? "bg-emerald-500 text-white border-emerald-500" :
                  chosen === i ? "bg-rose-500 text-white border-rose-500" : "bg-white border-slate-100 opacity-40"
            )}>
            {opt}
          </motion.button>
        ))}
      </div>
      {qIdx === questions.length - 1 && chosen !== null && <div className="text-center bg-blue-600 text-white p-6 rounded-2xl font-black text-xl">🏆 Quiz Done! Score: {(correct / questions.length * 100).toFixed(0)}%</div>}
    </div>
  );
};

const WordScrambleGame = ({ setGameScore }) => {
  const words = [{ word: 'BROCCOLI', hint: 'Green vegetable' }, { word: 'SPINACH', hint: 'Popeye\'s favorite' }, { word: 'AVOCADO', hint: 'Healthy fat fruit' }, { word: 'TURMERIC', hint: 'Golden spice' }, { word: 'ALMONDS', hint: 'Crunchy nut' }];
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);
  const scramble = w => w.split('').sort(() => Math.random() - 0.5).join('');
  const [scrambled, setScrambled] = useState(() => scramble(words[0].word));

  const check = () => {
    if (input.toUpperCase() === words[idx].word) {
      setResult('correct'); setGameScore(s => s + 150);
      setTimeout(() => {
        if (idx < words.length - 1) {
          setIdx(x => x + 1);
          setScrambled(scramble(words[idx + 1].word));
        }
        setInput(''); setResult(null);
      }, 1000);
    } else {
      setResult('wrong'); setTimeout(() => { setResult(null); setInput(''); }, 800);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-10 space-y-8 bg-gradient-to-b from-emerald-50 to-white">
      <div className="text-center space-y-2"><h3 className="text-2xl font-black text-slate-900">Word Scrambler</h3><p className="text-emerald-600 font-bold text-sm">💡 Hint: {words[idx].hint}</p></div>
      <div className="bg-white rounded-3xl p-8 shadow-xl border-2 border-emerald-100 text-center">
        <p className="text-5xl font-black tracking-[0.3em] text-emerald-600">{scrambled}</p>
      </div>
      <div className="w-full max-w-sm space-y-4">
        <input value={input} onChange={e => setInput(e.target.value.toUpperCase())} onKeyDown={e => e.key === 'Enter' && check()}
          placeholder="TYPE YOUR ANSWER..." maxLength={12}
          className={cn("w-full text-center py-5 rounded-2xl border-2 font-black text-xl tracking-widest outline-none transition-all",
            result === 'correct' ? "border-emerald-500 bg-emerald-50" : result === 'wrong' ? "border-rose-500 bg-rose-50" : "border-slate-200 focus:border-emerald-400")} />
        <button onClick={check} className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black hover:bg-emerald-700 transition-all">Check Answer ✓</button>
      </div>
      <p className="text-xs text-slate-400 font-bold">{idx + 1}/{words.length} words • +150 pts each</p>
    </div>
  );
};

const MeditationGame = () => {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => { const t = setInterval(() => setSeconds(s => s + 1), 1000); return () => clearInterval(t); }, []);
  const themes = [{ name: 'Deep Sea', icon: Wind, color: 'text-blue-400' }, { name: 'Forest Rain', icon: Sun, color: 'text-emerald-400' }, { name: 'Ethereal', icon: Heart, color: 'text-rose-400' }];
  return (
    <div className="flex flex-col items-center justify-center h-full bg-slate-900 text-white space-y-12 p-10">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
        className="w-64 h-64 rounded-full border-[16px] border-white/5 flex items-center justify-center relative shadow-[0_0_100px_rgba(37,99,235,0.2)]">
        <motion.div animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} className="w-40 h-40 bg-blue-600/20 rounded-full flex items-center justify-center backdrop-blur-3xl">
          <Activity size={80} className="text-blue-500 animate-pulse" />
        </motion.div>
        {[...Array(8)].map((_, i) => (
          <div key={i} className="absolute w-2 h-2 bg-blue-400 rounded-full" style={{ transform: `rotate(${i * 45}deg) translate(120px)` }} />
        ))}
      </motion.div>
      <div className="text-center space-y-4">
        <p className="text-7xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-white/40">{Math.floor(seconds / 60)}:{(seconds % 60).toString().padStart(2, '0')}</p>
        <p className="text-blue-400 font-black uppercase tracking-[0.3em] text-xs">Vitals Synchronization Active</p>
      </div>
      <div className="flex justify-center gap-6">
        {themes.map(t => (
          <div key={t.name} className="flex flex-col items-center gap-2 opacity-60 hover:opacity-100 transition-opacity">
            <div className="p-4 bg-white/5 rounded-2xl"><t.icon className={t.color} size={20} /></div>
            <p className="text-[10px] font-bold uppercase tracking-widest">{t.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const ColoringGame = ({ setGameScore }) => {
  const [color, setColor] = useState('#2563eb');
  const [painted, setPainted] = useState({});
  const colors = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#0f172a', '#64748b'];
  const nodes = [
    { id: 1, Icon: Heart, label: 'Cardiac' }, { id: 2, Icon: Brain, label: 'Neural' }, { id: 3, Icon: Activity, label: 'Pulse' },
    { id: 4, Icon: Pill, label: 'Medication' }, { id: 5, Icon: Stethoscope, label: 'Consult' }, { id: 6, Icon: ShieldAlert, label: 'Safety' },
    { id: 7, Icon: Thermometer, label: 'Thermal' }, { id: 8, Icon: Zap, label: 'Energy' }, { id: 9, Icon: Zap, label: 'Cellular' }, { id: 10, Icon: Smartphone, label: 'Link' }
  ];
  const paint = (id) => { setPainted(p => ({ ...p, [id]: color })); setGameScore(s => s + 10); };
  return (
    <div className="flex flex-col items-center h-full p-8 bg-slate-50 space-y-10">
      <div className="text-center">
        <h3 className="text-2xl font-black text-slate-900">Virtual Ward Coloring</h3>
        <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-2">Personalize your recovery map</p>
      </div>
      <div className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-slate-100 flex gap-4">
        {colors.map(c => <button key={c} onClick={() => setColor(c)} style={{ background: c }} className={cn("w-10 h-10 rounded-2xl border-4 transition-all", color === c ? "border-slate-900 scale-110 shadow-lg" : "border-transparent hover:scale-105")} />)}
      </div>
      <div className="grid grid-cols-5 gap-6 flex-grow">
        {nodes.map((n) => (
          <motion.div key={n.id} whileTap={{ scale: 0.9 }} onClick={() => paint(n.id)}
            style={{ color: painted[n.id] || '#cbd5e1', borderColor: painted[n.id] || '#f1f5f9' }}
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-[2rem] bg-white border-[3px] flex flex-col items-center justify-center cursor-pointer shadow-xl transition-all hover:scale-110 group">
            <n.Icon size={32} className="transition-transform group-hover:rotate-12" />
            <p className="text-[8px] font-black uppercase mt-2">{n.label}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const RunnerGame = ({ setGameScore }) => {
  const [pos, setPos] = useState(0);
  const [obstacles, setObstacles] = useState([{ x: 100, type: 'germ' }, { x: 160, type: 'virus' }]);
  const [alive, setAlive] = useState(true);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (!alive) return;
    const t = setInterval(() => {
      setObstacles(ob => {
        const next = ob.map(o => ({ ...o, x: o.x - 2 }));
        if (next[0]?.x < -20) {
           next.shift();
           next.push({ x: 100 + Math.random() * 50, type: Math.random() > 0.5 ? 'germ' : 'virus' });
        }
        return next;
      });
      setScore(s => s + 1);
      setGameScore(s => s + 1);
    }, 40);
    return () => clearInterval(t);
  }, [alive, setGameScore]);

  useEffect(() => {
    const jump = e => { if ((e.code === 'Space' || e.code === 'ArrowUp') && pos === 0) { setPos(1); setTimeout(() => setPos(0), 700); } };
    window.addEventListener('keydown', jump);
    return () => window.removeEventListener('keydown', jump);
  }, [pos]);

  useEffect(() => {
    obstacles.forEach(o => {
      // Player is at roughly 10% left. If obstacle is between 5% and 15% and player is on ground (pos 0)
      if (o.x < 15 && o.x > 5 && pos === 0) setAlive(false);
    });
  }, [obstacles, pos]);

  return (
    <div className="flex flex-col items-center justify-center h-full bg-slate-50 p-8 space-y-8">
      <div className="text-center space-y-2"><h3 className="text-3xl font-black text-slate-900 leading-none">Micro-Physician Dash</h3><p className="text-blue-500 font-bold text-xs uppercase tracking-widest">Dodge Pathogens • Press Space to Jump</p></div>
      <div className="w-full max-w-2xl h-48 bg-white border-b-8 border-slate-900 relative overflow-hidden shadow-2xl rounded-3xl">
        <div className="absolute bottom-4 left-[10%] transition-all duration-300" style={{ transform: `translateY(${pos === 1 ? '-100px' : '0'})` }}>
          <div className="p-4 bg-blue-600 rounded-2xl text-white shadow-xl shadow-blue-200"><User size={32} /></div>
        </div>
        {obstacles.map((o, i) => (
          <div key={i} style={{ left: `${o.x}%`, bottom: '20px' }} className="absolute">
            <div className="p-3 bg-rose-500 text-white rounded-xl shadow-lg"><ShieldAlert size={20} /></div>
          </div>
        ))}
        <div className="absolute top-4 right-8"><p className="text-4xl font-black text-slate-100 italic select-none">SCANNING...</p></div>
      </div>
      {!alive && (
        <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center space-y-6">
          <p className="text-4xl font-black text-rose-600 tracking-tighter">CONTAMINATION DETECTED</p>
          <button onClick={() => { setAlive(true); setObstacles([{ x: 100, type: 'germ' }]); setScore(0); }} className="px-12 py-5 bg-slate-900 text-white rounded-3xl font-black text-sm uppercase tracking-widest hover:scale-105 transition-all shadow-xl">Re-Initialize Protocol</button>
        </motion.div>
      )}
      {alive && <div className="flex gap-12 font-black text-slate-400 text-xs uppercase tracking-widest"><span>Integrity: 100%</span><span>Data: {score}kb</span></div>}
    </div>
  );
};

const PuzzleGame = ({ setGameScore }) => {
  const pieces = [Stethoscope, Pill, Heart, Activity, Brain, ShieldAlert, Thermometer, Zap, Smartphone];
  const [order, setOrder] = useState(() => [...pieces].sort(() => Math.random() - 0.5));
  const [drag, setDrag] = useState(null);

  const drop = (i) => {
    if (drag === null || drag === i) return;
    const arr = [...order]; [arr[drag], arr[i]] = [arr[i], arr[drag]];
    setOrder(arr);
    const correct = arr.every((v, idx) => v === pieces[idx]); if (correct) setGameScore(s => s + 500);
  };

  const correct = order.every((v, i) => v === pieces[i]);
  return (
    <div className="flex flex-col items-center justify-center h-full bg-white p-8 space-y-10">
      <div className="text-center"><h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">Clinical Jigsaw</h3><p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-2">Arrange the clinical workflow infrastructure</p></div>
      <div className="grid grid-cols-3 gap-6">
        {order.map((Icon, i) => (
          <motion.div key={i} draggable onDragStart={() => setDrag(i)} onDragOver={e => e.preventDefault()} onDrop={() => drop(i)}
            className={cn("w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center rounded-[2.5rem] border-[4px] shadow-2xl transition-all cursor-grab active:cursor-grabbing",
              order[i] === pieces[i] ? "bg-emerald-500 border-emerald-300 text-white shadow-emerald-200" : "bg-slate-50 border-white hover:border-blue-400 text-slate-400"
            )}>
            <Icon size={40} />
          </motion.div>
        ))}
      </div>
      {correct && <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-emerald-600 text-white px-10 py-5 rounded-3xl font-black text-sm uppercase tracking-widest shadow-2xl">Infrastructure Optimized! +500 pts</motion.div>}
    </div>
  );
};

const StoryGame = () => {
  const stories = [
    { id: 1, title: "The Neural Path", text: "Journey into the human mind where synapses fire like neon highways. We explore how calm breathing signals the amygdala to stand down, restoring rational thought and pulse stability.", Icon: Brain, color: 'text-blue-500' },
    { id: 2, title: "Cardiac Rhythm", text: "Listen to the symphony within. The heart, a tireless engine, adapts to every emotion. Through bio-feedback, we learn to conduct its rhythm for optimal recovery and endurance.", Icon: Heart, color: 'text-rose-500' },
    { id: 3, title: "Molecular Safety", text: "Under the microscope, a vast army protects your cellular integrity. We witness the meticulous coordination of antibodies as they neutralize pathogens and rebuild clinical foundations.", Icon: ShieldAlert, color: 'text-emerald-500' },
  ];
  const [idx, setIdx] = useState(0);
  const s = stories[idx];
  return (
    <div className="flex flex-col items-center justify-center h-full bg-slate-50 p-12 space-y-10 text-center">
      <div className={cn("p-10 rounded-[3rem] bg-white shadow-2xl scale-110", s.color)}><s.Icon size={80} /></div>
      <div className="max-w-xl space-y-6 bg-white rounded-[3.5rem] p-12 shadow-2xl border border-slate-100">
        <h3 className="text-4xl font-black text-slate-900 tracking-tighter">{s.title}</h3>
        <p className="text-slate-500 font-medium leading-relaxed text-lg">{s.text}</p>
      </div>
      <div className="flex gap-4">
        <button onClick={() => setIdx(i => (i - 1 + stories.length) % stories.length)} className="p-6 bg-white border-2 border-slate-100 rounded-3xl text-slate-400 hover:text-slate-900 transition-all shadow-lg"><ArrowLeft size={24} /></button>
        <button onClick={() => setIdx(i => (i + 1) % stories.length)} className="px-12 py-6 bg-slate-900 text-white rounded-[2.5rem] font-black uppercase tracking-widest hover:bg-black transition-all shadow-2xl shadow-slate-300">Next Chapter</button>
      </div>
    </div>
  );
};


const PatientDashboard = () => {
  const [view, setView] = useState(() => {
      return sessionStorage.getItem('patientView') || 'home';
  }); // home, booking, active-token, profile, engagement, feedback

  useEffect(() => {
      sessionStorage.setItem('patientView', view);
  }, [view]);
  const [loading, setLoading] = useState(false);
  const [hasToken, setHasToken] = useState(false);
  const [tokenData, setTokenData] = useState(null);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState("");
  const [hospitalStats, setHospitalStats] = useState({
      currentGlobalToken: 124,
      avgWaitTime: 18,
      activeDoctors: 12
  });
  const [rating, setRating] = useState(5);
  const [prescriptions, setPrescriptions] = useState([]);
  const [patientProfile, setPatientProfile] = useState(null);

  const handleBooking = async (formData) => {
    try {
        setLoading(true);
        const res = await patientSvc.registerToken(formData);
        if (res.success) {
            setTokenData({
                token: res.data.token,
                doctor: res.data.doctor,
                position: res.data.queuePosition,
                waitTime: res.data.estimatedTime,
                room: 'Room ' + (Math.floor(Math.random() * 20) + 1)
            });
            setHasToken(true);
            setView('active-token');
        }
    } catch (err) {
        setNotificationMsg("Booking failed. No doctors available for requested department.");
        setShowNotification(true);
    } finally {
        setLoading(false);
    }
  };

  // Engagement Zone Specific States
  const [engagementCategory, setEngagementCategory] = useState('adult'); // kids, adult, senior
  const [activeGame, setActiveGame] = useState(null);
  const [points, setPoints] = useState(120);
  const [rewardBadge, setRewardBadge] = useState("Calm Mind Level 4");
  const [gameTimer, setGameTimer] = useState(0);
  const [gameScore, setGameScore] = useState(0);

  // Simulation Data for Global Queue
  const [globalQueue, setGlobalQueue] = useState([
    { token: 'T-125', status: 'Next', room: 1 },
    { token: 'T-126', status: 'Waiting', room: 3 },
    { token: 'T-127', status: 'Waiting', room: 10 },
    { token: 'T-128', status: 'Waiting', room: 2 },
  ]);

  // Simulation of Live Updates
  // Real-time Queue Updates via Socket
  useEffect(() => {
    const initPage = async () => {
        try {
            const [tokenRes, statsRes] = await Promise.all([
                patientSvc.getLatestToken(),
                patientSvc.getGlobalStats()
            ]);
            
            if (tokenRes.success && tokenRes.data) {
                setTokenData(tokenRes.data);
                setHasToken(true);
                connectSocket(tokenRes.data.department);
            } else {
                connectSocket('General');
            }
            
            if (statsRes.success) {
                setHospitalStats({
                    currentGlobalToken: statsRes.data.lastTokenNumber || 100,
                    avgWaitTime: statsRes.data.avgWaitTime || 15,
                    activeDoctors: statsRes.data.activeDoctors || 1
                });
            }
        } catch (err) {
            console.error("Failed to load patient dashboard context:", err);
        }
    };
    initPage();

    socket.on('queueUpdated', (data) => {
        setHospitalStats(prev => ({
            ...prev,
            currentGlobalToken: data.token.slice(-3) 
        }));
        
        // If it's my department/doctor, I might need to refresh my position
        if (hasToken && tokenData && tokenData.department === data.department) {
           // Small logic to decrement wait time if position is after this newly added token (not applicable here, but for 'called' it is)
        }
        triggerAlert(data.message);
    });

    socket.on('priorityUpdated', (data) => {
        if (hasToken && tokenData && tokenData.token === data.token) {
            triggerAlert("Your priority has been boosted by the Admin! You are now next in line.");
            setTokenData(prev => ({ ...prev, position: 1, waitTime: 2 }));
        }
    });

    socket.on('nextServing', (data) => {
        triggerAlert(`Now Serving: ${data.token} at ${data.doctorName}`);
        if (hasToken && tokenData) {
            if (tokenData.token === data.token) {
                triggerAlert("IT IS YOUR TURN! Please proceed to " + tokenData.room);
                setTokenData(prev => ({ ...prev, position: 0, waitTime: 0 }));
            } else if (tokenData.position > 1) {
                setTokenData(prev => ({
                    ...prev,
                    position: Math.max(1, prev.position - 1),
                    waitTime: Math.max(5, (prev.position - 2) * 15)
                }));
            }
        }
    });

    socket.on('prescriptionReady', (data) => {
        triggerAlert('Prescription ready! Check your Digital Rx tab.');
        // Auto-navigate to prescriptions view
        setView('prescriptions');
    });

    return () => {
        socket.off('queueUpdated');
        socket.off('nextServing');
        socket.off('priorityUpdated');
        socket.off('prescriptionReady');
        disconnectSocket();
    };
  }, [hasToken]); // Re-run if hasToken changes to join the right room

  const triggerAlert = (msg) => {
    setNotificationMsg(msg);
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 5000);
  };

  const departments = ['General', 'Cardiology', 'ENT', 'Orthopedics', 'Pediatrics'];
  const doctors = {
    'General': { name: 'Dr. Vikram Sharma', room: '101', status: 'Active' },
    'Cardiology': { name: 'Dr. Ananya Reddy', room: '204', status: 'Emerg.' },
    'ENT': { name: 'Dr. Sameer Kapoor', room: '105', status: 'Active' },
    'Orthopedics': { name: 'Dr. Rajiv Nair', room: '302', status: 'On Break' },
    'Pediatrics': { name: 'Dr. Meera Gupta', room: '108', status: 'Active' }
  };


  useEffect(() => {
    let interval;
    if (activeGame) {
        setGameTimer(0);
        setGameScore(0);
        interval = setInterval(() => {
            setGameTimer(prev => prev + 1);
        }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeGame]);

  const saveActivityEnd = async () => {
    if (!activeGame) return;
    try {
        await patientSvc.saveEngagement({
            gamePlayed: activeGame.title,
            timeSpent: gameTimer,
            score: gameScore,
            ageGroup: engagementCategory
        });
        setActiveGame(null);
        setNotificationMsg(`Activity complete! You earned ${Math.floor(gameTimer / 2)} Mindful Points.`);
        setShowNotification(true);
    } catch (err) {
        console.error("Failed to persist activity metrics");
        setActiveGame(null);
    }
  };

  const runGameAction = (game) => {
    setActiveGame(game);
  };

  const fetchPrescriptions = async () => {
    try {
        setLoading(true);
        const res = await patientSvc.getPrescriptions();
        if (res.success) {
            setPrescriptions(res.data);
        }
    } catch (err) {
        console.error("Prescription fetch failed:", err);
    } finally {
        setLoading(false);
    }
  };

  const fetchProfile = async () => {
    try {
        const res = await patientSvc.getPatientProfile();
        if (res.success) setPatientProfile(res.data);
    } catch (err) {
        console.error("Profile fetch failed:", err);
    }
  };

  useEffect(() => {
    if (view === 'prescriptions') {
        fetchPrescriptions();
    }
    if (view === 'profile') {
        fetchProfile();
    }
  }, [view]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-outfit text-[#1E293B]">
      {/* PROFESSIONAL NAV */}
      <nav className="fixed top-0 w-full bg-white/70 backdrop-blur-2xl border-b border-slate-100 z-50 h-20 flex items-center justify-between px-8">
        <div className="flex items-center gap-4">
          <motion.div 
            whileHover={{ scale: 1.1 }}
            className="medical-gradient p-2.5 rounded-2xl shadow-lg shadow-blue-200"
          >
            <Activity className="text-white w-6 h-6" />
          </motion.div>
          <div className="flex flex-col">
            <span className="font-black text-2xl tracking-tighter text-blue-900 leading-none">HEAL QUEUE</span>
            <span className="text-[10px] font-bold text-blue-500 tracking-[0.2em] uppercase">Smart Healthcare</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
           <div className="hidden md:flex flex-col text-right mr-4">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Live Hospital Status</p>
              <p className="text-sm font-black text-emerald-500">SYSTEMS OPERATIONAL</p>
           </div>
           <div className="relative">
              <div className="bg-slate-100 p-3 rounded-2xl hover:bg-blue-50 transition-colors cursor-pointer relative group">
                <Bell className="w-6 h-6 text-slate-500 group-hover:text-blue-600" />
                {showNotification && <span className="absolute top-2 right-2 w-3 h-3 bg-red-500 border-2 border-white rounded-full"></span>}
              </div>
           </div>
           <div className="flex items-center gap-3 bg-slate-50 p-2 pr-4 rounded-2xl border border-slate-100">
              <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(localStorage.getItem('name') || 'Patient')}&background=2563eb&color=fff`} className="w-10 h-10 rounded-xl shadow-md shadow-blue-100" />
              <div className="hidden xs:block">
                 <p className="text-xs font-black text-slate-800 leading-none">{localStorage.getItem('name') || 'Guest Patient'}</p>
                 <p className="text-[10px] font-bold text-blue-500 mt-1 uppercase">Care Recipient</p>
              </div>
           </div>
        </div>
      </nav>

      {/* MOBILE NAV */}
      <div className="fixed bottom-0 w-full bg-white border-t border-slate-100 h-20 lg:hidden z-50 flex justify-around items-center px-6 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
        {[
          { id: 'home', icon: Plus, label: 'Add' },
          { id: 'active-token', icon: Clock, label: 'Live' },
          { id: 'prescriptions', icon: FileText, label: 'Rx' },
          { id: 'engagement', icon: Gamepad2, label: 'Zone' },
          { id: 'profile', icon: User, label: 'Me' }
        ].map((item) => (
          <button 
            key={item.id} 
            onClick={() => setView(item.id)}
            className={cn(
               "flex flex-col items-center gap-1.5 transition-all w-16", 
               view === item.id ? "text-blue-600 bg-blue-50 py-2.5 rounded-2xl" : "text-slate-400"
            )}
          >
            <item.icon size={22} weight={view === item.id ? "bold" : "regular"} />
            <span className="text-[10px] font-black uppercase tracking-wider">{item.label}</span>
          </button>
        ))}
      </div>

      <div className="flex pt-20 pb-20 lg:pb-0">
        {/* SIDE SCRIPT */}
        <aside className="hidden lg:flex w-72 h-[calc(100vh-80px)] bg-white border-r border-slate-100 flex-col py-10 px-6 fixed left-0">
          <div className="space-y-3 flex-grow">
            {[
              { id: 'home', label: 'Book Appointment', icon: Plus },
              { id: 'active-token', label: 'Live Queue Tracking', icon: Clock },
              { id: 'prescriptions', label: 'My Digital Prescriptions', icon: FileText },
              { id: 'profile', label: 'Patient Medical Profile', icon: User },
              { id: 'engagement', label: 'Zero-Boredom Zone', icon: Gamepad2 },
              { id: 'feedback', label: 'Rate Your Experience', icon: MessageSquare }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={cn(
                  "w-full flex items-center gap-4 px-5 py-4 rounded-3xl transition-all font-bold text-sm",
                  view === item.id 
                    ? "bg-blue-600 text-white shadow-2xl shadow-blue-200 translate-x-1" 
                    : "text-slate-500 hover:bg-slate-50 hover:text-blue-600"
                )}
              >
                <div className={cn("p-2 rounded-xl transition-colors", view === item.id ? "bg-white/20" : "bg-slate-100")}>
                   <item.icon size={18} />
                </div>
                {item.label}
              </button>
            ))}
          </div>

          <div className="bg-slate-50 p-6 rounded-[2.5rem] mb-8 border border-slate-100">
             <div className="flex items-center gap-2 mb-3">
                <Info size={14} className="text-blue-600" />
                <p className="text-[10px] font-black uppercase text-slate-400">Smart Tip</p>
             </div>
             <p className="text-xs font-medium text-slate-500 leading-relaxed">Turn on your 🔊 Sound for live queue announcements.</p>
          </div>

          <button 
             onClick={() => {
                localStorage.clear();
                window.location.href = '/login';
             }}
             className="flex items-center gap-4 px-6 py-4 rounded-3xl text-red-500 font-bold text-sm bg-red-50/50 hover:bg-red-100 transition-all w-full text-left"
          >
             <LogOut size={18} />
             Logout System
          </button>
        </aside>

        {/* CONTENT */}
        <main className="flex-grow lg:ml-72 p-6 sm:p-10 transition-all duration-500">
          <AnimatePresence mode="wait">
            
            {/* BOOKING VIEW */}
            {view === 'home' && !hasToken && (
               <motion.div 
                 initial={{ opacity: 0, scale: 0.98 }} 
                 animate={{ opacity: 1, scale: 1 }} 
                 className="max-w-4xl mx-auto"
               >
                  <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
                     <div className="lg:col-span-3 space-y-8">
                        <div>
                           <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-3">Get Your Token</h2>
                           <p className="text-slate-500 font-medium text-lg leading-relaxed">AI-Powered Queue Manager will automatically assign you a specialized doctor.</p>
                        </div>

                        <form 
                           onSubmit={(e) => {
                              e.preventDefault();
                              const formData = {
                                  name: e.target[0].value,
                                  phone: e.target[1].value,
                                  department: e.target[2].value,
                                  symptoms: e.target[3].value,
                                  ageCategory: engagementCategory // Sync with selector
                              };
                              handleBooking(formData);
                           }} 
                           className="bg-white rounded-[3rem] p-10 shadow-2xl shadow-slate-200 border border-slate-100 space-y-8"
                        >
                           <div className="space-y-6">
                              <div className="relative group">
                                 <User className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600" size={20} />
                                 <input required type="text" className="w-full pl-14 pr-6 py-5 rounded-[2rem] bg-slate-50 border-none focus:bg-white focus:ring-4 focus:ring-blue-100 outline-none transition-all font-bold text-slate-800" placeholder="Full Patient Name" />
                              </div>

                              <div className="relative group">
                                 <Plus className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600" size={20} />
                                 <input required type="text" className="w-full pl-14 pr-6 py-5 rounded-[2rem] bg-slate-50 border-none focus:bg-white focus:ring-4 focus:ring-blue-100 outline-none transition-all font-bold text-slate-800" placeholder="Emergency Phone Contact" />
                              </div>

                              <div className="relative group">
                                 <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                 <select name="dept" required defaultValue="" className="w-full pl-14 pr-10 py-5 rounded-[2rem] bg-slate-50 border-none focus:bg-white outline-none transition-all font-bold appearance-none cursor-pointer">
                                    <option value="" disabled>Select Department</option>
                                    {departments.map(d => <option key={d} value={d}>{d}</option>)}
                                 </select>
                              </div>

                              <textarea className="w-full p-6 rounded-[2rem] bg-slate-50 border-none focus:bg-white outline-none transition-all font-medium h-32 placeholder:text-slate-400" placeholder="Symptoms / Reason for visit (Optional)"></textarea>
                           </div>

                           <motion.button 
                              disabled={loading}
                              whileHover={!loading ? { scale: 1.02 } : {}} 
                              whileTap={!loading ? { scale: 0.98 } : {}}
                              className={cn(
                                 "w-full py-6 rounded-[2rem] text-white font-black text-xl shadow-2xl flex items-center justify-center gap-4 transition-all",
                                 loading ? "bg-slate-300 shadow-none cursor-not-allowed" : "bg-blue-600 shadow-blue-300 hover:bg-blue-700"
                              )}
                           >
                              {loading ? "Processing Booking..." : "Confirm Booking"}
                              {!loading && <Zap className="w-6 h-6 fill-white" />}
                           </motion.button>
                        </form>
                     </div>

                     <div className="lg:col-span-2 space-y-6">
                        <div className="bg-emerald-500 p-8 rounded-[3rem] text-white space-y-4 shadow-xl shadow-emerald-100 h-fit">
                           <TrendingDown size={40} className="mb-2" />
                           <h3 className="text-2xl font-bold">Fast-Track Status</h3>
                           <p className="text-emerald-50 text-sm font-medium leading-relaxed">System reporting low congestion in Cardiology and ENT. Waiting time &lt; 10 mins.</p>
                        </div>
                        <div className="bg-white p-8 rounded-[3rem] border border-slate-100 space-y-6">
                           <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest">Active Doctors</h4>
                           <div className="space-y-4">
                              {Object.entries(doctors).slice(0, 3).map(([key, val]) => (
                                 <div key={key} className="flex justify-between items-center">
                                    <div className="flex items-center gap-3">
                                       <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                       <p className="text-xs font-bold text-slate-600">{val.name}</p>
                                    </div>
                                    <span className="text-[10px] font-black text-blue-500 bg-blue-50 px-2 py-1 rounded-lg uppercase">{key}</span>
                                 </div>
                              ))}
                           </div>
                        </div>
                     </div>
                  </div>
               </motion.div>
            )}

            {/* VIEW: ACTIVE TOKEN (EMPTY STATE) */}
            {view === 'active-token' && !hasToken && (
               <motion.div 
                 initial={{ opacity: 0, y: 20 }} 
                 animate={{ opacity: 1, y: 0 }} 
                 className="max-w-xl mx-auto text-center py-20"
               >
                  <div className="bg-white p-12 rounded-[3.5rem] shadow-xl border border-slate-100 space-y-8">
                     <div className="bg-blue-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto text-blue-600 shadow-inner">
                        <Clock size={48} />
                     </div>
                     <div className="space-y-3">
                        <h3 className="text-3xl font-black text-slate-900 tracking-tight">No Active Token</h3>
                        <p className="text-slate-500 font-medium leading-relaxed">It looks like you haven't booked a consultation yet. Generate a token to track your position in the live queue.</p>
                     </div>
                     <button 
                        onClick={() => setView('home')} 
                        className="w-full py-5 rounded-[2rem] bg-blue-600 text-white font-black text-lg shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all flex items-center justify-center gap-3"
                     >
                        Book Appointment Now
                        <Plus size={20} />
                     </button>
                  </div>
               </motion.div>
            )}

            {/* LIVE QUEUE VIEW (FULL EXPERIENCE - ONLY IF HAS TOKEN) */}
            {view === 'active-token' && hasToken && tokenData && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-5xl mx-auto space-y-8">
                 {/* 1. PRIMARY TOKEN CARD */}
                 <div className="bg-white rounded-[4rem] p-12 shadow-2xl border border-slate-100 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12 transition-transform group-hover:scale-[1.7]">
                       <Clock size={200} />
                    </div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
                       <div className="lg:col-span-7 space-y-8">
                          <div className="flex flex-wrap gap-2">
                             <span className="bg-blue-600 text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest">Active Slot</span>
                             <span className="bg-emerald-50 text-emerald-600 text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest flex items-center gap-1">
                                <Zap size={10} fill="currentColor" /> Live Tracking
                             </span>
                          </div>

                          <div className="space-y-4">
                             <h1 className="text-5xl font-black text-slate-900 leading-none">Healthy Turn Incoming</h1>
                             <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-3xl w-fit">
                                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                                   <Stethoscope className={cn(tokenData.status === 'Active' ? "text-emerald-500" : "text-amber-500")} />
                                </div>
                                <div>
                                   <p className="text-xs font-bold text-slate-400 uppercase leading-none mb-1">Assigned Support</p>
                                   <p className="text-xl font-black text-slate-800">{tokenData.doctor}</p>
                                </div>
                             </div>
                          </div>

                          <div className="grid grid-cols-2 xs:grid-cols-3 gap-4">
                             <div className="bg-blue-50/50 p-6 rounded-[2.5rem] border border-blue-50">
                                <p className="text-[10px] font-black text-blue-400 uppercase mb-2">Wait Time</p>
                                <div className="flex items-end gap-1">
                                   <p className="text-3xl font-black text-blue-600 leading-none">{tokenData.waitTime}</p>
                                   <p className="text-xs font-bold text-blue-600 mb-0.5">MIN</p>
                                </div>
                             </div>
                             <div className="bg-slate-50 p-6 rounded-[2.5rem]">
                                <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Ahead</p>
                                <p className="text-3xl font-black text-slate-800 leading-none">{tokenData.position}</p>
                             </div>
                             <div className="bg-slate-50 p-6 rounded-[2.5rem] hidden xs:block">
                                <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Room No.</p>
                                <p className="text-3xl font-black text-slate-800 leading-none">{tokenData.room}</p>
                             </div>
                          </div>
                       </div>

                       <div className="lg:col-span-5 flex justify-center">
                          <div className="relative group/token">
                             <motion.div 
                                animate={{ scale: [1, 1.05, 1] }} 
                                transition={{ duration: 4, repeat: Infinity }}
                                className="absolute -inset-8 bg-blue-600 rounded-[4rem] blur-2xl opacity-10"
                             />
                             <div className="w-64 h-80 bg-white border-8 border-slate-50 rounded-[4rem] shadow-2xl flex flex-col items-center justify-between p-8 pt-10 text-center relative z-10">
                                <Activity className="text-blue-600 mb-2" />
                                <div>
                                   <p className="text-xs font-black text-slate-300 uppercase tracking-[0.2em] mb-2">Token Number</p>
                                   <p className="text-7xl font-black text-slate-900 tracking-tighter leading-none">{tokenData.number}</p>
                                </div>
                                <div className="bg-slate-900 w-full py-4 rounded-3xl text-white">
                                   <p className="text-[10px] font-black uppercase tracking-[0.1em]">Scan at Entrance</p>
                                </div>
                             </div>
                          </div>
                       </div>
                    </div>

                    {/* DYNAMIC PROGRESS DASH */}
                    <div className="mt-16 space-y-6">
                       <div className="flex justify-between items-end border-b-2 border-slate-50 pb-4">
                          <div className="flex gap-4">
                             {['Booked', 'Arrived', 'Waiting', 'Next'].map((step, idx) => (
                                <div key={step} className="flex flex-col items-center gap-2">
                                   <div className={cn(
                                      "w-3 h-3 rounded-full",
                                      idx < 3 ? "bg-emerald-500 shadow-lg shadow-emerald-200" : "bg-slate-200"
                                   )}></div>
                                   <p className={cn("text-[10px] font-bold", idx < 3 ? "text-emerald-600" : "text-slate-400")}>{step}</p>
                                </div>
                             ))}
                          </div>
                          <div className="text-right">
                             <p className="text-xs font-bold text-slate-400 uppercase leading-none mb-1">Queue Velocity</p>
                             <p className="text-lg font-black text-emerald-500 flex items-center gap-1 justify-end">
                                <TrendingDown size={18} /> High
                             </p>
                          </div>
                       </div>
                       
                       <div className="w-full h-5 bg-slate-100 rounded-full p-1 shadow-inner relative">
                          <motion.div 
                             initial={{ width: 0 }}
                             animate={{ width: `${Math.min(95, 100 - (tokenData.position * 12))}%` }}
                             className="h-full bg-blue-600 rounded-full shadow-[0_0_20px_rgba(37,99,235,0.4)] relative"
                          >
                             <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-4 h-4 bg-white border-4 border-blue-600 rounded-full"></div>
                          </motion.div>
                       </div>
                       <p className="text-center text-xs text-slate-400 font-bold tracking-wide">AI PREDICTION: Your turn likely at approximately {new Date(Date.now() + tokenData.waitTime*60000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                    </div>
                 </div>

                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* 2. GLOBAL HOSPITAL QUEUE */}
                    <div className="lg:col-span-1 space-y-6">
                       <div className="bg-slate-900 rounded-[3rem] p-8 text-white h-full border border-slate-800 shadow-2xl">
                          <div className="flex items-center justify-between mb-8">
                             <h4 className="text-xl font-bold flex items-center gap-2">
                                <Navigation2 className="text-blue-500 fill-blue-500" size={18} />
                                Live Global
                             </h4>
                             <span className="text-[10px] font-black bg-white/10 px-3 py-1 rounded-full text-blue-400">NEXT 4</span>
                          </div>
                          
                          <div className="space-y-6">
                             {globalQueue.map((item, i) => (
                                <div key={i} className="flex items-center justify-between group cursor-default">
                                   <div className="flex items-center gap-4">
                                      <div className={cn(
                                         "w-12 h-12 rounded-2xl flex items-center justify-center font-black",
                                         i === 0 ? "bg-white text-slate-900 scale-110 shadow-lg" : "bg-white/5 text-white/40"
                                      )}>
                                         {item.token.split('-')[1]}
                                      </div>
                                      <div>
                                         <p className={cn("text-sm font-bold", i === 0 ? "text-white" : "text-white/40")}>Token {item.token}</p>
                                         <p className="text-[10px] font-bold text-blue-500 uppercase">Room {item.room}</p>
                                      </div>
                                   </div>
                                   {i === 0 && <div className="p-1 px-2 rounded-lg bg-emerald-500/10 text-emerald-500 text-[8px] font-black uppercase">Now Serving</div>}
                                </div>
                             ))}
                          </div>

                          <div className="mt-10 p-6 bg-white/5 rounded-3xl text-center border border-white/5">
                             <p className="text-[10px] font-bold text-white/30 uppercase mb-1">Next Expected</p>
                             <p className="text-xl font-black text-white">{tokenData.number}</p>
                          </div>
                       </div>
                    </div>

                    {/* 3. EXPERIENCE & SAFETY */}
                    <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="bg-white p-8 rounded-[3.5rem] shadow-xl border border-slate-100 flex flex-col justify-between group hover:border-blue-600 transition-colors">
                          <div>
                             <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 mb-6 group-hover:scale-110 transition-transform">
                                <Gamepad2 size={28} />
                             </div>
                             <h5 className="text-xl font-black text-slate-900 mb-3 tracking-tight">Zero-Stress Zone</h5>
                             <p className="text-slate-500 text-sm font-medium leading-relaxed">Relax your mind while you wait. We've matched relaxation games to your profile.</p>
                          </div>
                          <button onClick={() => setView('engagement')} className="mt-8 flex items-center gap-2 font-bold text-emerald-600 hover:gap-4 transition-all">
                             Enter Zone <ArrowRight size={18} />
                          </button>
                       </div>

                       <div className="bg-white p-8 rounded-[3.5rem] shadow-xl border border-slate-100 flex flex-col justify-between group hover:border-blue-600 transition-colors">
                          <div>
                             <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 transition-transform">
                                <Smartphone size={28} />
                             </div>
                             <h5 className="text-xl font-black text-slate-900 mb-3 tracking-tight">Smart Navigation</h5>
                             <p className="text-slate-500 text-sm font-medium leading-relaxed">Let us guide you. We'll alert you exactly when to move to your assigned room.</p>
                          </div>
                          <div className="mt-8 flex items-center gap-2 font-bold text-blue-600">
                             <div className="w-2 h-2 rounded-full bg-blue-600 animate-ping"></div>
                             Alerts Enabled
                          </div>
                       </div>
                    </div>
                 </div>

                 {/* 4. ACTIONS */}
                 <div className="flex flex-wrap justify-center gap-6 py-6 pt-10 border-t border-slate-100">
                    <button className="px-10 py-5 rounded-[2rem] bg-white text-slate-400 font-extrabold text-sm border-2 border-slate-50 hover:bg-red-50 hover:text-red-500 hover:border-red-100 transition-all flex items-center gap-3">
                       <X size={18} /> Cancel Token
                    </button>
                    <button className="px-10 py-5 rounded-[2rem] bg-white text-slate-800 font-extrabold text-sm border-2 border-slate-100 hover:bg-slate-50 transition-all flex items-center gap-3">
                       <Calendar size={18} /> Reschedule Visit
                    </button>
                    <button className="px-10 py-5 rounded-[2rem] medical-gradient text-white font-extrabold text-sm shadow-xl shadow-blue-200 flex items-center gap-3">
                       <Navigation2 size={18} className="fill-white" /> Navigate to Room
                    </button>
                 </div>
              </motion.div>
            )}

            {/* ENGAGEMENT ZONE (FULL SYSTEM) */}
            {view === 'engagement' && !activeGame && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-6xl mx-auto space-y-10">
                    
                    {/* Header Controls */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-5">
                            <button onClick={() => setView('active-token')} className="p-4 bg-white rounded-3xl shadow-lg hover:bg-slate-50 transition-all text-blue-600">
                                <ArrowLeft size={24} />
                            </button>
                            <div>
                                <h2 className="text-4xl font-black tracking-tight text-blue-900 mb-2">Zero-Boredom Zone</h2>
                                <p className="text-slate-500 font-medium">Smart entertainment tailored for your wait. Your turn will interrupt automatically.</p>
                            </div>
                        </div>
                        
                        {/* Category Selector Tabs */}
                        <div className="bg-slate-100 p-1.5 rounded-[2rem] flex gap-2 border border-slate-200">
                             {[
                                { id: 'kids', label: 'Kids Zone', icon: Baby, color: 'text-rose-500' },
                                { id: 'adult', label: 'Adult Zone', icon: User, color: 'text-blue-500' },
                                { id: 'senior', label: 'Senior Zone', icon: Coffee, color: 'text-emerald-500' }
                             ].map(cat => (
                                <button
                                    key={cat.id}
                                    onClick={() => setEngagementCategory(cat.id)}
                                    className={cn(
                                        "flex items-center gap-2 px-6 py-3 rounded-[1.5rem] font-black text-sm transition-all",
                                        engagementCategory === cat.id ? "bg-white text-slate-900 shadow-md scale-105" : "text-slate-400 hover:bg-white/50"
                                    )}
                                >
                                    <cat.icon size={16} className={cat.color} />
                                    {cat.label}
                                </button>
                             ))}
                        </div>
                    </div>

                    {/* --- KIDS ZONE --- */}
                    {engagementCategory === 'kids' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
                            {/* Special Kids Banner */}
                            <div className="bg-rose-500 rounded-[4rem] p-12 text-white relative overflow-hidden shadow-[0_20px_50px_rgba(244,63,94,0.3)] border-8 border-rose-400">
                                <div className="absolute -right-10 top-0 opacity-20"><Baby size={300} /></div>
                                <div className="relative z-10 space-y-6 max-w-lg">
                                    <h3 className="text-5xl font-black leading-none">Healthy Heroes!</h3>
                                    <p className="text-rose-100 text-lg font-bold">Play games, collect vitamins, and become a Super Doctor today!</p>
                                    <div className="flex gap-4">
                                        <button className="bg-white text-rose-500 px-8 py-4 rounded-3xl font-black shadow-xl hover:scale-105 transition-all">Start Adventure</button>
                                        <div className="bg-rose-600/50 p-4 rounded-3xl flex items-center gap-3">
                                            <Volume2 />
                                            <p className="text-xs font-black uppercase">Voice Hints ON</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Kids Game Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                                {[
                                    { id: 'kid-runner', title: 'Micro-Doctor Runner', desc: 'Avoid germs, collect pills!', icon: Activity, color: 'bg-indigo-50 text-indigo-600' },
                                    { id: 'kid-organ', title: 'Organ Match', desc: 'Drag & Drop body parts', icon: Heart, color: 'bg-emerald-50 text-emerald-600' },
                                    { id: 'kid-color', title: 'Virtual Coloring', desc: 'Paint the ambulance!', icon: Brush, color: 'bg-amber-50 text-amber-600' },
                                    { id: 'kid-puzzles', title: 'Puzzle Builder', desc: 'Piece together the skeleton', icon: LayoutGrid, color: 'bg-rose-50 text-rose-600' },
                                    { id: 'kid-quiz', title: 'Health Quiz', desc: 'Where is your brain?', icon: Brain, color: 'bg-blue-50 text-blue-600' },
                                    { id: 'kid-rhymes', title: 'Rhyme Time', desc: 'Listen to healthy songs', icon: Music, color: 'bg-purple-50 text-purple-600' }
                                ].map((game, i) => (
                                    <motion.div 
                                        key={i} 
                                        whileHover={{ y: -10 }} 
                                        onClick={() => runGameAction(game)}
                                        className="bg-white p-8 rounded-[3.5rem] shadow-xl border-4 border-slate-50 cursor-pointer group hover:border-blue-200"
                                    >
                                        <div className={cn("w-20 h-20 rounded-[2.2rem] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform", game.color)}>
                                            <game.icon size={36} strokeWidth={2.5} />
                                        </div>
                                        <h4 className="text-2xl font-black text-slate-800 mb-2 leading-none">{game.title}</h4>
                                        <p className="text-slate-400 font-bold text-sm">{game.desc}</p>
                                        <div className="mt-6 flex items-center gap-2 text-rose-500 font-black text-xs uppercase tracking-widest">
                                            Earn 50 Stars <Award size={14} />
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* --- ADULT ZONE --- */}
                    {engagementCategory === 'adult' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
                            {/* Dashboard Stats */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="bg-slate-900 p-10 rounded-[3.5rem] text-white flex flex-col justify-between h-[340px] shadow-2xl relative overflow-hidden group border-b-4 border-blue-600">
                                   <div className="absolute right-0 top-0 p-10 opacity-10 rotate-12 group-hover:rotate-0 transition-transform"><Sun size={200} /></div>
                                   <div className="relative z-10">
                                      <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-4">Daily Habit</p>
                                      <h3 className="text-4xl font-black mb-4">Mindful Waiting</h3>
                                      <p className="text-slate-400 font-medium leading-relaxed max-w-xs">Waiting room anxiety is real. Our breathing bubble is clinically designed to lower cortisol.</p>
                                   </div>
                                   <button 
                                      onClick={() => setActiveGame({id: 'bubble', title: 'Breathing Bubble'})}
                                      className="relative z-10 w-fit bg-blue-600 px-8 py-4 rounded-3xl font-black text-lg hover:px-12 transition-all flex items-center gap-3"
                                   >
                                      Start Session <Play size={18} fill="currentColor" />
                                   </button>
                                </div>

                                <div className="bg-blue-50 p-10 rounded-[3.5rem] flex flex-col justify-between border border-blue-100">
                                   <h4 className="text-sm font-black text-blue-500 uppercase tracking-widest flex items-center gap-2">
                                       <Info size={16} /> Health Tips for You
                                   </h4>
                                   <div className="space-y-6">
                                      <div className="flex gap-4">
                                         <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shrink-0 shadow-sm text-blue-600"><Wind /></div>
                                         <p className="text-sm font-bold text-slate-700 leading-snug">Did you know? Even 2 minutes of conscious breathing improves focus during consultations.</p>
                                      </div>
                                      <div className="flex gap-4">
                                         <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shrink-0 shadow-sm text-emerald-600"><Smartphone /></div>
                                         <p className="text-sm font-bold text-slate-700 leading-snug">Lower your screen brightness while waiting to reduce eye strain in hospital lighting.</p>
                                      </div>
                                   </div>
                                   <div className="mt-8 flex justify-between items-center bg-white p-4 rounded-3xl border border-blue-100">
                                      <div className="flex items-center gap-3">
                                         <Music className="text-slate-400" />
                                         <div>
                                            <p className="text-xs font-black text-slate-400 uppercase leading-none">Now Playing</p>
                                            <p className="text-sm font-bold text-slate-800">Calm Ocean Waves</p>
                                         </div>
                                      </div>
                                      <Pause className="text-slate-300 cursor-pointer" />
                                   </div>
                                </div>
                            </div>

                            {/* Adult Activities */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                                {[
                                    { id: 'crossword', title: '5-Min Crossword', desc: 'Daily health-themed puzzles', icon: Type, color: 'bg-indigo-50 text-indigo-600' },
                                    { id: 'recipe', title: 'Recipe Scrambler', desc: 'Unscramble healthy food!', icon: LayoutGrid, color: 'bg-emerald-50 text-emerald-600' },
                                    { id: 'meditation', title: 'Guided Meditation', desc: 'Audio stress relief journey', icon: Ear, color: 'bg-purple-50 text-purple-600' },
                                    { id: 'memory', title: 'Logic Challenge', desc: 'Match patterns and win', icon: Brain, color: 'bg-rose-50 text-rose-600' },
                                ].map((activity, i) => (
                                    <div 
                                        key={i} 
                                        onClick={() => runGameAction(activity)}
                                        className="bg-white p-8 rounded-[3.5rem] shadow-xl border border-slate-100 cursor-pointer hover:-translate-y-2 transition-all group"
                                    >
                                        <div className={cn("w-16 h-16 rounded-[1.8rem] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform", activity.color)}>
                                            <activity.icon size={28} />
                                        </div>
                                        <h4 className="text-xl font-black text-slate-800 mb-2">{activity.title}</h4>
                                        <p className="text-slate-400 font-bold text-xs">{activity.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* --- SENIOR ZONE --- */}
                    {engagementCategory === 'senior' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
                            {/* Accessibility Large-Text Panel */}
                            <div className="bg-emerald-600 rounded-[4rem] p-12 text-white shadow-2xl relative">
                                <div className="absolute right-0 bottom-0 p-10 opacity-10"><Coffee size={250} /></div>
                                <h3 className="text-5xl font-black mb-6 leading-tight">Comfortable Relaxation</h3>
                                <p className="text-emerald-100 text-2xl font-bold max-w-2xl leading-relaxed mb-10">Large text and simple games designed for your comfort. Enjoy classic puzzles while we prepare your room.</p>
                                <button className="bg-white text-emerald-600 text-2xl px-12 py-6 rounded-[2.5rem] font-black shadow-2xl hover:scale-105 transition-all">Start Listening 📻</button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                {[
                                    { id: 'senior-card', title: 'Memory Pairs', desc: 'Match fruits and flowers', icon: LayoutGrid, color: 'bg-amber-50 text-amber-600' },
                                    { id: 'senior-search', title: 'Word Search', desc: 'Find hidden words in big text', icon: Search, color: 'bg-blue-50 text-blue-600' },
                                    { id: 'senior-songs', title: 'Devotional / Classic', desc: 'Relaxing tunes for you', icon: Music, color: 'bg-rose-50 text-rose-600' },
                                    { id: 'senior-story', title: 'Large Story Reader', desc: 'Short calm life stories', icon: FileText, color: 'bg-emerald-50 text-emerald-600' }
                                ].map((item, i) => (
                                    <div 
                                        key={i} 
                                        onClick={() => runGameAction(item)}
                                        className="bg-white p-10 rounded-[4rem] shadow-xl border border-slate-100 cursor-pointer flex items-center gap-8 group"
                                    >
                                        <div className={cn("w-24 h-24 rounded-[2.5rem] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform", item.color)}>
                                            <item.icon size={48} />
                                        </div>
                                        <div>
                                            <h4 className="text-3xl font-black text-slate-800 mb-2">{item.title}</h4>
                                            <p className="text-lg text-slate-400 font-bold">{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* Reward Progress Footer */}
                    <div className="bg-white p-8 rounded-[3rem] border border-slate-50 flex items-center justify-between shadow-sm">
                         <div className="flex items-center gap-6">
                            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 shadow-sm border border-blue-100">
                                <Award size={32} />
                            </div>
                            <div>
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Badge Progress</p>
                                <p className="text-xl font-black text-slate-800">{rewardBadge}</p>
                            </div>
                         </div>
                         <div className="hidden sm:flex gap-2">
                             {[1,2,3,4,5].map(i => <div key={i} className={cn("w-3 h-3 rounded-full", i < 4 ? "bg-blue-600" : "bg-slate-100")}></div>)}
                         </div>
                         <button className="text-blue-600 font-black border-2 border-blue-50 px-6 py-3 rounded-2xl hover:bg-blue-50 transition-all">View All Rewards</button>
                    </div>
                </motion.div>
            )}

            {/* VIEW: ACTIVE GAME (FULLSCREEN) */}
            {activeGame && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[60] bg-[#F8FAFC] flex flex-col p-6 sm:p-12 overflow-hidden">
                    {/* Game Header */}
                    <div className="flex items-center justify-between mb-12">
                        <div className="flex items-center gap-4">
                            <button 
                                onClick={saveActivityEnd}
                                className="p-4 bg-white rounded-3xl shadow-lg text-slate-500 hover:text-red-500 transition-colors"
                            >
                                <X size={24} />
                            </button>
                            <div>
                                <h2 className="text-3xl font-black text-slate-900 leading-tight">{activeGame.title}</h2>
                                <p className="text-xs font-black text-blue-500 uppercase tracking-widest">{engagementCategory} Edition • Timer: {Math.floor(gameTimer/60)}:{(gameTimer%60).toString().padStart(2,'0')} • Points: {gameScore}</p>
                            </div>
                        </div>

                        {/* MINI TOKEN NAV IN GAME */}
                        <div className="bg-slate-900 text-white px-8 py-4 rounded-[2.5rem] flex items-center gap-4 shadow-xl shadow-slate-200">
                           <div className="text-right">
                              <p className="text-[10px] font-bold text-white/30 uppercase">Your Token</p>
                              <p className="text-xl font-black">{hasToken ? tokenData.number : 'No Token'}</p>
                           </div>
                           <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                              <p className="text-lg font-black text-blue-500">{hasToken ? tokenData.position : '-'}</p>
                           </div>
                        </div>
                    </div>

                    {/* Game Content Area */}
                    <div className="flex-grow flex items-center justify-center">
                        <div className="w-full max-w-4xl h-full bg-white rounded-[4rem] shadow-2xl border-8 border-slate-50 overflow-hidden relative group">
                            
                            {/* ========== GAME ENGINES ========== */}

                            {/* 1. BREATHING BUBBLE */}
                            {activeGame.id === 'bubble' && <BreathingBubble />}

                            {/* 2. MEMORY MATCH (Logic Challenge / Organ Match / Senior Memory) */}
                            {(activeGame.id === 'memory' || activeGame.id === 'kid-organ' || activeGame.id === 'senior-card') && (
                                <MemoryMatchGame setGameScore={setGameScore} gameScore={gameScore} />
                            )}

                            {/* 3. HEALTH QUIZ (kids + crossword = Q&A format) */}
                            {(activeGame.id === 'kid-quiz' || activeGame.id === 'crossword') && (
                                <HealthQuizGame setGameScore={setGameScore} gameScore={gameScore} />
                            )}

                            {/* 4. WORD SCRAMBLE (Recipe Scrambler / Senior Word Search) */}
                            {(activeGame.id === 'recipe' || activeGame.id === 'senior-search') && (
                                <WordScrambleGame setGameScore={setGameScore} gameScore={gameScore} />
                            )}

                            {/* 5. GUIDED MEDITATION (senior + adult) */}
                            {(activeGame.id === 'meditation' || activeGame.id === 'senior-songs') && (
                                <MeditationGame />
                            )}

                            {/* 6. VIRTUAL COLORING (kids) */}
                            {(activeGame.id === 'kid-color') && (
                                <ColoringGame setGameScore={setGameScore} />
                            )}

                            {/* 7. RUNNER GAME (kid-runner) */}
                            {activeGame.id === 'kid-runner' && (
                                <RunnerGame setGameScore={setGameScore} gameScore={gameScore} />
                            )}

                            {/* 8. PUZZLE / JIGSAW (kid-puzzles) */}
                            {activeGame.id === 'kid-puzzles' && (
                                <PuzzleGame setGameScore={setGameScore} gameScore={gameScore} />
                            )}

                            {/* 9. STORY / RHYMES / SENIOR STORY */}
                            {(activeGame.id === 'kid-rhymes' || activeGame.id === 'senior-story') && (
                                <StoryGame />
                            )}

                            {/* TURN IS NEAR OVERLAY (SMART FEATURE) */}
                            {hasToken && tokenData.position <= 2 && (
                                <motion.div 
                                    initial={{ opacity: 0 }} 
                                    animate={{ opacity: 1 }} 
                                    className="absolute inset-0 bg-slate-900/90 backdrop-blur-md z-10 flex flex-col items-center justify-center p-10 text-center"
                                >
                                    <div className="w-24 h-24 bg-rose-500 rounded-full flex items-center justify-center text-white mb-8 animate-bounce shadow-[0_0_50px_rgba(244,63,94,0.6)]">
                                        <AlertTriangle size={48} />
                                    </div>
                                    <h3 className="text-5xl font-black text-white mb-4">You're up NEXT!</h3>
                                    <p className="text-slate-400 text-xl font-bold max-w-md mb-12">Game paused. Please proceed to <span className="text-white">Room {tokenData.room}</span> immediately. Dr. Sharma is waiting.</p>
                                    <button 
                                        onClick={() => {setActiveGame(null); setView('active-token');}}
                                        className="px-12 py-6 bg-white text-slate-900 rounded-[2rem] font-black text-2xl shadow-2xl transition-transform hover:scale-105"
                                    >
                                        Go to Room Tracking 🚀
                                    </button>
                                </motion.div>
                            )}
                        </div>
                    </div>

                    {/* Game Footer */}
                    <div className="mt-12 flex justify-between items-center px-4">
                        <div className="flex gap-10">
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Time in Zone</p>
                                <p className="text-xl font-black text-slate-800">{Math.floor(gameTimer/60)}:{(gameTimer%60).toString().padStart(2,'0')}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Difficulty</p>
                                <p className="text-xl font-black text-blue-600">Dynamic</p>
                            </div>
                        </div>
                        <div className="flex gap-4">
                           <button className="p-4 bg-slate-100 rounded-2xl text-slate-500 hover:text-blue-600 transition-all"><Volume2 /></button>
                           <button className="p-4 bg-slate-100 rounded-2xl text-slate-500 hover:text-blue-600 transition-all"><Pause /></button>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* PROFILE VIEW */}
            {view === 'profile' && (
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-6xl mx-auto space-y-10">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                     <div className="lg:col-span-4 space-y-8">
                        <div className="bg-white p-10 rounded-[4rem] shadow-2xl border border-slate-100 text-center relative overflow-hidden">
                           <div className="absolute top-0 left-0 w-full h-32 medical-gradient opacity-10"></div>
                           <div className="relative z-10">
                              <div className="relative inline-block mb-6">
                                 <img src={`https://ui-avatars.com/api/?name=${patientProfile?.user?.name || 'User'}&size=200&background=2563eb&color=fff`} className="w-40 h-40 rounded-[3rem] border-8 border-white shadow-2xl" />
                                 <div className="absolute bottom-2 right-2 w-10 h-10 bg-emerald-500 border-4 border-white rounded-2xl shadow-lg flex items-center justify-center">
                                    <CheckCircle size={18} className="text-white" />
                                 </div>
                              </div>
                              <h2 className="text-3xl font-black text-slate-900 leading-none mb-2">{patientProfile?.user?.name || 'Loading...'}</h2>
                              <p className="text-blue-500 font-black text-[10px] uppercase tracking-[0.2em] bg-blue-50 px-4 py-1.5 rounded-full inline-block">MEMBER SINCE 2026</p>
                              
                              <div className="mt-10 space-y-4 text-left border-t border-slate-50 pt-8">
                                 <div className="flex items-center gap-4 text-slate-500 font-bold text-sm">
                                    <Mail className="text-blue-600" size={16} /> {patientProfile?.user?.email}
                                 </div>
                                 <div className="flex items-center gap-4 text-slate-500 font-bold text-sm">
                                    <Phone className="text-blue-600" size={16} /> {patientProfile?.user?.phone}
                                 </div>
                                 <div className="flex items-center gap-4 text-slate-500 font-bold text-sm">
                                    <Award className="text-amber-500" size={16} /> {patientProfile?.stats?.totalPoints || 0} Mindful Points
                                 </div>
                              </div>
                              
                              {patientProfile?.stats?.activeToken && (
                                <div className="mt-8 p-6 bg-slate-900 rounded-3xl text-left">
                                    <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">Active Queue Status</p>
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <p className="text-white font-black text-lg">{patientProfile.stats.activeToken.number}</p>
                                            <p className="text-blue-400 text-xs font-bold">{patientProfile.stats.activeToken.room}</p>
                                        </div>
                                        <div className="bg-white/10 px-3 py-1 rounded-xl text-white text-xs font-black">
                                            #{patientProfile.stats.activeToken.position}
                                        </div>
                                    </div>
                                </div>
                              )}

                              <button className="w-full mt-10 py-5 rounded-[2rem] bg-slate-50 text-slate-900 font-black text-sm border-2 border-slate-100 hover:border-blue-200 transition-all">Download Medical ID Card</button>
                           </div>
                        </div>
                     </div>

                     <div className="lg:col-span-8 space-y-10">
                        <div className="bg-white p-10 rounded-[4rem] shadow-2xl border border-slate-100">
                           <div className="flex items-center justify-between mb-10">
                              <h4 className="text-2xl font-black text-slate-900 tracking-tight">Recent Live Consultations</h4>
                              <div className="flex gap-2">
                                 <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
                                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Live Updates On</span>
                              </div>
                           </div>
                           <div className="space-y-6">
                              {prescriptions.length > 0 ? prescriptions.slice(0, 5).map((item, i) => (
                                 <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-7 rounded-[2.5rem] border border-slate-50 hover:bg-slate-50/50 transition-all group">
                                    <div className="flex items-center gap-6">
                                       <div className="flex flex-col items-center justify-center w-20 h-20 bg-white rounded-3xl border-2 border-slate-50 shadow-sm shrink-0">
                                          <p className="text-[10px] font-black text-slate-400 uppercase leading-none mb-1">{new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short' })}</p>
                                          <p className="text-2xl font-black text-slate-800 leading-none">{new Date(item.createdAt).getDate()}</p>
                                       </div>
                                       <div>
                                          <p className="text-xl font-black text-slate-900 group-hover:text-blue-600 transition-colors">Dr. {item.doctorName}</p>
                                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{item.diagnosis.slice(0, 30)}... • {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                       </div>
                                    </div>
                                    <div className="mt-4 sm:mt-0 flex items-center gap-3">
                                       <span className={cn("px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest leading-none bg-emerald-50 text-emerald-600")}>
                                          COMPLETED
                                       </span>
                                       <button onClick={() => setView('prescriptions')} className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                                          <FileText size={18} />
                                       </button>
                                    </div>
                                 </div>
                              )) : (
                                <div className="text-center py-20 bg-slate-50 rounded-[3rem] border-4 border-dashed border-slate-200">
                                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                                        <Clock size={32} />
                                    </div>
                                    <p className="text-slate-400 font-black">No past consultations found</p>
                                    <p className="text-xs text-slate-300 font-bold uppercase mt-2">Your history will appear here in real-time</p>
                                </div>
                              )}
                           </div>
                        </div>
                     </div>
                  </div>
               </motion.div>
            )}

            {/* FEEDBACK VIEW */}
            {view === 'feedback' && (
               <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-3xl mx-auto">
                  <div className="bg-white rounded-[4rem] p-16 shadow-2xl border border-slate-100 text-center space-y-10">
                     <div className="inline-flex p-8 bg-blue-50 rounded-[3rem] text-blue-600 shadow-inner">
                        <Smile size={64} strokeWidth={2.5} />
                     </div>
                     <div className="space-y-4">
                        <h2 className="text-5xl font-black tracking-tight text-slate-900">How's your experience?</h2>
                        <p className="text-slate-500 font-medium text-lg max-w-md mx-auto">Your feedback directly helps us improve the Smart Queue system for everyone.</p>
                     </div>

                     <div className="flex justify-center gap-3 py-6">
                        {[1, 2, 3, 4, 5].map(star => (
                           <motion.div 
                              key={star} 
                              onClick={() => setRating(star)}
                              whileHover={{ scale: 1.2, rotate: 15 }} 
                              whileTap={{ scale: 0.9 }}
                              className="cursor-pointer p-4 group"
                           >
                              <Star size={56} className={cn("transition-colors fill-current", rating >= star ? "text-amber-400" : "text-slate-100")} />
                           </motion.div>
                        ))}
                     </div>

                     <div className="space-y-6">
                        <textarea id="feedback-comment" placeholder="Tell us more about the staff, waiting time, or engagement zone..." className="w-full p-8 rounded-[2.5rem] bg-slate-50 border-none outline-none text-slate-900 font-medium h-40 focus:bg-white focus:ring-4 focus:ring-blue-100 transition-all text-lg"></textarea>
                        <button 
                           onClick={async () => {
                              try {
                                 const comment = document.getElementById('feedback-comment').value;
                                 await patientSvc.submitFeedback({
                                    rating,
                                    comment,
                                    tokenId: tokenData?.id || tokenData?.token
                                 });
                                 triggerAlert("Thank you! Feedback submitted.");
                                 setView('home');
                              } catch (err) {
                                 triggerAlert("Error submitting feedback. Try again later.");
                              }
                           }}
                           className="w-full py-6 rounded-[2rem] bg-blue-600 text-white font-black text-2xl shadow-2xl shadow-blue-200"
                        >
                           Submit Experience
                        </button>
                     </div>
                  </div>
               </motion.div>
            )}
            {/* PRESCRIPTIONS VIEW */}
            {view === 'prescriptions' && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="max-w-5xl mx-auto space-y-10 pb-20">
                    <div className="flex items-center justify-between">
                         <div>
                            <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-2">My Digital Prescriptions</h2>
                            <p className="text-slate-500 font-medium">Verify your clinical records and medication protocols.</p>
                         </div>
                         <div className="bg-blue-600 p-4 rounded-3xl text-white shadow-xl shadow-blue-200">
                             <FileText size={32} />
                         </div>
                    </div>

                    <div className="grid grid-cols-1 gap-8">
                        {prescriptions.length > 0 ? prescriptions.map((px) => (
                            <div key={px._id} className="bg-white rounded-[3.5rem] p-10 shadow-2xl border border-slate-100 group hover:border-blue-500 transition-all">
                                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                                    <div className="flex items-center gap-6">
                                        <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 shadow-sm shrink-0">
                                            <Activity size={28} />
                                        </div>
                                        <div>
                                           <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1">
                                               {new Date(px.createdAt).toLocaleDateString()} • {px.doctorId?.specialization || 'Clinical Assessment'}
                                           </p>
                                            <h3 className="text-2xl font-black text-slate-900 leading-none mb-2">Dr. {px.doctorId?.user?.name || 'Internal Medicine'}</h3>
                                            <p className="text-sm font-bold text-slate-400">Diagnosis: {px.notes || 'Routine Assessment'}</p>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-4">
                                        <button className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all">Download RX</button>
                                    </div>
                                </div>
                                
                                <div className="mt-10 pt-10 border-t border-slate-50 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {px.medications.map((m, i) => (
                                        <div key={i} className="flex gap-4 p-5 bg-slate-50 rounded-3xl group-hover:bg-blue-50/30 transition-colors border border-transparent group-hover:border-blue-100">
                                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 shrink-0 shadow-sm"><Plus size={16} /></div>
                                            <div>
                                                <p className="text-sm font-black text-slate-800 leading-none mb-1">{m.name} {m.dosage}</p>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{m.frequency} • {m.duration}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )) : (
                            <div className="py-20 text-center space-y-8 bg-white rounded-[4rem] border-4 border-dashed border-slate-100/50">
                                <div className="p-8 bg-slate-50 inline-block rounded-full text-slate-200"><FileText size={80} /></div>
                                <p className="text-slate-400 font-bold max-w-sm mx-auto italic">No prescriptions identified for your profile yet. Recent clinical assessments appear here automatically.</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            )}

          </AnimatePresence>
        </main>
      </div>

      {/* GLOBAL ALERTS */}
      <AnimatePresence>
        {showNotification && (
          <motion.div 
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-24 lg:bottom-10 right-6 z-[100] w-[calc(100%-3rem)] sm:w-96"
          >
            <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-[0_30px_60px_-15px_rgba(30,41,59,0.5)] border border-slate-800 relative overflow-hidden group">
               <div className="absolute top-0 left-0 w-2 h-full bg-blue-600"></div>
               <div className="flex gap-6 items-start">
                  <div className="bg-blue-600/20 p-3 rounded-2xl">
                     <Bell size={24} className="text-blue-500 animate-bounce" />
                  </div>
                  <div className="flex-grow">
                     <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] mb-2 leading-none">Smart Dispatch Alert</p>
                     <p className="text-lg font-bold leading-snug">{notificationMsg}</p>
                     <div className="mt-4 flex items-center gap-2 text-[10px] font-black text-white/30 uppercase tracking-widest">
                        <Clock size={12} /> Received Just Now
                     </div>
                  </div>
                  <button onClick={() => setShowNotification(false)} className="text-white/20 hover:text-white transition-colors">
                     <X size={20} />
                  </button>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PatientDashboard;
