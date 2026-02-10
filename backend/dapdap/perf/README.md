# Performance Test Guide (Video/Audio)

This script compares the current async video flow with a sync video flow using the same endpoints.

## Prerequisites
- A test `interviewId` and `turnId` that are `IN_PROGRESS`
- Auth token with access to the interview
- Audio/Video files for upload (small `.webm` files recommended)
- k6 installed on the machine running the test

## Required Environment Variables
- `BASE_URL` (e.g. `http://localhost:8080`)
- `AUTH_TOKEN` (Bearer token, without the `Bearer ` prefix)
- `INTERVIEW_ID`
- `TURN_ID`
- `AUDIO_PATH` (path to an audio file)
- `VIDEO_PATH` (path to a video file)

## Optional Environment Variables
- `VUS` (default 1)
- `ITERATIONS` (default 1)
- `VIDEO_POLL_INTERVAL_MS` (default 1000)
- `VIDEO_POLL_TIMEOUT_MS` (default 60000)

## Run (Local Example)
```powershell
$env:BASE_URL="http://localhost:8080"
$env:AUTH_TOKEN="YOUR_TOKEN"
$env:INTERVIEW_ID="123"
$env:TURN_ID="456"
$env:AUDIO_PATH="C:\\path\\to\\audio.webm"
$env:VIDEO_PATH="C:\\path\\to\\video.webm"
$env:VUS="1"
$env:ITERATIONS="5"
k6 run perf/k6/video-audio-compare.js
```

## Run (Deployment Example)
```powershell
$env:BASE_URL="https://your-api.example.com"
$env:AUTH_TOKEN="YOUR_TOKEN"
$env:INTERVIEW_ID="123"
$env:TURN_ID="456"
$env:AUDIO_PATH="C:\\path\\to\\audio.webm"
$env:VIDEO_PATH="C:\\path\\to\\video.webm"
$env:VUS="5"
$env:ITERATIONS="20"
k6 run perf/k6/video-audio-compare.js
```

## How to Compare Sync vs Async
1. Set `app.video-analysis.mode=sync` and run the test. Save metrics.
2. Set `app.video-analysis.mode=async` and run the same test. Save metrics.
3. Compare `video_submit_ms` and `video_total_ms` plus `audio_analyze_ms`.
