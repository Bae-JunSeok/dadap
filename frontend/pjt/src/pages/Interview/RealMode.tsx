import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import * as faceapi from 'face-api.js';
import { 
  Menu, Timer, Mic, MicOff, Play, Square, Loader
} from 'lucide-react';

// API 서비스 및 Redux 타입 임포트
import { interviewService } from '../../api/interviewService';
import axiosInstance from '../../api/axiosInstance'; // FormData 전송을 위해 직접 사용
import type { RootState } from '../../redux/store';

// ★ 공통 모달 임포트
import ConfirmModal from '../../components/Common/ConfirmModal';

import { useDispatch, useSelector } from 'react-redux';
import { 
  selectInterviewState, 
  nextQuestion,
  saveAnswer,
  finishInterview,
  setQuestions,
  setCurrentIndex,
  addQuestion,
  updateAnswer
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

  // Redux 스토어에서 상태 가져오기
  // ★ 상태 관리를 interviewSlice로 통합하여 단일 소스로부터 데이터를 가져옵니다.
  const { questions, currentIndex, interviewId, targetQuestionCount } = useSelector(selectInterviewState);
  const currentQuestion = questions[currentIndex];

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const expressionHistoryRef = useRef<ExpressionData[]>([]);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const answerTimeRef = useRef(0);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isMicOn, setIsMicOn] = useState(true);
  const [audioLevel, setAudioLevel] = useState(0); 
  const [answerTime, setAnswerTime] = useState(0); 
  const [isRecording, setIsRecording] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [debugMsg, setDebugMsg] = useState<string>("초기화 중...");
  const [isFetchingQuestion, setIsFetchingQuestion] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  // ★ 모달 상태
  const [isFinishModalOpen, setIsFinishModalOpen] = useState(false);

  const stopMedia = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(e => console.log("Audio close error ignored:", e));
    }
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
    
    setStream(null);
  };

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
      const displaySize = { width: videoRef.current.videoWidth, height: videoRef.current.videoHeight };
      faceapi.matchDimensions(canvasRef.current, displaySize);
      try {
        const detections = await faceapi.detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks().withFaceExpressions();
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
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
              questionId: currentQuestion?.id || 0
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

  useEffect(() => {
    answerTimeRef.current = answerTime;
  }, [answerTime]);

  // [수정] 하드코딩된 질문 대신, API를 통해 첫 질문을 가져옵니다.
  useEffect(() => {
    const fetchInitialQuestion = async () => {
      // Redux에 질문이 없고, interviewId가 있을 때만 실행
      if (questions.length === 0 && interviewId) {
        console.log('[RealMode] fetchInitialQuestion: 조건 충족 (questions.length=0, interviewId=', interviewId, ')');
        setIsFetchingQuestion(true);
        try {
          setDebugMsg("첫 질문을 가져오는 중...");
          const response = await interviewService.getNextQuestion(Number(interviewId));
          console.log('[RealMode] getNextQuestion API 응답:', response);
          // interviewService.getNextQuestion은 이미 GlobalApiResponse의 data 필드를 반환한다고 가정합니다.
          // 따라서 response 자체가 실제 질문 데이터 객체입니다.
          const firstQuestion = response; 

          if (firstQuestion && firstQuestion.questionText) {
            const formattedQuestion = {
              id: firstQuestion.turnId,
              text: firstQuestion.questionText,
              turnId: firstQuestion.turnId,
              keywords: [], // 키워드는 별도 API 또는 초기 데이터 필요
              hint: ''      // 힌트는 별도 API 또는 초기 데이터 필요
            };
            dispatch(setQuestions([formattedQuestion]));
            dispatch(setCurrentIndex(0));
            setDebugMsg("첫 질문 로드 완료!");
            console.log('[RealMode] 첫 질문 로드 성공:', formattedQuestion);
          } else {
            setDebugMsg("질문을 가져올 수 없습니다.");
            console.warn('[RealMode] getNextQuestion 응답에 questionText가 없습니다.', firstQuestion);
          }
        } catch (error) {
          console.error("첫 질문을 가져오는데 실패했습니다:", error);
          setDebugMsg("질문 로딩 실패.");
        } finally {
          setIsFetchingQuestion(false);
        }
      }
    };
    if (modelsLoaded) fetchInitialQuestion();
  }, [modelsLoaded, questions.length, interviewId, dispatch]);

  // 질문 TTS 출력
  useEffect(() => {
    if (currentQuestion?.text && window.speechSynthesis) {
      const utterance = new SpeechSynthesisUtterance(currentQuestion.text);
      utterance.lang = 'ko-KR'; // 한국어 설정
      // 음성 선택 (선택 사항)
      // const voices = window.speechSynthesis.getVoices();
      // utterance.voice = voices.find(voice => voice.lang === 'ko-KR');
      window.speechSynthesis.speak(utterance);
      return () => {
        window.speechSynthesis.cancel(); // 컴포넌트 언마운트 또는 질문 변경 시 음성 중지
      };
    }
  }, [currentQuestion?.text]); // currentQuestion.text가 변경될 때마다 실행

  const toggleMic = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMicOn(audioTrack.enabled);
      }
    }
  };
  
  const handleStartRecording = () => {
    if (!streamRef.current) return;

    recordedChunksRef.current = [];
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus') 
      ? 'video/webm;codecs=vp8,opus' 
      : 'video/webm';
    
    const recorder = new MediaRecorder(streamRef.current, { mimeType });
    
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) recordedChunksRef.current.push(e.data);
    };

    recorder.onstop = async () => {
      console.log('[RealMode] 녹화가 중지되었습니다. 답변 처리를 시작합니다.');
      const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      
      const turnId = (currentQuestion as any)?.turnId;
      if (!interviewId || !turnId) {
        console.error('[RealMode] FATAL: interviewId 또는 turnId를 찾을 수 없습니다. 플로우를 중단합니다.', { interviewId, turnId });
        alert('면접 세션 정보를 찾을 수 없어 답변을 처리할 수 없습니다.');
        return;
      }

      console.log(`[RealMode] 현재 Turn 정보: interviewId=${interviewId}, turnId=${turnId}`);

      // 로컬 Redux에 현재 답변 정보 우선 저장 (리포트 미리보기용)
      dispatch(saveAnswer({
        questionId: currentIndex,
        content: `[실전 답변 녹화]`, // 내용은 STT 결과로 채워질 것이므로 간단히 표기
        duration: answerTimeRef.current,
        videoUrl: url
      }));

      try {
        // 백엔드에 전송할 파일 생성. webm 컨테이너는 영상과 음성을 모두 포함.
        const mediaFile = new File([blob], `interview-media-turn-${turnId}.webm`, { type: 'video/webm' });

        console.log(`[RealMode] Turn ${turnId}: 미디어 파일(음성/영상) 업로드를 시작합니다. 파일 크기: ${(mediaFile.size / 1024 / 1024).toFixed(2)}MB`);
        
        // 1. 음성 및 영상 업로드 (병렬 처리)
        const uploadAudioPromise = (async () => {
          const formData = new FormData();
          formData.append('audioFile', mediaFile);
          await axiosInstance.post(`/api/interviews/${interviewId}/turns/${turnId}/upload-audio`, formData, {
            headers: {
              'Content-Type': null
            }
          } as any);
          console.log(`[RealMode] Turn ${turnId}: 음성 업로드 API 호출 성공.`);
        })().catch(err => {
          console.error(`[RealMode] Turn ${turnId}: 음성 업로드 실패`, err);
          throw new Error('AudioUploadFailed');
        });

        const uploadVideoPromise = (async () => {
            if (mediaFile.size > 5 * 1024 * 1024) {
                console.log(`[RealMode] Turn ${turnId}: 영상 분할 업로드를 시작합니다.`);
                await uploadInChunks(blob, Number(interviewId), Number(turnId));
            } else {
              console.log(`[RealMode] Turn ${turnId}: 영상 단일 업로드를 시작합니다.`);
              const formData = new FormData();
              formData.append('videoFile', mediaFile);
              const res = await axiosInstance.post(`/api/interviews/${interviewId}/turns/${turnId}/upload-video`, formData, {
                headers: {
                  'Content-Type': null
                }
              } as any);
              console.log(`[RealMode] Turn ${turnId}: 영상 업로드 API 호출 성공. Response:`, res);
            }
            console.log(`[RealMode] Turn ${turnId}: 영상 업로드 API 호출 성공.`);
        })().catch(err => {
            console.error(`[RealMode] Turn ${turnId}: 영상 업로드 실패`, err);
            throw new Error('VideoUploadFailed');
        });

        await Promise.all([uploadAudioPromise, uploadVideoPromise]);
        console.log(`[RealMode] Turn ${turnId}: 음성 및 영상 업로드가 모두 완료되었습니다.`);

        // 2. 비디오 분석 요청 (비동기)
        console.log(`[RealMode] Turn ${turnId}: 비동기 영상 분석을 요청합니다.`);
        interviewService.analyzeVideo(Number(interviewId), Number(turnId))
          .then(() => console.log(`[RealMode] Turn ${turnId}: 영상 분석 작업이 성공적으로 시작되었습니다.`))
          .catch(err => console.error(`[RealMode] Turn ${turnId}: 영상 분석 요청에 실패했습니다.`, err));

        // 3. 오디오 분석 및 다음 질문 요청 (동기)
        console.log(`[RealMode] Turn ${turnId}: 동기 음성 분석 및 다음 질문을 요청합니다.`);
        const analyzeResponse = await interviewService.analyzeAudio(Number(interviewId), Number(turnId));
        console.log(`[RealMode] Turn ${turnId}: 음성 분석 응답을 수신했습니다.`, analyzeResponse);
        
        const { finished, nextTurn, answerText } = analyzeResponse;

        if (answerText) {
          dispatch(updateAnswer({ turnId: Number(turnId), answerText }));
        }

        if (finished) {
          console.log('[RealMode] API 응답: 면접이 종료되었습니다. 최종 결과 페이지로 이동합니다.');
          handleFinish();
        } else if (nextTurn && nextTurn.questionText) {
          console.log('[RealMode] API 응답: 다음 꼬리질문을 수신했습니다.', nextTurn);
          const newQuestion = { id: nextTurn.turnId, text: nextTurn.questionText, turnId: nextTurn.turnId, keywords: [], hint: '' };
          dispatch(addQuestion(newQuestion));
          dispatch(nextQuestion());
          setAnswerTime(0);
          console.log('[RealMode] Redux 상태를 다음 질문으로 업데이트했습니다.');
        } else {
          // ★ 수정: 꼬리질문이 없으면 다음 메인 질문을 요청합니다.
          console.log('[RealMode] 꼬리 질문 없음. 다음 메인 질문을 요청합니다.');
          if (questions.length < targetQuestionCount) {
            try {
              setIsFetchingQuestion(true);
              const nextMainQuestion = await interviewService.getNextQuestion(Number(interviewId));
              if (nextMainQuestion && nextMainQuestion.questionText) {
                const formattedQuestion = {
                  id: nextMainQuestion.turnId,
                  text: nextMainQuestion.questionText,
                  turnId: nextMainQuestion.turnId,
                  keywords: [],
                  hint: ''
                };
                dispatch(addQuestion(formattedQuestion));
                dispatch(nextQuestion());
                setAnswerTime(0);
                console.log('[RealMode] 다음 메인 질문 로드 성공:', formattedQuestion);
              } else {
                console.log('[RealMode] API 응답: 다음 메인 질문이 없습니다. 면접을 종료합니다.');
                handleFinish();
              }
            } catch (error) {
              console.error("다음 메인 질문을 가져오는데 실패했습니다:", error);
              alert("다음 메인 질문을 가져오는 중 오류가 발생했습니다. 면접을 종료합니다.");
              handleFinish();
            } finally {
              setIsFetchingQuestion(false);
            }
          } else {
            console.log(`[RealMode] 목표 질문 개수(${targetQuestionCount})에 도달했습니다. 면접을 종료합니다.`);
            handleFinish();
          }
        }

      } catch (error) {
        console.error(`[RealMode] Turn ${turnId} 답변 처리 플로우 중 심각한 오류가 발생했습니다:`, error);
        alert('답변을 서버로 전송하는 중 오류가 발생했습니다. 면접을 종료하고 잠시 후 다시 시도해주세요.');
        handleFinish();
      }
    };

    mediaRecorderRef.current = recorder;
    recorder.start();
    setIsRecording(true);
  };

  const uploadInChunks = async (blob: Blob, interviewId: number, turnId: number) => {
    const CHUNK_SIZE = 5 * 1024 * 1024; // 5MB
    const totalChunks = Math.ceil(blob.size / CHUNK_SIZE);
    setUploadProgress(0);

    try {
        // 1. 업로드 시작 및 uploadId 받기 (백엔드 API 호출)
        const { uploadId } = await interviewService.initiateMultipartUpload(interviewId, turnId, blob.type);
        
        const uploadPromises = [];
        for (let i = 0; i < totalChunks; i++) {
            const start = i * CHUNK_SIZE;
            const end = Math.min(start + CHUNK_SIZE, blob.size);
            const chunk = blob.slice(start, end);
            
            // 2. 각 청크 업로드 (백엔드 API 호출)
            uploadPromises.push(
                interviewService.uploadChunk(interviewId, turnId, uploadId, i + 1, chunk)
                    .then(() => {
                        setUploadProgress(prev => (prev !== null ? prev + (1 / totalChunks) : 0));
                    })
            );
        }
        await Promise.all(uploadPromises);

        // 3. 모든 청크 업로드 완료 알림 (백엔드 API 호출)
        await interviewService.completeMultipartUpload(interviewId, turnId, uploadId, totalChunks);

        console.log(`[RealMode] Turn ${turnId}의 영상이 청크로 분할되어 서버에 업로드되었습니다.`);
        setTimeout(() => setUploadProgress(null), 2000);
    } catch (error) {
        console.error(`[RealMode] Turn ${turnId}의 영상 청크 업로드에 실패했습니다:`, error);
        setUploadProgress(null);
        throw error;
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      dispatch(nextQuestion());
      setAnswerTime(0);
    } else {
      handleFinish(); 
    }
  };

  // ★ 모달 열기
  const handleFinish = () => {
    setIsFinishModalOpen(true);
  };

  // ★ 모달 확인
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
      {/* 상단 헤더 */}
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

      {/* 메인 영역 */}
      <div className="flex-1 flex min-h-0">
          {/* 좌측: 비디오 */}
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
                            onLoadedMetadata={(e) => e.currentTarget.play().catch(() => {})}
                            className="absolute top-0 left-0 w-full h-full object-cover transform scale-x-[-1]" 
                        />
                        <canvas ref={canvasRef} className="hidden" />
                    </div>
                )}
                
                {uploadProgress !== null && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-50 transition-opacity">
                        <p className="text-white font-bold mb-4">영상을 서버에 저장하고 있습니다...</p>
                        <div className="w-3/4 bg-zinc-700 rounded-full h-2.5">
                            <div 
                                className="bg-blue-600 h-2.5 rounded-full transition-all" 
                                style={{ width: `${uploadProgress * 100}%` }}
                            ></div>
                        </div>
                        <p className="text-white font-mono mt-2">{(uploadProgress * 100).toFixed(0)}%</p>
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

          {/* 우측: 질문 */}
          <div className="w-[400px] bg-[#121212] flex flex-col p-8 justify-center relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-zinc-800">
                  <div 
                    className="h-full bg-red-600 transition-all duration-500" 
                    style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                  />
              </div>

              <div className="flex-1 flex flex-col justify-center">
                  <span className="text-red-500 font-bold tracking-wider text-sm mb-4">QUESTION {currentIndex + 1}</span>
                  <div className="min-h-[120px] mb-8">
                    {isFetchingQuestion ? (
                      <div className="flex items-center gap-4 text-zinc-400">
                        <Loader className="w-8 h-8 animate-spin" />
                        <span className="text-2xl font-bold">서버에서 질문을 가져오는 중...</span>
                      </div>
                    ) : (
                      <h2 className="text-3xl font-bold text-white leading-snug break-keep">{currentQuestion?.text || "질문 로딩 중..."}</h2>
                    )}
                  </div>
                  
                  <div className="space-y-4">
                      <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest border-b border-zinc-800 pb-2">Key Keywords</h3>
                      <div className="flex flex-wrap gap-2">
                          {currentQuestion?.keywords.map((k, i) => (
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
          <div className="flex items-center gap-4 min-w-[140px]">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${isRecording ? 'bg-red-500/10 border-red-500/50 text-red-400' : 'bg-zinc-800 border-zinc-700 text-zinc-500'}`}>
                  <Timer className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Time Elapsed</span>
                  <span className={`text-2xl font-mono font-bold leading-none ${isRecording ? 'text-white' : 'text-zinc-500'}`}>
                      {formatTime(answerTime)}
                  </span>
              </div>
          </div>

          <div className="flex-1 flex justify-center">
              {!isRecording ? (
                  <button 
                      onClick={handleStartRecording}
                      className="group flex items-center gap-3 px-10 py-4 rounded-2xl bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-bold text-lg shadow-lg shadow-red-900/30 hover:scale-105 active:scale-95 transition-all"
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

          <div className="w-48 flex flex-col gap-2">
               <div className="flex justify-between text-[10px] font-bold text-zinc-500">
                   <span>MIC STATUS</span>
                   <span className={isMicOn ? "text-red-400" : "text-zinc-600"}>{isMicOn ? "ACTIVE" : "MUTED"}</span>
               </div>
               <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                   <div className="h-full bg-red-500 transition-all duration-75 ease-linear" style={{ width: `${audioLevel}%` }} />
               </div>
          </div>

          <button 
              onClick={toggleMic} 
              className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all ${isMicOn ? 'bg-zinc-800 border-zinc-700 text-white hover:bg-zinc-700' : 'bg-red-900/20 border-red-500/50 text-red-500'}`}
          >
              {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </button>
      </div>

      {/* ★ 모달 사용 (theme='red') */}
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