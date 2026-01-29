// import React from 'react';
// import { useNavigate } from 'react-router-dom';
// import { 
//   ChevronLeft, Calendar, Clock, Trophy, 
//   BarChart2, MoreHorizontal, FileText 
// } from 'lucide-react';

// // 더미 데이터: 실제 연동 시 API 데이터로 대체
// const MOCK_LOGS = [
//   {
//     id: 1,
//     title: "프론트엔드 주니어 직무 면접",
//     date: "2024.01.20",
//     time: "14:30",
//     duration: "45분",
//     score: 85,
//     grade: "A",
//     status: "COMPLETE",
//     feedback: "기술적 깊이는 좋으나, 답변 구조화가 필요함."
//   },
//   {
//     id: 2,
//     title: "공통 인성 면접 (모의)",
//     date: "2024.01.15",
//     time: "10:00",
//     duration: "30분",
//     score: 92,
//     grade: "S",
//     status: "COMPLETE",
//     feedback: "자신감 있는 태도가 인상적임. 경험 정리가 잘 되어 있음."
//   },
//   {
//     id: 3,
//     title: "React 심화 기술 면접",
//     date: "2023.12.28",
//     time: "16:00",
//     duration: "50분",
//     score: 78,
//     grade: "B",
//     status: "REVIEW",
//     feedback: "최적화 관련 질문에서 답변이 다소 부족했음."
//   }
// ];

// const AiInterviewLog: React.FC = () => {
//   const navigate = useNavigate();

//   return (
//     <div className="relative flex flex-col w-full min-h-screen bg-[#050505] text-white font-sans overflow-hidden pt-24 pb-12">
//       {/* Background Effects (MyPage와 통일성 유지) */}
//       <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none translate-x-1/2 -translate-y-1/2" />
//       <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none -translate-x-1/3 translate-y-1/3" />
//       <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />

//       <div className="relative z-10 w-full max-w-5xl mx-auto px-6">
        
//         {/* Header Section */}
//         <div className="flex flex-col gap-6 mb-12">
//           <button 
//             onClick={() => navigate('/mypage')}
//             className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors w-fit group"
//           >
//             <div className="p-2 rounded-full border border-white/5 bg-white/[0.02] group-hover:border-indigo-500/50 transition-colors">
//                <ChevronLeft size={16} />
//             </div>
//             <span className="text-xs font-bold tracking-[0.2em] uppercase">Back to Dashboard</span>
//           </button>

//           <div className="flex flex-col md:flex-row justify-between items-end gap-4">
//             <div>
//               <h1 className="text-4xl md:text-5xl font-black italic text-white tracking-tighter uppercase mb-2">
//                 AI Interview Log
//               </h1>
//               <p className="text-zinc-400 font-medium">
//                 최근 진행한 인공지능 면접 데이터 상세 기록입니다.
//               </p>
//             </div>
            
//             {/* Stats Summary Cards */}
//             <div className="flex gap-4">
//               <StatsCard label="TOTAL" value="12" icon={<FileText size={14} />} />
//               <StatsCard label="AVG SCORE" value="82" icon={<BarChart2 size={14} />} />
//               <StatsCard label="BEST GRADE" value="S" highlight icon={<Trophy size={14} />} />
//             </div>
//           </div>
//         </div>

//         {/* Log List Section */}
//         <div className="flex flex-col gap-4">
//           {MOCK_LOGS.map((log) => (
//             <div 
//               key={log.id}
//               className="group relative p-6 border border-white/10 rounded-2xl bg-white/[0.02] backdrop-blur-md hover:bg-white/[0.04] hover:border-indigo-500/30 transition-all cursor-pointer overflow-hidden"
//               // 클릭 시 리포트 페이지로 이동 (가정)
//               onClick={() => navigate(`/interview/report`)} 
//             >
//               {/* Hover Glow Effect */}
//               <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/0 to-indigo-500/0 opacity-0 group-hover:opacity-5 group-hover:via-indigo-500/10 transition-opacity duration-500 pointer-events-none" />

//               <div className="relative z-10 flex flex-col md:flex-row gap-6 md:items-center justify-between">
                
