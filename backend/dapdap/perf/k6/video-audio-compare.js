import http from "k6/http";
import { check, sleep, fail } from "k6";
import { Trend } from "k6/metrics";

const BASE_URL = __ENV.BASE_URL || "http://localhost:8080";
const AUTH_TOKEN = (__ENV.AUTH_TOKEN || "").replace(/\s+/g, "");
const INTERVIEW_ID = __ENV.INTERVIEW_ID;

const INTERVIEW_TYPE = __ENV.INTERVIEW_TYPE || "CS";
const RUN_MODE = __ENV.RUN_MODE || "PRACTICE";
const CATEGORY_ID = __ENV.CATEGORY_ID;
const PORTFOLIO_ID = __ENV.PORTFOLIO_ID;
const TARGET_QUESTION_COUNT = parseInt(__ENV.TARGET_QUESTION_COUNT || "5", 10);

const AUDIO_PATH = __ENV.AUDIO_PATH;
const VIDEO_PATH = __ENV.VIDEO_PATH;
const USE_FIXED_TURN = (__ENV.USE_FIXED_TURN || "false").toLowerCase() === "true";

// 파일 오픈 시 에러 방지
let audioBytes = null;
let videoBytes = null;
try {
  audioBytes = AUDIO_PATH ? open(AUDIO_PATH, "b") : null;
  videoBytes = VIDEO_PATH ? open(VIDEO_PATH, "b") : null;
} catch (e) {
  console.error("Failed to open media files. Check paths.");
}

const VIDEO_POLL_INTERVAL_MS = parseInt(__ENV.VIDEO_POLL_INTERVAL_MS || "1000", 10);
const VIDEO_POLL_TIMEOUT_MS = parseInt(__ENV.VIDEO_POLL_TIMEOUT_MS || "60000", 10);

// Metrics
const videoSubmitMs = new Trend("video_submit_ms");
const videoTotalMs = new Trend("video_total_ms");
const audioAnalyzeMs = new Trend("audio_analyze_ms");
const uploadLatency = new Trend("upload_latency_ms");

export const options = {
  vus: parseInt(__ENV.VUS || "1", 10),
  iterations: parseInt(__ENV.ITERATIONS || "1", 10),
};

function authHeaders(isMultipart = false) {
  const headers = { "Authorization": `Bearer ${AUTH_TOKEN}` };
  if (!isMultipart) headers["Content-Type"] = "application/json";
  return headers;
}

function createInterview() {
  const url = `${BASE_URL}/api/interviews`;
  const payload = {
    interviewType: INTERVIEW_TYPE,
    runMode: RUN_MODE,
    targetQuestionCount: TARGET_QUESTION_COUNT,
  };
  if (INTERVIEW_TYPE === "CS") {
    if (!CATEGORY_ID) fail("CATEGORY_ID is required for CS");
    payload.categoryId = parseInt(CATEGORY_ID, 10);
  } else {
    if (!PORTFOLIO_ID) fail("PORTFOLIO_ID is required for Portfolio");
    payload.portfolioId = parseInt(PORTFOLIO_ID, 10);
  }

  const res = http.post(url, JSON.stringify(payload), { headers: authHeaders() });
  if (check(res, { "interview created": (r) => r.status === 201 || r.status === 200 })) {
    return res.json().data.interviewId;
  }
  fail(`Interview creation failed: ${res.status}`);
}

function getNextTurnId(interviewId) {
  const url = `${BASE_URL}/api/interviews/${interviewId}/next-question`;
  const res = http.post(url, null, { headers: authHeaders() });
  if (check(res, { "turn created": (r) => r.status === 200 })) {
    return res.json().data.turnId;
  }
  fail(`Next question failed: ${res.status}`);
}

function uploadMedia(interviewId, turnId, type) {
  const isAudio = type === "audio";
  const fieldName = isAudio ? "audioFile" : "videoFile";
  const fileBytes = isAudio ? audioBytes : videoBytes;
  const fileName = isAudio ? "test_audio.webm" : "test_video.webm";
  const endpoint = isAudio ? "upload-audio" : "upload-video";
  
  const url = `${BASE_URL}/api/interviews/${interviewId}/turns/${turnId}/${endpoint}`;
  
  if (!fileBytes) fail(`No file bytes for ${type}`);

  const data = {
    [fieldName]: http.file(fileBytes, fileName),
  };

  const startTime = Date.now();
  const res = http.post(url, data, { headers: authHeaders(true) });
  uploadLatency.add(Date.now() - startTime);

  check(res, {
    [`${type} upload success`]: (r) => r.status === 200,
  });

  if (res.status !== 200) {
    console.error(`${type} upload failed: ${res.status} ${res.body}`);
    return false;
  }
  return true;
}

function analyzeAudio(interviewId, turnId) {
  const url = `${BASE_URL}/api/interviews/${interviewId}/turns/${turnId}/analyze-audio`;
  const startTime = Date.now();
  const res = http.post(url, null, { headers: authHeaders() });
  
  audioAnalyzeMs.add(Date.now() - startTime);
  check(res, { "audio analysis triggered": (r) => r.status === 200 });
}

function submitVideoAnalysis(interviewId, turnId) {
  const url = `${BASE_URL}/api/interviews/${interviewId}/turns/${turnId}/video-analysis`;
  const payload = {
    interview_id: interviewId,
    turn_id: turnId,
    summary: { duration: 30, eyeContactScore: 70, poseStabilityScore: 80, movementScore: 60, mainEmotion: "neutral", emotionTop3: [] }
  };

  const startTime = Date.now();
  const res = http.post(url, JSON.stringify(payload), { headers: authHeaders() });
  videoSubmitMs.add(Date.now() - startTime);

  check(res, { "video analysis submitted": (r) => r.status === 202 || r.status === 200 });
}

function pollVideoResult(interviewId, turnId) {
  const url = `${BASE_URL}/api/interviews/${interviewId}/turns/${turnId}/video-analysis`;
  const startPolling = Date.now();

  while (Date.now() - startPolling < VIDEO_POLL_TIMEOUT_MS) {
    const res = http.get(url, { headers: authHeaders() });
    if (res.status === 200) {
      const status = res.json().data.status;
      if (status === "DONE") return true;
      if (status === "FAILED") return false;
    }
    sleep(VIDEO_POLL_INTERVAL_MS / 1000);
  }
  return false;
}

export default function () {
  if (!AUDIO_PATH || !VIDEO_PATH) fail("Media paths are required");

  // VU별 독립 세션
  const interviewId = INTERVIEW_ID || createInterview();
  const turnId = getNextTurnId(interviewId);

  // 1. Audio Upload & Analysis
  if (uploadMedia(interviewId, turnId, "audio")) {
    analyzeAudio(interviewId, turnId);
  }

  // 2. Video Upload & Analysis
  if (uploadMedia(interviewId, turnId, "video")) {
    const submitStart = Date.now();
    submitVideoAnalysis(interviewId, turnId);
    
    const isDone = pollVideoResult(interviewId, turnId);
    videoTotalMs.add(Date.now() - submitStart);

    check(isDone, { "video analysis workflow complete": (d) => d === true });
  }

  sleep(1);
}
