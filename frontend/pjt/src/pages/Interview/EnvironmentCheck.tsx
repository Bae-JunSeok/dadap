import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Loader2, 
  X, 
  ChevronRight, 
  PanelRightOpen,
  ScanFace
} from 'lucide-react';

type CheckStatus = 'pending' | 'loading' | 'success' | 'error';

// FaceDetector API 타입 정의
interface FaceDetection {
  boundingBox: DOMRectReadOnly;
  landmarks: any[];
}
declare class FaceDetector {
  constructor(options?: any);
  detect(image: ImageBitmapSource): Promise<FaceDetection[]>;
}

const EnvironmentCheck: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const mode = location.state?.mode || 'practice'; 

  // Refs
  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null); 
  
  // Audio Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const statusCheckIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const barsRef = useRef<(HTMLDivElement | null)[]>([]);
  
  // ★ [추가] 음성 감지 상태를 실시간으로 공유하기 위한 Ref
  const isSpeakingRef = useRef(false);

  // State
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [isSpeaking, setIsSpeaking] = useState(false); // UI 표시용
  
  // 얼굴 인식 메시지
  const [faceMessage, setFaceMessage] = useState("카메라를 응시해주세요");

  // 상태 관리
  const [status, setStatus] = useState<{
    webcam: CheckStatus;
    face: CheckStatus;
    mic: CheckStatus;
    voice: CheckStatus;
  }>({
    webcam: 'loading',
    face: 'loading',
    mic: 'loading',
    voice: 'loading',
  });

  // 미디어 정리 함수 (Cleanup)
  const stopMedia = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
        track.enabled = false;
      });
      streamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
    }
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (statusCheckIntervalRef.current) clearInterval(statusCheckIntervalRef.current);
  };

  // 초기화 및 장치 연결
  useEffect(() => {
    const initDevices = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 1280, height: 720, frameRate: { ideal: 30 } }, 
          audio: true 
        });
        
        streamRef.current = mediaStream;
        if (videoRef.current) videoRef.current.srcObject = mediaStream;

        // 오디오 분석 시작
        startAudioAnalysis(mediaStream);
        
        // ★ 통합 모니터링 시작 (500ms마다 체크)
        startMonitoringLoop(); 

      } catch (err) {
        console.error("장치 접근 실패:", err);
        setStatus({ webcam: 'error', mic: 'error', face: 'error', voice: 'error' });
      }
    };

    initDevices();
    return () => stopMedia();
  }, []);

  // =========================================================================
  // ★ [핵심 수정] 통합 상태 모니터링 루프
  // 장치 연결 상태에 따라 체크/해제를 확실하게 처리
  // =========================================================================
  const startMonitoringLoop = () => {
    statusCheckIntervalRef.current = setInterval(async () => {
      // 1. 스트림 존재 여부 확인
      if (!streamRef.current || !streamRef.current.active) {
        setStatus({ webcam: 'error', mic: 'error', face: 'error', voice: 'error' });
        return;
      }

      const videoTrack = streamRef.current.getVideoTracks()[0];
      const audioTrack = streamRef.current.getAudioTracks()[0];

      // ------------------------------------------------
      // 1. [웹캠] 하드웨어 상태 실시간 체크
      // ------------------------------------------------
      const isWebcamLive = videoTrack && videoTrack.readyState === 'live' && videoTrack.enabled;
      const webcamStatus: CheckStatus = isWebcamLive ? 'success' : 'error';

      // ------------------------------------------------
      // 2. [마이크] 하드웨어 상태 실시간 체크
      // ------------------------------------------------
      const isMicLive = audioTrack && audioTrack.readyState === 'live' && audioTrack.enabled;
      const micStatus: CheckStatus = isMicLive ? 'success' : 'error';

      // ------------------------------------------------
      // 3. [얼굴] 실시간 감지 (웹캠 상태와 연동)
      // ------------------------------------------------
      let faceStatus: CheckStatus = 'loading';
      
      if (isWebcamLive && videoRef.current && canvasRef.current) {
        // ★ 웹캠이 켜져있을 때만 얼굴 인식 로직 수행 (기존 로직 유지)
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        if (ctx && video.readyState === 4) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

          if ('FaceDetector' in window) {
             try {
               // @ts-ignore
               const faceDetector = new FaceDetector();
               // @ts-ignore
               const faces = await faceDetector.detect(video);
               
               if (faces.length > 0) {
                 const face = faces[0].boundingBox;
                 const centerX = face.x + face.width / 2;
                 const centerY = face.y + face.height / 2;
                 
                 const isCentered = 
                   Math.abs(centerX - canvas.width / 2) < canvas.width * 0.2 && 
                   Math.abs(centerY - canvas.height / 2) < canvas.height * 0.2;

                 if (isCentered) {
                   faceStatus = 'success';
                   setFaceMessage("인식 완료");
                 } else {
                   faceStatus = 'loading';
                   setFaceMessage("중앙에 맞춰주세요");
                 }
               } else {
                 faceStatus = fallbackPixelAnalysis(ctx, canvas.width, canvas.height);
               }
             } catch {
               faceStatus = fallbackPixelAnalysis(ctx, canvas.width, canvas.height);
             }
          } else {
             faceStatus = fallbackPixelAnalysis(ctx, canvas.width, canvas.height);
          }
        }
      } else {
        // ★ [수정됨] 웹캠이 꺼지면 얼굴 인식도 즉시 실패 처리
        faceStatus = 'error'; 
        setFaceMessage("카메라가 꺼져있습니다");
      }

      // ------------------------------------------------
      // 4. [음성] 마이크 상태 및 감지 연동 체크
      // ------------------------------------------------
      setStatus(prev => {
          let newVoiceStatus: CheckStatus = prev.voice;

          if (!isMicLive) {
              // ★ [수정됨] 마이크가 꺼지면 음성 인식도 즉시 실패 처리
              newVoiceStatus = 'error'; 
          } else {
              // 마이크가 켜져 있는 경우
              if (isSpeakingRef.current) {
                  // 지금 말을 하고 있으면 성공
                  newVoiceStatus = 'success';
              } else if (prev.voice === 'success') {
                  // 이전에 성공했었고 마이크가 살아있으면 유지
                  newVoiceStatus = 'success';
              } else if (prev.voice === 'error') {
                  // 실패 상태였다가 마이크가 연결되면 다시 '로딩(대기)' 상태로 전환
                  newVoiceStatus = 'loading'; 
              }
          }

          return {
            webcam: webcamStatus,
            mic: micStatus,
            face: faceStatus,
            voice: newVoiceStatus
          };
      });

    }, 500); // 0.5초마다 검사
  };

  // 픽셀 분석 Fallback (기존 코드 유지)
  const fallbackPixelAnalysis = (ctx: CanvasRenderingContext2D, width: number, height: number): CheckStatus => {
    const centerX = width / 2;
    const centerY = height / 2;
    const size = 150;
    const imageData = ctx.getImageData(centerX - size/2, centerY - size/2, size, size);
    const data = imageData.data;
    
    let skinPixels = 0;
    let totalBrightness = 0;
    const total = data.length / 4;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i+1];
      const b = data[i+2];
      const avg = (r+g+b)/3;
      totalBrightness += avg;

      if (r > 60 && g > 40 && b > 20 && r > g && r > b && Math.abs(r - g) > 10) {
        skinPixels++;
      }
    }

    const skinRatio = skinPixels / total;
    const avgBrightness = totalBrightness / total;

    if (skinRatio > 0.2 && avgBrightness > 40) {
      setFaceMessage("인식 완료");
      return 'success';
    } else {
      setFaceMessage(avgBrightness < 40 ? "화면이 너무 어둡습니다" : "얼굴을 찾을 수 없습니다");
      return 'loading';
    }
  };

  // 오디오 비주얼라이저
  const startAudioAnalysis = (currentStream: MediaStream) => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextClass();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(currentStream);

      source.connect(analyser);
      analyser.fftSize = 256;
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      const draw = () => {
        if (!analyserRef.current) return;
        analyser.getByteFrequencyData(dataArray);
        
        let sum = 0;
        const barCount = 24;
        const effectiveRange = Math.floor(bufferLength * 0.6); 

        for (let i = 0; i < barCount; i++) {
          const index = Math.floor(i * (effectiveRange / barCount));
          const value = dataArray[index];
          sum += value;
          
          const height = Math.max(4, (value / 255) * 100);
          if (barsRef.current[i]) {
              barsRef.current[i]!.style.height = `${height}%`;
              barsRef.current[i]!.style.opacity = height > 5 ? '1' : '0.3';
          }
        }

        const average = sum / barCount;
        const isSpeakingNow = average > 10;
        
        setIsSpeaking(isSpeakingNow); // UI용 State 업데이트
        isSpeakingRef.current = isSpeakingNow; // ★ [중요] 로직용 Ref 업데이트 (동기화)

        animationFrameRef.current = requestAnimationFrame(draw);
      };
      draw();
    } catch (e) { console.error(e); }
  };

  const isAllReady = Object.values(status).every(s => s === 'success');

  const handleStartInterview = () => {
      setIsTransitioning(true);
      const timer = setInterval(() => {
          setCountdown((prev) => {
              if (prev <= 1) {
                  clearInterval(timer);
                  stopMedia();
                  if (mode === 'real') navigate('/interview/real');
                  else navigate('/interview/practice');
                  return 0;
              }
              return prev - 1;
          });
      }, 1000);
  };

  const handleGoBack = () => {
      stopMedia();
      navigate('/');
  };

  return (
    <div className="relative h-screen w-full bg-black text-white overflow-hidden flex">
      
      {/* 캔버스 (분석용 - 숨김) */}
      <canvas ref={canvasRef} className="hidden" />

      {/* 배경: 카메라 프리뷰 */}
      <div className="absolute inset-0 z-0">
        <video 
             ref={videoRef}
             autoPlay 
             muted 
             playsInline
             className="h-full w-full object-cover transform scale-x-[-1]"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)] pointer-events-none" />
        
        {/* 얼굴 가이드 박스 */}
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] h-[360px] rounded-[40px] border-2 transition-all duration-300 z-10 flex items-center justify-center
            ${status.face === 'success' 
                ? 'border-green-500 shadow-[0_0_30px_rgba(34,197,94,0.4)] bg-green-500/5' 
                : 'border-white/30 border-dashed bg-black/20'
            }`}
        >
            {/* 가이드 라인 (성공 시 숨김) */}
            {status.face !== 'success' && (
              <>
                <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-white/50 rounded-tl-2xl" />
                <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-white/50 rounded-tr-2xl" />
                <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-white/50 rounded-bl-2xl" />
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-white/50 rounded-br-2xl" />
                
                <div className="text-center animate-pulse">
                    <ScanFace className="w-10 h-10 text-white/50 mx-auto mb-3" />
                    <p className="text-sm font-bold text-white bg-black/60 px-4 py-2 rounded-full backdrop-blur-md whitespace-nowrap">
                        {faceMessage}
                    </p>
                </div>
              </>
            )}
        </div>
      </div>

      {/* 상단 헤더 */}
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

      {/* 우측 사이드바 */}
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
                <CheckRow label="얼굴 인식" status={status.face} subText={status.face !== 'success' ? faceMessage : '중앙 인식 완료'} />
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
                        {isSpeaking ? "Voice Detected" : "소리를 내보세요"}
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
                        <>준비가 완료되지 않았습니다 <Loader2 className="w-5 h-5 animate-spin" /></>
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

// --- 서브 컴포넌트 ---
const CheckRow = ({ label, status, subText }: { label: string, status: CheckStatus, subText?: string }) => {
    const isSuccess = status === 'success';
    const isError = status === 'error';
    const isLoading = status === 'loading';
  
    return (
      <div className={`
        flex items-center justify-between p-4 rounded-xl border transition-all duration-500
        ${isSuccess ? 'bg-green-500/10 border-green-500/30' : 'bg-zinc-900/50 border-zinc-800'}
        ${isError ? 'bg-red-500/10 border-red-500/30' : ''}
      `}>
        <div className="flex flex-col">
            <div className="flex items-center gap-3">
                <span className={`text-base font-bold ${isSuccess ? 'text-green-400' : 'text-zinc-300'}`}>
                    {label}
                </span>
                {isError && <span className="text-xs text-red-400 font-medium">실패</span>}
            </div>
            {subText && (
                <span className={`text-xs mt-1 ${isSuccess ? 'text-green-500/70' : 'text-zinc-500'}`}>
                    {subText}
                </span>
            )}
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