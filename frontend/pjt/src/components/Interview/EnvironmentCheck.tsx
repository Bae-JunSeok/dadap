import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom'; // useLocation 추가 필수
import { 
  ArrowLeft, 
  CheckCircle2, 
  Loader2, 
  X, 
  ChevronRight, 
  PanelRightOpen
} from 'lucide-react';

// 체크 항목 상태 타입
type CheckStatus = 'pending' | 'loading' | 'success' | 'error';

const EnvironmentCheck: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation(); // 이전 페이지에서 넘겨준 데이터(모드)를 받기 위함
  
  // ▼ 핵심: 이전 화면(카테고리 선택)에서 'practice'를 골랐는지 'real'을 골랐는지 확인
  const mode = location.state?.mode || 'practice'; 

  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // 사이드바 열림 상태
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // 트랜지션 상태
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [countdown, setCountdown] = useState(3);

  // 상태 관리
  const [status, setStatus] = useState<{
    webcam: CheckStatus;
    face: CheckStatus;
    mic: CheckStatus;
    voice: CheckStatus;
  }>({
    webcam: 'loading',
    face: 'pending',
    mic: 'loading',
    voice: 'pending',
  });

  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const barsRef = useRef<(HTMLDivElement | null)[]>([]);

  // 1. 초기화
  useEffect(() => {
    const initDevices = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 1280, height: 720 }, 
          audio: true 
        });
        
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }

        setStatus(prev => ({ ...prev, webcam: 'success', mic: 'success' }));
        simulateFaceDetection();
        startAudioAnalysis(mediaStream);

      } catch (err) {
        console.error("장치 접근 실패:", err);
        setStatus(prev => ({ ...prev, webcam: 'error', mic: 'error', face: 'error', voice: 'error' }));
      }
    };

    initDevices();

    return () => {
      if (stream) stream.getTracks().forEach(track => track.stop());
      if (audioContextRef.current) audioContextRef.current.close();
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  const simulateFaceDetection = () => {
    setStatus(prev => ({ ...prev, face: 'loading' }));
    setTimeout(() => {
      setStatus(prev => ({ ...prev, face: 'success' }));
    }, 2500); 
  };

  const startAudioAnalysis = (currentStream: MediaStream) => {
    setStatus(prev => ({ ...prev, voice: 'loading' }));
    
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const analyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(currentStream);

    source.connect(analyser);
    analyser.fftSize = 64; 
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    audioContextRef.current = audioContext;
    analyserRef.current = analyser;

    const checkAudioLevel = () => {
      analyser.getByteFrequencyData(dataArray);
      let sum = 0;
      const barCount = 24;
      
      for (let i = 0; i < barCount; i++) {
        const index = Math.floor(i * (bufferLength / barCount));
        const value = dataArray[index];
        sum += value;
        const height = Math.max(4, (value / 255) * 100);
        if (barsRef.current[i]) {
            barsRef.current[i]!.style.height = `${height}%`;
            barsRef.current[i]!.style.opacity = height > 4 ? '1' : '0.5';
        }
      }

      const average = sum / barCount;
      const isNowSpeaking = average > 10; 

      setIsSpeaking(prev => (prev !== isNowSpeaking ? isNowSpeaking : prev));

      if (isNowSpeaking) {
        setStatus(prev => {
           if (prev.voice === 'success') return prev;
           return { ...prev, voice: 'success' };
        });
      }
      animationFrameRef.current = requestAnimationFrame(checkAudioLevel);
    };
    checkAudioLevel();
  };

  const isAllReady = Object.values(status).every(s => s === 'success');

  // ▼ [핵심 수정] 버튼 클릭 시 모드에 따라 다른 곳으로 이동
  const handleStartInterview = () => {
      setIsTransitioning(true);

      const timer = setInterval(() => {
          setCountdown((prev) => {
              if (prev <= 1) {
                  clearInterval(timer);
                  
                  // 여기서 갈림길을 만듭니다!
                  if (mode === 'real') {
                      navigate('/interview/real'); // 실전 모드 디자인으로 이동
                  } else {
                      navigate('/interview/practice'); // 기존 연습 모드 디자인으로 이동
                  }
                  
                  return 0;
              }
              return prev - 1;
          });
      }, 1000);
  };

  const handleGoBack = () => {
      navigate('/');
  };

  return (
    <div className="relative h-screen w-full bg-black text-white overflow-hidden flex">
      
      {/* 1. 배경 */}
      <div className="absolute inset-0 z-0">
        {stream ? (
           <video 
             ref={videoRef}
             autoPlay 
             muted 
             playsInline
             className="h-full w-full object-cover transform scale-x-[-1]"
           />
        ) : (
           <div className="h-full w-full bg-zinc-900 flex items-center justify-center">
              <p className="text-zinc-500 animate-pulse">카메라 연결 중...</p>
           </div>
        )}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)] pointer-events-none" />
      </div>

      {/* 2. 상단 헤더 */}
      <header className="absolute top-0 left-0 right-0 z-40 p-6 flex justify-between items-center pointer-events-none">
        <button 
            onClick={handleGoBack}
            className="pointer-events-auto group flex items-center gap-2 px-4 py-2 rounded-full bg-black/40 backdrop-blur-md border border-white/10 hover:bg-white/10 transition-all"
        >
            <ArrowLeft className="w-5 h-5 text-zinc-400 group-hover:text-white group-hover:-translate-x-1 transition-all" />
            <span className="font-bold text-zinc-200 group-hover:text-white">나가기</span>
        </button>
        
        <div className={`pointer-events-auto transition-opacity duration-300 ${isSidebarOpen ? 'opacity-0 translate-x-10' : 'opacity-100 translate-x-0'}`}>
            <button 
                onClick={() => setIsSidebarOpen(true)}
                className="flex items-center gap-2 bg-black/50 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full hover:bg-blue-600 hover:border-blue-500 transition-all shadow-lg"
            >
                <PanelRightOpen className="w-5 h-5" />
                <span className="text-sm font-bold">환경 설정</span>
            </button>
        </div>
      </header>

      {/* 3. 사이드바 */}
      <div 
        className={`
            fixed top-0 right-0 bottom-0 z-40 w-full max-w-md 
            bg-black/80 backdrop-blur-2xl border-l border-white/10 shadow-2xl
            transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]
            ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
      >
        <div className="h-full flex flex-col p-8 overflow-y-auto">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-white">응시 환경 체크</h2>
                    <p className="text-zinc-400 text-xs mt-1">
                        {mode === 'real' ? '⚔️ 실전 모드 준비 중' : '✨ 연습 모드 준비 중'}
                    </p>
                </div>
                <button 
                    onClick={() => setIsSidebarOpen(false)}
                    className="p-2 rounded-full hover:bg-white/10 transition-colors text-zinc-400 hover:text-white"
                >
                    <ChevronRight className="w-6 h-6" />
                </button>
            </div>

            <div className="flex-1 space-y-4">
                <CheckRow label="웹캠 연결" status={status.webcam} />
                <CheckRow label="얼굴 인식" status={status.face} />
                <CheckRow label="마이크 설정" status={status.mic} />
                <CheckRow label="음성 인식" status={status.voice} />
                
                <div className="mt-6 flex flex-col items-center justify-center gap-3 h-24 bg-white/5 rounded-2xl border border-white/5 p-4 transition-colors duration-300">
                    <div className="flex items-center gap-[3px] h-10 w-full justify-center">
                        {[...Array(24)].map((_, i) => (
                        <div 
                            key={i}
                            ref={el => barsRef.current[i] = el}
                            className={`w-1 rounded-full transition-[height] duration-75 ease-linear ${isSpeaking ? 'bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.4)]' : 'bg-zinc-700'}`}
                            style={{ height: '4px', opacity: 0.5 }} 
                        />
                        ))}
                    </div>
                    <span className={`text-[10px] font-bold tracking-widest uppercase transition-colors ${isSpeaking ? 'text-green-400' : 'text-zinc-600'}`}>
                        {isSpeaking ? "Voice Detected" : "No Audio Signal"}
                    </span>
                </div>
            </div>

            <div className="mt-8 pt-8 border-t border-white/10">
                 <button 
                    disabled={!isAllReady}
                    onClick={handleStartInterview}
                    className={`w-full py-4 rounded-xl font-bold text-lg transition-all duration-300 flex items-center justify-center gap-2 group
                        ${isAllReady 
                            ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_30px_rgba(37,99,235,0.4)] hover:scale-[1.02]' 
                            : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                        }
                    `}
                 >
                    {isAllReady ? (
                        <>면접 입장하기 <CheckCircle2 className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></>
                    ) : (
                        <>점검 진행 중... <Loader2 className="w-5 h-5 animate-spin" /></>
                    )}
                 </button>
            </div>
        </div>
      </div>

      {/* 카운트다운 오버레이 */}
      {isTransitioning && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
            <div className="relative">
                <div className={`absolute inset-0 rounded-full animate-ping duration-1000 ${mode === 'real' ? 'bg-purple-500/30' : 'bg-blue-500/30'}`} />
                <div className={`relative flex items-center justify-center w-40 h-40 rounded-full border-4 bg-black shadow-[0_0_50px_rgba(0,0,0,0.5)] ${mode === 'real' ? 'border-purple-500 shadow-purple-500/50' : 'border-blue-500 shadow-blue-500/50'}`}>
                    <span key={countdown} className="text-8xl font-black text-white animate-in zoom-in slide-in-from-bottom-5 duration-300">
                        {countdown}
                    </span>
                </div>
            </div>
            
            <h2 className={`mt-12 text-2xl font-bold tracking-[0.2em] animate-pulse ${mode === 'real' ? 'text-purple-200' : 'text-blue-200'}`}>
                {mode === 'real' ? 'ENTERING REAL INTERVIEW...' : 'ENTERING PRACTICE ROOM...'}
            </h2>
        </div>
      )}

    </div>
  );
};

// --- 서브 컴포넌트 (CheckRow) ---
const CheckRow = ({ label, status }: { label: string, status: CheckStatus }) => {
    const isSuccess = status === 'success';
    const isError = status === 'error';
    const isLoading = status === 'loading';
  
    return (
      <div className={`
        flex items-center justify-between p-4 rounded-xl border transition-all duration-500
        ${isSuccess ? 'bg-green-500/10 border-green-500/30' : 'bg-zinc-900/50 border-zinc-800'}
        ${isError ? 'bg-red-500/10 border-red-500/30' : ''}
      `}>
        <div className="flex items-center gap-3">
            <span className={`text-base font-bold ${isSuccess ? 'text-green-400' : 'text-zinc-300'}`}>
                {label}
            </span>
            {isError && <span className="text-xs text-red-400 font-medium">실패</span>}
        </div>
  
        <div className={`
            flex items-center justify-center w-7 h-7 rounded-full transition-all
            ${isSuccess ? 'bg-green-500 text-black shadow-[0_0_10px_rgba(34,197,94,0.4)]' : 'bg-zinc-800'}
            ${isError ? 'bg-red-500 text-white' : ''}
        `}>
            {isSuccess && <CheckCircle2 className="w-4 h-4" />}
            {isError && <X className="w-4 h-4" />}
            {isLoading && <Loader2 className="w-4 h-4 animate-spin text-blue-400" />}
            {status === 'pending' && <div className="w-2 h-2 rounded-full bg-zinc-600" />}
        </div>
      </div>
    );
  };

export default EnvironmentCheck;