import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, BookOpen, CheckCircle2, XCircle, Clock, ScanLine, Cpu, Globe, Database, Hash, Code2 } from 'lucide-react';

const MONTH_LABELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
const getFormattedDate = (d: Date) => d.toISOString().slice(0, 10);

const ContributionGraph: React.FC<{ data: { date: string; count: number; level: number }[] }> = ({ data }) => {
    const grid = useMemo(() => {
        if (data.length === 0) return [];
        const today = new Date();
        const endDate = new Date(today);
        const startDate = new Date(today);
        startDate.setFullYear(startDate.getFullYear() - 1);
        
        const days = [];
        for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
            const dateString = getFormattedDate(d);
            const dayData = data.find(c => c.date === dateString);
            days.push({ date: dateString, count: dayData?.count || 0, level: dayData?.level || 0 });
        }
        return days.slice(-371); // Ensure 53 weeks
    }, [data]);

    const getColorClass = (level: number) => {
        if (level > 3) return 'bg-indigo-600'; if (level > 2) return 'bg-indigo-500'; if (level > 1) return 'bg-indigo-400'; if (level > 0) return 'bg-indigo-300'; return 'bg-gray-800';
    };

    const monthLabels = useMemo(() => {
        const labels: { label: string; colStart: number }[] = [];
        let lastMonth = -1;
        grid.forEach((day, i) => {
            const month = new Date(day.date).getMonth();
            const weekIndex = Math.floor(i / 7);
            if (month !== lastMonth) {
                labels.push({ label: MONTH_LABELS[month], colStart: weekIndex + 1 });
                lastMonth = month;
            }
        });
        return labels;
    }, [grid]);

    const totalWeeks = Math.ceil(grid.length / 7);

    return (
        <div className="relative w-full">
            <div className="grid" style={{ gridTemplateColumns: `repeat(${totalWeeks}, minmax(0, 1fr))`, gridAutoFlow: 'column' }}>
                {monthLabels.map(({ label, colStart }) => ( <div key={colStart} className="text-[10px] text-gray-400 mb-1" style={{ gridColumnStart: colStart }}>{label}</div> ))}
            </div>
            <div className="grid grid-cols-53 grid-rows-7 grid-flow-col gap-0.5" style={{ gridTemplateColumns: `repeat(${totalWeeks}, minmax(0, 1fr))`}}>
                {grid.map((day, i) => ( <div key={i} className={`aspect-square rounded-[2px] ${getColorClass(day.level)}`} title={`${day.count} contributions on ${day.date}`} /> ))}
            </div>
        </div>
    );
};

