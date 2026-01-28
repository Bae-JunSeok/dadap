import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import * as faceapi from 'face-api.js';
import { 
  Menu, Timer, Mic, MicOff, Lightbulb, X, Play, Square, HelpCircle, Loader, UploadCloud, BrainCircuit
} from 'lucide-react';

import ConfirmModal from '../../components/Common/ConfirmModal';
import { useDispatch, useSelector } from 'react-redux';
import { 
  selectInterviewState,
  nextQuestion,
  finishInterview,
  setQuestions,
  setCurrentIndex,
  addQuestion,
  updateAnswer,
  startNewAnswer
} from '../../redux/slices/interviewSlice';
import { interviewService } from '../../api/interviewService';
import type { NextQuestionResponse } from '../../api/interview';

interface ExpressionData {
  timestamp: number;
  expressions: faceapi.FaceExpressions;
  score: number;
}

const PracticeMode: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Redux Store
  const { questions, currentIndex, interviewId, targetQuestionCount } = useSelector(selectInterviewState);
  const currentQuestion = questions[currentIndex];

  // Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null); // 오디오 전용 스트림
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const expressionHistoryRef = useRef<ExpressionData[]>([]);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioThrottleRef = useRef(0);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const audioChunksRef = useRef<Blob[]>([]);

  // State
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isMicOn, setIsMicOn] = useState(true);
  const [audioLevel, setAudioLevel] = useState(0); 
  const [showHint, setShowHint] = useState(false);
  const [answerTime, setAnswerTime] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  
  const [debugMsg, setDebugMsg] = useState<string>("초기화 중...");
  const [isFetchingQuestion, setIsFetchingQuestion] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [isFinishModalOpen, setIsFinishModalOpen] = useState(false);
  const [currentFeedback, setCurrentFeedback] = useState<string | null>(null);

  const stopMedia = useCallback(() => {
    streamRef.current?.getTracks().forEach(track => track.stop());
    audioStreamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    audioStreamRef.current = null;
    
    if (audioContextRef.current?.state !== 'closed') {
      audioContextRef.current?.close().catch(e => console.log("Audio ctx close error:", e));
    }
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
    
    setStream(null);
  }, []);

  // 세션 ID 체크
  useEffect(() => {
    if (!interviewId) {
      // alert("면접 세션 정보가 없습니다. 메인으로 이동합니다.");
      // navigate('/');
    }
  }, [interviewId, navigate]);

  useEffect(() => {
    const loadModels = async () => {
      try {
        setDebugMsg("AI 모델 로딩 중...");
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
          faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
          faceapi.nets.faceExpressionNet.loadFromUri('/models')
        ]);
        setDebugMsg("AI 모델 로딩 완료!");
        setModelsLoaded(true);
      } catch (err) {
        setDebugMsg(`모델 로드 실패`);
      }
    };
    loadModels();
  }, []);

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

        // 오디오 전용 스트림 생성
        const audioOnlyStream = new MediaStream(mediaStream.getAudioTracks());
        audioStreamRef.current = audioOnlyStream;

        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const analyser = audioCtx.createAnalyser();
        const source = audioCtx.createMediaStreamSource(mediaStream);
        source.connect(analyser);
        analyser.fftSize = 32;
        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        audioContextRef.current = audioCtx;
        analyserRef.current = analyser;

        const updateAudioLevel = (timestamp: number) => {
          if (timestamp - audioThrottleRef.current >= 100) {
            analyser.getByteFrequencyData(dataArray);
            const avg = dataArray.reduce((acc, v) => acc + v, 0) / dataArray.length;
            setAudioLevel(Math.max(5, avg * 0.8));
            audioThrottleRef.current = timestamp;
          }
          animationFrameRef.current = requestAnimationFrame(updateAudioLevel);
        };
        animationFrameRef.current = requestAnimationFrame(updateAudioLevel);
      } catch (err) {
        setDebugMsg("웹캠 권한 오류");
      }
    };
    getWebcamStream();
    return () => stopMedia();
  }, [modelsLoaded, stopMedia]);

  const setVideoRef = useCallback((videoElement: HTMLVideoElement | null) => {
    videoRef.current = videoElement;
    if (videoElement && stream) {
        videoElement.srcObject = stream;
        videoElement.play().catch(() => {});
    }
  }, [stream]);

  const handleVideoOnPlay = () => {
    if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
    detectionIntervalRef.current = setInterval(async () => {
      if (!videoRef.current || !canvasRef.current || videoRef.current.videoWidth === 0) return;
      
      const detections = await faceapi.detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks().withFaceExpressions();

      if (detections.length > 0) {
        const expressions = detections[0].expressions;
        const score = 50 + expressions.happy * 50 + expressions.neutral * 30 - (expressions.sad + expressions.angry) * 20;
        
        expressionHistoryRef.current.push({
            timestamp: Date.now(),
            expressions: expressions,
            score: Math.min(100, Math.max(0, Math.round(score))),
        });
      }
    }, 100);
  };
  
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRecording) {
      interval = setInterval(() => setAnswerTime(prev => prev + 1), 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);

  useEffect(() => {
    const fetchInitialQuestion = async () => {
      if (questions.length === 0 && interviewId) {
        console.log(`[PracticeMode] fetchInitialQuestion triggered (interviewId=${interviewId})`);
        setIsFetchingQuestion(true);
        try {
          setDebugMsg("첫 질문을 가져오는 중...");
          const firstQ: NextQuestionResponse = await interviewService.getNextQuestion(Number(interviewId));
          console.log(`[PracticeMode] /next-question response`, firstQ);

          if (firstQ && firstQ.questionText && firstQ.turnId) {
            const formattedQuestion = { id: firstQ.turnId, text: firstQ.questionText, turnId: firstQ.turnId, keywords: [], hint: '' };
            dispatch(setQuestions([formattedQuestion]));
            dispatch(setCurrentIndex(0));
            setDebugMsg("첫 질문 로드 완료!");
            console.log(`[PracticeMode] currentQuestion에 첫 질문 설정`, formattedQuestion);
          } else {
            setDebugMsg("질문을 가져올 수 없습니다.");
            console.warn("PracticeMode: firstQ 응답이 없거나 필드가 부족합니다.", firstQ);
          }
        } catch (error) {
          setDebugMsg("질문 로딩 실패.");
          console.error("PracticeMode: 첫 질문 요청 실패", error);
        } finally {
          setIsFetchingQuestion(false);
        }
      } else if (!interviewId) {
        console.warn("PracticeMode: interviewId가 없어 질문을 못 불러옴");
      }
    };
    if (modelsLoaded) fetchInitialQuestion();
  }, [modelsLoaded, questions.length, interviewId, dispatch]);

  useEffect(() => {
    if (currentQuestion?.text && window.speechSynthesis) {
      const utterance = new SpeechSynthesisUtterance(currentQuestion.text);
      utterance.lang = 'ko-KR';
      window.speechSynthesis.speak(utterance);
      return () => window.speechSynthesis.cancel();
    }
  }, [currentQuestion?.text]);

  const handleStartRecording = () => {
    const turnId = (currentQuestion as any)?.turnId;
    
    if (!streamRef.current) {
      console.log("PracticeMode: 카메라 미연결, 녹화 시작 불가");
      alert("카메라가 연결되지 않았습니다. 권한을 확인해주세요.");
      return;
    }
    if (!audioStreamRef.current) {
      console.log("PracticeMode: 마이크 미연결, 녹화 시작 불가");
      alert("마이크가 연결되지 않았습니다. 권한을 확인해주세요.");
      return;
    }
    if (!turnId) {
      console.log(`PracticeMode: turnId 없음 (currentIndex=${currentIndex})`);
      alert("현재 질문 정보를 찾을 수 없습니다. 잠시 후 다시 시도해주세요.");
      return;
    }

    // 새 답변을 위한 Redux 상태 생성
    dispatch(startNewAnswer({ turnId }));

    recordedChunksRef.current = [];
    audioChunksRef.current = [];

    const videoRecorder = new MediaRecorder(streamRef.current, { mimeType: 'video/webm;codecs=vp8,opus' });
    const audioRecorder = new MediaRecorder(audioStreamRef.current, { mimeType: 'audio/webm' });

    videoRecorder.ondataavailable = (e) => e.data.size > 0 && recordedChunksRef.current.push(e.data);
    audioRecorder.ondataavailable = (e) => e.data.size > 0 && audioChunksRef.current.push(e.data);
    
    videoRecorder.onstop = async () => {
      const videoBlob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      processAndAdvance(videoBlob, audioBlob);
    };

    mediaRecorderRef.current = videoRecorder;
    audioRecorderRef.current = audioRecorder;
    videoRecorder.start();
    audioRecorder.start();

    setIsRecording(true);
    setAnswerTime(0);
    setShowHint(false);
    setCurrentFeedback(null);
    expressionHistoryRef.current = [];
  };

  const processAndAdvance = async (videoBlob: Blob, audioBlob: Blob) => {
    const turnId = (currentQuestion as any)?.turnId;
    if (!interviewId || !turnId) return;

    setIsUploading(true);
    setDebugMsg("답변 영상/음성 업로드 중...");

    const videoFile = new File([videoBlob], `practice-turn-${turnId}-video.webm`, { type: 'video/webm' });
    const audioFile = new File([audioBlob], `practice-turn-${turnId}-audio.webm`, { type: 'audio/webm' });

    try {
      const videoUploadRes = await interviewService.uploadVideo(interviewId, turnId, videoFile);
      setDebugMsg("음성 업로드 완료, 오디오 분석 중...");
      const audioUploadRes = await interviewService.uploadAudio(interviewId, turnId, audioFile);
      
      setIsUploading(false);
      setIsAnalyzing(true);
      setDebugMsg("오디오 분석 완료, AI 피드백 생성 중...");
      
      const analysisResult = await interviewService.analyzeAudio(interviewId, turnId);

      // Fire-and-forget video analysis
      interviewService.analyzeVideo(interviewId, turnId, {
        expressions: expressionHistoryRef.current,
      }).catch(e => console.error("Video analysis submission failed:", e));

      dispatch(updateAnswer({ 
        turnId: turnId,
        answerText: analysisResult.answerText || '',
        feedbackText: analysisResult.feedbackText || '',
        videoKey: videoUploadRes.key,
        duration: answerTime,
      }));
      setCurrentFeedback(analysisResult.feedbackText);
      
      if (analysisResult.finished) {
        handleFinish();
        return;
      }

      if (analysisResult.followUpTurn && analysisResult.nextTurn) {
        const next = analysisResult.nextTurn;
        const formatted = { id: next.turnId, text: next.questionText, turnId: next.turnId, keywords:[], hint:'' };
        dispatch(addQuestion(formatted));
        dispatch(nextQuestion());
      } else if (questions.length < targetQuestionCount) {
        setIsFetchingQuestion(true);
        const nextMain = await interviewService.getNextQuestion(interviewId);
        if (nextMain && nextMain.questionText && nextMain.turnId) {
          const formatted = { id: nextMain.turnId, text: nextMain.questionText, turnId: nextMain.turnId, keywords:[], hint:'' };
          dispatch(addQuestion(formatted));
          dispatch(nextQuestion());
        } else {
          handleFinish();
        }
      } else {
        handleFinish();
      }

    } catch (error) {
      setDebugMsg("오류 발생: " + (error as Error).message);
    } finally {
      setIsUploading(false);
      setIsAnalyzing(false);
      setIsFetchingQuestion(false);
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (audioRecorderRef.current?.state === 'recording') {
      audioRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleFinish = () => setIsFinishModalOpen(true);

  const onConfirmFinish = async () => {
    setIsFinishModalOpen(false);
    if (!interviewId) return;

    try {
        await interviewService.generateReport(interviewId);
    } catch(e) {
        console.error("Failed to generate report on finish", e);
    } finally {
        dispatch(finishInterview());
        stopMedia();
        navigate(`/mypage/interview/${interviewId}`);
    }
  };

  const handleExit = () => { stopMedia(); navigate('/'); };
  const formatTime = (s: number) => `${Math.floor(s/60)}`.padStart(2,'0')+`:${s%60}`.padStart(2,'0');

  const isProcessing = isUploading || isAnalyzing || isFetchingQuestion;

  const ActionButton = () => {
    if (isRecording) {
      return (
        <button onClick={handleStopRecording} className="group flex items-center gap-3 px-10 py-4 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-lg border border-zinc-600 shadow-lg">
          <div className="w-8 h-8 bg-red-500/20 rounded-full flex items-center justify-center text-red-500"><Square className="w-4 h-4 fill-current" /></div>
          답변 완료
        </button>
      );
    }
    if (isUploading) {
      return (
        <button disabled className="group flex items-center gap-3 px-10 py-4 rounded-2xl bg-gray-600 text-white font-bold text-lg">
          <Loader className="w-6 h-6 animate-spin" /> 업로드 중...
        </button>
      );
    }
    if (isAnalyzing) {
      return (
        <button disabled className="group flex items-center gap-3 px-10 py-4 rounded-2xl bg-purple-600 text-white font-bold text-lg">
          <BrainCircuit className="w-6 h-6 animate-spin" /> 분석 중...
        </button>
      );
    }
     if (isFetchingQuestion) {
      return (
        <button disabled className="group flex items-center gap-3 px-10 py-4 rounded-2xl bg-gray-600 text-white font-bold text-lg">
          <Loader className="w-6 h-6 animate-spin" /> 질문 가져오는 중...
        </button>
      );
    }
    if (!modelsLoaded || !stream) {
      return (
        <button disabled className="group flex items-center gap-3 px-10 py-4 rounded-2xl bg-zinc-800 text-zinc-500 font-bold text-lg border border-zinc-700 cursor-not-allowed">
          <Loader className="w-6 h-6 animate-spin" /> 준비 중...
        </button>
      );
    }
    if (!currentQuestion) {
      console.log("PracticeMode: currentQuestion undefined, 답변 시작 버튼 disabled");
    }
    return (
      <button
        onClick={handleStartRecording}
        disabled={!currentQuestion}
        className="group flex items-center gap-3 px-10 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold text-lg shadow-lg transition duration-200 hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center"><Play className="w-4 h-4 fill-current" /></div>
        답변 시작
      </button>
    );
  };
  
  return (
    <div className="h-screen w-full bg-[#121212] text-white overflow-hidden flex flex-col">
      <header className="px-6 py-4 flex items-center justify-between border-b border-white/5 z-10">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-blue-500">Practice Mode</h1>
          <div className="px-3 py-1 rounded-full bg-zinc-800 text-xs font-mono">
             Question {currentIndex + 1} / {targetQuestionCount}
          </div>
        </div>
        <button onClick={handleFinish} className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-xs font-bold">연습 종료</button>
      </header>

      <div className="flex-1 flex min-h-0">
          <div className="flex-1 relative bg-zinc-900 border-r border-white/5 p-6 flex flex-col justify-center">
             <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl bg-black border border-zinc-800">
                {!stream && <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/90"><p className="text-blue-400 font-bold animate-pulse">{debugMsg}</p></div>}
                {stream && (
                    <div className="relative w-full h-full">
                        <video ref={setVideoRef} autoPlay muted playsInline onPlay={handleVideoOnPlay} className="w-full h-full object-cover scale-x-[-1]" />
                        <canvas ref={canvasRef} className="hidden" />
                    </div>
                )}
                {isRecording && <div className="absolute top-6 left-6 flex items-center gap-2 bg-black/60 backdrop-blur px-4 py-2 rounded-full border border-red-500/30 z-10 animate-pulse"><div className="w-2 h-2 rounded-full bg-red-500" /><span>REC</span></div>}
             </div>
          </div>

          <div className="w-[450px] bg-[#121212] flex flex-col p-8 justify-between relative z-50">
              <div className="absolute top-0 left-0 w-full h-1 bg-zinc-800"><div className="h-full bg-blue-600" style={{ width: `${((currentIndex + 1) / targetQuestionCount) * 100}%` }} /></div>
              
              <div>
                <span className="text-blue-500 font-bold tracking-wider text-sm mb-4">QUESTION {currentIndex + 1}</span>
                <div className="min-h-[120px] mb-8">
                  {isFetchingQuestion && !currentQuestion ? (
                    <div className="flex items-center gap-4 text-zinc-400"><Loader className="w-8 h-8 animate-spin" /><span>질문 로딩...</span></div>
                  ) : (
                    <h2 className="text-3xl font-bold text-white leading-snug break-keep">{currentQuestion?.text || "면접을 시작하세요."}</h2>
                  )}
                </div>
              </div>
              
              {currentFeedback && (
                 <div className="p-4 bg-zinc-800/50 border border-zinc-700 rounded-lg">
                    <h4 className="text-sm font-bold text-zinc-400 mb-2">이전 질문 피드백</h4>
                    <p className="text-sm text-zinc-300 leading-relaxed">{currentFeedback}</p>
                 </div>
              )}
              
              <div className="h-24 flex items-center justify-center">
                 <ActionButton />
              </div>
          </div>
      </div>

      <ConfirmModal 
        isOpen={isFinishModalOpen}
        onClose={() => setIsFinishModalOpen(false)}
        onConfirm={onConfirmFinish}
        title="면접 연습 종료"
        description="모든 질문에 대한 답변이 완료되었습니다. 리포트를 생성하고 결과를 확인하시겠습니까?"
        confirmText="리포트 보기"
        cancelText="취소"
      />
    </div>
  );
};

export default PracticeMode;