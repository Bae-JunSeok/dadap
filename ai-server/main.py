from fastapi import FastAPI
from app.api.v1.endpoints import interview, video

app = FastAPI(title="DaDap AI Server")

# 라우터 등록
app.include_router(interview.router, prefix="/api/v1/ai/interview", tags=["Interview"])
app.include_router(video.router, prefix="/api/v1/ai/video", tags=["Video Analysis"])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)