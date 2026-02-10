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
$env:AUTH_TOKEN="YOUR_TOKEN"
$env:INTERVIEW_ID="123"
$env:TURN_ID="456"
$env:AUDIO_PATH="C:\path\to\audio.webm"
$env:VIDEO_PATH="C:\path\to\video.webm"
$env:VUS="1"
$env:ITERATIONS="5"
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

- `analyze-audio`는 **면접 상태 변경**이 발생합니다.
  - 반복 테스트 시 동일한 `interviewId/turnId`를 계속 쓰면 실패할 수 있습니다.
  - 반복 측정이 필요하면 테스트용 인터뷰/턴을 매번 새로 생성해야 합니다.

---

## 10. 로컬 vs 배포 환경 차이

- 로컬:
  - `BASE_URL=http://localhost:8080`
- 배포:
  - `BASE_URL=https://your-api.example.com`

나머지 설정과 실행 방식은 동일합니다.

