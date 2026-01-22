import json
import os
import random
import time
import uuid

from fastapi import FastAPI, UploadFile, Form, BackgroundTasks, Depends, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .ai_service import (
    generate_tts_response,
    run_stt,
    select_next_question,
    generate_audio_feedback,
)
from .config import MAX_QUESTIONS, VIDEO_DIR
from .db import SessionLocal, get_db
from .models import InterviewLog, InterviewResult, AudioFeedback, VisionFeedback
from .openai_client import client
from .questions import QUESTIONS_DB, TEXT_TO_ID
from .vision_service import save_video_upload, analyze_video, HAS_VIDEO_LIBS

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-AI-Text", "X-Question-ID", "X-Session-ID", "X-Mode", "X-Status"],
)
app.mount("/static", StaticFiles(directory="static"), name="static")


@app.post("/api/interview/init/cs")
def init_cs_interview(db=Depends(get_db)):
    session_id = str(uuid.uuid4())
    mains = [q_id for q_id, data in QUESTIONS_DB.items() if data["parent_id"] is None]
    target_id = random.choice(mains)
    text = QUESTIONS_DB[target_id]["text"]

    db.add(InterviewLog(session_id=session_id, mode="CS", speaker="AI", content=text))
    db.commit()
    print(f"[CS start] {session_id}")
    return generate_tts_response(text, session_id, target_id, "CS")


@app.post("/api/interview/init/resume")
async def init_resume_interview(file: UploadFile, db=Depends(get_db)):
    session_id = str(uuid.uuid4())
    content = await file.read()
    text = content.decode("utf-8", errors="ignore")[:3000]
    prompt = f"이력서를 보고 첫 질문 하나만 해줘.\n[이력서]\n{text}"
    gpt_res = client.chat.completions.create(
        model="gpt-4o-mini", messages=[{"role": "user", "content": prompt}]
    )
    q_text = gpt_res.choices[0].message.content

    db.add(InterviewLog(session_id=session_id, mode="RESUME", speaker="SYSTEM_RESUME", content=text))
    db.add(InterviewLog(session_id=session_id, mode="RESUME", speaker="AI", content=q_text))
    db.commit()
    return generate_tts_response(q_text, session_id, 0, "RESUME")


@app.post("/api/cs/turn")
async def cs_turn(
    file: UploadFile,
    question_id: int = Form(...),
    interview_id: str = Form(...),
):
    user_text = await run_stt(file)
    print(f"[STT][CS] session={interview_id} question={question_id} text={user_text}")

    q_data = QUESTIONS_DB.get(question_id)
    if not q_data:
        return Response(status_code=404, content="질문을 찾을 수 없습니다.")

    feedback = generate_audio_feedback(user_text, q_data.get("keywords"))
    next_id = select_next_question(question_id)
    next_question = None
    if next_id and next_id in QUESTIONS_DB:
        next_question = {
            "id": next_id,
            "text": QUESTIONS_DB[next_id]["text"],
            "tts_url": None,
        }

    return {
        "status": "ok",
        "interview_id": interview_id,
        "payload": {
            "next_question": next_question,
            "answer": feedback,
        },
    }


@app.post("/api/resume/turn")
async def resume_turn(background_tasks: BackgroundTasks, file: UploadFile, session_id: str = Form(...), db=Depends(get_db)):
    user_text = await run_stt(file)

    db.add(
        InterviewResult(
            session_id=session_id,
            question_id=None,
            question_text="(이전 질문)",
            answer_text=user_text,
            model_answer="",
            keyword_score=0,
            vision_analysis="분석 중...",
        )
    )
    db.add(InterviewLog(session_id=session_id, mode="RESUME", speaker="USER", content=user_text))
    db.commit()

    background_tasks.add_task(save_audio_feedback, session_id, None, user_text)
    count = (
        db.query(InterviewLog)
        .filter(InterviewLog.session_id == session_id, InterviewLog.speaker == "USER")
        .count()
    )
    if count >= MAX_QUESTIONS:
        return Response(
            status_code=200,
            headers={"X-Status": "finished", "Access-Control-Expose-Headers": "X-Status"},
        )

    logs = db.query(InterviewLog).filter(InterviewLog.session_id == session_id).order_by(InterviewLog.id).all()
    context = "\n".join([f"[{l.speaker}]: {l.content}" for l in logs[-6:]])
    gpt_res = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {
                "role": "user",
                "content": f"이력서 면접 중입니다. 문맥:\n{context}\n답변:{user_text}\n꼬리질문 한 문장만:",
            }
        ],
    )
    next_text = gpt_res.choices[0].message.content

    db.add(InterviewLog(session_id=session_id, mode="RESUME", speaker="AI", content=next_text))
    db.commit()
    return generate_tts_response(next_text, session_id, 0, "RESUME")


