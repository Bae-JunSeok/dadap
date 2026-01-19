import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  ChevronRight, 
  HelpCircle, 
  Clock, 
  StopCircle,
  Lightbulb,
  Mic,
  PanelRightOpen,
  X
} from 'lucide-react';

// 샘플 면접 질문 데이터
const QUESTIONS = [
  {
    id: 1,
    text: "객체지향 프로그래밍(OOP)의 4가지 특징에 대해 설명해주세요.",
    keywords: ["캡슐화", "상속", "다형성", "추상화", "클래스", "인스턴스"],
    hint: "붕어빵 틀과 붕어빵의 관계를 생각해보세요. 코드를 재사용하고 유지보수하기 쉽게 만드는 방법론입니다."
  },
  {
    id: 2,
    text: "RESTful API란 무엇이며 특징은 무엇인가요?",
    keywords: ["HTTP 메서드", "URI", "자원(Resource)", "행위(Verb)", "표현", "Stateless"],
    hint: "HTTP URI를 통해 자원을 명시하고, HTTP Method를 통해 해당 자원에 대한 행위를 적용하는 것을 의미합니다."
  },
  {
    id: 3,
    text: "브라우저 렌더링 과정(CRP)에 대해 설명해주세요.",
    keywords: ["HTML 파싱", "DOM 트리", "CSSOM", "Render Tree", "Layout", "Paint"],
    hint: "HTML을 받아 화면에 그리기까지의 과정입니다. DOM과 CSSOM이 합쳐져 렌더 트리가 만들어집니다."
  }
];