//                 {/* Left: Info */}
//                 <div className="flex-1">
//                   <div className="flex items-center gap-3 mb-2">
//                     <span className={`px-2 py-1 rounded text-[10px] font-bold tracking-wider uppercase border ${log.status === 'COMPLETE' ? 'border-emerald-500/20 text-emerald-400 bg-emerald-500/10' : 'border-amber-500/20 text-amber-400 bg-amber-500/10'}`}>
//                       {log.status}
//                     </span>
//                     <h3 className="text-xl font-bold italic text-white tracking-tight group-hover:text-indigo-300 transition-colors">
//                       {log.title}
//                     </h3>
//                   </div>
                  
//                   <div className="flex items-center gap-4 text-xs text-zinc-500 font-medium uppercase tracking-wide">
//                     <div className="flex items-center gap-1.5">
//                       <Calendar size={12} className="text-indigo-400" />
//                       {log.date}
//                     </div>
//                     <div className="flex items-center gap-1.5">
//                       <Clock size={12} className="text-indigo-400" />
//                       {log.time} ({log.duration})
//                     </div>
//                   </div>
                  
//                   <p className="mt-3 text-sm text-zinc-400 line-clamp-1 border-l-2 border-white/10 pl-3">
//                     "{log.feedback}"
//                   </p>
//                 </div>

//                 {/* Right: Score & Action */}
//                 <div className="flex items-center justify-between md:justify-end gap-8 border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-8 min-w-[180px]">
//                   <div className="text-center">
//                     <div className="text-[10px] font-bold text-zinc-600 tracking-widest uppercase mb-1">Score</div>
//                     <div className="text-3xl font-black italic text-white tracking-tighter">
//                       {log.score}<span className="text-lg text-zinc-600 not-italic ml-0.5">/100</span>
//                     </div>
//                   </div>
                  
//                   <div className="w-12 h-12 rounded-full flex items-center justify-center border border-white/10 bg-white/5 group-hover:bg-indigo-600 group-hover:border-indigo-500 text-zinc-400 group-hover:text-white transition-all">
//                     <MoreHorizontal size={20} />
//                   </div>
//                 </div>

//               </div>
//             </div>
//           ))}
//         </div>

//       </div>
//     </div>
//   );
// };

// // 소형 통계 카드 컴포넌트
// const StatsCard = ({ label, value, icon, highlight = false }: { label: string, value: string, icon: React.ReactNode, highlight?: boolean }) => (
//   <div className="flex flex-col px-4 py-3 rounded-xl border border-white/10 bg-white/[0.02] min-w-[100px]">
//     <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-500 tracking-widest uppercase mb-1">
//       {icon} {label}
//     </div>
//     <div className={`text-2xl font-black italic tracking-tighter ${highlight ? 'text-indigo-400' : 'text-white'}`}>
//       {value}
//     </div>
//   </div>
// );

// export default AiInterviewLog;
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { 
  Trophy, BarChart2, FileText, Loader2,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight
} from 'lucide-react';
import AiLogItem, { type AiLog } from '../../components/MyPage/AiLogItem';
import MyPageHeader from '../../components/MyPage/MyPageHeader';
import { interviewService } from '../../api/interviewService';
import { setInterviewId } from '../../redux/slices/interviewSlice';

const PAGE_SIZE = 5;

