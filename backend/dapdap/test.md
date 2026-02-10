# 성능 테스트 가이드 (영상/음성 동기·비동기 비교)

이 문서는 **현재 프로젝트**에서 영상/음성 분석의 **동기/비동기 처리 성능 비교 테스트**를
직접 실행할 수 있도록 단계별로 정리한 가이드입니다.

---

## 1. 개요

### 비교 대상
- **Sync 모드**: 영상 분석을 요청 스레드에서 즉시 처리하고 완료 결과까지 응답
- **Async 모드**: 영상 분석은 202 응답 후 백그라운드 워커에서 처리

### 공통 조건
- 같은 인터뷰/턴
- 같은 오디오/비디오 파일
- 같은 API 시나리오

---

## 2. 준비물

필수 준비물:
- `interviewId` / `turnId` (상태: `IN_PROGRESS`)
- 인증 토큰 (`Bearer` 접두어 없이 순수 토큰 값)
- 테스트용 오디오/비디오 파일 (`.webm` 권장)
- `k6` 설치

---

## 3. 서버 설정

### 3.1 플래그 설정 (동기/비동기 전환)

**방법 A: application.properties 수정**
```
app.video-analysis.mode=sync
```
또는
```
app.video-analysis.mode=async
```

**방법 B: 환경 변수 주입 (추천)**
- `APP_VIDEO_ANALYSIS_MODE=sync`
- `APP_VIDEO_ANALYSIS_MODE=async`

설정 후 서버 재시작 필요

---

## 4. 테스트 실행 준비

PowerShell에서 아래 환경 변수 세팅:

```powershell
$env:BASE_URL="http://localhost:8080"   # 배포 환경이면 배포 URL
$env:AUTH_TOKEN="YOUR_TOKEN_HERE"       # 여기에 실제 토큰 붙여넣기
$env:AUDIO_PATH="C:\path\to\audio.webm"
$env:VIDEO_PATH="C:\path\to\video.webm"
$env:VUS="1"
$env:ITERATIONS="5"

# 자동 면접/턴 생성용 설정 (필수)
$env:INTERVIEW_TYPE="CS"          # 또는 PORTFOLIO
$env:RUN_MODE="PRACTICE"          # 또는 REAL
$env:CATEGORY_ID="1"              # CS 면접일 때 필수
# PORTFOLIO 면접이면 대신 PORTFOLIO_ID 사용:
# $env:PORTFOLIO_ID="10"

$env:TARGET_QUESTION_COUNT="5"    # 기본 5
```

---

## 5. Sync 모드 테스트

### 5.1 서버를 Sync 모드로 실행
- `app.video-analysis.mode=sync` 설정

### 5.2 테스트 실행
```powershell
k6 run perf/k6/video-audio-compare.js
```

### 5.3 결과 확인
확인할 메트릭:
- `audio_analyze_ms`: 오디오 분석 요청 응답 시간
- `video_submit_ms`: 영상 분석 요청 응답 시간
- `video_total_ms`: 영상 분석 요청 → DONE까지 걸린 전체 시간

---

## 6. Async 모드 테스트

### 6.1 서버를 Async 모드로 실행
- `app.video-analysis.mode=async` 설정

### 6.2 테스트 실행
```powershell
k6 run perf/k6/video-audio-compare.js
```

### 6.3 결과 확인
동일 메트릭 비교:
- `audio_analyze_ms`
- `video_submit_ms`
- `video_total_ms`

---

## 7. 결과 비교 포인트

- **Sync 모드**
  - `video_submit_ms`가 큼 (AI 처리까지 응답 지연)
  - `video_total_ms`는 실제 처리 완료 시간과 거의 동일

- **Async 모드**
  - `video_submit_ms`가 매우 작음 (202 바로 응답)
  - `video_total_ms`는 처리 완료까지 걸린 실제 시간

