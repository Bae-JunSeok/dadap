import http from "k6/http";
import { check, sleep } from "k6";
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

let currentInterviewId = INTERVIEW_ID || null;
let currentTurnId = TURN_ID || null;

function authHeaders() {
  if (!AUTH_TOKEN) return {};
  return { Authorization: `Bearer ${AUTH_TOKEN}` };
}

function createInterview() {
  const url = `${BASE_URL}/api/interviews`;
  const payload = {
    interviewType: INTERVIEW_TYPE,
    runMode: RUN_MODE,
    targetQuestionCount: TARGET_QUESTION_COUNT,
  };
  if (INTERVIEW_TYPE === "CS") {
    if (!CATEGORY_ID) {
      throw new Error("CATEGORY_ID is required for CS interview.");
    }
    payload.categoryId = parseInt(CATEGORY_ID, 10);
  } else {
    if (!PORTFOLIO_ID) {
      throw new Error("PORTFOLIO_ID is required for PORTFOLIO interview.");
    }
    payload.portfolioId = parseInt(PORTFOLIO_ID, 10);
  }

  const res = http.post(url, JSON.stringify(payload), {
    headers: {
      ...authHeaders(),
      "Content-Type": "application/json",
    },
  });

  if (res.status !== 201 && res.status !== 200) {
    console.log(`create interview failed: ${url} status=${res.status} body=${res.body}`);
    return null;
  }

  const body = res.json();
  return body && body.data ? body.data.interviewId : null;
}

function nextQuestion(interviewId) {
  const url = `${BASE_URL}/api/interviews/${interviewId}/next-question`;
  const res = http.post(url, null, { headers: authHeaders() });
  if (res.status !== 200) {
    console.log(`next-question failed: ${url} status=${res.status} body=${res.body}`);
    return null;
  }
  const body = res.json();
  return body && body.data ? body.data.turnId : null;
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

  if (res.status !== 200) {
    console.log(`upload failed: ${url} status=${res.status} body=${res.body}`);
  }
  check(res, {
    "upload ok": (r) => r.status === 200,
  });

  return res;
}

function analyzeAudioForTurn(interviewId, turnId) {
  const url = `${BASE_URL}/api/interviews/${interviewId}/turns/${turnId}/analyze-audio`;
  const res = http.post(url, null, { headers: authHeaders() });
  if (res.status !== 200) {
    console.log(`analyze-audio failed: ${url} status=${res.status} body=${res.body}`);
  }
  audioAnalyzeMs.add(res.timings.duration);
  check(res, {
    "analyze-audio ok": (r) => r.status === 200,
  });
}

function submitVideoAnalysisForTurn(interviewId, turnId) {
  const url = `${BASE_URL}/api/interviews/${interviewId}/turns/${turnId}/video-analysis`;
  const payload = {
    interview_id: interviewId,
    turn_id: turnId,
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

  if (res.status !== 202 && res.status !== 200) {
    console.log(`video-analysis failed: ${url} status=${res.status} body=${res.body}`);
  }
  videoSubmitMs.add(res.timings.duration);
  check(res, {
    "video-analysis accepted": (r) => r.status === 202 || r.status === 200,
  });

  return res;
}

function pollVideoResult(interviewId, turnId) {
  const url = `${BASE_URL}/api/interviews/${interviewId}/turns/${turnId}/video-analysis`;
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
    } else {
      console.log(`video-analysis poll failed: ${url} status=${res.status} body=${res.body}`);
    }
    sleep(VIDEO_POLL_INTERVAL_MS / 1000);
  }
  return false;
}

export default function () {
  if (!AUDIO_PATH || !VIDEO_PATH) {
    throw new Error("AUDIO_PATH and VIDEO_PATH are required.");
  }

  if (!currentInterviewId) {
    currentInterviewId = createInterview();
    if (!currentInterviewId) {
      throw new Error("Failed to create interview.");
    }
  }

  if (!currentTurnId) {
    currentTurnId = nextQuestion(currentInterviewId);
    if (!currentTurnId) {
      currentInterviewId = createInterview();
      if (!currentInterviewId) {
        throw new Error("Failed to create interview after next-question returned null.");
      }
      currentTurnId = nextQuestion(currentInterviewId);
      if (!currentTurnId) {
        throw new Error("Failed to obtain turnId from next-question.");
      }
    }
  }

  if (!USE_FIXED_TURN) {
    currentTurnId = nextQuestion(currentInterviewId);
    if (!currentTurnId) {
      currentInterviewId = createInterview();
      if (!currentInterviewId) {
        throw new Error("Failed to create interview after next-question returned null.");
      }
      currentTurnId = nextQuestion(currentInterviewId);
      if (!currentTurnId) {
        throw new Error("Failed to obtain turnId from next-question.");
      }
    }
  }

  // 1) upload audio -> analyze audio (sync)
  uploadFile(AUDIO_PATH, "audioFile",
    `${BASE_URL}/api/interviews/${currentInterviewId}/turns/${currentTurnId}/upload-audio`);
  analyzeAudioForTurn(currentInterviewId, currentTurnId);

  // 2) upload video -> submit analysis (sync or async mode depends on server flag)
  uploadFile(VIDEO_PATH, "videoFile",
    `${BASE_URL}/api/interviews/${currentInterviewId}/turns/${currentTurnId}/upload-video`);

  const submitStart = Date.now();
  submitVideoAnalysisForTurn(currentInterviewId, currentTurnId);

  const done = pollVideoResult(currentInterviewId, currentTurnId);
  const totalMs = Date.now() - submitStart;
  videoTotalMs.add(totalMs);

  check(done, {
    "video analysis completed": (v) => v === true,
  });
}
