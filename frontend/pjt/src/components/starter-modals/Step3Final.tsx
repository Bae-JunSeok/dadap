import React from 'react';
import { Rocket, CheckCircle2, ChevronLeft, Sparkles, Swords } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface StepFinalProps {
  docName: string | null; // The name of the selected document (resume or portfolio)
  docId: number | null;   // The ID of the selected document
  docType: 'RESUME' | 'PORTFOLIO'; // The type of the selected document
  onStartInterview: (mode: 'practice' | 'real', docType: 'RESUME' | 'PORTFOLIO', id: number | null) => void;
  onBack: () => void;
}

const Step3Final: React.FC<StepFinalProps> = ({ docName, docId, docType, onStartInterview, onBack }) => {
  const navigate = useNavigate();

  // 모드 선택 핸들러
  const handleSelectMode = (mode: 'practice' | 'real') => {
    onStartInterview(mode, docType, docId);
  };

  return (
    <div className="text-white text-center animate-in zoom-in duration-500 flex flex-col">
      
      {/* 상단 뒤로가기 버튼 */}
      <div className="px-8 pt-7 pb-2 text-left">
        <button 
            onClick={onBack} 
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
        >
            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium text-sm">이전으로</span>
        </button>
      </div>

      <div className="px-8 pt-4 pb-12 flex flex-col items-center">
        {/* 상단 아이콘 */}
        <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-500/10 rounded-full mb-4">
            <Rocket className="w-7 h-7 text-blue-400 animate-pulse" />
        </div>
        
        <h2 className="text-2xl font-black mb-1 tracking-tight">준비 완료!</h2>
        <p className="text-gray-400 mb-5 font-medium text-xs">면접 방식을 선택해주세요.</p>

        {/* 서류 상태 확인창 */}
        <div className="w-full bg-white/[0.03] border border-white/10 rounded-xl p-3.5 px-4 mb-5 text-left">
            <div className="flex items-center justify-between">
                <span className="text-gray-500 font-bold text-[10px] uppercase tracking-wider">{docType === 'RESUME' ? '자기소개서' : '포트폴리오'}</span>
                <span className="font-bold flex items-center gap-2 text-xs truncate max-w-[200px]">
                    <span className="truncate">{docName || "미등록"}</span> 
                    {docName && <CheckCircle2 className="w-3.5 h-3.5 text-green-400 flex-shrink-0" />}
                </span>
            </div>
        </div>

        {/* 모드 선택 버튼 영역 (2열 그리드) */}
        <div className="grid grid-cols-2 gap-3 w-full">
            
            {/* 1. 연습 모드 */}
            <button 
                onClick={() => handleSelectMode('practice')}
                className="group relative flex flex-col items-center justify-center p-4 rounded-2xl bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/30 hover:border-blue-500 hover:bg-blue-500/20 hover:scale-[1.01] transition-all duration-300"
            >
                <div className="mb-2 p-2 rounded-full bg-blue-500/20 text-blue-400 group-hover:scale-105 transition-transform">
                    <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-blue-100">연습 모드</h3>
                <p className="text-[9px] text-blue-200/50 text-center leading-tight mt-1">
                    AI 힌트/피드백<br/>자유로운 환경
                </p>
            </button>

            {/* 2. 실전 모드 */}
            <button 
                onClick={() => handleSelectMode('real')}
                className="group relative flex flex-col items-center justify-center p-4 rounded-2xl bg-gradient-to-br from-red-500/10 to-red-600/5 border border-red-500/30 hover:border-red-500 hover:bg-red-500/20 hover:scale-[1.01] transition-all duration-300"
            >
                <div className="mb-2 p-2 rounded-full bg-red-500/20 text-red-400 group-hover:scale-105 transition-transform">
                    <Swords className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-red-100">실전 모드</h3>
                <p className="text-[9px] text-red-200/50 text-center leading-tight mt-1">
                    힌트 없는<br/>실제 면접 환경
                </p>
            </button>
        </div>
      </div>
    </div>
  );
};

export default Step3Final;