import os
import urllib.parse
import uuid
import random
import json
import time
from datetime import datetime
from io import BytesIO
import base64

# DB 및 FastAPI 관련 라이브러리
from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime, Float
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session

from fastapi import FastAPI, UploadFile, Form, BackgroundTasks, Depends, Response
from fastapi.responses import JSONResponse, StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from openai import OpenAI

# 동영상 처리 라이브러리 체크
try:
    import moviepy.editor as mp
    import imageio.v2 as imageio
except Exception:
    mp = None
    imageio = None

load_dotenv()
api_key = os.getenv("OPENAI_API_KEY")
client = OpenAI(api_key=api_key)

# ==========================================
# [DB 설정]
# ==========================================
SQLALCHEMY_DATABASE_URL = "sqlite:///./interview.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# [1] 면접 로그 (대화 맥락용)
class InterviewLog(Base):
    __tablename__ = "interview_logs"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, index=True)
    mode = Column(String)
    speaker = Column(String)
    content = Column(Text)
    timestamp = Column(DateTime, default=datetime.now)

# [2] 면접 결과 (통합 리포트용)
class InterviewResult(Base):
    __tablename__ = "interview_results"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, index=True)
    question_id = Column(Integer, nullable=True)
    question_text = Column(Text)
    answer_text = Column(Text)
    model_answer = Column(Text)
    keyword_score = Column(Integer, default=0)
    vision_analysis = Column(Text, nullable=True) # 비전 결과가 여기에 업데이트됨
    timestamp = Column(DateTime, default=datetime.now)

# [3] 비전 피드백 상세 (별도 저장)
class VisionFeedback(Base):
    __tablename__ = "vision_feedbacks"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, index=True)
    question_id = Column(Integer, nullable=True)
    summary = Column(Text)
    frames_used = Column(Integer, nullable=True)
    duration_sec = Column(Float, nullable=True)
    raw_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.now)

# [4] 오디오 피드백 상세 (별도 저장)
class AudioFeedback(Base):
    __tablename__ = "audio_feedbacks"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, index=True)
    question_id = Column(Integer, nullable=True)
    stt_text = Column(Text)
    score = Column(Integer, nullable=True)
    feedback = Column(Text, nullable=True)
    raw_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.now)

Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# 족보 데이터
RAW_DATA = [
    (1, "트랜잭션(Transaction)이란 무엇인가요?", "논리적 작업 단위, ACID", "작업의 완전성을 보장해주는 논리적 단위입니다.", None),
    (2, "트랜잭션의 4가지 특성(ACID)에 대해 설명해주세요.", "원자성, 일관성", "원자성, 일관성, 격리성, 지속성입니다.", 1),
    (3, "트랜잭션 격리 수준(Isolation Level)에 대해 아시나요?", "Read Committed", "트랜잭션끼리 서로 영향을 미치는 수준입니다.", 1),
    (5, "인덱스(Index)란 무엇이고 왜 사용하나요?", "검색 속도, B-Tree", "검색 성능을 높이기 위한 자료구조입니다.", None),
    (6, "인덱스로 해시 테이블보다 B-Tree를 선호하는 이유는?", "범위 검색", "범위 검색(Range Scan)에 유리하기 때문입니다.", 5),
]
QUESTIONS_DB = {}
for q in RAW_DATA:
    q_id, text, keywords, answer, parent_id = q
    QUESTIONS_DB[q_id] = {"id": q_id, "text": text, "keywords": keywords, "answer": answer, "parent_id": parent_id, "children": []}
for q_id, data in QUESTIONS_DB.items():
    if data["parent_id"]:
        parent = QUESTIONS_DB.get(data["parent_id"])
        if parent: parent["children"].append(data["text"])
TEXT_TO_ID = {data[1]: data[0] for data in RAW_DATA}

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-AI-Text", "X-Question-ID", "X-Session-ID", "X-Mode", "X-Status"],
)
app.mount("/static", StaticFiles(directory="static"), name="static")

# 비디오 영상을 보관할 로컬 디렉터리
VIDEO_DIR = os.path.join("static", "videos")
os.makedirs(VIDEO_DIR, exist_ok=True)

MAX_QUESTIONS = 3

