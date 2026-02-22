# 사례 1 성능 테스트 방법 (동기 vs 비동기)

목표: 영상 분석 요청의 동기 처리와 비동기 처리 성능을 같은 시나리오로 비교한다.

## 준비 사항
1. 서버가 구동 중이어야 한다.
2. `AUTH_TOKEN`이 필요하다.
3. 기존 `INTERVIEW_ID`와 `TURN_ID`를 사용하거나, 스크립트가 인터뷰를 생성하도록 `INTERVIEW_TYPE`과 `CATEGORY_ID` 또는 `PORTFOLIO_ID`를 제공한다.

## 필요한 환경 변수
- `BASE_URL` 예: `http://localhost:8080`
- `AUTH_TOKEN` 예: `eyJ...` (Bearer 접두어 없이)
- `INTERVIEW_ID` 선택 (없으면 스크립트가 생성)
- `INTERVIEW_TYPE` 기본값 `CS`
- `CATEGORY_ID` (CS일 때 필수)
- `PORTFOLIO_ID` (PORTFOLIO일 때 필수)
- `TARGET_QUESTION_COUNT` 기본값 `5`
 - 오디오/비디오 파일은 `perf/k6/video-audio-compare.js` 실행 시 필수

## 선택 환경 변수
- `VUS` 기본값 `1`
- `ITERATIONS` 기본값 `1`
- `VIDEO_POLL_INTERVAL_MS` 기본값 `1000`
- `VIDEO_POLL_TIMEOUT_MS` 기본값 `60000`
- `TURN_ID` 고정 사용 시에만 설정
- `USE_FIXED_TURN` 기본값 `false` (true면 TURN_ID 고정 사용)

## 실행 방법

### 1) 동기 모드 테스트
서버 설정에서 `app.video-analysis.mode=sync`로 변경한 뒤 실행한다.

```powershell
$env:BASE_URL="http://localhost:8080"
$env:AUTH_TOKEN="YOUR_TOKEN"
$env:INTERVIEW_TYPE="CS"
$env:CATEGORY_ID="1"
$env:VUS="5"
$env:ITERATIONS="20"

k6 run perf/k6/video-async-compare.js --summary-export perf/k6/results-sync.json
```

### 2) 비동기 모드 테스트
서버 설정에서 `app.video-analysis.mode=async`로 변경한 뒤 동일 조건으로 실행한다.

```powershell
$env:BASE_URL="http://localhost:8080"
$env:AUTH_TOKEN="YOUR_TOKEN"
$env:INTERVIEW_TYPE="CS"
$env:CATEGORY_ID="1"
$env:VUS="5"
$env:ITERATIONS="20"

k6 run perf/k6/video-async-compare.js --summary-export perf/k6/results-async.json
```

### 3) 오디오 분석 포함 테스트
오디오 업로드와 분석까지 포함하려면 아래 스크립트를 사용한다. 이 경우 `AUDIO_PATH`와 `VIDEO_PATH`가 필수다.

```powershell
$env:BASE_URL="http://localhost:8080"
$env:AUTH_TOKEN="YOUR_TOKEN"
$env:INTERVIEW_TYPE="CS"
$env:CATEGORY_ID="1"
$env:AUDIO_PATH="C:\\path\\to\\audio.webm"
$env:VIDEO_PATH="C:\\path\\to\\video.webm"
$env:VUS="5"
$env:ITERATIONS="20"

k6 run perf/k6/video-audio-compare.js --summary-export perf/k6/results-audio-video.json
```

### 4) 고정 턴 사용(선택)
매 iteration마다 새 turn을 생성하지 않고, 고정된 `TURN_ID`를 쓰려면 다음을 추가한다.

```powershell
$env:TURN_ID="123"
$env:USE_FIXED_TURN="true"
```

## 비교 지표
- `video_submit_ms` 동기/비동기 API 응답 지연 비교
- `video_total_ms` 제출부터 완료까지 총 소요 시간 비교
- `http_req_failed` 에러율 비교
- `http_req_duration` 전체 HTTP 지연 분포 참고

## 해석 가이드
1. `video_submit_ms`는 비동기에서 유의미하게 낮아야 한다.
2. `video_total_ms`는 비동기에서 SLO를 충족해야 한다.
3. 에러율이 증가한다면 비동기 워커 처리량 또는 외부 AI 지연을 의심한다.

## 영상 파일 필요 여부
- 이 스크립트는 **영상 업로드 없이** `video-analysis` 요청만 수행한다.
- 실제 업로드까지 포함한 테스트를 원하면 `perf/k6/video-audio-compare.js`를 사용하고,
  `AUDIO_PATH`/`VIDEO_PATH`를 제공해야 한다.
