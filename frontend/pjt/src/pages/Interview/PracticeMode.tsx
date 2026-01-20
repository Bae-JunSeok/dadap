import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Menu, 
  ChevronLeft, 
  ChevronRight, 
  HelpCircle,
  FileText, 
  CheckSquare, 
  User,
  Mic,
  MicOff,
  Activity,
  Timer,
  Lightbulb, // 힌트 아이콘
  X
} from 'lucide-react';

// 샘플 면접 질문 데이터
const QUESTIONS = [
  {
    id: 1,
    text: "객체지향 프로그래밍(OOP)의 4가지 특징에 대해 설명해주세요.",
    keywords: ["캡슐화", "상속", "다형성", "추상화", "클래스"],
    hint: "붕어빵 틀(Class)과 붕어빵(Object)의 관계를 생각해보세요. 코드를 재사용하고 유지보수하기 쉽게 만드는 방법론입니다."
  },
  {
    id: 2,
    text: "RESTful API란 무엇이며 특징은 무엇인가요?",
    keywords: ["HTTP 메서드", "URI", "자원(Resource)", "Stateless"],
    hint: "HTTP URI를 통해 자원을 명시하고, HTTP Method(GET, POST 등)를 통해 해당 자원에 대한 행위를 적용하는 것을 의미합니다."
  },
  {
    id: 3,
    text: "브라우저 렌더링 과정(CRP)에 대해 설명해주세요.",
    keywords: ["HTML 파싱", "DOM 트리", "CSSOM", "Render Tree"],
    hint: "HTML을 받아 화면에 그리기까지의 과정입니다. DOM 트리와 CSSOM 트리가 결합되어 렌더 트리가 생성됩니다."
  },
  {
    id: 4,
    text: "React의 Virtual DOM은 무엇이며 어떤 이점이 있나요?",
    keywords: ["가상 돔", "Reconciliation", "Diffing Algorithm", "성능 최적화"],
    hint: "실제 DOM 조작은 비용이 많이 듭니다. 메모리에 가상의 DOM을 두어 변경 사항만 효율적으로 실제 DOM에 반영하는 기술입니다."
  },
  {
    id: 5,
    text: "프로세스와 스레드의 차이는 무엇인가요?",
    keywords: ["메모리 공유", "실행 단위", "Context Switching", "동시성"],
    hint: "프로세스는 운영체제로부터 자원을 할당받는 작업의 단위이고, 스레드는 프로세스 내에서 실행되는 흐름의 단위입니다."
  }
];

type QuestionStatus = 'waiting' | 'current' | 'completed' | 'skipped';

