import http from "k6/http";
import { check, sleep } from "k6";
import { Trend } from "k6/metrics";

const BASE_URL = __ENV.BASE_URL || "http://localhost:8080";
const AUTH_TOKEN = (__ENV.AUTH_TOKEN || "").replace(/\s+/g, "");
const INTERVIEW_ID = __ENV.INTERVIEW_ID;
const TURN_ID = __ENV.TURN_ID;

const AUDIO_PATH = __ENV.AUDIO_PATH;
const VIDEO_PATH = __ENV.VIDEO_PATH;

const audioBytes = AUDIO_PATH ? open(AUDIO_PATH, "b") : null;
const videoBytes = VIDEO_PATH ? open(VIDEO_PATH, "b") : null;

const VIDEO_POLL_INTERVAL_MS = parseInt(__ENV.VIDEO_POLL_INTERVAL_MS || "1000", 10);
const VIDEO_POLL_TIMEOUT_MS = parseInt(__ENV.VIDEO_POLL_TIMEOUT_MS || "60000", 10);

const videoSubmitMs = new Trend("video_submit_ms");
const videoTotalMs = new Trend("video_total_ms");
const audioAnalyzeMs = new Trend("audio_analyze_ms");

export const options = {
  vus: parseInt(__ENV.VUS || "1", 10),
  iterations: parseInt(__ENV.ITERATIONS || "1", 10),
};

function authHeaders() {
  if (!AUTH_TOKEN) return {};
  return { Authorization: `Bearer ${AUTH_TOKEN}` };
}

function uploadFile(path, fieldName, url) {
  const fileBytes = fieldName === "audioFile" ? audioBytes : videoBytes;
  if (!fileBytes) {
    throw new Error(`Missing file bytes for ${fieldName}. Check AUDIO_PATH/VIDEO_PATH.`);
  }
  const data = {};
  data[fieldName] = http.file(fileBytes, path);

  const res = http.post(url, data, {
    headers: {
      ...authHeaders(),
    },
  });

  check(res, {
    "upload ok": (r) => r.status === 200,
  });

  return res;
}

function analyzeAudio() {
  const url = `${BASE_URL}/api/interviews/${INTERVIEW_ID}/turns/${TURN_ID}/analyze-audio`;
  const res = http.post(url, null, { headers: authHeaders() });
  audioAnalyzeMs.add(res.timings.duration);
  check(res, {
    "analyze-audio ok": (r) => r.status === 200,
  });
}

function submitVideoAnalysis() {
  const url = `${BASE_URL}/api/interviews/${INTERVIEW_ID}/turns/${TURN_ID}/video-analysis`;
  const payload = {
    summary: {
      duration: 30,
      eyeContactScore: 70,
      poseStabilityScore: 65,
      movementScore: 60,
      mainEmotion: "neutral",
      emotionTop3: [
        { emotion: "neutral", percent: 55 },
        { emotion: "happy", percent: 25 },
        { emotion: "surprised", percent: 20 },
      ],
    },
  };

  const res = http.post(url, JSON.stringify(payload), {
    headers: {
      ...authHeaders(),
      "Content-Type": "application/json",
    },
  });

  videoSubmitMs.add(res.timings.duration);
  check(res, {
    "video-analysis accepted": (r) => r.status === 202 || r.status === 200,
  });

  return res;
}

function pollVideoResult() {
  const url = `${BASE_URL}/api/interviews/${INTERVIEW_ID}/turns/${TURN_ID}/video-analysis`;
  const start = Date.now();

  while (Date.now() - start < VIDEO_POLL_TIMEOUT_MS) {
    const res = http.get(url, { headers: authHeaders() });
    if (res.status === 200) {
      try {
        const body = res.json();
        if (body && body.data && body.data.status === "DONE") {
          return true;
        }
        if (body && body.data && body.data.status === "FAILED") {
          return false;
        }
      } catch (e) {
        // ignore JSON parse errors in polling
      }
    }
    sleep(VIDEO_POLL_INTERVAL_MS / 1000);
  }
  return false;
}

export default function () {
  if (!INTERVIEW_ID || !TURN_ID) {
    throw new Error("INTERVIEW_ID and TURN_ID are required.");
  }
  if (!AUDIO_PATH || !VIDEO_PATH) {
    throw new Error("AUDIO_PATH and VIDEO_PATH are required.");
  }

  // 1) upload audio -> analyze audio (sync)
  uploadFile(AUDIO_PATH, "audioFile",
    `${BASE_URL}/api/interviews/${INTERVIEW_ID}/turns/${TURN_ID}/upload-audio`);
  analyzeAudio();

  // 2) upload video -> submit analysis (sync or async mode depends on server flag)
  uploadFile(VIDEO_PATH, "videoFile",
    `${BASE_URL}/api/interviews/${INTERVIEW_ID}/turns/${TURN_ID}/upload-video`);

  const submitStart = Date.now();
  submitVideoAnalysis();

  const done = pollVideoResult();
  const totalMs = Date.now() - submitStart;
  videoTotalMs.add(totalMs);

  check(done, {
    "video analysis completed": (v) => v === true,
  });
}