@app.post("/api/vision/coach")
async def vision_coach(
    background_tasks: BackgroundTasks,
    file: UploadFile,
    session_id: str | None = Form(None),
    interview_id: str | None = Form(None),
    question_id: int | None = Form(None),
):
    if not HAS_VIDEO_LIBS:
        return {"status": "error", "message": "Module missing"}
    try:
        if question_id is not None:
            question_id = int(question_id)
    except Exception:
        question_id = None

    key = session_id or interview_id
    if not key:
        return Response(status_code=422, content="session_id 혹은 interview_id를 제공해 주세요.")
    input_path, public_url, size = save_video_upload(file, key)
    if size == 0:
        try:
            os.remove(input_path)
        except Exception:
            pass
        return {"status": "error", "message": "빈 비디오 업로드", "video_url": public_url, "size": size}

    try:
        analysis = analyze_video(input_path)
    except Exception as exc:
        return {"status": "error", "message": str(exc), "video_url": public_url}
    finally:
        try:
            os.remove(input_path)
        except Exception:
            pass

    return {
        "status": "ok",
        "interview_id": key,
        "question_id": question_id,
        "video_url": public_url,
        "payload": analysis,
    }


def wait_for_feedback(db, session_id: str, timeout: int = 30, interval: float = 1.0):
    start = time.time()
    while time.time() - start < timeout:
        results = db.query(InterviewResult).filter(InterviewResult.session_id == session_id).all()
        res_len = len(results)
        audio_count = db.query(AudioFeedback).filter(AudioFeedback.session_id == session_id).count()
        vision_count = db.query(VisionFeedback).filter(VisionFeedback.session_id == session_id).count()
        pending_vision = any(
            ((r.vision_analysis or "").strip() in ("", "분석 중...")) for r in results
        )
        if res_len > 0 and audio_count >= res_len and vision_count >= res_len and not pending_vision:
            return
        time.sleep(interval)


@app.get("/api/report/{session_id}")
def get_report(session_id: str, db=Depends(get_db)):
    wait_for_feedback(db, session_id)

    results = (
        db.query(InterviewResult).filter(InterviewResult.session_id == session_id).order_by(InterviewResult.id).all()
    )
    logs = (
        db.query(InterviewLog).filter(InterviewLog.session_id == session_id).order_by(InterviewLog.id).all()
    )
    audio_list = (
        db.query(AudioFeedback).filter(AudioFeedback.session_id == session_id).order_by(AudioFeedback.created_at).all()
    )
    vision_list = (
        db.query(VisionFeedback).filter(VisionFeedback.session_id == session_id).order_by(VisionFeedback.created_at).all()
    )

    audio_map = {a.question_id: a for a in audio_list if a.question_id is not None}
    audio_queue = [a for a in audio_list if a.question_id is None]
    vision_map = {v.question_id: v for v in vision_list if v.question_id is not None}
    vision_queue = [v for v in vision_list if v.question_id is None]

    def pick_audio(qid):
        if qid is not None and qid in audio_map:
            return audio_map[qid]
        if audio_queue:
            return audio_queue.pop(0)
        return None

    def pick_vision(qid):
        if qid is not None and qid in vision_map:
            return vision_map[qid]
        if vision_queue:
            return vision_queue.pop(0)
        return None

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
            except Exception:
                pass
        enriched.append(
            {
                "question": r.question_text,
                "answer": r.answer_text,
                "model_answer": r.model_answer,
                "keyword_score": r.keyword_score,
                "audio_score": af.score if af else None,
                "audio_feedback": af.feedback if af else None,
                "vision": r.vision_analysis,
                "vision_video_url": video_url,
            }
        )

    return {
        "results": enriched,
        "logs": [{"speaker": l.speaker, "content": l.content} for l in logs],
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
