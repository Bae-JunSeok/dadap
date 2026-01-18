import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, BookOpen, CheckCircle, XCircle } from 'lucide-react';

interface ExamLog {
  id: string;
  title: string;
  subject: string;
  date: string;
  score: number | null;
  status: 'PASS' | 'FAIL' | 'PENDING';
}

const getTodayString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const TODAY_STR = getTodayString();

const MOCK_LOGS: ExamLog[] = [
  { id: '1', title: '2025 1학기 기말고사', subject: '수학', date: '2026-01-19', score: 92, status: 'PASS' },
  { id: '2', title: '실전 모의고사 3회', subject: '영어', date: '2026-01-18', score: 88, status: 'PASS' },
  { id: '3', title: '단원 평가', subject: '물리', date: '2026-01-17', score: 65, status: 'FAIL' },
  { id: '4', title: '주간 복습 테스트', subject: '국어', date: '2026-01-16', score: null, status: 'PENDING' },
  { id: '5', title: '기초 학력 진단', subject: '역사', date: '2026-01-15', score: 100, status: 'PASS' },
  { id: '1', title: '2025 1학기 기말고사', subject: '수학', date: '2026-01-15', score: 92, status: 'PASS' },
  { id: '2', title: '실전 모의고사 3회', subject: '영어', date: '2026-01-16', score: 88, status: 'PASS' },
  { id: '3', title: '단원 평가', subject: '물리', date: '2026-01-18', score: 65, status: 'FAIL' },
  { id: '4', title: '주간 복습 테스트', subject: '국어', date: '2026-01-17', score: null, status: 'PENDING' },
  { id: '5', title: '기초 학력 진단', subject: '역사', date: '2026-01-19', score: 100, status: 'PASS' },
];


const Studylog: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const userName = "재각";

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const currentLogs = MOCK_LOGS.filter(log => log.date === formatDate(selectedDate));

  const getCalendarDays = () => {
    const days = [];
    for (let i = -4; i <= 4; i++) {
      const day = new Date(selectedDate);
      day.setDate(selectedDate.getDate() + i);
      days.push(day);
    }
    return days;
  };
  const calendarDays = getCalendarDays();

  return (
    /* [조절됨] max-w-5xl : 너무 넓지 않고 적당히 넓은 너비 */
    <div className="w-full max-w-5xl flex flex-col items-center bg-transparent py-12 px-4">
      
      {/* 헤더 */}
      <div className="w-full mb-8 text-center md:text-left">
        {/* [조절됨] text-4xl : 부담스럽지 않게 강조된 크기 */}
        <h1 className="text-3xl md:text-4xl font-bold text-white">
          {userName}님의 시험 기록
        </h1>
        <p className="text-base md:text-lg text-gray-400 mt-2">
          <span className="text-neon font-bold drop-shadow-[0_0_8px_rgba(255,95,31,0.8)]">Keep Burning!</span> 멈추지 말고 기록하세요.
        </p>
      </div>

      {/* 달력 섹션 */}
      <div className="w-full bg-black/40 border border-gray-800 rounded-2xl p-6 mb-8 backdrop-blur-sm">
        
        {/* 월 표시 & 화살표 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <span className="text-2xl md:text-3xl font-bold text-white">
              {selectedDate.getMonth() + 1}월
            </span>
            <span className="text-base text-gray-500 font-medium mt-1">
              {selectedDate.getFullYear()}
            </span>
          </div>
          <div className="flex gap-2">
             <button 
               onClick={() => { const d = new Date(selectedDate); d.setDate(d.getDate() - 1); setSelectedDate(d); }} 
               className="p-2 rounded-full hover:bg-gray-800 text-gray-400 hover:text-neon transition-colors"
             >
               <ChevronLeft size={26} />
             </button>
             <button 
               onClick={() => { const d = new Date(selectedDate); d.setDate(d.getDate() + 1); setSelectedDate(d); }} 
               className="p-2 rounded-full hover:bg-gray-800 text-gray-400 hover:text-neon transition-colors"
             >
               <ChevronRight size={26} />
             </button>
          </div>
        </div>

        {/* 날짜 리스트 */}
        <div className="flex justify-between items-center overflow-x-auto pb-3 gap-2 scrollbar-hide">
          {calendarDays.map((date, index) => {
            const isSelected = formatDate(date) === formatDate(selectedDate);
            return (
              <button
                key={index}
                onClick={() => setSelectedDate(date)}
                /* [조절됨] min-w-[4rem] h-[5.5rem] : 클릭하기 좋으면서도 너무 크지 않은 사이즈 */
                className={`
                  flex flex-col items-center justify-center min-w-[4rem] h-[5.5rem] rounded-xl transition-all duration-300
                  ${isSelected 
                    ? 'bg-neon text-black font-extrabold shadow-[0_0_20px_rgba(255,95,31,0.7)] scale-105' 
                    : 'bg-transparent text-gray-500 hover:bg-gray-900 hover:text-gray-300'}
                `}
              >
                <span className={`text-xs mb-1 ${isSelected ? 'text-black/70' : 'text-gray-500'}`}>
                  {['일','월','화','수','목','금','토'][date.getDay()]}
                </span>
                <span className="text-2xl">
                  {date.getDate()}
                </span>
                {MOCK_LOGS.some(log => log.date === formatDate(date)) && (
                   <span className={`mt-2 w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-black' : 'bg-neon shadow-[0_0_5px_#FF5F1F]'}`}></span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 리스트 섹션 */}
      <div className="w-full">
        <h2 className="text-xl font-bold text-white mb-5 flex items-center gap-2">
          {selectedDate.getMonth() + 1}월 {selectedDate.getDate()}일 기록
        </h2>

        {currentLogs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {currentLogs.map((log) => (
              <div key={log.id} className="bg-gray-900 border border-gray-800 p-5 rounded-2xl shadow-lg hover:border-neon/70 transition-all cursor-pointer group hover:shadow-[0_0_15px_rgba(255,95,31,0.2)]">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-bold text-neon bg-neon/10 px-2 py-1 rounded-md uppercase border border-neon/30">
                    {log.subject}
                  </span>
                  {log.status === 'PASS' && <CheckCircle className="text-green-500 w-5 h-5" />}
                  {log.status === 'FAIL' && <XCircle className="text-red-500 w-5 h-5" />}
                  {log.status === 'PENDING' && <div className="w-2 h-2 rounded-full bg-gray-600 mt-1.5" />}
                </div>
                
                {/* [조절됨] text-lg : 가독성 좋은 제목 크기 */}
                <h3 className="text-white font-bold text-lg mb-1 group-hover:text-neon transition-colors">
                  {log.title}
                </h3>
                <p className="text-gray-500 text-sm mb-4">
                  서울학원 A관
                </p>

                <div className="pt-4 border-t border-gray-800 flex justify-between items-center">
                  <span className="text-sm text-gray-500">획득 점수</span>
                  <span className="text-xl font-bold text-white group-hover:text-neon transition-colors">
                    {log.score !== null ? `${log.score}점` : '-'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 bg-gray-900/50 rounded-2xl border border-dashed border-gray-800">
            <BookOpen className="w-14 h-14 text-gray-700 mb-4" />
            <p className="text-lg text-gray-500">이 날짜에는 기록이 없습니다.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Studylog;