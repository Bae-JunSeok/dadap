import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import * as faceapi from 'face-api.js';
import { 
  Menu, Timer, Mic, MicOff, Lightbulb, X, Activity, 
  Play, Square, HelpCircle // 물음표 아이콘
} from 'lucide-react';

// 질문 데이터
const QUESTIONS = [
  {
    id: 1,
    text: "객체지향 프로그래밍(OOP)의 4가지 특징에 대해 설명해주세요.",
    keywords: ["캡슐화", "상속", "다형성", "추상화", "클래스"],
    hint: "붕어빵 틀(Class)과 붕어빵(Object)의 관계를 생각해보세요."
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

interface ExpressionData {
  timestamp: number;
  expressions: faceapi.FaceExpressions;
  score: number;
  questionId?: number;
}

const PracticeMode: React.FC = () => {
  const navigate = useNavigate();
  
  // Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const expressionHistoryRef = useRef<ExpressionData[]>([]);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // State
  const [currentStep, setCurrentStep] = useState(0);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isMicOn, setIsMicOn] = useState(true);
  const [audioLevel, setAudioLevel] = useState(0); 
  const [showHint, setShowHint] = useState(false);
  
  // 시간 측정 State
  const [answerTime, setAnswerTime] = useState(0); 
  const [isRecording, setIsRecording] = useState(false);
  const [durations, setDurations] = useState<number[]>(new Array(QUESTIONS.length).fill(0)); 

  // AI State
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [debugMsg, setDebugMsg] = useState<string>("초기화 중...");

  const [qStatuses, setQStatuses] = useState<QuestionStatus[]>(() => {
    const initial = new Array(QUESTIONS.length).fill('waiting');
    initial[0] = 'current';
    return initial;
  });

  const currentQuestion = QUESTIONS[currentStep];

  // === 정리 함수 ===
  const stopMedia = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current) audioContextRef.current.close();
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
    setStream(null);
  };

  // 1. 모델 로드
  useEffect(() => {
    const loadModels = async () => {
      try {
        setDebugMsg("AI 모델 로딩 시작...");
        const MODEL_URL = '/models'; 
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
        ]);
        setDebugMsg("AI 모델 로딩 완료!");
        setModelsLoaded(true);
      } catch (err) {
        console.error("모델 로드 실패:", err);
        setDebugMsg(`모델 로드 실패`);
      }
    };
    loadModels();
  }, []);

  // 2. 웹캠 스트림 가져오기
  useEffect(() => {
    if (!modelsLoaded) return;
    const getWebcamStream = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 1280, height: 720 }, 
          audio: true 
        });
        streamRef.current = mediaStream;
        setStream(mediaStream);

        // 오디오 설정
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
        setDebugMsg("웹캠 권한 오류");
      }
    };
    getWebcamStream();
    return () => stopMedia();
  }, [modelsLoaded]);

  // ★ 핵심 수정: 비디오 태그가 생성될 때 확실하게 스트림 연결 (Callback Ref 사용)
  const setVideoRef = useCallback((videoElement: HTMLVideoElement | null) => {
    videoRef.current = videoElement;
    if (videoElement && stream) {
        videoElement.srcObject = stream;
        videoElement.play().catch(e => console.log("Video play error:", e));
    }
  }, [stream]);

  const handleVideoOnPlay = () => {
    // 이미 분석 루프가 돌고 있다면 중복 실행 방지
    if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);

    detectionIntervalRef.current = setInterval(async () => {
      if (!videoRef.current || !canvasRef.current || videoRef.current.videoWidth === 0) return;

      const displaySize = { 
        width: videoRef.current.videoWidth, 
        height: videoRef.current.videoHeight 
      };
      faceapi.matchDimensions(canvasRef.current, displaySize);

      try {
        const detections = await faceapi.detectAllFaces(
          videoRef.current, 
          new faceapi.TinyFaceDetectorOptions()
        )
        .withFaceLandmarks()
        .withFaceExpressions();

        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
            ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        }

        if (detections.length > 0) {
          const expressions = detections[0].expressions;
          let score = 50; 
          score += expressions.happy * 50;
          score += expressions.neutral * 30;
          score -= expressions.sad * 20;
          score -= expressions.angry * 20;
          score = Math.min(100, Math.max(0, score));

          expressionHistoryRef.current.push({
              timestamp: Date.now(),
              expressions: expressions,
              score: Math.round(score),
              questionId: QUESTIONS[currentStep].id
          });
        }
      } catch (error) {}
    }, 100);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setAnswerTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const toggleMic = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMicOn(audioTrack.enabled);
      }
    }
  };
  
  const saveDuration = () => {
    const newDurations = [...durations];
    newDurations[currentStep] = answerTime;
    setDurations(newDurations);
  };

  const handleStartRecording = () => {
    setIsRecording(true);
    setShowHint(false); 
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    saveDuration();
    handleNext(); // 답변 종료 시 자동 이동
  };

  const handleNext = () => {
    updateQStatus(currentStep, 'completed');
    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(prev => prev + 1);
      updateQStatus(currentStep + 1, 'current');
      setShowHint(false); 
      setAnswerTime(0);
    } else {
      finishInterview();
    }
  };

  const toggleHint = () => {
    setShowHint(prev => !prev);
  };

  const finishInterview = () => {
    if(confirm("모든 연습이 끝났습니다. 결과를 확인하시겠습니까?")) {
      console.log("=== Practice Mode Data ===");
      console.log(JSON.stringify(expressionHistoryRef.current, null, 2));
      stopMedia();
      navigate('/interview/report');
    }
  };

  const handleExit = () => {
      stopMedia();
      navigate('/');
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

  return (
    <div className="h-screen w-full bg-[#121212] text-white overflow-hidden flex flex-col">
      {/* 상단 헤더 */}
      <header className="px-6 py-4 flex items-center justify-between bg-[#121212] border-b border-white/5 z-10 flex-shrink-0">
          <div className="flex items-center gap-4">
              <Menu className="w-6 h-6 text-zinc-400" />
              <h1 className="text-xl font-bold text-blue-500">Practice Mode</h1>
              <div className="ml-4 px-3 py-1 rounded-full bg-zinc-800 text-xs text-zinc-400 font-mono">
                 Question {currentStep + 1} / {QUESTIONS.length}
              </div>
          </div>
          <button onClick={handleExit} className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-lg text-xs font-bold transition-colors text-zinc-400 hover:text-white">
              나가기
          </button>
      </header>

      {/* 메인 영역 (좌우 분할) */}
      <div className="flex-1 flex min-h-0">
          
          {/* 좌측: 비디오 영역 (비중 60~70%) */}
          <div className="flex-1 relative bg-zinc-900 border-r border-white/5 p-6 flex flex-col justify-center">
             <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl bg-black border border-zinc-800">
                {!stream && (
                   <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/90">
                      <p className="text-blue-400 font-bold animate-pulse">{debugMsg}</p>
                   </div>
                )}
                
                {stream && (
                    <div className="relative w-full h-full">
                        {/* ★ 수정됨: ref={setVideoRef} 사용 
                           비디오 태그가 생성되자마자 setVideoRef가 실행되어 stream을 연결합니다.
                        */}
                        <video 
                            ref={setVideoRef} 
                            autoPlay 
                            muted 
                            playsInline
                            onPlay={handleVideoOnPlay}
                            // 메타데이터가 로드되면 확실하게 재생
                            onLoadedMetadata={(e) => e.currentTarget.play()}
                            className="absolute top-0 left-0 w-full h-full object-cover transform scale-x-[-1]" 
                        />
                        <canvas ref={canvasRef} className="hidden" />
                    </div>
                )}
                
                {isRecording && (
                  <div className="absolute top-6 left-6 flex items-center gap-2 bg-black/60 backdrop-blur px-4 py-2 rounded-full border border-red-500/30 z-10 animate-pulse">
                      <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_10px_red]" />
                      <span className="text-xs font-bold text-white tracking-wider">REC</span>
                  </div>
                )}

                {/* 힌트 모달 */}
                {showHint && (
                    <div className="absolute bottom-6 left-6 right-6 p-6 bg-black/85 backdrop-blur-md border border-yellow-500/30 rounded-2xl shadow-2xl z-20 animate-in slide-in-from-bottom-2">
                        <div className="flex items-start gap-4">
                            <div className="p-2 bg-yellow-500/20 rounded-lg">
                                <Lightbulb className="w-5 h-5 text-yellow-400" />
                            </div>
                            <div className="flex-1">
                                <h4 className="text-yellow-500 text-xs font-bold mb-1 uppercase tracking-wider">Hint</h4>
                                <p className="text-zinc-200 text-sm leading-relaxed">{currentQuestion.hint}</p>
                            </div>
                            <button onClick={() => setShowHint(false)} className="hover:bg-white/10 p-1 rounded transition-colors">
                                <X className="text-zinc-500 w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )}
             </div>
          </div>

          {/* 우측: 현재 질문 */}
          <div className="w-[400px] bg-[#121212] flex flex-col p-8 justify-center relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-zinc-800">
                  <div 
                    className="h-full bg-blue-600 transition-all duration-500" 
                    style={{ width: `${((currentStep + 1) / QUESTIONS.length) * 100}%` }}
                  />
              </div>

              <div className="flex-1 flex flex-col justify-center">
                  <span className="text-blue-500 font-bold tracking-wider text-sm mb-4">QUESTION {currentStep + 1}</span>
                  <h2 className="text-3xl font-bold text-white leading-snug mb-8 break-keep">
                      {currentQuestion.text}
                  </h2>
                  
                  <div className="space-y-4">
                      <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest border-b border-zinc-800 pb-2">Key Keywords</h3>
                      <div className="flex flex-wrap gap-2">
                          {currentQuestion.keywords.map((k, i) => (
                              <span key={i} className="px-3 py-1.5 bg-zinc-800 text-zinc-300 text-sm rounded-lg border border-zinc-700">
                                  # {k}
                              </span>
                          ))}
                      </div>
                  </div>
              </div>
          </div>
      </div>

      {/* 하단 컨트롤 바 */}
      <div className="h-24 bg-[#1A1A1A] border-t border-white/5 flex items-center px-8 gap-8 flex-shrink-0 z-20">
          
          {/* 타이머 */}
          <div className="flex items-center gap-4 min-w-[140px]">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${isRecording ? 'bg-blue-500/10 border-blue-500/50 text-blue-400' : 'bg-zinc-800 border-zinc-700 text-zinc-500'}`}>
                  <Timer className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Time Elapsed</span>
                  <span className={`text-2xl font-mono font-bold leading-none ${isRecording ? 'text-white' : 'text-zinc-500'}`}>
                      {formatTime(answerTime)}
                  </span>
              </div>
          </div>

          {/* 힌트 버튼 */}
          <button 
              onClick={toggleHint}
              className={`flex flex-col items-center justify-center gap-1 w-16 h-full hover:bg-white/5 rounded-lg transition-colors ${showHint ? 'text-yellow-400' : 'text-zinc-500'}`}
              title="힌트 보기"
          >
              <HelpCircle className="w-6 h-6" />
              <span className="text-[10px] font-bold">HINT</span>
          </button>

          {/* 답변 시작/종료 버튼 (중앙) */}
          <div className="flex-1 flex justify-center">
              {!isRecording ? (
                  <button 
                      onClick={handleStartRecording}
                      className="group flex items-center gap-3 px-10 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold text-lg shadow-lg shadow-blue-900/30 hover:scale-105 active:scale-95 transition-all"
                  >
                      <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors">
                          <Play className="w-4 h-4 fill-current" />
                      </div>
                      답변 시작하기
                  </button>
              ) : (
                  <button 
                      onClick={handleStopRecording}
                      className="group flex items-center gap-3 px-10 py-4 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-lg border border-zinc-600 hover:border-zinc-500 shadow-lg hover:scale-105 active:scale-95 transition-all"
                  >
                      <div className="w-8 h-8 bg-red-500/20 rounded-full flex items-center justify-center text-red-500 group-hover:bg-red-500/30 transition-colors">
                          <Square className="w-4 h-4 fill-current" />
                      </div>
                      답변 완료 (다음)
                  </button>
              )}
          </div>

          {/* 오디오 레벨 */}
          <div className="w-48 flex flex-col gap-2">
               <div className="flex justify-between text-[10px] font-bold text-zinc-500">
                   <span>MIC STATUS</span>
                   <span className={isMicOn ? "text-blue-400" : "text-zinc-600"}>{isMicOn ? "ACTIVE" : "MUTED"}</span>
               </div>
               <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                   <div className="h-full bg-blue-500 transition-all duration-75 ease-linear" style={{ width: `${audioLevel}%` }} />
               </div>
          </div>

          {/* 마이크 토글 */}
          <button 
              onClick={toggleMic} 
              className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all ${isMicOn ? 'bg-zinc-800 border-zinc-700 text-white hover:bg-zinc-700' : 'bg-red-900/20 border-red-500/50 text-red-500'}`}
          >
              {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </button>

      </div>
    </div>
  );
};

export default PracticeMode;