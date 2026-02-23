from fastapi import FastAPI, Request, HTTPException
import time
import random
import uvicorn
import os

app = FastAPI(title="Dapdap Mock AI Server")

# 환경 변수 또는 기본값 설정
DELAY_SECONDS = float(os.getenv("AI_DELAY", 2.0))
ERROR_PROBABILITY = float(os.getenv("AI_ERROR_PROB", 0.0))

@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    # 1. 인위적인 지연 발생 (성능 테스트용)
    if DELAY_SECONDS > 0:
        time.sleep(DELAY_SECONDS)
    
    # 2. 인위적인 에러 발생 (Retry 로직 검증용)
    if random.random() < ERROR_PROBABILITY:
        raise HTTPException(status_code=503, detail="AI Server Temporarily Unavailable")
        
    response = await call_next(request)
    return response

@app.post("/analyze")
async def analyze(request: Request):
    return {
        "status": "success",
        "score": 85,
        "feedback_title": "분석 완료",
        "detailed_feedback": ["답변이 구체적입니다.", "핵심 키워드가 포함되었습니다."],
        "coaching_message": "조금 더 천천히 말씀하시면 완벽할 것 같습니다."
    }

@app.post("/analyze/audio")
async def analyze_audio(request: Request):
    return await analyze(request)

@app.post("/analyze/video")
async def analyze_video(request: Request):
    return await analyze(request)

@app.post("/resume")
async def analyze_resume(request: Request):
    return await analyze(request)

@app.post("/report")
async def generate_report(request: Request):
    return {
        "totalScore": 88,
        "totalFeedback": "전반적으로 우수한 면접이었습니다.",
        "summaryJson": '{"strengths": ["논리적 사고", "직무 이해도"], "weaknesses": ["발음 교정"]}'
    }

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8081))
    print(f"Starting Mock AI Server on port {port} with delay {DELAY_SECONDS}s and error prob {ERROR_PROBABILITY}")
    uvicorn.run(app, host="0.0.0.0", port=port)