def generate_tts_response(text, session_id, q_id, mode):
    print(f"🔊 TTS 스트리밍: {text[:30]}...")
    header_text = urllib.parse.quote(text)
    def iterfile():
        try:
            with client.audio.speech.with_streaming_response.create(
                model="tts-1", voice="alloy", input=text, response_format="mp3"
            ) as response:
                for chunk in response.iter_bytes(): yield chunk
        except Exception as e: print(f"❌ TTS Error: {e}")

    return StreamingResponse(iterfile(), media_type="audio/mpeg", headers={
        "X-AI-Text": header_text, "X-Question-ID": str(q_id), "X-Session-ID": session_id, "X-Mode": mode,
        "Access-Control-Expose-Headers": "X-AI-Text, X-Question-ID, X-Session-ID, X-Mode, X-Status"
    })

# ==========================
# [API] Init
# ==========================
@app.post("/api/interview/init/cs")
def init_cs_interview(db: Session = Depends(get_db)):
    session_id = str(uuid.uuid4())
    mains = [q_id for q_id, data in QUESTIONS_DB.items() if data["parent_id"] is None]
    target_id = random.choice(mains)
    text = QUESTIONS_DB[target_id]["text"]
    
    db.add(InterviewLog(session_id=session_id, mode="CS", speaker="AI", content=text))
    db.commit()
    print(f"🚀 [CS 시작] {session_id}")
    return generate_tts_response(text, session_id, target_id, "CS")

@app.post("/api/interview/init/resume")
async def init_resume_interview(file: UploadFile, db: Session = Depends(get_db)):
    session_id = str(uuid.uuid4())
    content = await file.read()
    text = content.decode("utf-8", errors="ignore")[:3000]
    
    prompt = f"이력서 보고 첫 면접 질문 하나만 해줘.\n[이력서]\n{text}"
    gpt_res = client.chat.completions.create(model="gpt-4o-mini", messages=[{"role": "user", "content": prompt}])
    q_text = gpt_res.choices[0].message.content

    db.add(InterviewLog(session_id=session_id, mode="RESUME", speaker="SYSTEM_RESUME", content=text))
    db.add(InterviewLog(session_id=session_id, mode="RESUME", speaker="AI", content=q_text))
    db.commit()
    return generate_tts_response(q_text, session_id, 0, "RESUME")

# ==========================
# [API] Turn (Track A: 대화 + Track B: 오디오 평가)
# ==========================
@app.post("/api/cs/turn")
async def cs_turn(background_tasks: BackgroundTasks, file: UploadFile, question_id: int = Form(...), session_id: str = Form(...), db: Session = Depends(get_db)):
    user_text = await run_stt(file)
    print(f"[STT][CS] {user_text}")
    
    q_data = QUESTIONS_DB.get(question_id)
    keywords = q_data["keywords"] if q_data else ""
    model_answer = q_data["answer"] if q_data else ""
    
    # 키워드 채점
    score = 0
    if keywords:
        kw_list = [k.strip() for k in keywords.split(",")]
        for k in kw_list:
            if k in user_text: score += 1
    
    # 🔥 InterviewResult 생성 (Vision을 위해 미리 만들어둠)
    db.add(InterviewResult(
        session_id=session_id,
        question_id=question_id,
        question_text=q_data["text"] if q_data else "알수없음",
        answer_text=user_text,
        model_answer=model_answer,
        keyword_score=score,
        vision_analysis="분석 중..." # 나중에 비전 태스크가 업데이트함
    ))
    db.add(InterviewLog(session_id=session_id, mode="CS", speaker="USER", content=user_text))
    db.commit()

    # 종료 체크
    count = db.query(InterviewLog).filter(InterviewLog.session_id == session_id, InterviewLog.speaker == "USER").count()
    if count >= MAX_QUESTIONS:
        return Response(status_code=200, headers={"X-Status": "finished", "Access-Control-Expose-Headers": "X-Status"})

    # 다음 질문 선택: 먼저 자식 후보, 없으면 아직 안 낸 다른 질문 중 랜덤
    asked_ids = []
    for r in db.query(InterviewResult).filter(InterviewResult.session_id == session_id).all():
        if r.question_text in TEXT_TO_ID:
            asked_ids.append(TEXT_TO_ID[r.question_text])

    candidates = q_data["children"] if q_data else []
    candidate_ids = [TEXT_TO_ID[c] for c in candidates if c in TEXT_TO_ID and TEXT_TO_ID[c] not in asked_ids]
    fallback_ids = [qid for qid in QUESTIONS_DB.keys() if qid not in asked_ids]

    if candidate_ids:
        next_id = random.choice(candidate_ids)
    elif fallback_ids:
        next_id = random.choice(fallback_ids)
    else:
        next_id = question_id  # 모든 질문을 소진한 경우

    next_text = QUESTIONS_DB[next_id]["text"]

    db.add(InterviewLog(session_id=session_id, mode="CS", speaker="AI", content=next_text))
    db.commit()

    # Track B: 오디오 평가 백그라운드 실행
    background_tasks.add_task(save_audio_feedback, session_id, question_id, user_text)

    return generate_tts_response(next_text, session_id, next_id, "CS")