즉, **응답 속도 개선 효과**는 `video_submit_ms`에서 크게 드러나고,
**처리 완료까지 시간**은 `video_total_ms`로 비교합니다.

---

## 8. 서버 로그(보조 지표)

서버 로그에서 다음 타이밍 확인 가능:
- `audio-analysis done ... aiMs=...`
- `video-analysis submit ... elapsedMs=...`
- `video-analysis sync/async done ... aiMs=..., totalMs=...`

이 값은 원인 분석용으로 사용합니다.

---

## 9. 주의사항

- 스크립트는 **인터뷰/턴을 자동 생성**합니다.
  - 따라서 `INTERVIEW_ID`, `TURN_ID`를 별도로 입력하지 않습니다.
  - 자동 생성이 실패하면 인증/파라미터 설정을 먼저 확인해야 합니다.

---

## 10. 로컬 vs 배포 환경 차이

- 로컬:
  - `BASE_URL=http://localhost:8080`
- 배포:
  - `BASE_URL=https://your-api.example.com`

나머지 설정과 실행 방식은 동일합니다.

---

## 11. 실제 테스트 진행 내역 (sync vs async)

### 11.1 테스트 방법
- k6 스크립트를 사용해 실제 API 흐름을 그대로 호출.
- 매 iteration마다 인터뷰 생성 + next-question 호출로 새로운 turn을 생성해
  동일 turn 재사용 실패를 방지.
- 동기/비동기 모드를 플래그로 전환해 동일 시나리오를 반복 측정.

### 11.2 테스트 절차
1. 서버 모드를 `async`로 설정하고 재시작.
2. 동일 환경변수로 k6 실행.
3. 서버 모드를 `sync`로 변경하고 재시작.
4. 동일 환경변수로 k6 재실행.

### 11.3 테스트 이유 (왜 이 방법)
- async/sync를 같은 API에서 비교해야 결과 차이가 명확.
- 프론트 없이도 동일한 요청을 재현할 수 있어 재현성 확보.
- 자동 인터뷰/턴 생성으로 반복 테스트 안정화.

### 11.4 테스트 결과 (p95 기준)

| Metric | Async p95 | Sync p95 | Diff |
|---|---:|---:|---:|
| `video_submit_ms` | 60.89 ms | 5,499.44 ms | async가 98.89% 더 빠름 (약 5.44s 절감) |
| `video_total_ms` | 6,880 ms | 5,534.4 ms | async가 24.31% 더 느림 (약 1.35s 증가) |
| `audio_analyze_ms` | 5,228.61 ms | 6,929.92 ms | async가 18.68% 더 빠름 |

### 11.5 결과 해석 (왜 이렇게 나왔는가)
- `video_submit_ms`:
  - async는 202 응답 후 워커로 처리 → 요청 응답이 매우 짧음.
  - sync는 요청 스레드에서 AI 호출까지 기다림 → 응답 지연 증가.
- `video_total_ms`:
  - async는 워커 스케줄링/큐 대기/리소스 경쟁 영향으로 완료 시간이 늘어날 수 있음.
  - sync는 바로 처리하므로 완료 시간이 상대적으로 짧을 수 있음.

### 11.6 코드 레벨 개선 포인트 (async가 최종적으로 나은 이유)
- 동기 모드:
  - `video-analysis` 요청이 AI 처리 완료까지 블로킹됨.
  - 사용자 체감 응답 시간이 길어짐.
- 비동기 모드:
  - `VideoAnalysisRequestedEvent` 발행 후 백그라운드 워커 처리.
  - 사용자는 즉시 응답(202)을 받고, 실제 처리는 별도 스레드에서 진행.
  - 따라서 **UX 관점(응답 속도, 서버 처리 부담 분리)**에서 async가 더 유리.

### 11.7 유의사항
- async에서 `video_total_ms`가 길어진 이유는 워커 대기/스케줄링 영향 가능.
- 정확한 비교를 위해 동일 부하 조건에서 반복 측정 권장.
