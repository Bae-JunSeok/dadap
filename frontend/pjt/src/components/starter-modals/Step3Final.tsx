import React from 'react';
import { Rocket, CheckCircle2, ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom'; // [추가] 라우터 훅 임포트

interface StepFinalProps {
  resume: string | null;
  portfolio: string | null;
  onStart: () => void;
  onBack: () => void;
}

const Step3Final: React.FC<StepFinalProps> = ({ resume, portfolio, onStart, onBack }) => {
  const navigate = useNavigate(); // [추가] 네비게이트 함수 사용

  const handleStartInterview = () => {
    // 1. 부모 컴포넌트에서 전달받은 시작 로직 실행 (필요 시)
    onStart();
    
    // 2. 환경 체크 페이지로 이동
    navigate('/interview/check');
  };

  return (
    <div className="p-10 text-white text-center animate-in zoom-in duration-500">
      <div className="inline-flex items-center justify-center w-24 h-24 bg-blue-500/10 rounded-full mb-8">
        <Rocket className="w-12 h-12 text-blue-400 animate-pulse" />
      </div>
      
      <h2 className="text-3xl font-black mb-3 tracking-tight">준비가 완료되었습니다!</h2>
      <p className="text-gray-400 mb-10 font-medium">선택하신 서류를 분석하여 최적의 면접 질문을 구성합니다.</p>

      <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-7 mb-10 text-left flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <span className="text-gray-500 font-bold text-sm uppercase tracking-wider">자기소개서</span>
          <span className="font-bold flex items-center gap-2 text-sm max-w-[180px]">
            <span className="truncate">{resume || "미등록"}</span> 
            {resume && <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />}
          </span>
        </div>
        <div className="h-[1px] bg-white/5 w-full" />
        <div className="flex items-center justify-between">
          <span className="text-gray-500 font-bold text-sm uppercase tracking-wider">포트폴리오</span>
          <span className="font-bold flex items-center gap-2 text-sm max-w-[180px]">
            <span className="truncate">{portfolio || "미등록"}</span> 
            {portfolio && <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />}
          </span>
        </div>
      </div>

      <button 
        onClick={handleStartInterview} // [수정] 핸들러 교체
        className="w-full py-5 bg-blue-600 text-white rounded-[1.2rem] font-black text-xl hover:bg-blue-500 hover:scale-[1.02] shadow-[0_20px_40px_rgba(37,99,235,0.25)] transition-all mb-6"
      >
        면접 시작
      </button>
      
      <button onClick={onBack} className="flex items-center gap-2 mx-auto text-gray-500 hover:text-white transition-colors text-sm font-bold">
        <ChevronLeft className="w-4 h-4" />
        <span>이전 단계로 수정</span>
      </button>
    </div>
  );
};

export default Step3Final;