@app.post("/api/resume/turn")
async def resume_turn(background_tasks: BackgroundTasks, file: UploadFile, session_id: str = Form(...), db: Session = Depends(get_db)):
    user_text = await run_stt(file)
    
    db.add(InterviewResult(
        session_id=session_id,
        question_id=None,
        question_text="(이전 질문)",
        answer_text=user_text,
        model_answer="",
        keyword_score=0,
        vision_analysis="분석 중..."
    ))
    db.add(InterviewLog(session_id=session_id, mode="RESUME", speaker="USER", content=user_text))
    db.commit()

    # Track B: 오디오 평가
    background_tasks.add_task(save_audio_feedback, session_id, None, user_text)

    count = db.query(InterviewLog).filter(InterviewLog.session_id == session_id, InterviewLog.speaker == "USER").count()
    if count >= MAX_QUESTIONS:
        return Response(status_code=200, headers={"X-Status": "finished", "Access-Control-Expose-Headers": "X-Status"})

    logs = db.query(InterviewLog).filter(InterviewLog.session_id == session_id).order_by(InterviewLog.id).all()
    context = "\n".join([f"[{l.speaker}]: {l.content}" for l in logs[-6:]])
    gpt_res = client.chat.completions.create(
        model="gpt-4o-mini", 
        messages=[{"role": "user", "content": f"이력서 면접 중입니다. 문맥:\n{context}\n답변:{user_text}\n꼬리질문 한 문장만:"}]
    )
    next_text = gpt_res.choices[0].message.content

    db.add(InterviewLog(session_id=session_id, mode="RESUME", speaker="AI", content=next_text))
    db.commit()
    return generate_tts_response(next_text, session_id, 0, "RESUME")


async def run_stt(file: UploadFile):
    content = await file.read()
    audio_file = BytesIO(content)
    audio_file.name = "audio.webm" 
    try: return client.audio.transcriptions.create(model="whisper-1", file=audio_file, language="ko").text
    except: return ""


# ==========================
# [백그라운드 로직] Track B & C
# ==========================

def save_audio_feedback(session_id: str, question_id: int | None, stt_text: str):
    prompt = f"답변 점수(0-100)와 피드백을 JSON으로: {{'score': 0, 'feedback': '...'}}\n답변: {stt_text}"
    try:
        gpt_res = client.chat.completions.create(
            model="gpt-4o-mini", messages=[{"role": "user", "content": prompt}]
        )
        payload = json.loads(gpt_res.choices[0].message.content)
    except:
        payload = {"score": 0, "feedback": "평가 실패"}

    db = SessionLocal()
    try:
        db.add(AudioFeedback(session_id=session_id, question_id=question_id, stt_text=stt_text, score=payload.get("score"), feedback=payload.get("feedback")))
        db.commit()
    finally:
        db.close()


