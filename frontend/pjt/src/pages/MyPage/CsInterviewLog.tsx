import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Trophy, BarChart2, FileText 
} from 'lucide-react';
import CsLogItem, { type CsLog } from '../../components/MyPage/CsLogItem';
import MyPageHeader from '../../components/MyPage/MyPageHeader';

// CS 면접용 더미 데이터
const INITIAL_MOCK_CS_LOGS: CsLog[] = [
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
  const [logs, setLogs] = useState<CsLog[]>(INITIAL_MOCK_CS_LOGS);

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("정말 이 기록을 삭제하시겠습니까?")) {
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
        title="CS Interview Log"
        description="컴퓨터 사이언스 지식 테스트 상세 기록입니다."
        backLabel="Dashboard"
      >
        <div className="flex gap-4">
          <StatsCard label="TOTAL" value="15" icon={<FileText size={14} />} />
          <StatsCard label="AVG SCORE" value="85" icon={<BarChart2 size={14} />} />
          <StatsCard label="RANKING" value="Top 5%" highlight icon={<Trophy size={14} />} />
        </div>
      </MyPageHeader>

      {/* Log List Section */}
      <div className="flex flex-col gap-6">
        {logs.map((log) => (
          <CsLogItem 
            key={log.id} 
            log={log} 
            onClick={() => navigate(`/interview/report`)} 
            onDelete={handleDelete}
          />
        ))}
        {logs.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 border border-white/5 rounded-3xl bg-white/[0.01] backdrop-blur-md">
             <FileText size={48} className="text-zinc-800 mb-4" />
             <p className="text-zinc-500 font-medium tracking-wide">저장된 CS 면접 기록이 없습니다.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

// 소형 통계 카드 컴포넌트
const StatsCard = ({ label, value, icon, highlight = false }: { label: string, value: string, icon: React.ReactNode, highlight?: boolean }) => (
  <div className="flex-1 flex flex-col px-5 py-4 rounded-xl border border-white/10 bg-white/[0.02] backdrop-blur-md min-w-[100px] shadow-lg">
    <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-500 tracking-widest uppercase mb-1">
      <span className={highlight ? 'text-cyan-400' : ''}>{icon}</span> {label}
    </div>
    <div className={`text-2xl font-black tracking-tighter ${highlight ? 'text-cyan-400' : 'text-white'}`}>
      {value}
    </div>
  </div>
);

export default CsInterviewLog;