const AiInterviewLog: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [logs, setLogs] = useState<AiLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await interviewService.getInterviews();
        const mappedLogs: AiLog[] = response.interviews
          .filter(item => item.interviewType === 'PORTFOLIO' && item.title)
          .map(item => {
            const start = new Date(item.startedAt);
            const end = item.finishedAt ? new Date(item.finishedAt) : null;
            const durationMin = end ? Math.floor((end.getTime() - start.getTime()) / 60000) : 0;

            return {
              id: item.interviewId,
              title: item.title || `AI 면접`,
              date: start.toLocaleDateString('ko-KR').replace(/\. /g, '.').replace(/\.$/, ''),
              time: start.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false }),
              duration: durationMin > 0 ? `${durationMin}분` : '-',
              score: 0, // API doesn't provide score in list yet
              grade: '-',
              status: item.status === 'FINISHED' ? 'COMPLETE' : item.status,
              feedback: "리포트를 통해 상세 결과를 확인하세요."
            };
          });
        // Sort by date descending
        mappedLogs.sort((a, b) => {
          const dateA = new Date(a.date.replace(/\./g, '-') + ' ' + a.time).getTime();
          const dateB = new Date(b.date.replace(/\./g, '-') + ' ' + b.time).getTime();
          return dateB - dateA;
        });
        setLogs(mappedLogs);
      } catch (error) {
        console.error("Failed to fetch AI logs:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLogs();
  }, []);

  const totalPages = Math.ceil(logs.length / PAGE_SIZE);
  
  const currentLogs = useMemo(() => {
    const start = page * PAGE_SIZE;
    return logs.slice(start, start + PAGE_SIZE);
  }, [logs, page]);

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("정말 이 기록을 삭제하시겠습니까?")) {
      // API call to delete if available, for now just filter
      setLogs(prev => prev.filter(log => log.id !== id));
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as any } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full"
    >
      <MyPageHeader
        title="AI Interview Log"
        description="AI 면접 데이터 상세 기록입니다."
        backLabel="Dashboard"
      >
        <div className="flex gap-4">
          <StatsCard label="TOTAL" value={logs.length.toString()} icon={<FileText size={14} />} />
          <StatsCard label="AVG SCORE" value="-" icon={<BarChart2 size={14} />} />
          <StatsCard label="BEST" value="-" highlight icon={<Trophy size={14} />} />
        </div>
      </MyPageHeader>

      {/* Log List Section */}
      <div className="flex flex-col gap-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 size={40} className="text-indigo-500 animate-spin mb-4" />
            <p className="text-zinc-500 font-medium animate-pulse">면접 기록을 불러오는 중...</p>
          </div>
        ) : (
          <>
            {currentLogs.map((log) => (
              <AiLogItem 
                key={log.id} 
                log={log} 
                onClick={(id) => {
                  dispatch(setInterviewId(id));
                  navigate(`/interview/report`);
                }} 
                onDelete={handleDelete}
              />
            ))}
            {logs.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 border border-white/5 rounded-3xl bg-white/[0.01] backdrop-blur-md">
                 <FileText size={48} className="text-zinc-800 mb-4" />
                 <p className="text-zinc-500 font-medium tracking-wide">저장된 면접 기록이 없습니다.</p>
              </div>
            )}
            
            {/* Pagination Footer */}
            {totalPages > 1 && (
              <footer className="flex justify-center items-center gap-2 mt-12 pb-8">
                <button
                  onClick={() => setPage(0)}
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white hover:border-white/30 transition-all disabled:opacity-30"
                  disabled={page <= 0}
                >
                  <ChevronsLeft size={18} />
                </button>
                <button
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white hover:border-white/30 transition-all disabled:opacity-30"
                  disabled={page <= 0}
                >
                  <ChevronLeft size={18} />
                </button>
                
                <div className="flex items-center gap-1.5 px-2">
                  {Array.from({ length: totalPages }).map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setPage(idx)}
                      className={`w-10 h-10 rounded-xl font-bold text-sm transition-all ${
                        idx === page
                          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 border border-indigo-500'
                          : 'bg-white/[0.02] border border-white/10 text-zinc-500 hover:text-white hover:bg-white/[0.05]'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white hover:border-white/30 transition-all disabled:opacity-30"
                  disabled={page >= totalPages - 1}
                >
                  <ChevronRight size={18} />
                </button>
                <button
                  onClick={() => setPage(totalPages - 1)}
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white hover:border-white/30 transition-all disabled:opacity-30"
                  disabled={page >= totalPages - 1}
                >
                  <ChevronsRight size={18} />
                </button>
              </footer>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
};

const StatsCard = ({ label, value, icon, highlight = false }: { label: string, value: string, icon: React.ReactNode, highlight?: boolean }) => (
  <div className="flex-1 flex flex-col px-5 py-4 rounded-xl border border-white/10 bg-white/[0.02] backdrop-blur-md min-w-[100px] shadow-lg">
    <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-500 tracking-widest uppercase mb-1">
      <span className={highlight ? 'text-indigo-400' : ''}>{icon}</span> {label}
    </div>
    <div className={`text-2xl font-black tracking-tighter ${highlight ? 'text-indigo-400' : 'text-white'}`}>
      {value}
    </div>
  </div>
);

export default AiInterviewLog;