# 🔥 [핵심] Vision 처리를 수행하는 진짜 백그라운드 함수
def process_vision_background(input_path: str, session_id: str, question_id: int | None, public_url: str):
    db = SessionLocal()
    try:
        print(f"👁️ [Vision 시작] session={session_id} q={question_id} file={input_path}")
        # 1. 프레임 추출 (CPU 작업)
        clip = mp.VideoFileClip(input_path)
        duration = clip.duration or 0
        frames = []
        for t in [duration*0.5]: # 필요하면 늘리기
            if t > duration: break
            try:
                frame = clip.get_frame(t)
                buf = BytesIO()
                imageio.imwrite(buf, frame, format="png")
                b64 = base64.b64encode(buf.getvalue()).decode("utf-8")
                frames.append({"type": "image_url", "image_url": {"url": f"data:image/png;base64,{b64}"}})
            except: pass
        
        # 2. GPT Vision 호출 (네트워크 작업)
        summary = "프레임 추출 실패"
        if frames:
            gpt_res = client.chat.completions.create(
                model="gpt-4o-mini", 
                messages=[{"role": "user", "content": [{"type": "text", "text": "면접 태도를 3줄로 평가해줘."}, *frames]}]
            )
            summary = gpt_res.choices[0].message.content
        
        # 3. DB 업데이트 (InterviewResult의 vision_analysis 컬럼)
        # 세션 내에서 아직 비전 결과가 없는 가장 오래된 행을 우선 업데이트해 매칭 오류를 줄인다.
        # 먼저 question_id로 정확히 매칭
        target = None
        if question_id is not None:
            target = db.query(InterviewResult).filter(
                InterviewResult.session_id == session_id,
                InterviewResult.question_id == question_id
            ).order_by(InterviewResult.id.asc()).first()

        # 없다면 세션 내에서 아직 비전 결과가 없는 가장 오래된 행 선택
        if target is None:
            target = db.query(InterviewResult).filter(
                InterviewResult.session_id == session_id,
                (InterviewResult.vision_analysis == None) | (InterviewResult.vision_analysis == "") | (InterviewResult.vision_analysis == "분석 중...")
            ).order_by(InterviewResult.id.asc()).first()

        if target is None:
            target = db.query(InterviewResult).filter(InterviewResult.session_id == session_id).order_by(InterviewResult.id.desc()).first()

        if target:
            target.vision_analysis = summary
            db.commit()
            print(f"👁️ [Vision 완료] 세션 {session_id} DB 업데이트 완료 (InterviewResult id={target.id})")
        else:
            print(f"⚠️ [Vision 경고] 업데이트할 결과 행을 못 찾음 (세션 {session_id})")

        # 4. Vision 상세 로그 저장
        raw_payload = {"video_url": public_url, "frames_used": len(frames), "duration_sec": duration}
        db.add(VisionFeedback(
            session_id=session_id,
            question_id=question_id,
            summary=summary,
            frames_used=len(frames),
            duration_sec=duration,
            raw_json=json.dumps(raw_payload)
        ))
        db.commit()

    except Exception as e:
        print(f"❌ Vision Error: {e}")
        try:
            # 실패 메시지를 InterviewResult에도 남겨 대기 루프가 빠져나올 수 있게 한다
            target = None
            if question_id is not None:
                target = db.query(InterviewResult).filter(
                    InterviewResult.session_id == session_id,
                    InterviewResult.question_id == question_id
                ).order_by(InterviewResult.id.asc()).first()
            if target is None:
                target = db.query(InterviewResult).filter(InterviewResult.session_id == session_id).order_by(InterviewResult.id.desc()).first()
            if target:
                target.vision_analysis = f"비전 분석 실패: {e}"

            db.add(VisionFeedback(
                session_id=session_id,
                question_id=question_id,
                summary=f"비전 분석 실패: {e}",
                frames_used=0,
                duration_sec=None,
                raw_json=json.dumps({"video_url": public_url})
            ))
            db.commit()
        except Exception as _:
            pass
    finally:
        db.close()


# ==========================
# [API] Vision (Track C: 파일만 받고 튀기)
# ==========================
@app.post("/api/vision/coach")
async def vision_coach(
    background_tasks: BackgroundTasks, 
    file: UploadFile, 
    session_id: str = Form(...), 
    question_id: int | None = Form(None)
):
    if mp is None: return {"status": "error", "message": "Module missing"}
    # 문자열로 들어올 수 있으니 int로 보정
    try:
        if question_id is not None:
            question_id = int(question_id)
    except Exception:
        question_id = None
    
    # 1. 파일을 영구 보관 경로에 저장 (사용자가 리포트에서 다시 볼 수 있게)
    import shutil
    # 파일명이 겹치지 않도록 세션 + 타임스탬프 + UUID 조합을 사용
    filename = f"{session_id}_{int(time.time()*1000)}_{uuid.uuid4().hex}.webm"
    input_path = os.path.join(VIDEO_DIR, filename)
    with open(input_path, "wb") as out:
        shutil.copyfileobj(file.file, out)
        size = out.tell()
    if size == 0:
        # 빈 파일이어도 리포트에서 알 수 있게 스텁 저장
        public_url = f"/static/videos/{filename}"
        db = SessionLocal()
        try:
            target = None
            if question_id is not None:
                target = db.query(InterviewResult).filter(InterviewResult.session_id == session_id, InterviewResult.question_id == question_id).first()
            if target:
                target.vision_analysis = "영상이 비어 있어 분석하지 못했습니다."
                db.add(target)
            db.add(VisionFeedback(
                session_id=session_id,
                question_id=question_id,
                summary="영상이 비어 있어 분석하지 못했습니다.",
                frames_used=0,
                duration_sec=None,
                raw_json=json.dumps({"video_url": public_url})
            ))
            db.commit()
        finally:
            db.close()
        try: os.remove(input_path)
        except: pass
        return {"status": "error", "message": "빈 비디오 업로드", "video_url": public_url, "size": size}
    public_url = f"/static/videos/{filename}"
    print(f"👁️ [Vision 수신] session={session_id} q={question_id} size={size} path={input_path}")

    # 2. 백그라운드 태스크 등록 (즉시 리턴됨)
    background_tasks.add_task(process_vision_background, input_path, session_id, question_id, public_url)

    # 3. 즉시 응답
    return {"status": "processing_started", "message": "비전 분석이 백그라운드에서 시작되었습니다.", "video_url": public_url, "size": size}


