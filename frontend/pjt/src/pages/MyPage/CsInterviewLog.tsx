import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, Calendar, Clock, Trophy, 
  BarChart2, MoreHorizontal, FileText, Database, Server, Cpu
} from 'lucide-react';

// CS 면접용 더미 데이터
const MOCK_CS_LOGS = [
  {
    id: 1,
    title: "운영체제 & 네트워크 기초",
    category: "OS / Network",
    date: "2024.01.22",
    time: "19:00",
    duration: "25분",
    score: 92,
    grade: "S",
    status: "COMPLETE",
    feedback: "프로세스 스케줄링과 TCP/IP 4계층에 대한 이해가 매우 뛰어남."
  },
  {
    id: 2,
    title: "자료구조 & 알고리즘 핵심",
    category: "Data Structure",
    date: "2024.01.10",
    time: "14:00",
    duration: "40분",
    score: 76,
    grade: "B",
    status: "REVIEW",
    feedback: "해시테이블 충돌 해결 기법 설명에서 약간의 혼동이 있었음."
  },
  {
    id: 3,
    title: "데이터베이스 쿼리 최적화",
    category: "Database",
    date: "2023.12.30",
    time: "11:30",
    duration: "30분",
    score: 88,
    grade: "A",
    status: "COMPLETE",
    feedback: "인덱싱 원리와 정규화 과정에 대해 논리적으로 잘 답변함."
  }
];

const CsInterviewLog: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="relative flex flex-col w-full min-h-screen bg-[#050505] text-white font-sans overflow-hidden pt-24 pb-12">
      {/* Background Effects (일관성 유지) */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none -translate-x-1/3 translate-y-1/3" />
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />

      <div className="relative z-10 w-full max-w-5xl mx-auto px-6">
        
        {/* Header Section */}
        <div className="flex flex-col gap-6 mb-12">
          <button 
            onClick={() => navigate('/mypage')}
            className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors w-fit group"
          >
            <div className="p-2 rounded-full border border-white/5 bg-white/[0.02] group-hover:border-indigo-500/50 transition-colors">
               <ChevronLeft size={16} />
            </div>
            <span className="text-xs font-bold tracking-[0.2em] uppercase">Back to Dashboard</span>
          </button>

          <div className="flex flex-col md:flex-row justify-between items-end gap-4">
            <div>
              <h1 className="text-4xl md:text-5xl font-black italic text-white tracking-tighter uppercase mb-2">
                CS Interview Log
              </h1>
              <p className="text-zinc-400 font-medium">
                컴퓨터 사이언스 지식 테스트 상세 기록입니다.
              </p>
            </div>
            
            {/* Stats Summary Cards */}
            <div className="flex gap-4">
              <StatsCard label="TOTAL TESTS" value="15" icon={<FileText size={14} />} />
              <StatsCard label="AVG SCORE" value="85" icon={<BarChart2 size={14} />} />
              <StatsCard label="RANKING" value="Top 5%" highlight icon={<Trophy size={14} />} />
            </div>
          </div>
        </div>

        {/* Log List Section */}
        <div className="flex flex-col gap-4">
          {MOCK_CS_LOGS.map((log) => (
            <div 
              key={log.id}
              className="group relative p-6 border border-white/10 rounded-2xl bg-white/[0.02] backdrop-blur-md hover:bg-white/[0.04] hover:border-indigo-500/30 transition-all cursor-pointer overflow-hidden"
              onClick={() => navigate(`/interview/report`)} 
            >
              {/* Hover Glow Effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/0 to-indigo-500/0 opacity-0 group-hover:opacity-5 group-hover:via-indigo-500/10 transition-opacity duration-500 pointer-events-none" />

              <div className="relative z-10 flex flex-col md:flex-row gap-6 md:items-center justify-between">
                
                {/* Left: Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold tracking-wider uppercase border ${log.status === 'COMPLETE' ? 'border-emerald-500/20 text-emerald-400 bg-emerald-500/10' : 'border-amber-500/20 text-amber-400 bg-amber-500/10'}`}>
                      {log.status}
                    </span>
                    {/* CS 아이콘 배지 추가 */}
                    <span className="flex items-center gap-1 text-[10px] text-indigo-400 font-bold tracking-wider uppercase bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/20">
                      <Database size={10} /> {log.category}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold italic text-white tracking-tight group-hover:text-indigo-300 transition-colors mb-2">
                    {log.title}
                  </h3>
                  
                  <div className="flex items-center gap-4 text-xs text-zinc-500 font-medium uppercase tracking-wide">
                    <div className="flex items-center gap-1.5">
                      <Calendar size={12} className="text-indigo-400" />
                      {log.date}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock size={12} className="text-indigo-400" />
                      {log.time} ({log.duration})
                    </div>
                  </div>
                  
                  <p className="mt-3 text-sm text-zinc-400 line-clamp-1 border-l-2 border-white/10 pl-3">
                    "{log.feedback}"
                  </p>
                </div>

                {/* Right: Score & Action */}
                <div className="flex items-center justify-between md:justify-end gap-8 border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-8 min-w-[180px]">
                  <div className="text-center">
                    <div className="text-[10px] font-bold text-zinc-600 tracking-widest uppercase mb-1">Score</div>
                    <div className="text-3xl font-black italic text-white tracking-tighter">
                      {log.score}<span className="text-lg text-zinc-600 not-italic ml-0.5">/100</span>
                    </div>
                  </div>
                  
                  <div className="w-12 h-12 rounded-full flex items-center justify-center border border-white/10 bg-white/5 group-hover:bg-indigo-600 group-hover:border-indigo-500 text-zinc-400 group-hover:text-white transition-all">
                    <MoreHorizontal size={20} />
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

// 소형 통계 카드 컴포넌트
const StatsCard = ({ label, value, icon, highlight = false }: { label: string, value: string, icon: React.ReactNode, highlight?: boolean }) => (
  <div className="flex flex-col px-4 py-3 rounded-xl border border-white/10 bg-white/[0.02] min-w-[100px]">
    <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-500 tracking-widest uppercase mb-1">
      {icon} {label}
    </div>
    <div className={`text-2xl font-black italic tracking-tighter ${highlight ? 'text-indigo-400' : 'text-white'}`}>
      {value}
    </div>
  </div>
);

export default CsInterviewLog;