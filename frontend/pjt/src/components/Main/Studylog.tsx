import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar as CalendarIcon,
  Sparkles,
  ScanLine,
  ArrowUpRight,
  Terminal,
  Cpu,
  Globe,
  Database,
  Hash,
  Code2,
} from 'lucide-react';

// --- [Logic 1] 날짜 유틸리티 ---
const getFormattedDate = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// --- [Logic 2] 데이터 인터페이스 및 카테고리 스타일 정의 ---
interface LogData {
  id: string;
  title: string;
  category: 'OS' | 'NETWORK' | 'DATABASE' | 'ALGORITHM' | 'DS';
  date: string;
  score: number | null;
  status: 'PASS' | 'FAIL' | 'PENDING';
}

const CATEGORY_STYLE = {
  OS: { icon: Cpu, color: 'text-blue-400', glow: 'rgba(96, 165, 250, 0.5)', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
  NETWORK: { icon: Globe, color: 'text-emerald-400', glow: 'rgba(52, 211, 153, 0.5)', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  DATABASE: { icon: Database, color: 'text-amber-400', glow: 'rgba(251, 191, 36, 0.5)', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
  ALGORITHM: { icon: Hash, color: 'text-purple-400', glow: 'rgba(192, 132, 252, 0.5)', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
  DS: { icon: Code2, color: 'text-rose-400', glow: 'rgba(251, 113, 133, 0.5)', bg: 'bg-rose-500/10', border: 'border-rose-500/20' },
};

// --- [Logic 2 + 1] 목업 데이터 ---
const generateMockLogs = (): LogData[] => [
  { id: '1', title: 'Virtual Memory & Paging', category: 'OS', date: getFormattedDate(0), score: 92, status: 'PASS' },
  { id: '2', title: 'TCP/IP 3-Way Handshake', category: 'NETWORK', date: getFormattedDate(0), score: 85, status: 'PASS' },
  { id: '3', title: 'B-Tree Index Strategy', category: 'DATABASE', date: getFormattedDate(0), score: 45, status: 'FAIL' },
  { id: '4', title: 'Dijkstra Algorithm', category: 'ALGORITHM', date: getFormattedDate(0), score: null, status: 'PENDING' },
  // 스크롤 테스트를 위한 더미 데이터 추가
  { id: '5', title: 'Process Scheduling', category: 'OS', date: getFormattedDate(0), score: 88, status: 'PASS' },
  { id: '6', title: 'Normalization Forms', category: 'DATABASE', date: getFormattedDate(0), score: 96, status: 'PASS' },
  { id: '7', title: 'Graph Traversal (DFS/BFS)', category: 'ALGORITHM', date: getFormattedDate(0), score: null, status: 'PENDING' },
  { id: '8', title: 'HTTP vs HTTPS', category: 'NETWORK', date: getFormattedDate(0), score: 100, status: 'PASS' },
];

const MOCK_LOGS = generateMockLogs();

const StudyLog: React.FC = () => {
  // --- [Logic 1] 상태 관리 ---
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [pulsedId, setPulsedId] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: -9999, y: -9999 });
  const userName = '재각';

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const currentLogs = useMemo(
    () => MOCK_LOGS.filter((log) => log.date === formatDate(selectedDate)),
    [selectedDate]
  );

  const averageScore = useMemo(() => {
    const scoredLogs = currentLogs.filter(l => l.score !== null);
    if (scoredLogs.length === 0) return 0;
    return Math.round(scoredLogs.reduce((acc, curr) => acc + (curr.score || 0), 0) / scoredLogs.length);
  }, [currentLogs]);

  const calendarDays = useMemo(() => {
    const days = [] as Date[];
    for (let i = -3; i <= 3; i++) {
      const day = new Date(selectedDate);
      day.setDate(selectedDate.getDate() + i);
      days.push(day);
    }
    return days;
  }, [selectedDate]);

  return (
    <div
      className="relative w-full min-h-screen flex flex-col items-center py-12 px-4 overflow-hidden
      bg-gradient-to-b from-[#050506] via-[#030304] to-[#020203]
      text-white selection:bg-white/20 font-sans"
    >
      <style>{`
        /* [Logic 1] Visual Effects */
        .obsidian-card {
          background: linear-gradient(180deg, rgba(18, 18, 22, 0.8), rgba(10, 10, 14, 0.9));
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.06);
          box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.7), 0 18px 40px -20px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.03);
          transition: all 0.35s ease;
          position: relative;
          overflow: hidden;
        }
        .obsidian-card:hover {
          background: rgba(255, 255, 255, 0.03);
          transform: translateY(-4px) scale(1.01);
          box-shadow: 0 0 30px -20px rgba(255, 255, 255, 0.15);
        }
        .neon-btn { position: relative; background: transparent; transition: all 0.25s ease; }
        .neon-btn.active {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.15);
          box-shadow: 0 0 16px -10px rgba(255, 255, 255, 0.25);
        }
        .text-gradient {
          background: linear-gradient(to right, #fff, #94a3b8);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        @keyframes neonPulse {
          0% { box-shadow: 0 0 0 rgba(255, 255, 255, 0); }
          40% { box-shadow: 0 0 24px rgba(255, 255, 255, 0.35); }
          100% { box-shadow: 0 0 0 rgba(255, 255, 255, 0); }
        }
        .pulse { animation: neonPulse 0.6s ease-out; }
        .cursor-glow {
          position: absolute; width: 200px; height: 200px; border-radius: 50%; pointer-events: none;
          background: radial-gradient(circle, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0));
          transform: translate(-50%, -50%); filter: blur(20px); opacity: 0; transition: opacity 0.25s ease;
        }
        .obsidian-card:hover .cursor-glow { opacity: 1; }
        
        /* 커스텀 스크롤바 스타일 */
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.02);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.15);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.25);
        }
      `}</style>

      {/* 배경 조명 효과 */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[450px] bg-indigo-500/10 rounded-full blur-[160px] pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-[700px] h-[350px] bg-blue-500/5 rounded-full blur-[140px] pointer-events-none"></div>

      {/* [수정 포인트] max-w-5xl -> max-w-4xl (전체 너비 축소) */}
      <div className="relative z-10 w-full max-w-4xl flex flex-col gap-10">
        
        {/* --- Header --- */}
        <header className="flex flex-col md:flex-row justify-between items-end border-b border-white/5 pb-6">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-white/60 font-mono tracking-widest uppercase flex items-center gap-2">
                <Terminal size={10} /> System v2.4
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
            </div>
            <h1 className="text-5xl font-black tracking-tight text-white flex items-center gap-3">
              아카이브 <span className="text-gradient font-light">plan</span> <Sparkles className="text-white/60 w-5 h-5" />
            </h1>
            <p className="text-white/40 text-sm">Welcome back, <span className="text-white font-semibold">{userName}</span>. Logic modules ready.</p>
          </div>

          <div className="flex gap-4">
            <div className="obsidian-card px-5 py-3 rounded-xl flex flex-col items-end min-w-[120px]">
              <span className="text-[10px] text-white/40 font-mono uppercase mb-1">Avg Score</span>
              <span className="text-2xl font-bold text-indigo-400 font-mono">{averageScore > 0 ? averageScore : '--'}</span>
            </div>
            <div className="obsidian-card px-5 py-3 rounded-xl flex flex-col items-end min-w-[120px]">
              <span className="text-[10px] text-white/40 font-mono uppercase mb-1">Tasks</span>
              <span className="text-2xl font-bold text-white">{currentLogs.length}</span>
            </div>
          </div>
        </header>

        {/* --- Calendar Section --- */}
        <section className="w-full space-y-6">
          <div className="flex justify-between items-center px-2">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/60"><CalendarIcon size={22} /></div>
              <div>
                <h2 className="text-2xl font-bold text-white tracking-wide">{selectedDate.toLocaleString('default', { month: 'long' })}</h2>
                <span className="text-white/30 font-mono text-sm tracking-widest">// {selectedDate.getFullYear()} SEASON</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button onClick={() => { const d = new Date(selectedDate); d.setDate(d.getDate() - 1); setSelectedDate(d); }} className="w-10 h-10 flex items-center justify-center rounded-xl border border-white/10 hover:bg-white/10 hover:border-white/30 transition-all text-white/60 hover:text-white active:scale-95"><ChevronLeft size={18} /></button>
              <button onClick={() => { const d = new Date(selectedDate); d.setDate(d.getDate() + 1); setSelectedDate(d); }} className="w-10 h-10 flex items-center justify-center rounded-xl border border-white/10 hover:bg-white/10 hover:border-white/30 transition-all text-white/60 hover:text-white active:scale-95"><ChevronRight size={18} /></button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-3">
            {calendarDays.map((date, index) => {
              const isSelected = formatDate(date) === formatDate(selectedDate);
              const hasData = MOCK_LOGS.some((log) => log.date === formatDate(date));

              return (
                <button key={index} onClick={() => setSelectedDate(date)} className={`neon-btn relative flex flex-col items-center justify-center py-5 rounded-2xl group ${isSelected ? 'active' : 'border border-white/5 hover:bg-white/5 hover:border-white/20'}`}>
                  <span className={`text-[10px] font-bold uppercase tracking-widest mb-1.5 transition-colors ${isSelected ? 'text-white/60' : 'text-white/30 group-hover:text-white/60'}`}>{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][date.getDay()]}</span>
                  <span className={`day-num text-2xl font-mono font-bold transition-all ${isSelected ? 'scale-110 text-white' : 'text-white/70 group-hover:text-white'}`}>{date.getDate()}</span>
                  {hasData && (<div className={`mt-3 rounded-full transition-all duration-300 ${isSelected ? 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)] w-5 h-1' : 'bg-white/20 group-hover:bg-white/50 w-1 h-1'}`}></div>)}
                </button>
              );
            })}
          </div>
        </section>

        {/* --- Log List Section --- */}
        <section className="w-full">
          <div className="flex items-center gap-3 mb-6 px-2">
            <ScanLine size={18} className="text-white/60" />
            <span className="text-sm font-bold text-white/80 uppercase tracking-widest">Detected Logs <span className="ml-2 px-2 py-0.5 rounded-full bg-white/10 text-white border border-white/5 text-xs font-mono">{currentLogs.length.toString().padStart(2, '0')}</span></span>
          </div>

          {currentLogs.length > 0 ? (
            /* [수정 포인트] h-[600px] -> h-[500px] (리스트 높이 축소) */
            <div className="h-[500px] overflow-y-auto pr-4 custom-scrollbar">
              <div className="grid grid-cols-1 gap-4 pb-4">
                {currentLogs.map((log) => {
                  const CategoryInfo = CATEGORY_STYLE[log.category];
                  const Icon = CategoryInfo.icon;
                  
                  return (
                    <div
                      key={log.id}
                      onMouseMove={(e) => {
                        const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
                        setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
                      }}
                      onMouseLeave={() => setMousePos({ x: -9999, y: -9999 })}
                      onClick={() => { setPulsedId(log.id); setTimeout(() => setPulsedId(null), 600); }}
                      className={`obsidian-card rounded-2xl p-6 group cursor-pointer ${pulsedId === log.id ? 'pulse' : ''}`}
                    >
                      {/* Interactive Cursor Glow */}
                      <div className="cursor-glow" style={{ left: `${mousePos.x}px`, top: `${mousePos.y}px` }}></div>
                      
                      {/* Accent Bar */}
                      <div className={`absolute left-0 top-0 bottom-0 w-[3px] ${CategoryInfo.bg.replace('/10', '')} opacity-0 group-hover:opacity-100 transition-opacity`}></div>

                      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6">
                        
                        {/* Icon Block */}
                        <div className={`relative w-16 h-16 shrink-0 rounded-2xl flex items-center justify-center border ${CategoryInfo.border} ${CategoryInfo.bg} group-hover:bg-opacity-20 transition-all duration-300`}>
                            <Icon size={28} className={CategoryInfo.color} />
                            <div className="absolute inset-0 rounded-2xl opacity-20 group-hover:opacity-40 transition-opacity" style={{ boxShadow: `inset 0 0 20px ${CategoryInfo.glow}` }}></div>
                        </div>

                        {/* Content Block */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-[10px] font-black tracking-[0.2em] uppercase px-2 py-0.5 rounded ${CategoryInfo.bg} ${CategoryInfo.color} bg-opacity-10 border ${CategoryInfo.border} border-opacity-30`}>
                              {log.category}
                            </span>
                            <span className="text-[10px] text-white/20 font-mono">ID: {log.id}</span>
                          </div>
                          <h3 className="text-xl font-bold text-white group-hover:text-indigo-100 transition-colors truncate">{log.title}</h3>
                          
                          <div className="flex items-center gap-4 mt-3">
                            <div className="flex items-center gap-2">
                                {log.status === 'PASS' && (<span className="text-emerald-400/80 font-bold text-xs flex items-center gap-1.5 bg-emerald-400/10 px-2 py-0.5 rounded-full"><CheckCircle2 size={12} /> PASS</span>)}
                                {log.status === 'FAIL' && (<span className="text-rose-400/80 font-bold text-xs flex items-center gap-1.5 bg-rose-400/10 px-2 py-0.5 rounded-full"><XCircle size={12} /> FAIL</span>)}
                                {log.status === 'PENDING' && (<span className="text-white/40 font-bold text-xs flex items-center gap-1.5 bg-white/5 px-2 py-0.5 rounded-full"><Clock size={12} /> PENDING</span>)}
                            </div>
                          </div>
                        </div>

                        {/* Score Block */}
                        <div className="flex flex-row md:flex-col items-end gap-1 md:gap-0 mt-2 md:mt-0 w-full md:w-auto justify-between md:justify-center border-t md:border-t-0 border-white/5 pt-3 md:pt-0">
                            <span className="text-[10px] text-white/20 uppercase tracking-wider block md:mb-1">Score</span>
                            <div className="flex items-baseline gap-1">
                                <span className={`text-4xl font-mono font-black italic leading-none tracking-tighter ${log.score ? 'text-white' : 'text-white/10'} group-hover:text-white transition-colors`}>
                                    {log.score !== null ? log.score : '--'}
                                </span>
                                <span className="text-xs text-white/30 font-medium hidden md:inline">pts</span>
                            </div>
                        </div>

                        {/* Arrow Action */}
                        <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <ArrowUpRight size={16} className="text-white/40" />
                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* [수정 포인트] h-[400px] -> h-[300px] (빈 화면 높이도 같이 축소) */
            <div className="h-[300px] w-full flex flex-col items-center justify-center border border-dashed border-white/10 rounded-2xl bg-white/[0.02] group">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-500">
                <BookOpen className="w-6 h-6 text-white/20" />
              </div>
              <p className="text-white/30 font-light text-sm">No records detected for this timeline.</p>
              <button className="mt-4 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs text-white/60 font-mono transition-colors">
                Initialize New Log
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default StudyLog;