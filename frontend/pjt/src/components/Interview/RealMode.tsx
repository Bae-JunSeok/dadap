import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Menu, 
  ChevronLeft, 
  ChevronRight, 
  HelpCircle,
  FileText, // 노트 아이콘
  CheckSquare, // 진행률 아이콘
  Play,
  Pause,
  SkipForward,
  User
} from 'lucide-react';

// 샘플 질문 데이터
const QUESTIONS = [
  { id: 1, text: "본인의 개발 경험 중 가장 도전적이었던 경험은 무엇인가요?" },
  { id: 2, text: "RESTful API의 설계 원칙에 대해 아는 대로 설명해주세요." },
  { id: 3, text: "React의 라이프사이클과 Hooks의 차이점은 무엇인가요?" },
  { id: 4, text: "데이터베이스 인덱싱(Indexing)의 장단점은 무엇인가요?" },
  { id: 5, text: "우리 회사의 기술 스택 중 본인이 기여할 수 있는 부분은 무엇인가요?" }
];

type QuestionStatus = 'waiting' | 'current' | 'completed' | 'skipped';

const RealMode: React.FC = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // 상태 관리
  const [currentStep, setCurrentStep] = useState(0);
  const [stream, setStream] = useState<MediaStream | null>(null);
  
  // 문항별 상태 관리
  const [qStatuses, setQStatuses] = useState<QuestionStatus[]>(() => {
    const initial = new Array(QUESTIONS.length).fill('waiting');
    initial[0] = 'current';
    return initial;
  });

  // 1. 웹캠 연결
  useEffect(() => {
    const startWebcam = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 1280, height: 720 }, 
          audio: true 
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Webcam Error:", err);
      }
    };
    startWebcam();

    return () => {
      if (stream) stream.getTracks().forEach(track => track.stop());
    };
  }, []);

  // 상태 업데이트 헬퍼
  const updateQStatus = (idx: number, status: QuestionStatus) => {
    setQStatuses(prev => {
      const next = [...prev];
      next[idx] = status;
      return next;
    });
  };

  const handleNext = () => {
    updateQStatus(currentStep, 'completed');
    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(prev => prev + 1);
      updateQStatus(currentStep + 1, 'current');
    } else {
      finishInterview();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
        updateQStatus(currentStep, 'waiting');
        setCurrentStep(prev => prev - 1);
        updateQStatus(currentStep - 1, 'current');
    }
  };

  const handleSkip = () => {
    updateQStatus(currentStep, 'skipped');
    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(prev => prev + 1);
      updateQStatus(currentStep + 1, 'current');
    } else {
      finishInterview();
    }
  };

  const finishInterview = () => {
    if(confirm("면접을 종료하시겠습니까?")) {
      if (stream) stream.getTracks().forEach(track => track.stop());
      navigate('/');
    }
  };

  return (
    // 다크 테마 유지
    <div className="h-screen w-full bg-[#121212] text-white overflow-hidden flex">
      
      {/* ================= 좌측 메인 영역 ================= */}
      <div className="flex-1 flex flex-col relative border-r border-white/10">
        
        {/* 상단 헤더 */}
        <header className="p-6 flex items-center gap-4">
            {/* [색상 변경] 호버 시 빨간색 */}
            <Menu className="w-8 h-8 text-white cursor-pointer hover:text-red-400 transition-colors" />
            {/* [색상 변경] 로고 그라데이션 빨간색 계열 */}
            <h1 className="text-3xl font-black tracking-tighter italic text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-700">
                Real Mode
            </h1>
        </header>

        {/* 중앙 컨텐츠 (웹캠 + 플레이어 UI) */}
        <div className="flex-1 flex flex-col items-center justify-center p-8 pb-20">
            
            {/* 웹캠 프레임 */}
            <div className="relative w-full max-w-2xl aspect-[4/3] mb-6">
                {stream ? (
                    // [색상 변경] 그림자 빨간색
                    <video 
                        ref={videoRef} 
                        autoPlay 
                        muted 
                        className="w-full h-full object-cover bg-zinc-900 rounded-3xl overflow-hidden shadow-2xl shadow-red-900/20 transform scale-x-[-1] border border-white/10" 
                    />
                ) : (
                    <div className="w-full h-full bg-zinc-900 rounded-3xl flex items-center justify-center text-zinc-500 border border-white/10 animate-pulse">
                        카메라 연결 중...
                    </div>
                )}
            </div>

            {/* 오디오 플레이어 바 */}
            <div className="w-full max-w-2xl bg-black h-12 rounded-xl border border-white/10 flex items-center px-4 gap-4">
                <span className="text-xs text-zinc-500 font-mono">00:00</span>
                {/* 진행바 */}
                <div className="flex-1 h-1 bg-zinc-800 rounded-full relative overflow-hidden">
                    {/* [색상 변경] 진행바 빨간색 */}
                    <div className="absolute left-0 top-0 bottom-0 w-1/3 bg-red-500 rounded-full" />
                </div>
                <div className="flex items-center gap-3 text-white">
                    {/* [색상 변경] 호버 시 빨간색 */}
                    <SkipForward className="w-4 h-4 rotate-180 hover:text-red-400 cursor-pointer transition-colors" /> 
                    <Pause className="w-4 h-4 hover:text-red-400 cursor-pointer transition-colors" />
                    <SkipForward className="w-4 h-4 hover:text-red-400 cursor-pointer transition-colors" />
                </div>
                <span className="text-xs text-zinc-500 font-mono">00:30</span>
            </div>
        </div>

        {/* 하단 버튼 3개 */}
        <div className="absolute bottom-10 left-0 right-0 flex justify-center gap-6 px-10">
            <button 
                onClick={handlePrev}
                disabled={currentStep === 0}
                // [색상 변경] 호버 테두리 빨간색
                className={`px-8 py-3 rounded-xl font-bold text-lg min-w-[140px] transition-all border
                    ${currentStep === 0 
                        ? 'bg-zinc-900 text-zinc-600 border-zinc-800 cursor-not-allowed' 
                        : 'bg-zinc-800 text-white border-zinc-700 hover:bg-zinc-700 hover:border-red-500/50'
                    }`}
            >
                이전문제
            </button>

            <button 
                onClick={handleSkip}
                // [색상 변경] 호버 테두리 빨간색
                className="px-8 py-3 rounded-xl bg-zinc-800 text-zinc-300 font-bold text-lg min-w-[140px] hover:bg-zinc-700 hover:text-white transition-all border border-zinc-700 hover:border-red-500/50"
            >
                모르겠어요
            </button>

            <button 
                onClick={handleNext}
                // [색상 변경] 배경, 테두리, 그림자 모두 빨간색
                className="px-8 py-3 rounded-xl bg-red-600 text-white font-bold text-lg min-w-[140px] hover:bg-red-500 transition-all shadow-[0_0_20px_rgba(220,38,38,0.3)] border border-red-600"
            >
                {currentStep === QUESTIONS.length - 1 ? '종료하기' : '다음문제'}
            </button>
        </div>
      </div>


      {/* ================= 우측 사이드바 (분할형) ================= */}
      <div className="w-96 flex bg-[#121212]">
          
          {/* 1. 질문 리스트 영역 */}
          <div className="flex-1 flex flex-col p-6 overflow-hidden">
              <h2 className="text-xl font-bold mb-6 text-white">진행률</h2>
              
              <div className="flex-1 overflow-y-auto space-y-6 custom-scrollbar pr-2">
                  {QUESTIONS.map((q, idx) => {
                      const status = qStatuses[idx];
                      const isCurrent = status === 'current';
                      
                      let statusText = "답을 기다리는 중";
                      let titleColor = "text-zinc-500"; 
                      let textColor = "text-zinc-600";
                      let bulletColor = "bg-zinc-700";
                      
                      if (status === 'completed') {
                          statusText = "대답완료";
                          titleColor = "text-zinc-600 line-through";
                          textColor = "text-zinc-700";
                          bulletColor = "bg-zinc-800";
                      } else if (isCurrent) {
                          statusText = "대답 중...";
                          // [색상 변경] 현재 문제 빨간색 강조
                          titleColor = "text-red-400"; 
                          textColor = "text-red-300";
                          bulletColor = "bg-red-500 animate-pulse";
                      } else if (status === 'skipped') {
                          statusText = "건너뜀";
                          textColor = "text-zinc-600";
                      }

                      return (
                          <div key={q.id} className="flex flex-col gap-1">
                              <p className={`text-lg font-bold leading-snug transition-colors ${titleColor}`}>
                                  {isCurrent && "(현재) "}{idx + 1}. {q.text}
                              </p>
                              <div className="flex items-center gap-2">
                                  <div className={`w-1.5 h-1.5 rounded-full transition-colors ${bulletColor}`} />
                                  <span className={`text-sm font-bold transition-colors ${textColor}`}>
                                      {statusText}
                                  </span>
                              </div>
                          </div>
                      );
                  })}
              </div>
          </div>

          {/* 2. 아이콘 툴바 영역 */}
          <div className="w-20 border-l border-white/10 flex flex-col items-center py-6 gap-8 bg-black/50">
              
              {/* [색상 변경] 아이콘 호버 시 빨간색 */}
              <div className="flex flex-col items-center gap-1 group cursor-pointer">
                  <CheckSquare className="w-10 h-10 text-zinc-400 group-hover:text-red-400 group-hover:scale-110 transition-all" strokeWidth={1.5} />
                  <span className="text-[10px] font-bold text-zinc-500 group-hover:text-red-300 transition-colors">진행률</span>
              </div>

              <div className="flex flex-col items-center gap-1 group cursor-pointer">
                  <FileText className="w-10 h-10 text-zinc-400 group-hover:text-red-400 group-hover:scale-110 transition-all" strokeWidth={1.5} />
                  <span className="text-[10px] font-bold text-zinc-500 group-hover:text-red-300 transition-colors">노트</span>
              </div>

              <div className="flex flex-col items-center gap-1 group cursor-pointer">
                  <HelpCircle className="w-10 h-10 text-zinc-400 group-hover:text-red-400 group-hover:scale-110 transition-all" strokeWidth={1.5} />
                  <span className="text-[10px] font-bold text-zinc-500 group-hover:text-red-300 transition-colors">도움말</span>
              </div>

              {/* 하단 유저 아이콘 */}
              <div className="mt-auto">
                 {/* [색상 변경] 호버 테두리 빨간색 */}
                 <div className="w-12 h-12 rounded-full border-2 border-white/10 flex items-center justify-center p-1 cursor-pointer hover:bg-zinc-800 hover:border-red-500 transition-all">
                    <User className="w-6 h-6 text-zinc-400 group-hover:text-white" />
                 </div>
              </div>

          </div>
      </div>

    </div>
  );
};

export default RealMode;