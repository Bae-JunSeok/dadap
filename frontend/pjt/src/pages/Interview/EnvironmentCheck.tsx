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

  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null); 
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const statusCheckIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const barsRef = useRef<(HTMLDivElement | null)[]>([]);
  
  // 상태 유지용
  const lastFaceDetectedTime = useRef<number>(0);
  const lastVoiceDetectedTime = useRef<number>(0);
  const isSpeakingRef = useRef(false);

  // State
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [faceMessage, setFaceMessage] = useState("카메라를 응시해주세요");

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

  const stopMedia = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
    }
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (statusCheckIntervalRef.current) clearInterval(statusCheckIntervalRef.current);
  };

  useEffect(() => {
    const initDevices = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 1280, height: 720, frameRate: { ideal: 30 } }, 
          audio: true 
        });
        
        streamRef.current = mediaStream;
        if (videoRef.current) videoRef.current.srcObject = mediaStream;

        startAudioAnalysis(mediaStream);
        startMonitoringLoop(); 

      } catch (err) {
        console.error("장치 접근 실패:", err);
        setStatus({ webcam: 'error', mic: 'error', face: 'error', voice: 'error' });
      }
    };

    initDevices();
    return () => stopMedia();
  }, []);

  const startMonitoringLoop = () => {
    statusCheckIntervalRef.current = setInterval(async () => {
      if (!streamRef.current || !streamRef.current.active) {
        setStatus({ webcam: 'error', mic: 'error', face: 'error', voice: 'error' });
        return;
      }

      const videoTrack = streamRef.current.getVideoTracks()[0];
      const audioTrack = streamRef.current.getAudioTracks()[0];

      const isWebcamLive = videoTrack && videoTrack.readyState === 'live' && videoTrack.enabled;
      const isMicLive = audioTrack && audioTrack.readyState === 'live' && audioTrack.enabled;

      const webcamStatus: CheckStatus = isWebcamLive ? 'success' : 'error';
      const micStatus: CheckStatus = isMicLive ? 'success' : 'error';

      // --- [얼굴 인식 판별] ---
      let isLiveFace = false;
      
      if (isWebcamLive && videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        if (ctx && video.readyState === 4) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

          // 1. 구조적 특징 분석 (T-Zone 검사)
          const structuralCheck = analyzeFaceStructure(ctx, canvas.width, canvas.height);
          
          // 2. FaceDetector API 확인 (보조)
          let apiDetected = false;
          if ('FaceDetector' in window) {
             try {
               // @ts-ignore
               const faceDetector = new FaceDetector();
               // @ts-ignore
               const faces = await faceDetector.detect(video);
               if (faces.length > 0) apiDetected = true; 
             } catch (e) { /* API 무시 */ }
          }

          // ★ [최종 판단]
          // API가 얼굴을 찾았더라도, 우리의 '구조적 분석(눈코입 명암)'을 통과하지 못하면
          // 그것은 얼굴로 오인된 손이나 사물일 확률이 높음.
          // 따라서 structuralCheck가 true여야만 인정함.
          if (structuralCheck) {
              isLiveFace = true;
          } else {
              isLiveFace = false;
          }
        }
      }

      // 상태 업데이트
      if (isLiveFace) {
          lastFaceDetectedTime.current = Date.now();
      }

      let faceStatus: CheckStatus = 'loading';
      if (!isWebcamLive) {
          faceStatus = 'error';
          setFaceMessage("카메라 꺼짐");
      } else if (Date.now() - lastFaceDetectedTime.current < 500) { 
          faceStatus = 'success';
          setFaceMessage("인식 완료");
      } else {
          faceStatus = 'loading';
          setFaceMessage("중앙에 맞춰주세요");
      }

      // --- [음성 인식 판별] ---
      if (isSpeakingRef.current) {
          lastVoiceDetectedTime.current = Date.now();
      }

      let voiceStatus: CheckStatus = 'loading';
      if (!isMicLive) {
          voiceStatus = 'error';
      } else if (Date.now() - lastVoiceDetectedTime.current < 2000) {
          voiceStatus = 'success';
      } else {
          voiceStatus = 'loading';
      }

      setStatus({
        webcam: webcamStatus,
        mic: micStatus,
        face: faceStatus,
        voice: voiceStatus
      });

    }, 500);
  };

  // ★ [핵심] 얼굴 구조 분석: "눈은 어둡고, 코는 밝다" (T-Zone)
  // 이 로직은 평평한 '손'이나 '타공판'을 완벽히 걸러냅니다.
  const analyzeFaceStructure = (ctx: CanvasRenderingContext2D, width: number, height: number): boolean => {
    const centerX = width / 2;
    const centerY = height / 2;
    const size = 220; // 얼굴 크기 가정
    const half = size / 2;
    const startX = centerX - half;
    const startY = centerY - half;

    const imageData = ctx.getImageData(startX, startY, size, size);
    const data = imageData.data;
    
    // --- 1. 영역별 밝기 계산 ---
    // 얼굴을 대략적인 3x3 그리드로 생각했을 때
    // 눈 위치: 상단 25%~45% 지점의 좌우
    // 코/볼 위치: 중단 45%~70% 지점의 중앙 및 좌우
    
    let leftEyeLuma = 0, leftEyeCount = 0;
    let rightEyeLuma = 0, rightEyeCount = 0;
    let noseCheekLuma = 0, noseCheekCount = 0;
    let skinPixelCount = 0; // 피부색 체크용

    for (let y = 0; y < size; y += 4) {
        for (let x = 0; x < size; x += 4) {
            const index = (y * size + x) * 4;
            const r = data[index];
            const g = data[index + 1];
            const b = data[index + 2];
            
            // 밝기(Luminance)
            const luma = 0.299 * r + 0.587 * g + 0.114 * b;

            // 피부색 체크 (기초 필터)
            // 검은 타공판이나 파란 장갑 낀 손 등을 1차로 거름
            if (r > 60 && g > 40 && b > 20 && r > b) {
                skinPixelCount++;
            }

            // 영역별 밝기 누적
            // 좌측 눈 영역 (x: 15%~40%, y: 25%~45%)
            if (x > size * 0.15 && x < size * 0.40 && y > size * 0.25 && y < size * 0.45) {
                leftEyeLuma += luma;
                leftEyeCount++;
            }
            // 우측 눈 영역 (x: 60%~85%, y: 25%~45%)
            else if (x > size * 0.60 && x < size * 0.85 && y > size * 0.25 && y < size * 0.45) {
                rightEyeLuma += luma;
                rightEyeCount++;
            }
            // 코 & 볼 영역 (중앙 하단부, x: 30%~70%, y: 50%~75%)
            else if (x > size * 0.30 && x < size * 0.70 && y > size * 0.50 && y < size * 0.75) {
                noseCheekLuma += luma;
                noseCheekCount++;
            }
        }
    }

    // --- 2. 값 정규화 ---
    const avgLeftEye = leftEyeCount > 0 ? leftEyeLuma / leftEyeCount : 0;
    const avgRightEye = rightEyeCount > 0 ? rightEyeLuma / rightEyeCount : 0;
    const avgNoseCheek = noseCheekCount > 0 ? noseCheekLuma / noseCheekCount : 0;
    const avgEyes = (avgLeftEye + avgRightEye) / 2;

    // --- 3. 최종 판단 (손 vs 얼굴) ---
    
    // (1) 피부색 비율 체크
    // 전체 분석 영역 중 20% 이상이 피부색이어야 함 (검은 타공판 방지)
    const totalSampled = (size/4) * (size/4);
    if (skinPixelCount / totalSampled < 0.2) return false;

    // (2) 구조적 명암 차이 (Contrast) ★ 핵심
    // 얼굴은 안와상융기 때문에 '눈'이 '코/볼'보다 반드시 어두움.
    // 손바닥은 평평하므로 위쪽과 아래쪽 밝기가 비슷하거나 조명에 따라 랜덤함.
    // 밝기 차이가 최소 10 이상 나야 함.
    if (avgNoseCheek - avgEyes < 15) {
        return false; // 눈과 볼의 밝기 차이가 없으면(평면) 손/타공판임
    }

    // (3) 대칭성 (Symmetry)
    // 정면 얼굴은 양쪽 눈의 밝기가 비슷함.
    // 손은 기울어지거나 그림자가 져서 좌우 차이가 큼.
    const symmetryDiff = Math.abs(avgLeftEye - avgRightEye);
    if (symmetryDiff > 30) {
        return false; // 좌우 밝기 차이가 너무 크면 얼굴 아님
    }

    // 위 3가지 관문을 모두 통과해야 비로소 '얼굴'
    return true;
  };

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
        
        setIsSpeaking(isSpeakingNow);
        isSpeakingRef.current = isSpeakingNow;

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
      <canvas ref={canvasRef} className="hidden" />

      <div className="absolute inset-0 z-0">
        <video 
             ref={videoRef}
             autoPlay 
             muted 
             playsInline
             className="h-full w-full object-cover transform scale-x-[-1]"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)] pointer-events-none" />
        
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[420px] rounded-[40px] border-2 transition-all duration-300 z-10 flex items-center justify-center
            ${status.face === 'success' 
                ? 'border-green-500 shadow-[0_0_30px_rgba(34,197,94,0.4)] bg-green-500/5' 
                : 'border-white/30 border-dashed bg-black/20'
            }`}
        >
            {status.face !== 'success' && (
              <>
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white/50 rounded-tl-3xl" />
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white/50 rounded-tr-3xl" />
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white/50 rounded-bl-3xl" />
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white/50 rounded-br-3xl" />
                
                <div className="text-center animate-pulse">
                    <ScanFace className="w-12 h-12 text-white/50 mx-auto mb-3" />
                    <p className="text-sm font-bold text-white bg-black/60 px-4 py-2 rounded-full backdrop-blur-md whitespace-nowrap">
                        {faceMessage}
                    </p>
                </div>
              </>
            )}
        </div>
      </div>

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

      {isTransitioning && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
            <div className="relative">
                <div className={`absolute inset-0 rounded-full animate-ping duration-1000 ${mode === 'real' ? 'bg-red-600/30' : 'bg-blue-500/30'}`} />
                <div className={`relative flex items-center justify-center w-40 h-40 rounded-full border-4 bg-black shadow-[0_0_50px_rgba(0,0,0,0.5)] ${mode === 'real' ? 'border-red-600 shadow-red-600/50' : 'border-blue-500 shadow-blue-500/50'}`}>
                    <span key={countdown} className="text-8xl font-black text-white animate-in zoom-in slide-in-from-bottom-5 duration-300">
                        {countdown}
                    </span>
                </div>
            </div>
            <h2 className={`mt-12 text-2xl font-bold tracking-[0.2em] animate-pulse ${mode === 'real' ? 'text-red-200' : 'text-blue-200'}`}>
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