const StudyLog: React.FC = () => {
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const userName = 'Cristiano Ronaldo';

    interface LogData { id: string; title: string; category: 'OS' | 'NETWORK' | 'DATABASE' | 'ALGORITHM' | 'DS'; date: string; score: number | null; status: 'PASS' | 'FAIL' | 'PENDING'; }
    const CATEGORY_STYLE: Record<LogData['category'], { icon: React.ElementType; color: string; bg: string; border: string; }> = { OS: { icon: Cpu, color: 'text-blue-400', bg: 'bg-blue-900', border: 'border-blue-500/20' }, NETWORK: { icon: Globe, color: 'text-emerald-400', bg: 'bg-emerald-900', border: 'border-emerald-500/20' }, DATABASE: { icon: Database, color: 'text-amber-400', bg: 'bg-amber-900', border: 'border-amber-500/20' }, ALGORITHM: { icon: Hash, color: 'text-purple-400', bg: 'bg-purple-900', border: 'border-purple-500/20' }, DS: { icon: Code2, color: 'text-rose-400', bg: 'bg-rose-900', border: 'border-rose-500/20' }, };
    
    const MOCK_LOGS: LogData[] = useMemo(() => {
        const d = (offset = 0) => { const dt = new Date(); dt.setDate(dt.getDate() + offset); return getFormattedDate(dt); };
        return [ { id: '1', title: 'Virtual Memory', category: 'OS', date: d(0), score: 92, status: 'PASS' }, /* ... more logs ... */ ];
    }, []);

    // CORRECT ORDER OF useMemo HOOKS
    const dailyContributions = useMemo(() => {
        const dataMap = new Map<string, number>();
        MOCK_LOGS.forEach(log => dataMap.set(log.date, (dataMap.get(log.date) || 0) + 1));
        const contributions: { date: string, count: number, level: number }[] = [];
        const today = new Date(); const oneYearAgo = new Date(today); oneYearAgo.setFullYear(today.getFullYear() - 1);
        for (let d = new Date(oneYearAgo); d <= today; d.setDate(d.getDate() + 1)) {
            const dateStr = getFormattedDate(d);
            const count = dataMap.get(dateStr) || 0;
            let level = 0;
            if (count > 0) level = 1; if (count > 1) level = 2; if (count > 2) level = 3; if (count > 3) level = 4;
            contributions.push({ date: dateStr, count, level });
        }
        return contributions;
    }, [MOCK_LOGS]);

    const { totalDays, maxStreak, thisMonthContributions } = useMemo(() => {
        const dataMap = new Map<string, number>();
        MOCK_LOGS.forEach(log => dataMap.set(log.date, (dataMap.get(log.date) || 0) + 1));
        const totalDays = dataMap.size;
        let maxStreak = 0, currentStreak = 0;
        if (MOCK_LOGS.length > 0) {
            const sortedDates = [...dataMap.keys()].sort();
            currentStreak = 1; maxStreak = 1;
            for (let i = 1; i < sortedDates.length; i++) {
                const currentDate = new Date(sortedDates[i]);
                const prevDate = new Date(sortedDates[i - 1]);
                if ((currentDate.getTime() - prevDate.getTime()) === (24 * 60 * 60 * 1000)) { currentStreak++; } else { currentStreak = 1; }
                if (currentStreak > maxStreak) maxStreak = currentStreak;
            }
        }
        const thisMonth = new Date().getMonth();
        const thisMonthContributions = MOCK_LOGS.filter(log => new Date(log.date).getMonth() === thisMonth).length;
        return { totalDays, maxStreak, thisMonthContributions };
    }, [MOCK_LOGS]);
    
    const categoryProgress = useMemo(() => {
        const counts = MOCK_LOGS.reduce((acc, log) => { acc[log.category] = (acc[log.category] || 0) + 1; return acc; }, {} as Record<LogData['category'], number>);
        const total = MOCK_LOGS.length;
        if (total === 0) return [];
        return Object.entries(counts).map(([category, count]) => ({ category: category as LogData['category'], percentage: Math.round((count / total) * 100), style: CATEGORY_STYLE[category as LogData['category']] })).sort((a, b) => b.percentage - a.percentage);
    }, [MOCK_LOGS]);

    const { currentLogs, averageScore } = useMemo(() => {
        const logs = MOCK_LOGS.filter(log => log.date === getFormattedDate(selectedDate));
        const scoredLogs = logs.filter(l => l.score !== null);
        const avg = scoredLogs.length === 0 ? 0 : Math.round(scoredLogs.reduce((acc, curr) => acc + (curr.score || 0), 0) / scoredLogs.length);
        return { currentLogs: logs, averageScore: avg };
    }, [selectedDate, MOCK_LOGS]);
    
    const calendarDays = useMemo(() => {
        const days = [];
        for (let i = -3; i <= 3; i++) {
            const day = new Date(selectedDate);
            day.setDate(selectedDate.getDate() + i);
            days.push(day);
        }
        return days;
    }, [selectedDate]);

    // JSX remains the same as the last correct version
    return (
        <div className="grid grid-cols-12 gap-8 h-full w-full px-6 py-8 bg-[#0a0a0a] text-white font-sans">
            {/* --- Left Column --- */}
            <div className="col-span-7 flex flex-col gap-6">
                <header className="flex flex-col items-start">
                    <h1 className="text-5xl font-black tracking-tighter text-white mb-4">My Study Log</h1>
                    <div className="grid grid-cols-3 gap-4 w-full">
                        <div className="bg-[#111111] border border-white/10 p-3 rounded-2xl flex flex-col items-center justify-center">
                            <span className="text-2xl font-bold text-indigo-400 font-mono">{averageScore > 0 ? averageScore : '--'}</span>
                            <span className="text-[10px] text-white/40 font-mono uppercase mt-1">Avg Score</span>
                        </div>
                        <div className="bg-[#111111] border border-white/10 p-3 rounded-2xl flex flex-col items-center justify-center">
                            <span className="text-2xl font-bold text-white">{currentLogs.length}</span>
                            <span className="text-[10px] text-white/40 uppercase mt-1">Tasks</span>
                        </div>
                        <div className="bg-[#111111] border border-white/10 p-3 rounded-2xl flex flex-col items-center justify-center">
                            <span className="text-2xl font-bold text-emerald-400 font-mono">{maxStreak}</span>
                            <span className="text-[10px] text-white/40 font-mono uppercase mt-1">Max Streak</span>
                        </div>
                    </div>
                </header>
                <section className="w-full">
                    <div className="flex justify-between items-center mb-3">
                        <h2 className="text-2xl font-bold text-white">{selectedDate.toLocaleString('default', { month: 'long' })}</h2>
                        <div className="flex gap-2">
                            <button onClick={() => { const d = new Date(selectedDate); d.setDate(d.getDate() - 1); setSelectedDate(d); }} className="w-9 h-9 flex items-center justify-center rounded-lg border border-white/10 hover:bg-white/5"><ChevronLeft size={16} /></button>
                            <button onClick={() => { const d = new Date(selectedDate); d.setDate(d.getDate() + 1); setSelectedDate(d); }} className="w-9 h-9 flex items-center justify-center rounded-lg border border-white/10 hover:bg-white/5"><ChevronRight size={16} /></button>
                        </div>
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                        {calendarDays.map((date) => {
                            const isSelected = getFormattedDate(date) === getFormattedDate(selectedDate);
                            const hasData = MOCK_LOGS.some((log) => log.date === getFormattedDate(date));
                            return (
                                <button key={date.toISOString()} onClick={() => setSelectedDate(date)} className={`relative flex flex-col items-center justify-center py-1.5 rounded-lg ${isSelected ? 'bg-indigo-600' : 'hover:bg-white/5'}`}>
                                    <span className={`text-[9px] font-bold uppercase ${isSelected ? 'text-white/70' : 'text-white/40'}`}>{['S', 'M', 'T', 'W', 'T', 'F', 'S'][date.getDay()]}</span>
                                    <span className={`text-base font-mono font-bold mt-1 ${isSelected ? 'text-white' : 'text-white/80'}`}>{date.getDate()}</span>
                                    {hasData && <div className={`absolute bottom-1 h-1 w-1 rounded-full ${isSelected ? 'bg-white' : 'bg-white/40'}`}></div>}
                                </button>
                            );
                        })}
                    </div>
                </section>
                <section className="w-full flex-1 flex flex-col min-h-0">
                    <h2 className="text-lg font-bold text-white mb-3">Detected Logs</h2>
                    <div className="flex-1 overflow-y-auto pr-2" style={{ scrollbarWidth: 'thin' }}>
                        {currentLogs.length > 0 ? (
                            <div className="grid grid-cols-1 gap-2">
                                {currentLogs.map((log) => {
                                    const CategoryInfo = CATEGORY_STYLE[log.category];
                                    return (
                                        <div key={log.id} className="bg-[#111111] border border-gray-800 rounded-xl p-3 flex items-center gap-4">
                                            <div className={`w-10 h-10 shrink-0 rounded-lg flex items-center justify-center border ${CategoryInfo.border} ${CategoryInfo.bg.replace('900', '800')}`}><CategoryInfo.icon size={20} className={CategoryInfo.color} /></div>
                                            <div className="flex-1 min-w-0"><p className="text-sm font-bold text-white truncate">{log.title}</p><p className={`text-xs font-medium ${CategoryInfo.color}`}>{log.category}</p></div>
                                            <div className="text-base font-mono font-bold">{log.score ?? '--'}</div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : ( <div className="h-full w-full flex items-center justify-center border border-dashed border-white/10 rounded-2xl"><p className="text-white/40 text-sm">No records found.</p></div> )}
                    </div>
                </section>
            </div>
            {/* Right Column */}
            <div className="col-span-5 flex flex-col gap-6">
                <div className="bg-[#111111] border border-gray-800 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><ScanLine size={18}/> Contribution Stats</h3>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div><p className="text-3xl font-bold text-blue-400">{totalDays}</p><p className="text-xs text-gray-400 mt-1">Total Days</p></div>
                    <div><p className="text-3xl font-bold text-emerald-400">{maxStreak}</p><p className="text-xs text-gray-400 mt-1">Max Streak</p></div>
                    <div><p className="text-3xl font-bold text-white">{thisMonthContributions}</p><p className="text-xs text-gray-400 mt-1">This Month</p></div>
                  </div>
                </div>
                <div className="bg-[#111111] border border-gray-800 rounded-2xl p-6">
                    <ContributionGraph data={dailyContributions} />
                </div>
                <div className="bg-[#111111] border border-gray-800 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-white mb-4">Skills Breakdown</h3>
                    <div className="space-y-4">
                        {categoryProgress.map(cat => (
                            <div key={cat.category}>
                                <div className="flex justify-between items-center text-sm font-bold mb-1">
                                    <span className={cat.style.color}>{cat.category}</span>
                                    <span className="text-gray-400">{cat.percentage}%</span>
                                </div>
                                <div className="w-full bg-gray-800 rounded-full h-2.5">
                                    <div className={`${cat.style.bg.replace('900', '500')} h-2.5 rounded-full`} style={{ width: `${cat.percentage}%` }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
export default StudyLog;