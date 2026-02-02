// (불필요한 최상위 useEffect 및 주석 제거)
// (불필요한 최상위 useEffect 및 주석 제거)
import React, { useState, useMemo, useEffect } from 'react';
import { interviewService } from '../../../api/interviewService';
import type { StreakResponse } from '../../../api/interviewService';
import { ChevronLeft, ChevronRight, XCircle, ScanLine, Cpu, Globe, Database, Hash, Code2, Calendar as CalendarIcon } from 'lucide-react';

const MONTH_LABELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
const getFormattedDate = (d: Date) => d.toISOString().slice(0, 10);

// 데이터 타입 정의
interface LogData { 
    id: string; 
    title: string; 
    category: 'OS' | 'NETWORK' | 'DATABASE' | 'ALGORITHM' | 'DS'; 
    date: string; 
    score: number | null; 
    status: 'PASS' | 'FAIL' | 'PENDING'; 
}

const ContributionGraph: React.FC<{ data: { date: string; count: number; level: number }[]; streak?: StreakResponse; year?: number }> = ({ data, streak, year }) => {
    const MONTH_NAMES = ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'];

    const { days, weeksCount, monthLabels, dataMap, streakSet } = useMemo(() => {
        let startDate: Date;
        let endDate: Date;
        if (typeof year === 'number') {
            // show full calendar year but align to week boundaries (Sun..Sat)
            const rawStart = new Date(year, 0, 1);
            const rawEnd = new Date(year, 11, 31);
            // align start to previous Sunday
            startDate = new Date(rawStart);
            startDate.setDate(rawStart.getDate() - rawStart.getDay());
            // align end to following Saturday
            endDate = new Date(rawEnd);
            endDate.setDate(rawEnd.getDate() + (6 - rawEnd.getDay()));
        } else {
            const today = new Date();
            const rawEnd = new Date(today);
            const rawStart = new Date(today);
            rawStart.setFullYear(rawStart.getFullYear() - 1);
            // align to previous Sunday and following Saturday
            startDate = new Date(rawStart);
            startDate.setDate(rawStart.getDate() - rawStart.getDay());
            endDate = new Date(rawEnd);
            endDate.setDate(rawEnd.getDate() + (6 - rawEnd.getDay()));
        }

        const dataMap = new Map<string, { count: number; level: number }>();
        (data || []).forEach(d => dataMap.set(d.date, { count: d.count, level: d.level }));

        const days: { date: string; jsDate: Date }[] = [];
        for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
            days.push({ date: getFormattedDate(new Date(d)), jsDate: new Date(d) });
        }

        const weeksCount = Math.ceil(days.length / 7);

        // calculate month ranges in a year-aware way
        const monthLabels: { label: string; colStart: number }[] = [];
        if (typeof year === 'number') {
            // ensure months are displayed in order Jan..Dec for the selected year
            for (let m = 0; m < 12; m++) {
                let firstIdx = -1;
                let lastIdx = -1;
                for (let i = 0; i < days.length; i++) {
                    const d = days[i].jsDate;
                    if (d.getFullYear() === year && d.getMonth() === m) {
                        if (firstIdx === -1) firstIdx = Math.floor(i / 7);
                        lastIdx = Math.floor(i / 7);
                    }
                }
                if (firstIdx !== -1) {
                    const mid = Math.floor((firstIdx + lastIdx) / 2);
                    monthLabels.push({ label: MONTH_NAMES[m], colStart: mid + 1 });
                }
            }
        } else {
            // fallback: span may include parts of two years; compute by month key (year-month)
            const monthRangeMap = new Map<string, { firstWeek: number; lastWeek: number; month: number; year: number }>();
            days.forEach((day, i) => {
                const dateObj = new Date(day.date);
                const m = dateObj.getMonth();
                const y = dateObj.getFullYear();
                const key = `${y}-${m}`;
                const weekIndex = Math.floor(i / 7);
                const entry = monthRangeMap.get(key);
                if (!entry) monthRangeMap.set(key, { firstWeek: weekIndex, lastWeek: weekIndex, month: m, year: y });
                else entry.lastWeek = weekIndex;
            });
            // sort by year then month
            Array.from(monthRangeMap.values()).sort((a, b) => a.year - b.year || a.month - b.month).forEach(r => {
                const mid = Math.floor((r.firstWeek + r.lastWeek) / 2);
                monthLabels.push({ label: MONTH_NAMES[r.month], colStart: mid + 1 });
            });
        }

        const streakSet = new Set<string>((streak?.streakDates || []).map((d: string) => d));

        return { days, weeksCount, monthLabels, dataMap, streakSet };
    }, [data, streak]);

    const getColorClass = (level: number) => {
        if (level >= 4) return 'bg-indigo-400';
        if (level === 3) return 'bg-indigo-500';
        if (level === 2) return 'bg-indigo-600';
        if (level === 1) return 'bg-indigo-700';
        return 'bg-gray-800';
    };

    // Render as a grid of weeks (columns) x weekdays (rows)
    const cellSize = 12; // px
    const gap = 6; // px
    const leftLabelsWidth = 48; // reserve space for weekday labels (slightly narrower)
    const monthLabelHeight = 18; // px (approx height of month label row)
    const monthLabelGap = 6; // marginBottom used for month labels
    const gridMinWidth = weeksCount * (cellSize + gap);

    return (
        <div className="relative w-full" style={{ display: 'flex', alignItems: 'flex-start' }}>
            {/* Left fixed weekday labels column */}
            <div style={{ width: leftLabelsWidth, paddingTop: monthLabelHeight + (monthLabelGap * 1) }}>
                <div style={{ height: (7 * cellSize) + (6 * gap), display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 12, color: 'rgba(148,163,184,1)' }}>Sun</span>
                    <span style={{ fontSize: 12, color: 'rgba(148,163,184,1)' }}>Mon</span>
                    <span style={{ fontSize: 12, color: 'rgba(148,163,184,1)' }}>Tue</span>
                    <span style={{ fontSize: 12, color: 'rgba(148,163,184,1)' }}>Wed</span>
                    <span style={{ fontSize: 12, color: 'rgba(148,163,184,1)' }}>Thu</span>
                    <span style={{ fontSize: 12, color: 'rgba(148,163,184,1)' }}>Fri</span>
                    <span style={{ fontSize: 12, color: 'rgba(148,163,184,1)' }}>Sat</span>
                </div>
            </div>

            {/* Scrollable weeks grid */}
            <div className="contrib-scrollbar overflow-x-auto overflow-y-hidden" style={{ paddingBottom: 6, flex: 1 }}>
                {/* Month labels row: grid with same columns as weeks */}
                <div style={{ minWidth: gridMinWidth, display: 'grid', gridTemplateColumns: `repeat(${weeksCount}, ${cellSize + gap}px)`, columnGap: `${gap}px`, height: monthLabelHeight, marginBottom: monthLabelGap, alignItems: 'center' }}>
                    {monthLabels.map(({ label, colStart }) => (
                        <div key={`${label}-${colStart}`} style={{ gridColumnStart: colStart, justifySelf: 'start', fontSize: 12, color: 'rgba(148,163,184,1)', lineHeight: `${monthLabelHeight}px`, transform: 'translateY(-6px)', whiteSpace: 'nowrap' }}>{label}</div>
                    ))}
                </div>

                <div style={{ minWidth: gridMinWidth, display: 'grid', gridTemplateColumns: `repeat(${weeksCount}, ${cellSize + gap}px)`, gridTemplateRows: `repeat(7, ${cellSize}px)`, gap: `${gap}px` }}>
                    {days.map((day, i) => {
                        const weekIndex = Math.floor(i / 7) + 1; // 1-based for CSS grid
                        const weekday = new Date(day.date).getDay() + 1; // 1-based row
                        const info = dataMap.get(day.date) ?? { count: 0, level: 0 };
                        const isStreak = streakSet.has(day.date);
                        const level = isStreak ? 4 : (info.level || (info.count > 0 ? 1 : 0));
                        const bg = getColorClass(level);
                        return (
                            <div
                                key={day.date}
                                title={`${day.date} — count ${info.count} level ${level}`}
                                style={{ gridColumn: weekIndex, gridRow: weekday, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            >
                                <div style={{ width: cellSize, height: cellSize, borderRadius: 3 }} className={bg}></div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

const StudyLog: React.FC = () => {

    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    // 더미 데이터를 제거하고 State로 관리 (초기값 빈 배열)
    const [logs, setLogs] = useState<LogData[]>([]);
    // 스트릭 상태
    const [streak, setStreak] = useState<StreakResponse>({ currentStreak: 0, streakDates: [] });

    // 스트릭 API 연동
    useEffect(() => {
        interviewService.getStreak().then(setStreak).catch(() => setStreak({ currentStreak: 0, streakDates: [] }));
    }, []);

    // 전체 인터뷰를 가져와 로그 초기값으로 병합하여 통계(총 학습일 등)에 반영
    const [interviews, setInterviews] = useState<any[]>([]);

    // year selector for contribution graph
    const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
    useEffect(() => {
        interviewService.getInterviews()
            .then((res) => {
                console.log('interviews:', res);
                const items: LogData[] = (res.interviews || []).map((it: any) => ({
                    id: String(it.interviewId),
                    title: it.title || (it.interviewType === 'PORTFOLIO' ? '포트폴리오' : '면접'),
                    category: it.interviewType === 'PORTFOLIO' ? 'DS' : 'ALGORITHM',
                    date: getFormattedDate(new Date(it.startedAt)),
                    score: null,
                    status: it.status === 'FINISHED' ? 'PASS' : 'PENDING',
                }));
                setInterviews(res.interviews || []);
            })
            .catch(err => console.error('getInterviews error', err));
    }, []);

    // compute available years from logs + streak dates (fallback to current and previous year)
    const availableYears = useMemo(() => {
        const years = new Set<number>();
        const nowYear = new Date().getFullYear();
        years.add(nowYear);
        years.add(nowYear - 1);
        logs.forEach(l => { const y = new Date(l.date).getFullYear(); if (!isNaN(y)) years.add(y); });
        (streak?.streakDates || []).forEach((d: string) => { const y = new Date(d).getFullYear(); if (!isNaN(y)) years.add(y); });
        return Array.from(years).sort((a, b) => b - a);
    }, [logs, streak]);

    // compute contributions for a given calendar year (Jan 1 - Dec 31)
    const getContributionsForYear = (year: number) => {
        const idMap = new Map<string, Set<string>>();
        logs.forEach(log => {
            const set = idMap.get(log.date) ?? new Set<string>();
            set.add(log.id);
            idMap.set(log.date, set);
        });
        const streakSet = new Set<string>((streak?.streakDates || []).map((d: string) => d));
        const contributions: { date: string, count: number, level: number }[] = [];
        const start = new Date(year, 0, 1);
        const end = new Date(year, 11, 31);
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            const dateStr = getFormattedDate(d);
            const count = idMap.get(dateStr)?.size || 0;
            let level = 0;
            if (streakSet.has(dateStr)) level = 4;
            else if (count > 0) {
                if (count > 3) level = 4;
                else if (count > 2) level = 3;
                else if (count > 1) level = 2;
                else level = 1;
            }
            contributions.push({ date: dateStr, count, level });
        }
        return contributions;
    };

    const yearContributions = useMemo(() => getContributionsForYear(selectedYear), [logs, streak, selectedYear]);

    const filteredStreak: StreakResponse = useMemo(() => ({ currentStreak: streak.currentStreak, streakDates: (streak.streakDates || []).filter(d => new Date(d).getFullYear() === selectedYear) }), [streak, selectedYear]);

    // compute, for the selected year, the number of each weekday in each month
    const monthWeekdayCounts = useMemo(() => {
        const counts: number[][] = [];
        for (let m = 0; m < 12; m++) {
            counts[m] = [0,0,0,0,0,0,0];
            const start = new Date(selectedYear, m, 1);
            const end = new Date(selectedYear, m + 1, 0); // last day of month
            for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
                counts[m][d.getDay()] += 1;
            }
        }
        return counts; // counts[month][weekday] where weekday: 0=Sun..6=Sat
    }, [selectedYear]);

    useEffect(() => {
        console.log('monthWeekdayCounts for', selectedYear, monthWeekdayCounts);
    }, [selectedYear, monthWeekdayCounts]);

    // 콘솔 로그: 스트릭 데이터
    useEffect(() => {
        console.log('스트릭 데이터:', streak);
    }, [streak]);

    // 콘솔 로그: 학습 로그 데이터
    useEffect(() => {
        console.log('학습 로그 데이터:', logs);
    }, [logs]);

    // 선택된 날짜에 따른 날짜별 카테고리 평균(스터디 로그) 호출 및 logs 채우기
    const mapCategoryNameToKey = (name: string) => {
        const n = name.toLowerCase();
        if (n.includes('os')) return 'OS';
        if (n.includes('network') || n.includes('네트워크')) return 'NETWORK';
        if (n.includes('db') || n.includes('database') || n.includes('데이터')) return 'DATABASE';
        if (n.includes('algorithm') || n.includes('알고리즘')) return 'ALGORITHM';
        if (n.includes('ds') || n.includes('자료구조') || n.includes('데이터구조')) return 'DS';
        return 'ALGORITHM';
    };

    useEffect(() => {
        const date = getFormattedDate(selectedDate);
        interviewService.getDailyCategoryAverages(date)
            .then((res) => {
                console.log('dailyCategoryAverages:', res);
                // 응답 포맷: { daily: [{ date, categories: [{ categoryId, categoryName, sessions: [{ interviewId, avgScore, turnCount }] }] }] }
                const items: LogData[] = [];
                (res.daily || []).forEach(dayItem => {
                    dayItem.categories.forEach(cat => {
                        (cat.sessions || []).forEach(sess => {
                            if (!sess || !sess.interviewId) return; // skip invalid/dummy entries
                            items.push({
                                id: String(sess.interviewId),
                                title: cat.categoryName || '학습',
                                category: mapCategoryNameToKey(cat.categoryName || '') as LogData['category'],
                                date: dayItem.date,
                                score: typeof sess.avgScore === 'number' ? sess.avgScore : null,
                                status: 'PASS',
                            });
                        });
                    });
                });
                // Replace logs with items from dailyCategoryAverages only (avoid dummy merging)
                setLogs(items);
            })
            .catch((err) => {
                console.error('getDailyCategoryAverages error', err);
                setLogs([]);
            });
    }, [selectedDate]);

    // 오늘 면접 수 비교 (logs 기준 vs interviews API 기준)
    const todayInterviewCountFromLogs = useMemo(() => {
        const today = getFormattedDate(new Date());
        const ids = new Set<string>();
        logs.forEach(l => { if (l.date === today) ids.add(l.id); });
        return ids.size;
    }, [logs]);

    const todayInterviewCountFromInterviews = useMemo(() => {
        const today = getFormattedDate(new Date());
        if (!interviews || interviews.length === 0) return 0;
        return (interviews || []).filter((it: any) => getFormattedDate(new Date(it.startedAt)) === today).length;
    }, [interviews]);

    useEffect(() => {
        console.log('오늘 면접 수 (logs, interviews):', todayInterviewCountFromLogs, todayInterviewCountFromInterviews);
    }, [todayInterviewCountFromLogs, todayInterviewCountFromInterviews]);

    const CATEGORY_STYLE: Record<LogData['category'], { icon: React.ElementType; color: string; bg: string; border: string; }> = { OS: { icon: Cpu, color: 'text-blue-400', bg: 'bg-blue-900', border: 'border-blue-500/20' }, NETWORK: { icon: Globe, color: 'text-emerald-400', bg: 'bg-emerald-900', border: 'border-emerald-500/20' }, DATABASE: { icon: Database, color: 'text-amber-400', bg: 'bg-amber-900', border: 'border-amber-500/20' }, ALGORITHM: { icon: Hash, color: 'text-purple-400', bg: 'bg-purple-900', border: 'border-purple-500/20' }, DS: { icon: Code2, color: 'text-rose-400', bg: 'bg-rose-900', border: 'border-rose-500/20' }, };
    
    const dailyContributions = useMemo(() => {
        // Use unique interview IDs per date to avoid double-counting multiple sessions
        const idMap = new Map<string, Set<string>>();
        logs.forEach(log => {
            const set = idMap.get(log.date) ?? new Set<string>();
            set.add(log.id);
            idMap.set(log.date, set);
        });

        // Prepare set of streak dates from API so we can highlight exact streak days
        const streakSet = new Set<string>((streak?.streakDates || []).map((d: string) => d));

        const contributions: { date: string, count: number, level: number }[] = [];
        const today = new Date();
        const oneYearAgo = new Date(today);
        oneYearAgo.setFullYear(today.getFullYear() - 1);

        for (let d = new Date(oneYearAgo); d <= today; d.setDate(d.getDate() + 1)) {
            const dateStr = getFormattedDate(d);
            const count = idMap.get(dateStr)?.size || 0;
            // Use exact streak dates from API to mark streak days prominently.
            let level = 0;
            if (streakSet.has(dateStr)) {
                level = 4; // streak day - highest highlight
            } else if (count > 0) {
                if (count > 3) level = 4;
                else if (count > 2) level = 3;
                else if (count > 1) level = 2;
                else level = 1;
            }
            contributions.push({ date: dateStr, count, level });
        }
        return contributions;
    }, [logs]);

    // 스트릭 API 값 사용 (maxStreak → streak.currentStreak)
    const { totalDays, thisMonthContributions } = useMemo(() => {
        if (logs.length === 0) return { totalDays: 0, thisMonthContributions: 0 };
        const uniqueDates = new Set<string>(logs.map(l => l.date));
        const totalDays = uniqueDates.size;
        const thisMonth = new Date().getMonth();
        const monthDates = new Set<string>();
        uniqueDates.forEach(d => { if (new Date(d).getMonth() === thisMonth) monthDates.add(d); });
        const thisMonthContributions = monthDates.size;
        return { totalDays, thisMonthContributions };
    }, [logs]);
    
    const categoryProgress = useMemo(() => {
        if (logs.length === 0) return [];
        const counts = logs.reduce((acc, log) => { acc[log.category] = (acc[log.category] || 0) + 1; return acc; }, {} as Record<LogData['category'], number>);
        const total = logs.length;
        return Object.entries(counts).map(([category, count]) => ({ category: category as LogData['category'], percentage: Math.round((count / total) * 100), style: CATEGORY_STYLE[category as LogData['category']] })).sort((a, b) => b.percentage - a.percentage);
    }, [logs]);

    const { currentLogs, averageScore } = useMemo(() => {
        const dayLogs = logs.filter(log => log.date === getFormattedDate(selectedDate));
        // dedupe by interview id for display
        const uniqueMap = new Map<string, LogData>();
        dayLogs.forEach(l => uniqueMap.set(l.id, l));
        const uniqueDayLogs = Array.from(uniqueMap.values());
        const scoredLogs = uniqueDayLogs.filter(l => l.score !== null);
        const avg = scoredLogs.length === 0 ? 0 : Math.round(scoredLogs.reduce((acc, curr) => acc + (curr.score || 0), 0) / scoredLogs.length);
        return { currentLogs: uniqueDayLogs, averageScore: avg };
    }, [selectedDate, logs]);
    
    const calendarDays = useMemo(() => {
        const days = [];
        for (let i = -3; i <= 3; i++) {
            const day = new Date(selectedDate);
            day.setDate(selectedDate.getDate() + i);
            days.push(day);
        }
        return days;
    }, [selectedDate]);

    return (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-full w-full px-6 py-6 bg-transparent text-white font-sans overflow-hidden">
            {/* --- Left Column: Fixed Header/Calendar + Scrollable Logs --- */}
            <div className="md:col-span-7 flex flex-col h-full min-h-0">
                <header className="flex flex-col items-start shrink-0 mb-4">
                    <h1 className="text-2xl font-black tracking-tighter text-white mb-3">나의 학습 기록</h1>
                    <div className="grid grid-cols-3 gap-3 w-full">
                        <div className="bg-[#111111] border border-white/10 p-2 rounded-xl flex flex-col items-center justify-center">
                            <span className="text-xl font-bold text-indigo-400 font-mono">{averageScore > 0 ? averageScore : '--'}</span>
                            <span className="text-[10px] text-white/40 font-mono uppercase mt-1">평균 점수</span>
                        </div>
                        <div className="bg-[#111111] border border-white/10 p-2 rounded-xl flex flex-col items-center justify-center">
                            <span className="text-xl font-bold text-white">{currentLogs.length}</span>
                            <span className="text-[10px] text-white/40 uppercase mt-1">완료한 학습</span>
                        </div>
                        <div className="bg-[#111111] border border-white/10 p-2 rounded-xl flex flex-col items-center justify-center">
                            <span className="text-xl font-bold text-emerald-400 font-mono">{streak?.currentStreak ?? 0}</span>
                            <span className="text-[10px] text-white/40 font-mono uppercase mt-1">최대 연속일</span>
                        </div>
                    </div>
                </header>
                <section className="w-full shrink-0 mb-4">
                    <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-3">
                            <h2 className="text-xl font-bold text-white">{selectedDate.toLocaleString('default', { month: 'long' })}</h2>
                            <button 
                                onClick={() => setIsCalendarOpen(true)}
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
                            >
                                <CalendarIcon size={14} />
                            </button>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => { const d = new Date(selectedDate); d.setDate(d.getDate() - 1); setSelectedDate(d); }} className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/10 hover:bg-white/5"><ChevronLeft size={16} /></button>
                            <button onClick={() => { const d = new Date(selectedDate); d.setDate(d.getDate() + 1); setSelectedDate(d); }} className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/10 hover:bg-white/5"><ChevronRight size={16} /></button>
                        </div>
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                        {calendarDays.map((date) => {
                            const isSelected = getFormattedDate(date) === getFormattedDate(selectedDate);
                            const hasData = logs.some((log) => log.date === getFormattedDate(date));
                            return (
                                <button key={date.toISOString()} onClick={() => setSelectedDate(date)} className={`relative flex flex-col items-center justify-center py-1.5 rounded-lg ${isSelected ? 'bg-indigo-600' : 'hover:bg-white/5'}`}>
                                    <span className={`text-[9px] font-bold uppercase ${isSelected ? 'text-white/70' : 'text-white/40'}`}>{['일', '월', '화', '수', '목', '금', '토'][date.getDay()]}</span>
                                    <span className={`text-base font-mono font-bold mt-1 ${isSelected ? 'text-white' : 'text-white/80'}`}>{date.getDate()}</span>
                                    {hasData && <div className={`absolute bottom-1 h-1 w-1 rounded-full ${isSelected ? 'bg-white' : 'bg-white/40'}`}></div>}
                                </button>
                            );
                        })}
                    </div>
                </section>
                <section className="w-full flex-1 flex flex-col overflow-hidden mt-2">
                    <h2 className="text-lg font-bold text-white mb-2 shrink-0">학습 로그</h2>
                    <div className="h-[300px] overflow-y-auto pr-2 custom-scrollbar border border-white/5 rounded-xl bg-white/[0.02]">
                        {currentLogs.length > 0 ? (
                            <div className="grid grid-cols-1 gap-2 pb-2">
                                {currentLogs.map((log) => {
                                    const CategoryInfo = CATEGORY_STYLE[log.category];
                                    return (
                                        <div key={log.id} className="bg-[#111111] border border-gray-800 rounded-xl p-3 flex items-center gap-4 hover:bg-[#1a1a1a] transition-colors">
                                            <div className={`w-10 h-10 shrink-0 rounded-lg flex items-center justify-center border ${CategoryInfo.border} ${CategoryInfo.bg.replace('900', '800')}`}><CategoryInfo.icon size={20} className={CategoryInfo.color} /></div>
                                            <div className="flex-1 min-w-0"><p className="text-sm font-bold text-white truncate">{log.title}</p><p className={`text-xs font-medium ${CategoryInfo.color}`}>{log.category}</p></div>
                                            <div className="text-base font-mono font-bold">{log.score ?? '--'}</div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : ( <div className="h-full w-full flex items-center justify-center border border-dashed border-white/10 rounded-2xl"><p className="text-white/40 text-sm">기록이 없습니다.</p></div> )}
                    </div>
                </section>
            </div>
            {/* --- Right Column: Independent Scroll --- */}
            <div className="md:col-span-5 flex flex-col gap-4 h-full min-h-0 overflow-y-auto custom-scrollbar pr-1">
                <div className="bg-[#111111] border border-zinc-800 rounded-2xl p-5 shrink-0">
                  <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2"><ScanLine size={16}/> 학습 기여도</h3>
                                    <div className="grid grid-cols-2 gap-4 text-center">
                                        <div>
                                            <p className="text-3xl font-bold text-blue-400">{totalDays}</p>
                                            <p className="text-xs text-gray-400 mt-1">{`${selectedDate.getMonth() + 1}월 총 학습일`}</p>
                                        </div>
                                        <div>
                                            <p className="text-3xl font-bold text-emerald-400">{streak?.currentStreak ?? 0}</p>
                                            <p className="text-xs text-gray-400 mt-1">최대 연속일</p>
                                        </div>
                                    </div>
                </div>
                <div className="bg-[#111111] border border-gray-800 rounded-2xl p-6 shrink-0">
                    <div className="flex items-center justify-between mb-3">
                        <div className="text-sm text-white/60">연도 선택</div>
                        <div className="flex items-center gap-2">
                            <button className="px-2 py-1 rounded bg-transparent border border-white/10 text-white/60" onClick={() => { const idx = availableYears.indexOf(selectedYear); if (idx < availableYears.length - 1) setSelectedYear(availableYears[idx + 1]); }}>◀</button>
                            <select value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))} className="bg-transparent text-white/80 px-2 py-1 rounded border border-white/10">
                                {availableYears.map(y => <option key={y} value={y}>{y}년</option>)}
                            </select>
                            <button className="px-2 py-1 rounded bg-transparent border border-white/10 text-white/60" onClick={() => { const idx = availableYears.indexOf(selectedYear); if (idx > 0) setSelectedYear(availableYears[idx - 1]); }}>▶</button>
                        </div>
                    </div>
                    <ContributionGraph data={yearContributions} streak={filteredStreak} year={selectedYear} />
                </div>
                {/* '역량 분석' 섹션 제거 */}
            </div>

            {/* Calendar Modal */}
            {isCalendarOpen && (
                <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-8" onClick={() => setIsCalendarOpen(false)}>
                    <div className="bg-[#111111] border border-gray-800 rounded-2xl p-6 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-white">날짜 선택</h3>
                            <button onClick={() => setIsCalendarOpen(false)} className="text-gray-400 hover:text-white"><XCircle size={24} /></button>
                        </div>
                        <div className="grid grid-cols-7 gap-2 text-center mb-2">
                            {['일', '월', '화', '수', '목', '금', '토'].map(d => (
                                <div key={d} className="text-xs font-bold text-gray-500 uppercase">{d}</div>
                            ))}
                        </div>
                        <div className="grid grid-cols-7 gap-2">
                            {(() => {
                                const year = selectedDate.getFullYear();
                                const month = selectedDate.getMonth();
                                const firstDay = new Date(year, month, 1).getDay();
                                const lastDate = new Date(year, month + 1, 0).getDate();
                                const days = [];
                                for (let i = 0; i < firstDay; i++) days.push(<div key={`empty-${i}`} />);
                                for (let d = 1; d <= lastDate; d++) {
                                    const date = new Date(year, month, d);
                                    const isToday = getFormattedDate(date) === getFormattedDate(new Date());
                                    const isSelected = getFormattedDate(date) === getFormattedDate(selectedDate);
                                    const hasData = logs.some(l => l.date === getFormattedDate(date));
                                    days.push(
                                        <button
                                            key={d}
                                            onClick={() => { setSelectedDate(date); setIsCalendarOpen(false); }}
                                            className={`
                                                relative h-10 w-10 rounded-lg flex items-center justify-center text-sm font-bold transition-all
                                                ${isSelected ? 'bg-indigo-600 text-white' : 'hover:bg-white/10 text-gray-300'}
                                                ${isToday && !isSelected ? 'border border-indigo-500 text-indigo-400' : ''}
                                            `}
                                        >
                                            {d}
                                            {hasData && <div className={`absolute bottom-1.5 h-1 w-1 rounded-full ${isSelected ? 'bg-white' : 'bg-indigo-500'}`} />}
                                        </button>
                                    );
                                }
                                return days;
                            })()}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
export default StudyLog;
                                            