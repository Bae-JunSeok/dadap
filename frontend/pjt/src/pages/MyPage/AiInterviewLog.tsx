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
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ChevronLeft, Calendar, Clock, Trophy, 
  BarChart2, MoreHorizontal, FileText 
} from 'lucide-react';

// 더미 데이터
const MOCK_LOGS = [
  // ... (이전과 동일)
  {
    id: 1,
    title: "프론트엔드 주니어 직무 면접",
    date: "2024.01.20",
    time: "14:30",
    duration: "45분",
    score: 85,
    grade: "A",
    status: "COMPLETE",
    feedback: "기술적 깊이는 좋으나, 답변 구조화가 필요함."
  },
  {
    id: 2,
    title: "공통 인성 면접 (모의)",
    date: "2024.01.15",
    time: "10:00",
    duration: "30분",
    score: 92,
    grade: "S",
    status: "COMPLETE",
    feedback: "자신감 있는 태도가 인상적임. 경험 정리가 잘 되어 있음."
  },
  {
    id: 3,
    title: "React 심화 기술 면접",
    date: "2023.12.28",
    time: "16:00",
    duration: "50분",
    score: 78,
    grade: "B",
    status: "REVIEW",
    feedback: "최적화 관련 질문에서 답변이 다소 부족했음."
  }
];

const AiInterviewLog: React.FC = () => {
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
  };

  return (
    <div className="relative flex flex-col w-full min-h-screen bg-black text-white font-sans overflow-x-hidden pt-32 pb-20">
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-600/5 rounded-full blur-[150px] pointer-events-none translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-cyan-600/5 rounded-full blur-[120px] pointer-events-none -translate-x-1/3 translate-y-1/3" />
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 w-full max-w-5xl mx-auto px-6"
      >
        
        {/* Header Section */}
        <div className="flex flex-col gap-8 mb-12">
          <motion.button 
            variants={itemVariants}
            onClick={() => navigate('/mypage')}
            className="flex items-center gap-3 text-zinc-400 hover:text-white transition-all w-fit group px-4 py-2 rounded-full border border-white/10 bg-white/[0.03] hover:bg-white/5 backdrop-blur-sm"
          >
            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-xs font-bold tracking-widest uppercase">Dashboard</span>
          </motion.button>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <motion.div variants={itemVariants}>
              <h1 className="text-5xl md:text-6xl font-black text-white tracking-tighter uppercase mb-2">
                AI Interview Log
              </h1>
              <p className="text-zinc-400 font-medium">
                AI 면접 데이터 상세 기록입니다.
              </p>
            </motion.div>
            
            <motion.div variants={itemVariants} className="flex gap-4">
              <StatsCard label="TOTAL" value="12" icon={<FileText size={14} />} />
              <StatsCard label="AVG SCORE" value="82" icon={<BarChart2 size={14} />} />
              <StatsCard label="BEST" value="S" highlight icon={<Trophy size={14} />} />
            </motion.div>
          </div>
        </div>

        {/* Log List Section */}
        <div className="flex flex-col gap-6">
          {MOCK_LOGS.map((log) => (
            <motion.div 
              key={log.id}
              variants={itemVariants}
              className="group relative"
              onClick={() => navigate(`/interview/report`)} 
            >
              <div className="p-8 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-2xl hover:bg-white/[0.04] transition-all cursor-pointer overflow-hidden shadow-2xl shadow-black/20 hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-50 group-hover:via-indigo-400" />
                
                <div className="relative z-10 flex flex-col md:flex-row gap-6 md:items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className={`px-2 py-1 rounded text-[10px] font-bold tracking-wider uppercase border ${log.status === 'COMPLETE' ? 'border-emerald-500/20 text-emerald-400 bg-emerald-500/10' : 'border-amber-500/20 text-amber-400 bg-amber-500/10'}`}>
                        {log.status}
                      </span>
                      <h3 className="text-2xl font-bold text-white tracking-tight group-hover:text-indigo-300 transition-colors">
                        {log.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-zinc-500 font-medium uppercase tracking-wide">
                      <div className="flex items-center gap-1.5"><Calendar size={12} className="text-indigo-400" />{log.date}</div>
                      <div className="flex items-center gap-1.5"><Clock size={12} className="text-indigo-400" />{log.time} ({log.duration})</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between md:justify-end gap-8 border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-8 min-w-[180px]">
                    <div className="text-center">
                      <div className="text-[10px] font-bold text-zinc-600 tracking-widest uppercase mb-1">Score</div>
                      <div className="text-4xl font-black text-white tracking-tighter">
                        {log.score}<span className="text-lg text-zinc-600 ml-0.5">/100</span>
                      </div>
                    </div>
                    <div className="w-12 h-12 rounded-full flex items-center justify-center border border-white/10 bg-white/5 group-hover:bg-indigo-600 group-hover:border-indigo-500 text-zinc-400 group-hover:text-white transition-all">
                      <MoreHorizontal size={20} />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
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