const PracticeMode: React.FC = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // Refs
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // State
  const [currentStep, setCurrentStep] = useState(0);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isMicOn, setIsMicOn] = useState(true);
  const [audioLevel, setAudioLevel] = useState(0); 
  const [answerTime, setAnswerTime] = useState(0); 
  
  // ★ [핵심] 힌트 표시 상태
  const [showHint, setShowHint] = useState(false);

  const [qStatuses, setQStatuses] = useState<QuestionStatus[]>(() => {
    const initial = new Array(QUESTIONS.length).fill('waiting');
    initial[0] = 'current';
    return initial;
  });

  const currentQuestion = QUESTIONS[currentStep];

  // 미디어 정리 함수
  const stopMedia = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) audioContextRef.current.close();
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    setStream(null);
  };

  // 1. 웹캠 연결 및 오디오 분석
  useEffect(() => {
    const startWebcam = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 1280, height: 720 }, 
          audio: true 
        });
        
        streamRef.current = mediaStream;
        setStream(mediaStream);

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }

        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const audioContext = new AudioContextClass();
        const analyser = audioContext.createAnalyser();
        const source = audioContext.createMediaStreamSource(mediaStream);
        
        source.connect(analyser);
        analyser.fftSize = 32;
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        
        audioContextRef.current = audioContext;
        analyserRef.current = analyser;

        const updateAudioLevel = () => {
          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const avg = sum / dataArray.length;
          setAudioLevel(prev => Math.max(5, avg * 0.8)); 
          animationFrameRef.current = requestAnimationFrame(updateAudioLevel);
        };
        updateAudioLevel();

      } catch (err) {
        console.error("Webcam Error:", err);
      }
    };
    startWebcam();

    return () => stopMedia();
  }, []);

  // 2. 답변 타이머
  useEffect(() => {
    setAnswerTime(0);
    const timer = setInterval(() => {
      setAnswerTime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [currentStep]);

  const toggleMic = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMicOn(audioTrack.enabled);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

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
      // 다음 문제로 가면 힌트 닫기
      setShowHint(false); 
    } else {
      finishInterview();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
        updateQStatus(currentStep, 'waiting');
        setCurrentStep(prev => prev - 1);
        updateQStatus(currentStep - 1, 'current');
        // 이전 문제로 가면 힌트 닫기
        setShowHint(false);
    }
  };

  // ★ [핵심] "모르겠어요" 버튼 핸들러 -> 힌트 표시
  const handleSkip = () => {
    setShowHint(true); 
  };

  const finishInterview = () => {
    if(confirm("연습을 종료하시겠습니까?")) {
      stopMedia();
      navigate('/interview/report');
    }
  };

  const handleExit = () => {
      stopMedia();
      navigate('/');
  };

  return (
    <div className="h-screen w-full bg-[#121212] text-white overflow-hidden flex">
      
      {/* ================= 좌측 메인 영역 ================= */}
      <div className="flex-1 flex flex-col relative border-r border-white/10">
        
        {/* 상단 헤더 */}
        <header className="p-5 flex items-center justify-between gap-4 bg-[#121212] z-10">
            <div className="flex items-center gap-4">
                <Menu className="w-7 h-7 text-white cursor-pointer hover:text-blue-400 transition-colors" />
                <h1 className="text-2xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-blue-600">
                    Practice Mode
                </h1>
            </div>
            <button 
                onClick={handleExit}
                className="px-4 py-2 rounded-lg bg-zinc-800 text-zinc-400 text-xs font-bold hover:bg-blue-900/50 hover:text-blue-200 transition-colors"
            >
                나가기
            </button>
        </header>

        {/* 메인 컨텐츠 영역 */}
        <div className="flex-1 w-full px-6 pb-6 flex flex-col min-h-0">
            
            {/* 1. 웹캠 프레임 */}
            <div className="flex-1 relative w-full rounded-2xl overflow-hidden shadow-2xl shadow-blue-900/10 border border-blue-500/20 bg-zinc-900">
                {stream ? (
                    <video 
                        ref={videoRef} 
                        autoPlay 
                        muted 
                        className="w-full h-full object-cover transform scale-x-[-1]" 
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-blue-400/60 animate-pulse">
                        카메라 연결 중...
                    </div>
                )}
                
                {/* REC 표시 */}
                <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/60 backdrop-blur px-3 py-1.5 rounded-full border border-white/10">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse shadow-[0_0_10px_blue]" />
                    <span className="text-xs font-bold text-white tracking-wider">REC</span>
                </div>

                {/* ★ [추가됨] 힌트 오버레이 (showHint가 true일 때만 표시) */}
                {showHint && (
                    <div className="absolute bottom-6 left-6 right-6 p-6 bg-black/80 backdrop-blur-xl border border-yellow-500/30 rounded-2xl shadow-2xl animate-in slide-in-from-bottom-5 fade-in duration-300 z-20">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-yellow-500/20 rounded-xl flex-shrink-0">
                                <Lightbulb className="w-6 h-6 text-yellow-400" />
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start">
                                    <h3 className="text-yellow-400 font-bold mb-2 text-sm uppercase tracking-wider">Hint Guide</h3>
                                    <button onClick={() => setShowHint(false)} className="text-zinc-500 hover:text-white transition-colors">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                                <p className="text-zinc-200 text-lg leading-relaxed font-medium">
                                    {currentQuestion.hint}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* 2. 하단 기능 바 */}
            <div className="mt-4 h-20 w-full bg-[#1A1A1A] rounded-2xl border border-white/10 flex items-center px-6 gap-6 shadow-lg relative overflow-hidden flex-shrink-0">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-900/10 via-transparent to-blue-900/5 pointer-events-none" />

                {/* 타이머 */}
                <div className="flex items-center gap-3 w-32 flex-shrink-0 border-r border-white/10 pr-6">
                    <div className="p-2 rounded-lg bg-black/40 border border-white/5">
                        <Timer className="w-5 h-5 text-zinc-400" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Time</span>
                        <span className="text-xl font-mono font-bold text-white leading-none">
                            {formatTime(answerTime)}
                        </span>
                    </div>
                </div>

                {/* 음성 비주얼라이저 */}
                <div className="flex-1 flex flex-col justify-center gap-2">
                    <div className="flex justify-between items-end text-[10px] font-bold text-zinc-500 px-1">
                        <span>VOICE LEVEL</span>
                        <span className={isMicOn ? "text-blue-400" : "text-red-500"}>
                            {isMicOn ? "DETECTING..." : "MIC OFF"}
                        </span>
                    </div>
                    <div className="h-3 w-full bg-zinc-800 rounded-full overflow-hidden flex items-center p-[2px]">
                        <div 
                            className={`h-full rounded-full transition-all duration-100 ease-out shadow-[0_0_15px_currentColor] 
                                ${!isMicOn ? 'w-0 bg-zinc-700' : 
                                  audioLevel > 80 ? 'bg-red-500' : 
                                  audioLevel > 50 ? 'bg-yellow-400' : 'bg-blue-500'
                                }`}
                            style={{ width: isMicOn ? `${audioLevel}%` : '0%' }}
                        />
                    </div>
                </div>

                {/* 마이크 버튼 */}
                <button 
                    onClick={toggleMic}
                    className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl border transition-all active:scale-95 flex-shrink-0
                        ${isMicOn 
                            ? 'bg-zinc-800 text-white border-zinc-700 hover:bg-zinc-700' 
                            : 'bg-red-500/20 text-red-200 border-red-500/50 hover:bg-red-500/30 animate-pulse'
                        }`}
                >
                    {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                    <span className="text-sm font-bold w-14 text-center">
                        {isMicOn ? "ON" : "OFF"}
                    </span>
                </button>
            </div>
        </div>

        {/* 하단 버튼 */}
        <div className="flex-shrink-0 px-6 pb-6 pt-2 flex justify-center gap-4">
            <button 
                onClick={handlePrev}
                disabled={currentStep === 0}
                className={`px-8 py-3 rounded-xl font-bold text-lg flex-1 transition-all border
                    ${currentStep === 0 
                        ? 'bg-zinc-900 text-zinc-600 border-zinc-800 cursor-not-allowed' 
                        : 'bg-zinc-800 text-white border-zinc-700 hover:bg-blue-900/30 hover:border-blue-500/80 hover:text-blue-100'
                    }`}
            >
                이전문제
            </button>

            <button 
                onClick={handleSkip}
                className="px-8 py-3 rounded-xl bg-zinc-800 text-zinc-300 font-bold text-lg flex-1 hover:bg-blue-900/30 hover:text-blue-100 transition-all border border-zinc-700 hover:border-blue-500/80"
            >
                모르겠어요
            </button>

            <button 
                onClick={handleNext}
                className="px-8 py-3 rounded-xl bg-blue-600 text-white font-bold text-lg flex-1 hover:bg-blue-500 transition-all shadow-[0_0_20px_rgba(37,99,235,0.4)] border border-blue-600"
            >
                {currentStep === QUESTIONS.length - 1 ? '종료하기' : '다음문제'}
            </button>
        </div>
      </div>


      {/* ================= 우측 사이드바 (정보 패널) ================= */}
      <div className="w-96 flex bg-[#121212] border-l border-white/5">
          
          <div className="flex-1 flex flex-col p-6 overflow-hidden">
              
              {/* 상단 키워드 섹션 */}
              <div className="mb-8 p-5 bg-blue-900/10 rounded-2xl border border-blue-500/20 shadow-inner">
                  <h3 className="text-sm font-bold text-blue-400 mb-3 flex items-center gap-2 tracking-wide uppercase">
                      <Lightbulb className="w-4 h-4" />
                      Key Points
                  </h3>
                  <div className="flex flex-wrap gap-2">
                      {currentQuestion.keywords.map((keyword, idx) => (
                          <span 
                            key={idx} 
                            className="px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-200 text-xs font-medium animate-in fade-in zoom-in duration-300"
                            style={{ animationDelay: `${idx * 100}ms` }}
                          >
                              # {keyword}
                          </span>
                      ))}
                  </div>
              </div>

              {/* 진행률 리스트 */}
              <h2 className="text-lg font-bold mb-6 text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-500" />
                  진행률
              </h2>
              
              <div className="flex-1 overflow-y-auto space-y-6 custom-scrollbar pr-2">
                  {QUESTIONS.map((q, idx) => {
                      const status = qStatuses[idx];
                      const isCurrent = status === 'current';
                      
                      let statusText = "대기 중";
                      let titleColor = "text-zinc-600"; 
                      let textColor = "text-zinc-700";
                      let bulletColor = "bg-zinc-800";
                      
                      if (status === 'completed') {
                          statusText = "답변 완료";
                          titleColor = "text-zinc-500 line-through decoration-zinc-700";
                          textColor = "text-zinc-600";
                          bulletColor = "bg-zinc-700";
                      } else if (isCurrent) {
                          statusText = "답변 중...";
                          titleColor = "text-blue-400"; 
                          textColor = "text-blue-300";
                          bulletColor = "bg-blue-500 animate-pulse";
                      } else if (status === 'skipped') {
                          statusText = "건너뜀";
                          titleColor = "text-zinc-500";
                          textColor = "text-zinc-600";
                      }

                      return (
                          <div key={q.id} className="flex flex-col gap-2">
                              <p className={`text-sm font-bold leading-snug transition-colors ${titleColor}`}>
                                  <span className="mr-1 opacity-50">Q{idx + 1}.</span> {q.text}
                              </p>
                              <div className="flex items-center gap-2">
                                  <div className={`w-1.5 h-1.5 rounded-full transition-colors ${bulletColor}`} />
                                  <span className={`text-[10px] font-bold transition-colors ${textColor}`}>
                                      {statusText}
                                  </span>
                              </div>
                          </div>
                      );
                  })}
              </div>
          </div>

          {/* 우측 아이콘 툴바 */}
          <div className="w-16 border-l border-white/5 flex flex-col items-center py-6 gap-6 bg-black/20">
              
              <div className="flex flex-col items-center gap-1 group cursor-pointer">
                  <div className="p-3 rounded-xl hover:bg-white/5 transition-colors group-hover:text-blue-400 text-zinc-500">
                    <CheckSquare className="w-6 h-6" strokeWidth={1.5} />
                  </div>
                  <span className="text-[9px] font-bold text-zinc-600 group-hover:text-blue-400/80">진행</span>
              </div>

              <div className="flex flex-col items-center gap-1 group cursor-pointer">
                  <div className="p-3 rounded-xl hover:bg-white/5 transition-colors group-hover:text-blue-400 text-zinc-500">
                    <FileText className="w-6 h-6" strokeWidth={1.5} />
                  </div>
                  <span className="text-[9px] font-bold text-zinc-600 group-hover:text-blue-400/80">노트</span>
              </div>

              <div className="flex flex-col items-center gap-1 group cursor-pointer">
                  <div className="p-3 rounded-xl hover:bg-white/5 transition-colors group-hover:text-blue-400 text-zinc-500">
                    <HelpCircle className="w-6 h-6" strokeWidth={1.5} />
                  </div>
                  <span className="text-[9px] font-bold text-zinc-600 group-hover:text-blue-400/80">도움</span>
              </div>

              <div className="mt-auto">
                 <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center p-1 cursor-pointer hover:bg-zinc-800 hover:border-blue-500 transition-all">
                    <User className="w-5 h-5 text-zinc-400 group-hover:text-white" />
                 </div>
              </div>

          </div>
      </div>

    </div>
  );
};

export default PracticeMode;