from fastapi import APIRouter, HTTPException
from app.schemas.interview import InterviewTurnRequest, InterviewTurnResponse
from app.services.llm_service import LLMService
import requests
import os
import uuid

# [핵심] 이 줄이 반드시 있어야 합니다!
router = APIRouter()

llm_service = LLMService()

def download_audio(url: str) -> str:
    """
    S3 URL에서 오디오 파일을 다운로드하여 임시 경로를 반환하는 헬퍼 함수
    """
    try:
        # dummy-url 등 테스트 시 에러 방지를 위해 예외처리
        if "http" not in url: 
            return None
            
        response = requests.get(url)
        if response.status_code != 200:
            return None
            
        # 임시 파일명 생성 (URL에 확장자가 없으면 wav로 가정)
        ext = url.split('.')[-1] if '.' in url else "wav"
        # 쿼리 파라미터 등이 섞여있을 수 있으므로 길이 제한
        if len(ext) > 4: ext = "wav"
        
        temp_filename = f"temp_audio_{uuid.uuid4()}.{ext}"
        
        with open(temp_filename, "wb") as f:
            f.write(response.content)
        return temp_filename
    except Exception as e:
        print(f"Audio Download Failed: {e}")
        return None

@router.post("/cs", response_model=InterviewTurnResponse)
async def analyze_cs_turn(request: InterviewTurnRequest):
    """
    [CS 기술 면접] 답변 분석 및 다음 질문 선택
    """
    # 1. 오디오 파일 다운로드
    temp_audio_path = download_audio(request.user_audio_url)
    
    stt_text = ""
    if temp_audio_path:
        # 2. STT 변환
        stt_text = await llm_service.stt(temp_audio_path)
        if os.path.exists(temp_audio_path):
            os.remove(temp_audio_path) # 사용 후 삭제

    # 3. Dual-Track 분석 (선택 + 평가)
    candidates_list = [c.model_dump() for c in request.next_question_candidates]
    
    result = await llm_service.process_cs_turn(
        stt_text=stt_text,
        current_q=request.current_question_text,
        model_answer=request.model_answer,
        keywords=request.key_terms,
        candidates=candidates_list
    )
    
    return result

@router.post("/resume", response_model=InterviewTurnResponse)
async def analyze_resume_turn(request: InterviewTurnRequest):
    """
    [서류 면접] 답변 논리 분석 및 심층 질문 선택
    """
    temp_audio_path = download_audio(request.user_audio_url)
    
    stt_text = ""
    if temp_audio_path:
        stt_text = await llm_service.stt(temp_audio_path)
        if os.path.exists(temp_audio_path):
            os.remove(temp_audio_path)

    candidates_list = [c.model_dump() for c in request.next_question_candidates]

    result = await llm_service.process_resume_turn(
        stt_text=stt_text,
        current_q=request.current_question_text,
        intent=request.model_answer, # 의도(Model Answer)
        key_logic=request.key_terms, # 핵심 논리(Key Terms)
        candidates=candidates_list
    )
    
    return result