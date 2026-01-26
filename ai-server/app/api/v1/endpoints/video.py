from fastapi import APIRouter
from app.schemas.video import VideoReportRequest
from app.services.vision_service import VisionService

router = APIRouter()
vision_service = VisionService()

@router.post("/analyze")
async def analyze_video_data(request: VideoReportRequest):
    """
    프론트엔드로부터 영상 분석 결과(점수 데이터)를 받아
    최종 피드백과 코칭 메시지를 생성하여 반환합니다.
    """
    # [변경 사항]
    # 1. BackgroundTasks 제거: 영상 처리가 없으므로 즉시 응답합니다.
    # 2. Input Type 변경: dict -> VideoReportRequest (데이터 검증 자동화)
    
    # 서비스 계층에 데이터 해석 요청
    result = vision_service.generate_feedback(request.summary)
    
    return result