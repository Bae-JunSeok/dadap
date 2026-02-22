# 사례 1 성능 테스트 방법 (동기 vs 비동기, 현 코드 기준)

목표: 영상 분석 요청의 동기 처리와 비동기 처리 성능을 동일 시나리오로 비교한다.

이 문서는 현재 코드 흐름을 반영한다.
- `InterviewVideoAnalysisService.submitVideoAnalysis(...)`에서 Job 저장 후 동기/비동기 분기
- 비동기 모드: `VideoAnalysisRequestedEvent` -> `VideoAnalysisRequestedListener(AFTER_COMMIT)` -> `VideoAnalysisWorker.runVideoAnalysisAsync`
- 상태/결과 조회: `/api/interviews/{interviewId}/turns/{turnId}/video-analysis`
- Job 직접 조회: `/api/analysis-jobs/{jobId}`

---

## 1) 테스트 설계 기준

### 목표 지표
- API 응답 체감: `video_submit_ms`
- 전체 처리 시간: `video_total_ms`
- 에러율: `http_req_failed`
- 분포 지표: `http_req_duration` p95

### 부하 수준 결정 근거
- 영상 분석은 외부 AI 호출을 포함해 장시간 작업으로 분류된다.
- 동기 모드는 웹 스레드가 작업을 대기하므로, 동시 요청이 늘면 지연과 실패가 증가한다.
- 비동기 모드는 빠른 접수와 워커 처리 분리의 효과가 나타나야 한다.
- 워커 스레드 풀은 `core=4, max=8`이므로, 동시 요청이 20 이상이면 큐 대기가 발생할 가능성이 높다.

### 결과가 유의미해지는 조건
- AI 서버에 최소 1~3초 이상의 응답 지연이 존재할 것
- 동기/비동기 테스트 모두 동일한 조건으로 실행할 것
- 동일한 데이터셋과 동일한 인터뷰 생성 전략을 적용할 것

---

## 2) 준비 사항
1. 서버 구동
2. `AUTH_TOKEN` 확보
3. 테스트 환경 고정(DB 스냅샷, 워커 수, AI 서버 응답 특성)
4. 동기/비동기 비교 시 동일한 조건 유지
   - 동일한 VU/ITERATIONS
   - 동일한 인터뷰/턴 생성 전략
   - 동일한 AI 서버(실호출 vs mock)

---

## 3) 필요한 환경 변수
- `BASE_URL` 예: `http://localhost:8080`
- `AUTH_TOKEN` 예: `eyJ...` (Bearer 접두어 없이)
- `INTERVIEW_ID` (선택, 없으면 스크립트가 생성)
- `INTERVIEW_TYPE` 기본값 `CS`
- `CATEGORY_ID` (CS일 때 필수)
- `PORTFOLIO_ID` (PORTFOLIO일 때 필수)
- `TARGET_QUESTION_COUNT` 기본값 `5`

## 4) 선택 환경 변수
- `VUS` 기본값 `1`
- `ITERATIONS` 기본값 `1`
- `VIDEO_POLL_INTERVAL_MS` 기본값 `1000`
- `VIDEO_POLL_TIMEOUT_MS` 기본값 `60000`
- `TURN_ID` 고정 사용 시에만 설정
- `USE_FIXED_TURN` 기본값 `false`

---

## 5) 실행 방법

### 5-1) 동기 모드 테스트
서버 설정 `app.video-analysis.mode=sync`

```powershell
$env:BASE_URL="http://localhost:8080"
$env:AUTH_TOKEN="YOUR_TOKEN"
$env:INTERVIEW_TYPE="CS"
$env:CATEGORY_ID="1"
$env:VUS="20"
$env:ITERATIONS="20"
$env:VIDEO_POLL_TIMEOUT_MS="180000"

k6 run perf/k6/video-async-compare.js --summary-export perf/k6/results-sync.json
```

### 5-2) 비동기 모드 테스트
서버 설정 `app.video-analysis.mode=async`

```powershell
$env:BASE_URL="http://localhost:8080"
$env:AUTH_TOKEN="YOUR_TOKEN"
$env:INTERVIEW_TYPE="CS"
$env:CATEGORY_ID="1"
$env:VUS="20"
$env:ITERATIONS="20"
$env:VIDEO_POLL_TIMEOUT_MS="180000"

k6 run perf/k6/video-async-compare.js --summary-export perf/k6/results-async.json
```

### 5-3) 오디오/비디오 업로드 포함 테스트(현 코드 기준)
실제 업로드 + 오디오 분석 + 비디오 분석까지 포함하려면 아래 스크립트를 사용한다.

```powershell
$env:BASE_URL="http://localhost:8080"
$env:AUTH_TOKEN="YOUR_TOKEN"
$env:INTERVIEW_TYPE="CS"
$env:CATEGORY_ID="1"
$env:AUDIO_PATH="C:\\path\\to\\audio.webm"
$env:VIDEO_PATH="C:\\path\\to\\video.webm"
$env:VUS="20"
$env:ITERATIONS="20"
$env:VIDEO_POLL_TIMEOUT_MS="180000"

k6 run perf/k6/video-audio-compare.js --summary-export perf/k6/results-audio-video.json
```

### 5-4) 고정 턴 사용(선택)
매 iteration마다 새 turn을 생성하지 않고, 고정 `TURN_ID`를 쓰려면 아래를 추가한다.

```powershell
$env:TURN_ID="123"
$env:USE_FIXED_TURN="true"
```

---

## 6) 비교 지표(필수)
- `video_submit_ms`: submit API 응답 지연(동기/비동기 체감 차이)
- `video_total_ms`: 제출부터 완료까지 총 소요 시간(큐 대기 + 처리)
- `http_req_failed`: 에러율
- `http_req_duration`: 전체 HTTP 지연 분포

### 권장 추가 지표(실무 기준)
- Job 상태 전이 시간: `QUEUED -> RUNNING`, `RUNNING -> DONE/FAILED`
- Job 실패율 / 실패 사유 분포
- 워커 처리량(초당 처리 Job 수)
- DB 쿼리/락 대기(비동기 전환 시 병목 여부)

---

## 7) 해석 가이드(실무 기준)
1. `video_submit_ms`는 비동기에서 유의미하게 낮아야 한다.
2. `video_total_ms`는 SLO를 충족해야 한다. (SLO 예: p95 < 1500ms)
3. 에러율이 증가한다면 워커 처리량 부족 또는 AI 서버 지연을 의심한다.
4. `QUEUED` 대기시간이 길면 비동기 구조라도 사용자 체감이 악화된다.

---

## 8) 결과가 의미 없을 때의 대처
- 동기/비동기 차이가 거의 없다면
  - AI 서버 응답이 너무 빠르거나
  - 부하가 부족한 것이다.
- 해결책
  - VUS를 40~60으로 올린다.
  - AI 서버 응답 지연을 의도적으로 늘린다.

---

## 9) 실무 적용 시 체크리스트(필수)
- [ ] 동기/비동기 비교 시 AI 서버 응답 특성(실호출/Mock) 고정
- [ ] 워커 스레드 풀 크기(`analysisTaskExecutor`)와 DB 커넥션 풀 크기 명시
- [ ] Job 상태 전이 시간이 수집 가능한지 확인(`/api/analysis-jobs/{jobId}` 활용)
- [ ] 동일 데이터셋/동일 인터뷰 생성 전략 유지
