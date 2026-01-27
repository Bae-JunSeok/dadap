import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import * as faceapi from 'face-api.js';
import { 
  Menu, Timer, Mic, MicOff, Play, Square, Loader
} from 'lucide-react';

import { interviewService } from '../../api/interviewService';
import axiosInstance from '../../api/axiosInstance';
import type { RootState } from '../../redux/store';
import ConfirmModal from '../../components/Common/ConfirmModal';

import { useDispatch, useSelector } from 'react-redux';
import {
  addQuestion,
  updateAnswer,
  saveAnswer,
  selectInterviewState,
  setQuestions,
  setCurrentIndex,
  nextQuestion,
  finishInterview
} from '../../redux/slices/interviewSlice';

interface ExpressionData {
  timestamp: number;
  expressions: faceapi.FaceExpressions;
  score: number;
  questionId?: number;
}

const RealMode: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { questions, currentIndex, interviewId, targetQuestionCount } = useSelector(selectInterviewState);
  const currentQuestion = questions[currentIndex];

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const expressionHistoryRef = useRef<ExpressionData[]>([]);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  // 녹화 관련 Ref
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const audioChunksRef = useRef<Blob[]>([]);
  const answerTimeRef = useRef(0);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isMicOn, setIsMicOn] = useState(true);
  const [audioLevel, setAudioLevel] = useState(0); 
  const [answerTime, setAnswerTime] = useState(0); 
  const [isRecording, setIsRecording] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [debugMsg, setDebugMsg] = useState<string>("초기화 중...");
  const [isFetchingQuestion, setIsFetchingQuestion] = useState(false);
  const [isFinishModalOpen, setIsFinishModalOpen] = useState(false);

  const stopMedia = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach(track => track.stop());
      audioStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(e => console.log("Audio close error:", e));
    }
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
    setStream(null);
  };

  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = '/models'; 
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
        ]);
        setModelsLoaded(true);
        setDebugMsg("준비 완료");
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

        const audioOnlyStream = new MediaStream(mediaStream.getAudioTracks());
        audioStreamRef.current = audioOnlyStream;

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
          for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
          const avg = sum / dataArray.length;
          setAudioLevel(prev => Math.max(5, avg * 0.8)); 
          animationFrameRef.current = requestAnimationFrame(updateAudioLevel);
        };
        updateAudioLevel();
      } catch (err) {
        setDebugMsg("웹캠 권한 오류");
      }
    };
    getWebcamStream();
    return () => stopMedia();
  }, [modelsLoaded]);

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
      try {
        const detections = await faceapi.detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions())
          .withFaceLandmarks().withFaceExpressions();
        if (detections.length > 0) {
          const expressions = detections[0].expressions;
          let score = 50 + (expressions.happy * 50) + (expressions.neutral * 30) - (expressions.sad * 20) - (expressions.angry * 20);
          expressionHistoryRef.current.push({
              timestamp: Date.now(),
              expressions: expressions,
              score: Math.round(Math.min(100, Math.max(0, score))),
              questionId: currentQuestion?.id || 0
          });
        }
      } catch (error) {}
    }, 100);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => setAnswerTime(prev => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  useEffect(() => { answerTimeRef.current = answerTime; }, [answerTime]);

  useEffect(() => {
    const fetchInitialQuestion = async () => {
      if (questions.length === 0 && interviewId && modelsLoaded) {
        setIsFetchingQuestion(true);
        try {
          const response = await interviewService.getNextQuestion(Number(interviewId));
          if (response && response.questionText) {
            const formattedQuestion = {
              id: response.turnId,
              text: response.questionText,
              turnId: response.turnId,
              keywords: [],
              hint: ''
            };
            dispatch(setQuestions([formattedQuestion]));
            dispatch(setCurrentIndex(0));
          }
        } catch (error) {
          console.error("질문 로드 실패:", error);
        } finally {
          setIsFetchingQuestion(false);
        }
      }
    };
    fetchInitialQuestion();
  }, [modelsLoaded, questions.length, interviewId, dispatch]);

  useEffect(() => {
    if (currentQuestion?.text && window.speechSynthesis) {
      const utterance = new SpeechSynthesisUtterance(currentQuestion.text);
      utterance.lang = 'ko-KR';
      window.speechSynthesis.speak(utterance);
      return () => window.speechSynthesis.cancel();
    }
  }, [currentQuestion?.text]);

  const toggleMic = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMicOn(audioTrack.enabled);
      }
    }
  };
  
  // ★ 답변 처리 로직 (Blob 크기 체크 추가)
  const processAndAdvance = async (videoBlob: Blob, audioBlob: Blob) => {
    if (audioBlob.size === 0) {
      console.error("[RealMode] 오디오 데이터가 비어있습니다.");
      alert("음성 녹음 데이터가 정상적으로 생성되지 않았습니다. 다시 시도해주세요.");
      setIsRecording(false);
      return;
    }

    const videoUrl = URL.createObjectURL(videoBlob);
    const turnId = (currentQuestion as any)?.turnId;

    if (!interviewId || !turnId) {
      alert('세션 정보가 부족합니다.');
      return;
    }

    dispatch(saveAnswer({
      questionId: currentIndex,
      content: `[녹화 완료]`,
      duration: answerTimeRef.current,
      videoUrl: videoUrl
    }));

    try {
      const videoFile = new File([videoBlob], `v_${turnId}.webm`, { type: 'video/webm' });
      const audioFile = new File([audioBlob], `a_${turnId}.webm`, { type: 'audio/webm' });

      // 1. 업로드 (Key 명칭은 백엔드 명세에 맞게 'audioFile', 'videoFile' 유지)
      const uploadAudio = async () => {
        const formData = new FormData();
        formData.append('audioFile', audioFile);
        return axiosInstance.post(`/api/interviews/${interviewId}/turns/${turnId}/upload-audio`, formData);
      };

      const uploadVideo = async () => {
        const formData = new FormData();
        formData.append('videoFile', videoFile);
        return axiosInstance.post(`/api/interviews/${interviewId}/turns/${turnId}/upload-video`, formData);
      };

      await Promise.all([uploadAudio(), uploadVideo()]);

      // 2. 분석 요청
      interviewService.analyzeVideo(Number(interviewId), Number(turnId), { expressions: expressionHistoryRef.current });
      
      const analyzeResponse = await interviewService.analyzeAudio(Number(interviewId), Number(turnId));
      const { finished, nextTurn, answerText } = analyzeResponse;

      if (answerText) dispatch(updateAnswer({ turnId: Number(turnId), answerText }));

      if (finished) {
        handleFinish();
      } else if (nextTurn?.questionText) {
        const newQuestion = { id: nextTurn.turnId, text: nextTurn.questionText, turnId: nextTurn.turnId, keywords: [], hint: '' };
        dispatch(addQuestion(newQuestion));
        dispatch(nextQuestion());
        setAnswerTime(0);
      } else {
        // 메인 질문 추가 로직
        if (questions.length < targetQuestionCount) {
          const nextMain = await interviewService.getNextQuestion(Number(interviewId));
          if (nextMain?.questionText) {
            dispatch(addQuestion({ id: nextMain.turnId, text: nextMain.questionText, turnId: nextMain.turnId, keywords: [], hint: '' }));
            dispatch(nextQuestion());
            setAnswerTime(0);
          } else { handleFinish(); }
        } else { handleFinish(); }
      }
    } catch (error) {
      console.error("전송 오류:", error);
      alert('답변 전송 중 오류가 발생했습니다.');
      handleFinish();
    } finally {
      setIsRecording(false);
    }
  };

  // ★ 녹화 시작 (두 녹화기 동기화 수정)
  const handleStartRecording = () => {
    if (!streamRef.current || !audioStreamRef.current) {
      alert("장비 권한을 확인해주세요.");
      return;
    }

    recordedChunksRef.current = [];
    audioChunksRef.current = [];

    const videoMime = MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus') ? 'video/webm;codecs=vp8,opus' : 'video/webm';
    const audioMime = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/ogg';

    const vRecorder = new MediaRecorder(streamRef.current, { mimeType: videoMime });
    const aRecorder = new MediaRecorder(audioStreamRef.current, { mimeType: audioMime });

    vRecorder.ondataavailable = (e) => { if (e.data.size > 0) recordedChunksRef.current.push(e.data); };
    aRecorder.ondataavailable = (e) => { if (e.data.size > 0) audioChunksRef.current.push(e.data); };

    // 종료 시점 동기화를 위한 Promise 처리
    const waitForStop = () => {
      let stoppedCount = 0;
      const checkAndProcess = () => {
        stoppedCount++;
        if (stoppedCount === 2) {
          processAndAdvance(
            new Blob(recordedChunksRef.current, { type: videoMime }),
            new Blob(audioChunksRef.current, { type: audioMime })
          );
        }
      };
      vRecorder.onstop = checkAndProcess;
      aRecorder.onstop = checkAndProcess;
    };

    waitForStop();

    mediaRecorderRef.current = vRecorder;
    audioRecorderRef.current = aRecorder;

    vRecorder.start();
    aRecorder.start();
    setIsRecording(true);
  };

  const handleStopRecording = () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      audioRecorderRef.current?.stop();
    }
  };

  const handleFinish = () => setIsFinishModalOpen(true);

  const onConfirmFinish = () => {
    dispatch(finishInterview());
    stopMedia();
    navigate('/interview/report');
    setIsFinishModalOpen(false);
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

  return (
    <div className="h-screen w-full bg-[#121212] text-white overflow-hidden flex flex-col">
      <header className="px-6 py-4 flex items-center justify-between bg-[#121212] border-b border-white/5 z-10 flex-shrink-0">
          <div className="flex items-center gap-4">
              <Menu className="w-6 h-6 text-zinc-400" />
              <h1 className="text-xl font-bold italic text-red-500 tracking-wider">Real Mode</h1>
              <div className="ml-4 px-3 py-1 rounded-full bg-zinc-800 text-xs text-zinc-400 font-mono">
                  Question {currentIndex + 1} / {questions.length}
              </div>
          </div>
          <button onClick={handleExit} className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-lg text-xs font-bold transition-colors text-zinc-400 hover:text-white">
              나가기
          </button>
      </header>

      <div className="flex-1 flex min-h-0">
          <div className="flex-1 relative bg-zinc-900 border-r border-white/5 p-6 flex flex-col justify-center">
             <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl bg-black border border-red-900/20">
                {!stream && (
                   <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/90">
                      <p className="text-red-400 font-bold animate-pulse">{debugMsg}</p>
                   </div>
                )}
                
                {stream && (
                    <div className="relative w-full h-full">
                        <video 
                            ref={setVideoRef} 
                            autoPlay 
                            muted 
                            playsInline
                            onPlay={handleVideoOnPlay}
                            className="absolute top-0 left-0 w-full h-full object-cover transform scale-x-[-1]" 
                        />
                        <canvas ref={canvasRef} className="hidden" />
                    </div>
                )}
                
                {isRecording && (
                  <div className="absolute top-6 left-6 flex items-center gap-2 bg-black/60 backdrop-blur px-4 py-2 rounded-full border border-red-500/50 z-10 animate-pulse">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_15px_red]" />
                      <span className="text-xs font-bold text-white tracking-wider">REC</span>
                  </div>
                )}
             </div>
          </div>

          <div className="w-[400px] bg-[#121212] flex flex-col p-8 justify-center relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-zinc-800">
                  <div 
                    className="h-full bg-red-600 transition-all duration-500" 
                    style={{ width: `${((currentIndex + 1) / Math.max(1, questions.length)) * 100}%` }}
                  />
              </div>

              <div className="flex-1 flex flex-col justify-center">
                  <span className="text-red-500 font-bold tracking-wider text-sm mb-4">QUESTION {currentIndex + 1}</span>
                  <div className="min-h-[120px] mb-8">
                    {isFetchingQuestion ? (
                      <div className="flex items-center gap-4 text-zinc-400">
                        <Loader className="w-8 h-8 animate-spin" />
                        <span className="text-2xl font-bold">질문을 가져오는 중...</span>
                      </div>
                    ) : (
                      <h2 className="text-3xl font-bold text-white leading-snug break-keep">{currentQuestion?.text || "질문이 없습니다."}</h2>
                    )}
                  </div>
                  
                  <div className="space-y-4">
                      <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest border-b border-zinc-800 pb-2">Key Keywords</h3>
                      <div className="flex flex-wrap gap-2">
                          {currentQuestion?.keywords.map((k, i) => (
                              <span key={i} className="px-3 py-1.5 bg-zinc-800 text-zinc-300 text-sm rounded-lg border border-zinc-700"># {k}</span>
                          ))}
                      </div>
                  </div>
              </div>
          </div>
      </div>

      <div className="h-24 bg-[#1A1A1A] border-t border-white/5 flex items-center px-8 gap-8 flex-shrink-0 z-20">
          <div className="flex items-center gap-4 min-w-[140px]">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${isRecording ? 'bg-red-500/10 border-red-500/50 text-red-400' : 'bg-zinc-800 border-zinc-700 text-zinc-500'}`}>
                  <Timer className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Time</span>
                  <span className={`text-2xl font-mono font-bold leading-none ${isRecording ? 'text-white' : 'text-zinc-500'}`}>
                      {formatTime(answerTime)}
                  </span>
              </div>
          </div>

          <div className="flex-1 flex justify-center">
              {!isRecording ? (
                  <button onClick={handleStartRecording} className="group flex items-center gap-3 px-10 py-4 rounded-2xl bg-gradient-to-r from-red-600 to-red-500 text-white font-bold text-lg shadow-lg hover:scale-105 active:scale-95 transition-all">
                      <Play className="w-4 h-4 fill-current" /> 답변 시작하기
                  </button>
              ) : (
                  <button onClick={handleStopRecording} className="group flex items-center gap-3 px-10 py-4 rounded-2xl bg-zinc-800 text-white font-bold text-lg border border-zinc-600 hover:scale-105 active:scale-95 transition-all">
                      <Square className="w-4 h-4 fill-current text-red-500" /> 답변 완료
                  </button>
              )}
          </div>

          <div className="w-48 flex flex-col gap-2">
               <div className="flex justify-between text-[10px] font-bold text-zinc-500">
                   <span>MIC STATUS</span>
                   <span className={isMicOn ? "text-red-400" : "text-zinc-600"}>{isMicOn ? "ACTIVE" : "MUTED"}</span>
               </div>
               <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                   <div className="h-full bg-red-500 transition-all duration-75" style={{ width: `${audioLevel}%` }} />
               </div>
          </div>

          <button onClick={toggleMic} className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all ${isMicOn ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-red-900/20 border-red-500/50 text-red-500'}`}>
              {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </button>
      </div>

      <ConfirmModal 
        isOpen={isFinishModalOpen}
        onClose={() => setIsFinishModalOpen(false)}
        onConfirm={onConfirmFinish}
        title="면접 종료"
        description="모든 질문이 완료되었습니다. 결과를 제출하고 분석을 시작하시겠습니까?"
        confirmText="결과 분석 요청"
        cancelText="돌아가기"
        theme="red"
      />
    </div>
  );
};

export default RealMode;