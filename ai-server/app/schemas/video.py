from pydantic import BaseModel
from typing import List, Optional

# 1. 가장 안쪽에 있는 '감정 상세' 데이터
class EmotionDetail(BaseModel):
    emotion: str
    percent: int

# 2. 중간에 있는 '요약' 데이터 (점수들)
class VideoSummary(BaseModel):
    duration: int
    eyeContactScore: int
    poseStabilityScore: int
    movementScore: int
    mainEmotion: str
    emotionTop3: List[EmotionDetail]

# 3. 가장 바깥쪽 껍데기 (프론트가 { "summary": ... } 형태로 보내므로)
# 기존 VideoAnalysisRequest를 이걸로 대체합니다.
class VideoReportRequest(BaseModel):
    summary: VideoSummary