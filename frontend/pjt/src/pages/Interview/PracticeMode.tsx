import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import * as faceapi from 'face-api.js';
import { 
  Menu, Timer, Mic, MicOff, Play, Square, Loader, Lightbulb, Settings
} from 'lucide-react';

import { interviewService } from '../../api/interviewService';
import axiosInstance from '../../api/axiosInstance';
import type { RootState } from '../../redux/store';
import ConfirmModal from '../../components/Common/ConfirmModal';
import {
  calculateEyeContactScore,
  calculateMovementScore,
  calculatePoseStabilityScore
} from '../../utils/faceScore';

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
  eyeContactScore: number;
  poseStabilityScore: number;
  movementScore: number;
  questionId?: number;
}

interface VoiceOption {
  name: string;
  lang: string;
  type: 'native' | 'google';
  voice?: SpeechSynthesisVoice;
}

const VOICE_PRESETS = [
  { label: '표준', rate: 1.0, pitch: 1.0 },
  { label: '차분', rate: 0.8, pitch: 0.9 },
  { label: '신속', rate: 1.4, pitch: 1.0 },
  { label: '무게', rate: 0.9, pitch: 0.7 },
];

const PracticeMode: React.FC = () => {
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
  const audioThrottleRef = useRef(0);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const prevNoseRef = useRef<faceapi.Point | null>(null);
  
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

  const [isProcessing, setIsProcessing] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [debugMsg, setDebugMsg] = useState<string>("초기화 중...");
  const [isFetchingQuestion, setIsFetchingQuestion] = useState(false);
  const [isFinishModalOpen, setIsFinishModalOpen] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [voiceOptions, setVoiceOptions] = useState<VoiceOption[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<VoiceOption | null>(null);
  const [isVoiceDropdownOpen, setIsVoiceDropdownOpen] = useState(false);
  const [rate, setRate] = useState(() => {
    const saved = localStorage.getItem('interview_voice_settings');
    return saved ? (JSON.parse(saved).rate ?? 1.0) : 1.0;
  });
  const [pitch, setPitch] = useState(() => {
    const saved = localStorage.getItem('interview_voice_settings');
    return saved ? (JSON.parse(saved).pitch ?? 1.0) : 1.0;
  });
  const [isPanelMode, setIsPanelMode] = useState(false);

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

        const updateAudioLevel = (timestamp: number) => {
          if (timestamp - audioThrottleRef.current >= 100) {
            analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
            const avg = sum / dataArray.length;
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
          const detection = detections[0];
          const expressions = detection.expressions;
          const landmarks = detection.landmarks;
          const faceBox = detection.detection.box;
          const score = 50 + (expressions.happy * 50) + (expressions.neutral * 10) - (expressions.sad * 25) - (expressions.angry * 25);
          const eyeContactScore = calculateEyeContactScore(landmarks, faceBox);
          const poseStabilityScore = calculatePoseStabilityScore(landmarks, faceBox);
          const movementResult = calculateMovementScore(landmarks, faceBox, prevNoseRef.current);
          prevNoseRef.current = movementResult.noseCenter;
          expressionHistoryRef.current.push({
              timestamp: Date.now(),
              expressions,
              score: Math.round(Math.min(100, Math.max(0, score))),
              eyeContactScore,
              poseStabilityScore,
              movementScore: movementResult.score,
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
    const updateVoices = () => {
      const allVoices = window.speechSynthesis.getVoices();
      const krVoices = allVoices.filter(v => v.lang.includes('ko') || v.lang.includes('KR'));
      
      const options: VoiceOption[] = krVoices.map(v => ({
        name: v.name,
        lang: v.lang,
        type: 'native',
        voice: v
      }));

      // Google Translate (Online) 옵션 추가
      options.unshift({
        name: 'Google Translate (Online)',
        lang: 'ko-KR',
        type: 'google'
      });

      setVoiceOptions(options);
    };

    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;
  }, []);

  useEffect(() => {
    if (voiceOptions.length > 0 && !selectedVoice) {
      const saved = localStorage.getItem('interview_voice_settings');
      let savedVoiceName = null;
      if (saved) {
        try { savedVoiceName = JSON.parse(saved).voiceName; } catch {}
      }

      let targetVoice = voiceOptions.find(v => v.name === savedVoiceName);
      if (!targetVoice) {
        // 저장된 설정이 없으면 Google Online 우선, 없으면 첫 번째 옵션
        targetVoice = voiceOptions.find(v => v.type === 'google') || voiceOptions[0];
      }
      if (targetVoice) setSelectedVoice(targetVoice);
    }
  }, [voiceOptions, selectedVoice]);

  useEffect(() => {
    if (selectedVoice) {
      localStorage.setItem('interview_voice_settings', JSON.stringify({
        voiceName: selectedVoice.name,
        rate,
        pitch
      }));
    }
  }, [selectedVoice, rate, pitch]);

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
              keywords: (response as any).keywords || [],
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
      window.speechSynthesis.cancel();
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current = null;
      }

      // 다대일 면접 모드일 경우 랜덤 설정 적용
      let targetVoice = selectedVoice;
      let targetRate = rate;
      let targetPitch = pitch;

      if (isPanelMode && voiceOptions.length > 0) {
        const randomVoiceIdx = Math.floor(Math.random() * voiceOptions.length);
        const randomPresetIdx = Math.floor(Math.random() * VOICE_PRESETS.length);
        targetVoice = voiceOptions[randomVoiceIdx];
        targetRate = VOICE_PRESETS[randomPresetIdx].rate;
        targetPitch = VOICE_PRESETS[randomPresetIdx].pitch;
      }

      if (targetVoice?.type === 'google') {
        // Google TTS (Unofficial)
        // 긴 문장 처리를 위해 문장 단위로 분리 (200자 제한 대응)
        const sentences = currentQuestion.text.match(/[^.?!]+[.?!]+|[^.?!]+$/g) || [currentQuestion.text];
        let index = 0;

        const playNext = () => {
          if (index >= sentences.length) return;

          const sentence = sentences[index].trim();
          if (!sentence) {
            index++;
            playNext();
            return;
          }

          // 여전히 200자가 넘는 문장이 있다면 자름 (안전장치)
          const textToPlay = sentence.length > 200 ? sentence.substring(0, 200) : sentence;
          const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ko&q=${encodeURIComponent(textToPlay)}`;
          
          const audio = new Audio(url);
          audio.playbackRate = targetRate;
          
          audio.onended = () => { index++; playNext(); };
          audio.onerror = () => { index++; playNext(); };

          audio.play().catch(e => console.error("Google TTS Error:", e));
          audioPlayerRef.current = audio;
        };

        playNext();
      } else {
        // Native Browser TTS
        const utterance = new SpeechSynthesisUtterance(currentQuestion.text);
        utterance.lang = 'ko-KR';
        if (targetVoice?.voice) {
          utterance.voice = targetVoice.voice;
        }
        utterance.rate = targetRate;
        utterance.pitch = targetPitch;
        window.speechSynthesis.speak(utterance);
      }

      return () => {
        window.speechSynthesis.cancel();
        if (audioPlayerRef.current) {
          audioPlayerRef.current.pause();
        }
      };
    }
  }, [currentQuestion?.text, selectedVoice, rate, pitch, isPanelMode, voiceOptions]);

  const handleTestVoice = () => {
    if (!selectedVoice) return;
    window.speechSynthesis.cancel();
    if (audioPlayerRef.current) audioPlayerRef.current.pause();

    const text = "현재 설정된 목소리입니다. 면접을 시작해볼까요?";

    if (selectedVoice.type === 'google') {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ko&q=${encodeURIComponent(text)}`;
      const audio = new Audio(url);
      audio.playbackRate = rate;
      audio.play().catch(e => console.error("Google TTS Error:", e));
      audioPlayerRef.current = audio;
    } else {
      const utterance = new SpeechSynthesisUtterance(text);
      if (selectedVoice.voice) utterance.voice = selectedVoice.voice;
      utterance.rate = rate;
      utterance.pitch = pitch;
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleMic = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMicOn(audioTrack.enabled);
      }
    }
  };

  const pollVideoAnalysis = (turnId: number, jobId: number, clientSummary: any) => {
    const interval = setInterval(async () => {
      try {
        const jobResult = await interviewService.getAnalysisJob(jobId);
        if (jobResult.status === 'DONE') {
          clearInterval(interval);
          console.log(`[Turn ${turnId}] 영상 분석 완료:`, jobResult);

          let resultData: any = {};
          try {
            if (jobResult.resultJson) resultData = JSON.parse(jobResult.resultJson);
          } catch (e) {
            console.error("영상 분석 결과 파싱 실패:", e);
          }

          dispatch(updateAnswer({
            turnId,
            videoAnalyses: [{
              jobId: jobResult.jobId,
              status: jobResult.status,
              score: jobResult.score,
              inputSummary: clientSummary,
              feedbackTitle: resultData.feedback_title,
              detailedFeedback: resultData.detailed_feedback,
              coachingMessage: resultData.coaching_message
            }]
          }));
        } else if (jobResult.status === 'FAILED') {
          clearInterval(interval);
          console.error(`[Turn ${turnId}] 영상 분석 실패:`, jobResult.errorMessage);
        }
      } catch (error) {
        clearInterval(interval);
        console.error(`[Turn ${turnId}] 영상 분석 폴링 오류:`, error);
      }
    }, 3000);
  };

  const ensureTopThreeEmotions = (items: { emotion: string; percent: number }[]) => {
    const result = [...items];
    while (result.length < 3) {
      result.push({ emotion: 'neutral', percent: 0 });
    }
    return result;
  };

  const summarizeEmotions = (entries: ExpressionData[]) => {
    if (entries.length === 0) {
      return {
        mainEmotion: 'neutral',
        emotionTop3: ensureTopThreeEmotions([]),
      };
    }

    const totalEntries = Math.max(1, entries.length);
    const emotionCounts = entries.reduce<Record<string, number>>((acc, entry) => {
      const sorted = Object.entries(entry.expressions).sort((a, b) => b[1] - a[1]);
      const [topEmotion, topScore] = sorted[0];
      const neutralScore = entry.expressions.neutral || 0;
      const dominant = topEmotion === 'neutral' || topScore - neutralScore < 0.1
        ? 'neutral'
        : topEmotion;
      acc[dominant] = (acc[dominant] || 0) + 1;
      return acc;
    }, {});

    const sortedEmotions = Object.entries(emotionCounts)
      .map(([emotion, count]) => ({
        emotion,
        count,
        percent: Math.round((count / totalEntries) * 100),
      }))
      .sort((a, b) => b.count - a.count);

    const prioritized = [
      ...sortedEmotions.filter(item => item.emotion !== 'neutral'),
      ...sortedEmotions.filter(item => item.emotion === 'neutral'),
    ];

    const strongEmotion = prioritized.find(item => item.percent >= 15);
    const mainEmotion = strongEmotion?.emotion || prioritized[0]?.emotion || 'neutral';
    const emotionTop3 = ensureTopThreeEmotions(prioritized.slice(0, 3));

    return { mainEmotion, emotionTop3 };
  };

  const buildVideoSummaryPayload = (turnId: number, interviewIdValue: number, duration: number) => {
    const entries = [...expressionHistoryRef.current];
    const totalEntries = entries.length;
    const safeDuration = Math.max(1, Math.round(duration));
    const avgScore = totalEntries > 0
      ? entries.reduce((sum, entry) => sum + entry.score, 0) / totalEntries
      : 0;
    const normalizedScore = Math.min(100, Math.max(0, Math.round(avgScore)));
    const avgEyeContact = totalEntries > 0
      ? Math.round(entries.reduce((sum, entry) => sum + entry.eyeContactScore, 0) / totalEntries)
      : normalizedScore;
    const avgPose = totalEntries > 0
      ? Math.round(entries.reduce((sum, entry) => sum + entry.poseStabilityScore, 0) / totalEntries)
      : normalizedScore;
    const avgMovement = totalEntries > 0
      ? Math.round(entries.reduce((sum, entry) => sum + entry.movementScore, 0) / totalEntries)
      : normalizedScore;
    const { mainEmotion, emotionTop3 } = summarizeEmotions(entries);

    return {
      interview_id: interviewIdValue,
      turn_id: turnId,
      summary: {
        duration: safeDuration,
        eyeContactScore: avgEyeContact,
        poseStabilityScore: avgPose,
        movementScore: avgMovement,
        mainEmotion,
        emotionTop3,
      }
    };
  };

  const sendVideoAnalysisSummary = async (turnId: number, duration: number) => {
    if (!interviewId) return;
    const numericInterviewId = Number(interviewId);
    const payload = buildVideoSummaryPayload(turnId, numericInterviewId, duration);
    try {
      const videoAnalysisResponse = await interviewService.analyzeVideo(numericInterviewId, turnId, payload);
      if (videoAnalysisResponse?.jobId) {
        pollVideoAnalysis(turnId, videoAnalysisResponse.jobId, payload.summary);
      }
    } catch (error) {
      console.error(`[Turn ${turnId}] 영상 분석 업로드 실패:`, error);
    }
  };

  const uploadAndAnalyze = async (videoBlob: Blob, audioBlob: Blob, turnId: number, duration: number) => {
    try {
      const videoFile = new File([videoBlob], `v_${turnId}.webm`, { type: 'video/webm' });
      const audioFile = new File([audioBlob], `a_${turnId}.webm`, { type: 'audio/webm' });

      // 1. 순차 업로드 (video -> audio)
      await interviewService.uploadVideo(Number(interviewId), turnId, videoFile);
      await sendVideoAnalysisSummary(turnId, duration);
      await interviewService.uploadAudio(Number(interviewId), turnId, audioFile);
      
      // 2. 서버 파일 처리 딜레이
      await new Promise(resolve => setTimeout(resolve, 3000));

      // 3. 영상 분석 비활성화 (사용자 요청)
      
      // 4. 음성 분석 시도 및 오류 처리
      let analyzeResponse;
      try {
        analyzeResponse = await interviewService.analyzeAudio(Number(interviewId), turnId);
      } catch (audioError) {
        console.error("음성 분석 실패 (AI 서버 문제로 추정):", audioError);
        // AI 서버가 다운되었을 경우를 대비하여 흐름을 계속 진행하기 위한 대체 응답
        analyzeResponse = { 
          finished: false, 
          nextTurn: null, 
          answerText: "[음성 분석에 실패했습니다. AI 서버 상태를 확인해주세요.]" 
        };
      }
      
      // [수정] 분석 응답에 점수가 없을 경우 서버에서 턴 정보를 다시 조회하여 점수를 확보합니다.
      let finalSttScore = (analyzeResponse as any).sttScore;
      if (finalSttScore === undefined && analyzeResponse.answerText && !analyzeResponse.answerText.startsWith("[")) {
          try {
              const turnsRes = await interviewService.getInterviewTurns(Number(interviewId));
              const turnData = turnsRes.turns.find((t: any) => t.turnId === turnId);
              if (turnData && typeof turnData.sttScore === 'number') {
                  finalSttScore = turnData.sttScore;
              }
          } catch (e) {
              console.error("점수 데이터 조회 실패:", e);
          }
      }

      const { finished, nextTurn, answerText, feedbackText } = analyzeResponse;

      if (answerText) dispatch(updateAnswer({ 
        turnId: Number(turnId), 
        answerText,
        feedbackText,
        sttScore: finalSttScore
      }));

      if (finished) {
        handleFinish();
        return;
      }

      const hasNextTurn = !!nextTurn?.questionText;
      const questionCountReached = questions.length >= targetQuestionCount;

      if (!hasNextTurn && questionCountReached) {
        // 방금 분석한 답변으로 마지막 질문을 마쳤다면 finished=true여야 종료
        return;
      }

      const canFetchMain = questions.length < targetQuestionCount;

      if (!hasNextTurn && !canFetchMain) {
        // 목표 질문 수를 채웠지만 아직 분석에서 finished 신호가 없으면 종료시키지 않음
        return;
      }

      setIsTransitioning(true);
      const fadeOutPromise = new Promise(resolve => setTimeout(resolve, 500));

      let nextQ = null;

      if (hasNextTurn) {
        nextQ = { id: nextTurn.turnId, text: nextTurn.questionText, turnId: nextTurn.turnId, keywords: (nextTurn as any).keywords || [], hint: '' };
        await fadeOutPromise;
      } else {
        const [nextMain] = await Promise.all([
          interviewService.getNextQuestion(Number(interviewId)),
          fadeOutPromise
        ]);
        if (nextMain?.questionText) {
          nextQ = { id: nextMain.turnId, text: nextMain.questionText, turnId: nextMain.turnId, keywords: (nextMain as any).keywords || [], hint: '' };
        }
      }

      if (nextQ) {
        dispatch(addQuestion(nextQ));
        dispatch(nextQuestion());
        setAnswerTime(0);
        setShowHint(false);
        setIsTransitioning(false);
      } else {
        handleFinish();
        setIsTransitioning(false);
      }
    } catch (error) {
      console.error("전송 오류:", error);
      alert('답변 전송 중 오류가 발생했습니다.');
      handleFinish(); // 실패 시에도 종료 처리는 해야 함
    } finally {
      setIsRecording(false);
      setIsProcessing(false);
      setIsTransitioning(false);
      expressionHistoryRef.current = []; // 다음 질문을 위해 표정 데이터 초기화
      prevNoseRef.current = null;
    }
  };

  // ★ 답변 처리 로직 (Blob 크기 체크 추가)
  const processAndAdvance = useCallback(async (videoBlob: Blob, audioBlob: Blob, duration: number) => {
    if (audioBlob.size === 0) {
      console.error("[PracticeMode] 오디오 데이터가 비어있습니다.");
      alert("음성 녹음 데이터가 정상적으로 생성되지 않았습니다. 다시 시도해주세요.");
      setIsProcessing(false);
      return;
    }

    const videoUrl = URL.createObjectURL(videoBlob);
    const turnId = Number((currentQuestion as any)?.turnId);

    if (!interviewId || !turnId) {
      alert('세션 정보가 부족합니다.');
      setIsProcessing(false);
      return;
    }

    dispatch(saveAnswer({
      questionId: currentIndex,
      content: `[녹화 완료]`,
      duration: duration,
      videoUrl: videoUrl,
      turnId: turnId
    }));
    
    uploadAndAnalyze(videoBlob, audioBlob, turnId, duration);
  }, [currentQuestion, interviewId, currentIndex, dispatch]);

  const handleStartRecording = () => {
    if (!streamRef.current || !audioStreamRef.current) {
      alert("장비 권한을 확인해주세요.");
      return;
    }

    recordedChunksRef.current = [];
    audioChunksRef.current = [];
    setAnswerTime(0);
    expressionHistoryRef.current = [];
    prevNoseRef.current = null;

    const videoMime = MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus') ? 'video/webm;codecs=vp8,opus' : 'video/webm';
    const audioMime = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/ogg';

    const vRecorder = new MediaRecorder(streamRef.current, { mimeType: videoMime });
    const aRecorder = new MediaRecorder(audioStreamRef.current, { mimeType: audioMime });

    vRecorder.ondataavailable = (e) => { if (e.data.size > 0) recordedChunksRef.current.push(e.data); };
    aRecorder.ondataavailable = (e) => { if (e.data.size > 0) audioChunksRef.current.push(e.data); };

    mediaRecorderRef.current = vRecorder;
    audioRecorderRef.current = aRecorder;

    vRecorder.start();
    aRecorder.start();
    setIsRecording(true);
  };

  const handleStopRecording = () => {
    setIsProcessing(true);
    if (isRecording) {
      // 종료 시점 동기화를 위한 Promise 처리
      // 여기서는 간단히 stop 호출 후 onstop 이벤트에서 처리하도록 위임 (processAndAdvance 호출은 onstop에서 처리해야 함)
      // 하지만 기존 로직 복원을 위해 onstop 핸들러를 여기서 연결
      const waitForStop = () => {
        let stoppedCount = 0;
        const checkAndProcess = () => {
          stoppedCount++;
          if (stoppedCount === 2) {
             const videoMime = mediaRecorderRef.current?.mimeType || 'video/webm';
             const audioMime = audioRecorderRef.current?.mimeType || 'audio/webm';
             processAndAdvance(
              new Blob(recordedChunksRef.current, { type: videoMime }),
              new Blob(audioChunksRef.current, { type: audioMime }),
              answerTimeRef.current
            );
          }
        };
        if (mediaRecorderRef.current) mediaRecorderRef.current.onstop = checkAndProcess;
        if (audioRecorderRef.current) audioRecorderRef.current.onstop = checkAndProcess;
      };

      waitForStop();
      mediaRecorderRef.current?.stop();
      audioRecorderRef.current?.stop();
      setIsRecording(false);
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
              <h1 className="text-xl font-bold italic text-blue-500 tracking-wider">Practice Mode</h1>
              <div className="ml-4 px-3 py-1 rounded-full bg-zinc-800 text-xs text-zinc-400 font-mono">
                  Question {currentIndex + 1} / 5
              </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
                <button 
                  onClick={() => setIsVoiceDropdownOpen(!isVoiceDropdownOpen)}
                  className="p-2 hover:bg-zinc-800 border border-transparent hover:border-zinc-700 rounded-lg transition-all text-zinc-400 hover:text-white"
                  title="면접관 목소리 설정"
                >
                  <Settings className="w-5 h-5" />
                </button>
                
                {isVoiceDropdownOpen && (
                  <div className="absolute top-full right-0 mt-2 w-72 bg-zinc-900 border border-zinc-700 rounded-xl shadow-xl p-5 z-50 flex flex-col gap-5">
                    <div className="flex flex-col gap-2">
                      <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">면접관 목소리</span>
                      <select 
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                        value={selectedVoice?.name || ''}
                        onChange={(e) => {
                          const voice = voiceOptions.find(v => v.name === e.target.value);
                          if (voice) setSelectedVoice(voice);
                        }}
                      >
                        {voiceOptions.map(v => <option key={v.name} value={v.name}>{v.name} {v.type === 'google' ? '(Online)' : ''}</option>)}
                      </select>
                    </div>

                    <div className="flex flex-col gap-2 pb-2 border-b border-zinc-800">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">다대일 면접 모드</span>
                        <button 
                            onClick={() => setIsPanelMode(!isPanelMode)}
                            className={`w-10 h-5 rounded-full transition-colors relative ${isPanelMode ? 'bg-blue-500' : 'bg-zinc-700'}`}
                        >
                            <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform ${isPanelMode ? 'translate-x-5' : 'translate-x-0'}`} />
                        </button>
                      </div>
                      <p className="text-[10px] text-zinc-500 leading-tight">매 질문마다 목소리와 톤이 무작위로 변경되어 여러 면접관이 있는 듯한 효과를 줍니다.</p>
                    </div>

                    <div className="flex flex-col gap-2">
                      <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">스타일 프리셋</span>
                      <div className="grid grid-cols-4 gap-2">
                        {VOICE_PRESETS.map((preset) => (
                          <button
                            key={preset.label}
                            onClick={() => {
                              setRate(preset.rate);
                              setPitch(preset.pitch);
                            }}
                            className={`px-1 py-2 rounded-lg text-[10px] font-bold border transition-all ${
                              rate === preset.rate && pitch === preset.pitch
                                ? 'bg-blue-500/20 border-blue-500 text-blue-400'
                                : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between text-xs font-bold text-zinc-500 uppercase tracking-wider">
                        <span>말하기 속도</span>
                        <span className="text-blue-400">{rate.toFixed(1)}x</span>
                      </div>
                      <input 
                        type="range" min="0.5" max="2.0" step="0.1" 
                        value={rate} 
                        onChange={(e) => setRate(parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between text-xs font-bold text-zinc-500 uppercase tracking-wider">
                        <span>목소리 톤</span>
                        <span className="text-blue-400">{pitch.toFixed(1)}</span>
                      </div>
                      <input 
                        type="range" min="0.5" max="2.0" step="0.1" 
                        value={pitch} 
                        onChange={(e) => setPitch(parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                      />
                    </div>

                    <button 
                        onClick={handleTestVoice}
                        className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg text-xs font-bold text-blue-400 transition-colors flex items-center justify-center gap-2"
                    >
                        <Play className="w-3 h-3 fill-current" /> 테스트 듣기
                    </button>

                    <div className="text-[10px] text-zinc-500 mt-1 p-2 bg-zinc-800 rounded-lg leading-relaxed">
                      * 원하는 목소리가 없다면 PC 설정의 <strong>[언어 및 음성]</strong>에서 음성 패키지를 추가 설치해주세요.
                    </div>
                  </div>
                )}
            </div>
            <button onClick={handleExit} className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-lg text-xs font-bold transition-colors text-zinc-400 hover:text-white">
                나가기
            </button>
          </div>
      </header>

      <div className="flex-1 flex min-h-0">
          <div className="flex-1 relative bg-zinc-900 border-r border-white/5 p-6 flex flex-col justify-center">
             <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl bg-black border border-blue-900/20">
                {!stream && (
                   <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/90">
                      <p className="text-blue-400 font-bold animate-pulse">{debugMsg}</p>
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
                  <div className="absolute top-6 left-6 flex items-center gap-2 bg-black/60 backdrop-blur px-4 py-2 rounded-full border border-blue-500/50 z-10 animate-pulse">
                      <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_15px_blue]" />
                      <span className="text-xs font-bold text-white tracking-wider">REC</span>
                  </div>
                )}
             </div>
          </div>

          <div className="w-[400px] bg-[#121212] flex flex-col p-8 justify-center relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-zinc-800">
                  <div 
                    className="h-full bg-blue-600 transition-all duration-500" 
                    style={{ width: `${((currentIndex + 1) / Math.max(1, questions.length)) * 100}%` }}
                  />
              </div>

              <div className={`flex-1 flex flex-col justify-center transition-opacity duration-500 ease-in-out ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
                  <span className="text-blue-500 font-bold tracking-wider text-sm mb-4">QUESTION {currentIndex + 1}</span>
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
                      <button 
                        onClick={() => setShowHint(!showHint)}
                        className="flex items-center gap-2 text-sm font-bold text-zinc-500 hover:text-yellow-400 transition-colors mb-2"
                      >
                        <Lightbulb className={`w-4 h-4 ${showHint ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                        {showHint ? '힌트 숨기기' : '힌트 보기'}
                      </button>
                      
                      {showHint && (
                        <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-top-2">
                            {currentQuestion?.keywords && currentQuestion.keywords.length > 0 ? (
                                currentQuestion.keywords.map((k, i) => (
                                    <span key={i} className="px-3 py-1.5 bg-zinc-800 text-zinc-300 text-sm rounded-lg border border-zinc-700"># {k}</span>
                                ))
                            ) : (
                                <span className="text-zinc-600 text-xs">제공된 힌트가 없습니다.</span>
                            )}
                        </div>
                      )}
                  </div>
              </div>
          </div>
      </div>

      <div className="h-24 bg-[#1A1A1A] border-t border-white/5 flex items-center px-8 gap-8 flex-shrink-0 z-20">
          <div className="flex items-center gap-4 min-w-[140px]">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${isRecording ? 'bg-blue-500/10 border-blue-500/50 text-blue-400' : 'bg-zinc-800 border-zinc-700 text-zinc-500'}`}>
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
              {isProcessing ? (
                  <button disabled className="group flex items-center gap-3 px-10 py-4 rounded-2xl bg-zinc-800 text-zinc-400 font-bold text-lg border border-zinc-700 cursor-not-allowed">
                      <Loader className="w-6 h-6 animate-spin" />
                      제출 및 분석 중...
                  </button>
              ) : !isRecording ? (
                  <button 
                    onClick={handleStartRecording} 
                    disabled={!currentQuestion || isFetchingQuestion || !stream}
                    className="group flex items-center gap-3 px-10 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold text-lg shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                      <Play className="w-4 h-4 fill-current" /> 답변 시작하기
                  </button>
              ) : (
                  <button onClick={handleStopRecording} className="group flex items-center gap-3 px-10 py-4 rounded-2xl bg-zinc-800 text-white font-bold text-lg border border-zinc-600 hover:scale-105 active:scale-95 transition-all">
                      <Square className="w-4 h-4 fill-current text-blue-500" /> 답변 완료
                  </button>
              )}
          </div>

          <div className="w-48 flex flex-col gap-2">
               <div className="flex justify-between text-[10px] font-bold text-zinc-500">
                   <span>MIC STATUS</span>
                   <span className={isMicOn ? "text-blue-400" : "text-zinc-600"}>{isMicOn ? "ACTIVE" : "MUTED"}</span>
               </div>
               <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                   <div className="h-full bg-blue-500 transition-all duration-75" style={{ width: `${audioLevel}%` }} />
               </div>
          </div>

          <button onClick={toggleMic} className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all ${isMicOn ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-blue-900/20 border-blue-500/50 text-blue-500'}`}>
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
        theme="blue"
      />
    </div>
  );
};

export default PracticeMode;