const PracticeMode: React.FC = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // 상태 관리
  const [currentStep, setCurrentStep] = useState(0);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60); 
  
  // [추가] 사이드바 토글 상태 (기본값: 닫힘)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const currentQuestion = QUESTIONS[currentStep];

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

  // 2. 타이머 로직
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [currentStep]);

  // 핸들러들
  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
      resetState();
    }
  };

  const handleNext = () => {
    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(prev => prev + 1);
      resetState();
    } else {
      if(confirm("면접 연습을 종료하시겠습니까?")) {
        if (stream) stream.getTracks().forEach(track => track.stop());
        navigate('/');
      }
    }
  };

  const handleUnknown = () => {
    setShowHint(true);
  };

  const resetState = () => {
    setTimeLeft(60);
    setShowHint(false);
    setIsSidebarOpen(false); // 문제 넘어가면 사이드바 닫기 (선택사항)
  };

  const handleExit = () => {
    if (confirm("연습을 중단하고 나가시겠습니까?")) {
        if (stream) stream.getTracks().forEach(track => track.stop());
        navigate('/');
    }
  };

  return (
    <div className="relative h-screen w-full bg-black text-white overflow-hidden flex flex-col">
      
      {/* 1. 배경: 전체 화면 웹캠 (Full Screen Hero) */}
      <div className="absolute inset-0 z-0">
         {stream ? (
            <video 
                ref={videoRef} 
                autoPlay 
                muted 
                className="w-full h-full object-cover transform scale-x-[-1]" 
            />
         ) : (
            <div className="w-full h-full flex items-center justify-center bg-zinc-900 text-zinc-600 animate-pulse">
                <p>카메라 연결 중...</p>
            </div>
         )}
         {/* 가독성을 위한 그라데이션 오버레이 (상단 & 하단) */}
         <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/90 pointer-events-none" />
      </div>

      {/* 2. 상단 헤더 (Floating) */}
      <header className="absolute top-0 left-0 right-0 z-40 p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
            <h1 className="text-2xl font-black tracking-tighter text-white drop-shadow-md">Logo</h1>
            <div className="h-6 w-[1px] bg-white/30 mx-2" />
            <span className="text-sm font-medium text-zinc-200 drop-shadow-md">실전 모의 면접</span>
        </div>
        
        <div className="flex items-center gap-3">
            {/* 타이머 */}
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full border backdrop-blur-md transition-all ${timeLeft < 10 ? 'bg-red-500/20 border-red-500 text-red-100 animate-pulse' : 'bg-black/40 border-white/10 text-white'}`}>
                <Clock className="w-4 h-4" />
                <span className="font-mono font-bold text-lg">00:{timeLeft.toString().padStart(2, '0')}</span>
            </div>

            {/* 키워드 토글 버튼 (사이드바가 닫혀있을 때만 보임) */}
            <button 
                onClick={() => setIsSidebarOpen(true)}
                className={`
                    flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-blue-600/80 text-white backdrop-blur-md hover:bg-blue-500 transition-all shadow-lg
                    ${isSidebarOpen ? 'opacity-0 pointer-events-none translate-x-10' : 'opacity-100 translate-x-0'}
                `}
            >
                <PanelRightOpen className="w-4 h-4" />
                <span className="text-sm font-bold">키워드 보기</span>
            </button>

            {/* 종료 버튼 */}
            <button 
                onClick={handleExit}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/20 hover:bg-red-500/40 text-red-100 border border-red-500/30 backdrop-blur-md transition-all text-sm font-bold"
            >
                <StopCircle className="w-4 h-4" />
            </button>
        </div>
      </header>


      {/* 3. 메인 질문 및 힌트 영역 (화면 하단 중앙 배치) */}
      <div className="absolute bottom-32 left-0 right-0 z-30 px-6 flex flex-col items-center text-center">
          
          {/* 질문 카드 */}
          <div className="w-full max-w-4xl animate-in slide-in-from-bottom-5 fade-in duration-500">
             <span className="inline-block px-3 py-1 mb-4 rounded-full bg-blue-500/30 backdrop-blur border border-blue-400/50 text-blue-100 text-xs font-bold shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                 Question {currentStep + 1}
             </span>
             <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight text-white drop-shadow-xl mb-6 break-keep">
                 {currentQuestion.text}
             </h2>

             {/* 힌트 박스 (토글) */}
             {showHint && (
                 <div className="mx-auto max-w-2xl p-5 rounded-2xl bg-yellow-500/10 backdrop-blur-md border border-yellow-500/30 text-yellow-100 text-left flex items-start gap-4 animate-in fade-in slide-in-from-bottom-2 shadow-2xl">
                     <Lightbulb className="w-6 h-6 flex-shrink-0 text-yellow-400" />
                     <p className="font-medium text-lg leading-relaxed">{currentQuestion.hint}</p>
                 </div>
             )}
          </div>
      </div>


      {/* 4. 하단 컨트롤 바 (Fixed Bottom Center) */}
      <div className="absolute bottom-8 left-0 right-0 z-30 flex justify-center items-center gap-4 px-4">
            {/* 이전 문제 */}
            <button 
                onClick={handlePrev}
                disabled={currentStep === 0}
                className={`flex items-center gap-2 px-6 py-4 rounded-2xl font-bold transition-all backdrop-blur-md
                    ${currentStep === 0 
                        ? 'bg-zinc-800/40 text-zinc-500 cursor-not-allowed border border-zinc-700/50' 
                        : 'bg-zinc-800/80 text-white hover:bg-zinc-700 hover:-translate-y-1 border border-zinc-600/50'
                    }`}
            >
                <ChevronLeft className="w-5 h-5" />
                <span className="hidden sm:inline">이전</span>
            </button>

            {/* 모르겠어요 (힌트) */}
            <button 
                onClick={handleUnknown}
                className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-zinc-800/80 backdrop-blur-md text-zinc-300 font-bold hover:bg-zinc-700 hover:text-white hover:-translate-y-1 transition-all border border-zinc-600/50 min-w-[150px] justify-center"
            >
                <HelpCircle className="w-5 h-5" />
                <span>모르겠어요</span>
            </button>

            {/* 다음 문제 */}
            <button 
                onClick={handleNext}
                className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-blue-600 text-white font-bold hover:bg-blue-500 hover:scale-105 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all min-w-[150px] justify-center border border-blue-500/50"
            >
                <span>{currentStep === QUESTIONS.length - 1 ? '종료하기' : '다음'}</span>
                <ChevronRight className="w-5 h-5" />
            </button>
      </div>


      {/* 5. 우측 슬라이드 사이드바 (키워드 패널) */}
      <div 
        className={`
            fixed top-0 right-0 bottom-0 z-50 w-80 
            bg-zinc-900/90 backdrop-blur-xl border-l border-white/10 shadow-2xl
            transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]
            ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
      >
         <div className="h-full flex flex-col p-6">
             {/* 사이드바 헤더 */}
             <div className="flex items-center justify-between mb-8">
                 <div className="flex items-center gap-2 text-blue-400">
                    <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                    <span className="text-sm font-bold tracking-widest uppercase">Key Points</span>
                 </div>
                 <button 
                     onClick={() => setIsSidebarOpen(false)}
                     className="p-2 rounded-full hover:bg-white/10 transition-colors text-zinc-400 hover:text-white"
                 >
                     <X className="w-5 h-5" />
                 </button>
             </div>

             {/* 키워드 리스트 */}
             <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2">
                 <div className="mb-4">
                    <p className="text-xs text-zinc-500 mb-2">답변에 포함되어야 할 핵심 단어</p>
                 </div>
                 {currentQuestion.keywords.map((keyword, idx) => (
                    <div 
                        key={idx}
                        className="group flex items-center justify-between p-4 rounded-xl bg-black/40 border border-white/5 hover:bg-blue-600/10 hover:border-blue-500/30 transition-all duration-300 animate-in slide-in-from-right-4 fade-in fill-mode-forwards"
                        style={{ animationDelay: `${idx * 100}ms` }}
                    >
                        <span className="text-zinc-300 font-medium group-hover:text-blue-200">{keyword}</span>
                        <div className="w-1.5 h-1.5 rounded-full bg-zinc-700 group-hover:bg-blue-400 transition-colors" />
                    </div>
                 ))}
             </div>

             {/* 하단 분석 상태 */}
             <div className="mt-6 pt-6 border-t border-white/5 text-center">
                 <div className="flex items-center justify-center gap-2 text-xs text-zinc-500">
                     <Mic className="w-3 h-3 text-red-500 animate-pulse" />
                     <span>실시간 분석 중...</span>
                 </div>
             </div>
         </div>
      </div>

    </div>
  );
};

export default PracticeMode;