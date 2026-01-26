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
  Timer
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

  const [qStatuses, setQStatuses] = useState<QuestionStatus[]>(() => {
    const initial = new Array(QUESTIONS.length).fill('waiting');
    initial[0] = 'current';
    return initial;
  });

  // 미디어 정리 함수 (Cleanup)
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

        // 오디오 분석기 설정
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

  // ★ [핵심] 종료 시 리포트 페이지로 이동
  const finishInterview = () => {
    if(confirm("면접을 종료하시겠습니까?")) {
      stopMedia();
      navigate('/interview/report'); // 결과 리포트로 이동
    }
  };

  const handleExit = () => {
      stopMedia();
      navigate('/'); // 나가기는 메인으로
  };

  return (
    <div className="h-screen w-full bg-[#121212] text-white overflow-hidden flex">
      
      {/* 메인 영역 */}
      <div className="flex-1 flex flex-col relative border-r border-white/10">
        <header className="p-5 flex items-center justify-between gap-4 bg-[#121212] z-10">
            <div className="flex items-center gap-4">
                <Menu className="w-7 h-7 text-white cursor-pointer hover:text-red-400 transition-colors" />
                <h1 className="text-2xl font-black tracking-tighter italic text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-700">
                    Real Mode
                </h1>
            </div>
            <button onClick={handleExit} className="px-4 py-2 rounded-lg bg-zinc-800 text-zinc-400 text-xs font-bold hover:bg-red-900/50 hover:text-red-200 transition-colors">
                나가기
            </button>
        </header>

        <div className="flex-1 w-full px-6 pb-6 flex flex-col min-h-0">
            <div className="flex-1 relative w-full rounded-2xl overflow-hidden shadow-2xl shadow-red-900/10 border border-red-500/20 bg-zinc-900">
                {stream ? (
                    <video ref={videoRef} autoPlay muted className="w-full h-full object-cover transform scale-x-[-1]" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-red-400/60 animate-pulse">카메라 연결 중...</div>
                )}
                <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/60 backdrop-blur px-3 py-1.5 rounded-full border border-white/10">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_red]" />
                    <span className="text-xs font-bold text-white tracking-wider">REC</span>
                </div>
            </div>

            <div className="mt-4 h-20 w-full bg-[#1A1A1A] rounded-2xl border border-white/10 flex items-center px-6 gap-6 shadow-lg relative overflow-hidden flex-shrink-0">
                <div className="absolute inset-0 bg-gradient-to-r from-red-900/10 via-transparent to-red-900/5 pointer-events-none" />
                <div className="flex items-center gap-3 w-32 flex-shrink-0 border-r border-white/10 pr-6">
                    <div className="p-2 rounded-lg bg-black/40 border border-white/5"><Timer className="w-5 h-5 text-zinc-400" /></div>
                    <div className="flex flex-col">
                        <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Time</span>
                        <span className="text-xl font-mono font-bold text-white leading-none">{formatTime(answerTime)}</span>
                    </div>
                </div>
                <div className="flex-1 flex flex-col justify-center gap-2">
                    <div className="flex justify-between items-end text-[10px] font-bold text-zinc-500 px-1">
                        <span>VOICE LEVEL</span>
                        <span className={isMicOn ? "text-green-500" : "text-red-500"}>{isMicOn ? "DETECTING..." : "MIC OFF"}</span>
                    </div>
                    <div className="h-3 w-full bg-zinc-800 rounded-full overflow-hidden flex items-center p-[2px]">
                        <div className={`h-full rounded-full transition-all duration-100 ease-out shadow-[0_0_15px_currentColor] ${!isMicOn ? 'w-0 bg-zinc-700' : audioLevel > 80 ? 'bg-red-500' : audioLevel > 50 ? 'bg-yellow-400' : 'bg-green-500'}`} style={{ width: isMicOn ? `${audioLevel}%` : '0%' }} />
                    </div>
                </div>
                <button onClick={toggleMic} className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl border transition-all active:scale-95 flex-shrink-0 ${isMicOn ? 'bg-zinc-800 text-white border-zinc-700 hover:bg-zinc-700' : 'bg-red-500/20 text-red-200 border-red-500/50 hover:bg-red-500/30 animate-pulse'}`}>
                    {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                    <span className="text-sm font-bold w-14 text-center">{isMicOn ? "ON" : "OFF"}</span>
                </button>
            </div>
        </div>

        <div className="flex-shrink-0 px-6 pb-6 pt-2 flex justify-center gap-4">
            <button onClick={handlePrev} disabled={currentStep === 0} className={`px-8 py-3 rounded-xl font-bold text-lg flex-1 transition-all border ${currentStep === 0 ? 'bg-zinc-900 text-zinc-600 border-zinc-800 cursor-not-allowed' : 'bg-zinc-800 text-white border-zinc-700 hover:bg-red-950/30 hover:border-red-500/80 hover:text-red-100'}`}>이전문제</button>
            <button onClick={handleSkip} className="px-8 py-3 rounded-xl bg-zinc-800 text-zinc-300 font-bold text-lg flex-1 hover:bg-red-950/30 hover:text-red-100 transition-all border border-zinc-700 hover:border-red-500/80">모르겠어요</button>
            <button onClick={handleNext} className="px-8 py-3 rounded-xl bg-red-600 text-white font-bold text-lg flex-1 hover:bg-red-500 transition-all shadow-[0_0_20px_rgba(220,38,38,0.4)] border border-red-600">{currentStep === QUESTIONS.length - 1 ? '종료하기' : '다음문제'}</button>
        </div>
      </div>

      {/* 우측 사이드바 */}
      <div className="w-80 flex bg-[#121212] border-l border-white/5">
          <div className="flex-1 flex flex-col p-6 overflow-hidden">
              <h2 className="text-lg font-bold mb-6 text-white flex items-center gap-2"><Activity className="w-5 h-5 text-red-500" />면접 진행 상황</h2>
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
                          titleColor = "text-red-400"; 
                          textColor = "text-red-300";
                          bulletColor = "bg-red-500 animate-pulse";
                      } else if (status === 'skipped') {
                          statusText = "건너뜀";
                          titleColor = "text-zinc-500";
                          textColor = "text-zinc-600";
                      }

                      return (
                          <div key={q.id} className="flex flex-col gap-2">
                              <p className={`text-sm font-bold leading-snug transition-colors ${titleColor}`}><span className="mr-1 opacity-50">Q{idx + 1}.</span> {q.text}</p>
                              <div className="flex items-center gap-2">
                                  <div className={`w-1.5 h-1.5 rounded-full transition-colors ${bulletColor}`} />
                                  <span className={`text-[10px] font-bold transition-colors ${textColor}`}>{statusText}</span>
                              </div>
                          </div>
                      );
                  })}
              </div>
          </div>
          <div className="w-16 border-l border-white/5 flex flex-col items-center py-6 gap-6 bg-black/20">
              <div className="flex flex-col items-center gap-1 group cursor-pointer">
                  <div className="p-3 rounded-xl hover:bg-white/5 transition-colors group-hover:text-red-400 text-zinc-500"><CheckSquare className="w-6 h-6" strokeWidth={1.5} /></div>
                  <span className="text-[9px] font-bold text-zinc-600 group-hover:text-red-400/80">진행</span>
              </div>
              <div className="flex flex-col items-center gap-1 group cursor-pointer">
                  <div className="p-3 rounded-xl hover:bg-white/5 transition-colors group-hover:text-red-400 text-zinc-500"><FileText className="w-6 h-6" strokeWidth={1.5} /></div>
                  <span className="text-[9px] font-bold text-zinc-600 group-hover:text-red-400/80">노트</span>
              </div>
              <div className="flex flex-col items-center gap-1 group cursor-pointer">
                  <div className="p-3 rounded-xl hover:bg-white/5 transition-colors group-hover:text-red-400 text-zinc-500"><HelpCircle className="w-6 h-6" strokeWidth={1.5} /></div>
                  <span className="text-[9px] font-bold text-zinc-600 group-hover:text-red-400/80">도움</span>
              </div>
              <div className="mt-auto">
                 <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center p-1 cursor-pointer hover:bg-zinc-800 hover:border-red-500 transition-all"><User className="w-5 h-5 text-zinc-400 group-hover:text-white" /></div>
              </div>
          </div>
      </div>
    </div>
  );
};

export default RealMode;