# ==========================
# [헬퍼] 리포트 요청 시 비동기 태스크 완료 대기
# ==========================
def wait_for_feedback(db: Session, session_id: str, timeout: int = 30, interval: float = 1.0):
    start = time.time()
    while time.time() - start < timeout:
        results = db.query(InterviewResult).filter(InterviewResult.session_id == session_id).all()
        res_len = len(results)
        audio_count = db.query(AudioFeedback).filter(AudioFeedback.session_id == session_id).count()
        vision_count = db.query(VisionFeedback).filter(VisionFeedback.session_id == session_id).count()
        pending_vision = any(((r.vision_analysis or "").strip() in ("", "분석 중...")) for r in results)
        if res_len > 0 and audio_count >= res_len and vision_count >= res_len and not pending_vision:
            return
        time.sleep(interval)


# ==========================
# [API] Report
# ==========================
@app.get("/api/report/{session_id}")
def get_report(session_id: str, db: Session = Depends(get_db)):
    # 비동기 태스크(오디오/비전)가 끝날 때까지 최대 timeout 동안 대기
    wait_for_feedback(db, session_id)

    results = db.query(InterviewResult).filter(InterviewResult.session_id == session_id).order_by(InterviewResult.id).all()
    logs = db.query(InterviewLog).filter(InterviewLog.session_id == session_id).order_by(InterviewLog.id).all()
    audio_list = db.query(AudioFeedback).filter(AudioFeedback.session_id == session_id).order_by(AudioFeedback.created_at).all()
    vision_list = db.query(VisionFeedback).filter(VisionFeedback.session_id == session_id).order_by(VisionFeedback.created_at).all()

    # question_id가 없는 경우가 있어 순서를 기반으로 매칭하는 fallback 큐를 둔다
    audio_map = {a.question_id: a for a in audio_list if a.question_id is not None}
    audio_queue = [a for a in audio_list if a.question_id is None]
    vision_map = {v.question_id: v for v in vision_list if v.question_id is not None}
    vision_queue = [v for v in vision_list if v.question_id is None]

    def pick_audio(qid):
        if qid is not None and qid in audio_map: return audio_map[qid]
        return audio_queue.pop(0) if audio_queue else None

    def pick_vision(qid):
        if qid is not None and qid in vision_map: return vision_map[qid]
        return vision_queue.pop(0) if vision_queue else None

    enriched = []
    for r in results:
        qid = r.question_id if hasattr(r, "question_id") else None
        if qid is None and r.question_text in TEXT_TO_ID:
            qid = TEXT_TO_ID.get(r.question_text)
        af = pick_audio(qid)
        vf = pick_vision(qid)
        video_url = None
        if vf and vf.raw_json:
            try:
                payload = json.loads(vf.raw_json)
                video_url = payload.get("video_url")
            except:  # payload 파싱 실패시 무시
                pass
        enriched.append({
            "question": r.question_text,
            "answer": r.answer_text,
            "model_answer": r.model_answer,
            "keyword_score": r.keyword_score,
            "audio_score": af.score if af else None,
            "audio_feedback": af.feedback if af else None,
            "vision": r.vision_analysis,
            "vision_video_url": video_url,
        })

    return {
        "results": enriched,
        "logs": [{"speaker": l.speaker, "content": l.content} for l in logs]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)