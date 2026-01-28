import React from 'react';
import { Rocket, CheckCircle2, ChevronLeft, Sparkles, Swords } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface StepFinalProps {
  resume: string | null;
  resumeId: number | null;
  portfolio: string | null;
  portfolioId: number | null;
  onStart: () => void; // 부모 컴포넌트의 알림 로직은 무시합니다.
  onBack: () => void;
}

const Step3Final: React.FC<StepFinalProps> = ({ resume, resumeId, portfolio, portfolioId, onStart, onBack }) => {
  const navigate = useNavigate();

  // 모드 선택 핸들러
  const handleSelectMode = (mode: 'practice' | 'real') => {
    // 1. 알림창(alert) 제거됨
    
    // 2. 선택한 모드 정보를 state에 담아 환경 체크 페이지로 이동
    // 포트폴리오 면접의 경우, 마지막으로 업로드된 서류 혹은 포트폴리오 ID를 우선적으로 사용하도록 구성할 수 있습니다.
    // 여기서는 portfolioId가 있으면 그것을, 없으면 resumeId를 사용하도록 설정합니다.
    const activePortfolioId = portfolioId || resumeId;
    
    navigate('/interview/check', { 
      state: { 
        mode,
        interviewType: 'PORTFOLIO',
        portfolioId: activePortfolioId,
        resumeName: resume,
        portfolioName: portfolio
      } 
    });
  };

  return (
    <div className="p-8 text-white text-center animate-in zoom-in duration-500">
      
      {/* 상단 아이콘 */}
      <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-500/10 rounded-full mb-6">
        <Rocket className="w-10 h-10 text-blue-400 animate-pulse" />
      </div>
      
      <h2 className="text-3xl font-black mb-2 tracking-tight">준비가 완료되었습니다!</h2>
      <p className="text-gray-400 mb-8 font-medium text-sm">진행하실 면접 방식을 선택해주세요.</p>

      {/* 서류 상태 확인창 */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 mb-8 text-left flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="text-gray-500 font-bold text-xs uppercase tracking-wider">자기소개서</span>
          <span className="font-bold flex items-center gap-2 text-sm max-w-[180px]">
            <span className="truncate">{resume || "미등록"}</span> 
            {resume && <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />}
          </span>
        </div>
        <div className="h-[1px] bg-white/5 w-full" />
        <div className="flex items-center justify-between">
          <span className="text-gray-500 font-bold text-xs uppercase tracking-wider">포트폴리오</span>
          <span className="font-bold flex items-center gap-2 text-sm max-w-[180px]">
            <span className="truncate">{portfolio || "미등록"}</span> 
            {portfolio && <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />}
          </span>
        </div>
      </div>

      {/* 모드 선택 버튼 영역 (2열 그리드) */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        
        {/* 1. 연습 모드 */}
        <button 
            onClick={() => handleSelectMode('practice')}
            className="group relative flex flex-col items-center justify-center p-5 rounded-2xl bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/30 hover:border-blue-500 hover:bg-blue-500/20 hover:scale-[1.02] transition-all duration-300"
        >
            <div className="mb-3 p-3 rounded-full bg-blue-500/20 text-blue-400 group-hover:scale-110 transition-transform">
                <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-blue-100 mb-1">연습 모드</h3>
            <p className="text-[11px] text-blue-200/60 text-center leading-snug">
                AI 힌트 제공<br/>자유로운 시간 제한
            </p>
        </button>

        {/* 2. 실전 모드 */}
        <button 
            onClick={() => handleSelectMode('real')}
            className="group relative flex flex-col items-center justify-center p-5 rounded-2xl bg-gradient-to-br from-red-500/10 to-red-600/5 border border-red-500/30 hover:border-red-500 hover:bg-red-500/20 hover:scale-[1.02] transition-all duration-300"
        >
            <div className="mb-3 p-3 rounded-full bg-red-500/20 text-red-400 group-hover:scale-110 transition-transform">
                <Swords className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-red-100 mb-1">실전 모드</h3>
            <p className="text-[11px] text-red-200/60 text-center leading-snug">
                힌트 없음<br/>실제 면접 환경
            </p>
        </button>
      </div>
      
      {/* 뒤로가기 */}
      <button onClick={onBack} className="flex items-center gap-2 mx-auto text-gray-500 hover:text-white transition-colors text-xs font-bold">
        <ChevronLeft className="w-4 h-4" />
        <span>이전 단계로 수정</span>
      </button>
    </div>
  );
};

export default Step3Final;