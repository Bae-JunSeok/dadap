import http from "k6/http";
import { check, sleep, fail } from "k6";
import { Trend } from "k6/metrics";

const BASE_URL = __ENV.BASE_URL || "http://localhost:8080";
const AUTH_TOKEN = (__ENV.AUTH_TOKEN || "").replace(/\s+/g, "");
const INTERVIEW_ID = __ENV.INTERVIEW_ID;
const TURN_ID = __ENV.TURN_ID;
const USE_FIXED_TURN = (__ENV.USE_FIXED_TURN || "false").toLowerCase() === "true";

const INTERVIEW_TYPE = __ENV.INTERVIEW_TYPE || "CS";
const RUN_MODE = __ENV.RUN_MODE || "PRACTICE";
const CATEGORY_ID = __ENV.CATEGORY_ID;
const PORTFOLIO_ID = __ENV.PORTFOLIO_ID;
const TARGET_QUESTION_COUNT = parseInt(__ENV.TARGET_QUESTION_COUNT || "5", 10);

const VIDEO_POLL_INTERVAL_MS = parseInt(__ENV.VIDEO_POLL_INTERVAL_MS || "1000", 10);
const VIDEO_POLL_TIMEOUT_MS = parseInt(__ENV.VIDEO_POLL_TIMEOUT_MS || "60000", 10);

// Custom Metrics
const videoSubmitMs = new Trend("video_submit_ms");
const videoTotalMs = new Trend("video_total_ms");
const apiLatency = new Trend("api_latency_ms");

export const options = {
  vus: parseInt(__ENV.VUS || "1", 10),
  iterations: parseInt(__ENV.ITERATIONS || "1", 10),
  thresholds: {
    http_req_failed: ['rate<0.01'], // 에러율 1% 미만 유지
  },
};

function authHeaders() {
  return { 
    "Authorization": `Bearer ${AUTH_TOKEN}`,
    "Content-Type": "application/json"
  };
}

function createInterview() {
  const url = `${BASE_URL}/api/interviews`;
  const payload = {
    interviewType: INTERVIEW_TYPE,
    runMode: RUN_MODE,
    targetQuestionCount: TARGET_QUESTION_COUNT,
  };

  if (INTERVIEW_TYPE === "CS") {
    if (!CATEGORY_ID) fail("CATEGORY_ID is required for CS interview.");
    payload.categoryId = parseInt(CATEGORY_ID, 10);
  } else {
    if (!PORTFOLIO_ID) fail("PORTFOLIO_ID is required for PORTFOLIO interview.");
    payload.portfolioId = parseInt(PORTFOLIO_ID, 10);
  }

  const res = http.post(url, JSON.stringify(payload), { headers: authHeaders() });
  
  if (check(res, { "create interview status is 201": (r) => r.status === 201 || r.status === 200 })) {
    return res.json().data.interviewId;
  }
  console.error(`Create interview failed: ${res.status} ${res.body}`);
  fail("Failed to create interview session");
}

function getNextTurnId(interviewId) {
  const url = `${BASE_URL}/api/interviews/${interviewId}/next-question`;
  const res = http.post(url, null, { headers: authHeaders() });
  
  if (check(res, { "next question status is 200": (r) => r.status === 200 })) {
    const turnId = res.json().data.turnId;
    if (!turnId) fail("No more questions available or turnId is null");
    return turnId;
  }
  console.error(`Next question failed: ${res.status} ${res.body}`);
  fail("Failed to get next turnId");
}

function submitVideoAnalysis(interviewId, turnId) {
  const url = `${BASE_URL}/api/interviews/${interviewId}/turns/${turnId}/video-analysis`;
  const payload = {
    interview_id: interviewId,
    turn_id: turnId,
    summary: {
      duration: 30,
      eyeContactScore: 75,
      poseStabilityScore: 80,
      movementScore: 70,
      mainEmotion: "happy",
      emotionTop3: [
        { emotion: "happy", percent: 60 },
        { emotion: "neutral", percent: 30 },
        { emotion: "surprised", percent: 10 }
      ]
    }
  };

  const startTime = Date.now();
  const res = http.post(url, JSON.stringify(payload), { headers: authHeaders() });
  const duration = Date.now() - startTime;
  
  videoSubmitMs.add(duration);
  apiLatency.add(res.timings.duration);

  check(res, {
    "video analysis submitted": (r) => r.status === 202 || r.status === 200,
  });

  if (res.status >= 400) {
    console.error(`Submit video analysis failed: ${res.status} ${res.body}`);
  }
  return res;
}

function pollAnalysisStatus(interviewId, turnId) {
  const url = `${BASE_URL}/api/interviews/${interviewId}/turns/${turnId}/video-analysis`;
  const startPolling = Date.now();

  while (Date.now() - startPolling < VIDEO_POLL_TIMEOUT_MS) {
    const res = http.get(url, { headers: authHeaders() });
    
    if (res.status === 200) {
      const status = res.json().data.status;
      if (status === "DONE") return true;
      if (status === "FAILED") return false;
    } else {
      console.warn(`Polling status error: ${res.status}`);
    }
    
    sleep(VIDEO_POLL_INTERVAL_MS / 1000);
  }
  return false;
}

export default function () {
  if (!AUTH_TOKEN) fail("AUTH_TOKEN is mandatory");

  // VU별 독립적인 인터뷰 생성 (포트폴리오 요구사항 반영)
  const interviewId = INTERVIEW_ID || createInterview();
  const turnId = (USE_FIXED_TURN && TURN_ID) ? TURN_ID : getNextTurnId(interviewId);

  const workflowStart = Date.now();

  // 비동기/동기 비교의 핵심 지점
  submitVideoAnalysis(interviewId, turnId);

  const isCompleted = pollAnalysisStatus(interviewId, turnId);
  
  videoTotalMs.add(Date.now() - workflowStart);

  check(isCompleted, {
    "analysis workflow finished successfully": (val) => val === true,
  });

  // Iteration 간 간격을 두어 서버 부하 조절 (실무 환경 모사)
  sleep(1);
}
