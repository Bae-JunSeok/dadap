import json
import random
import urllib.parse
from io import BytesIO

from fastapi.responses import StreamingResponse

from .openai_client import client
from .questions import QUESTIONS_DB, TEXT_TO_ID


def generate_tts_response(text: str, session_id: str, q_id: int, mode: str):
    header_text = urllib.parse.quote(text)

    def iterfile():
        try:
            with client.audio.speech.with_streaming_response.create(
                model="tts-1", voice="alloy", input=text, response_format="mp3"
            ) as response:
                for chunk in response.iter_bytes():
                    yield chunk
        except Exception as exc:
            print(f"TTS streaming error: {exc}")

    return StreamingResponse(
        iterfile(),
        media_type="audio/mpeg",
        headers={
            "X-AI-Text": header_text,
            "X-Question-ID": str(q_id),
            "X-Session-ID": session_id,
            "X-Mode": mode,
            "Access-Control-Expose-Headers": "X-AI-Text, X-Question-ID, X-Session-ID, X-Mode, X-Status",
        },
    )


async def run_stt(file):
    content = await file.read()
    audio_file = BytesIO(content)
    audio_file.name = "audio.webm"
    try:
        return client.audio.transcriptions.create(model="whisper-1", file=audio_file, language="ko").text
    except Exception as exc:
        print(f"STT error: {exc}")
        return ""


def calculate_keyword_score(user_text: str, keywords: str | None):
    if not keywords:
        return 0
    score = 0
    kw_list = [k.strip() for k in keywords.split(",")]
    for k in kw_list:
        if k and k in user_text:
            score += 1
    return score


def select_next_question(current_question_id: int | None):
    if current_question_id is None or current_question_id not in QUESTIONS_DB:
        mains = [q_id for q_id, data in QUESTIONS_DB.items() if data["parent_id"] is None]
        return random.choice(mains) if mains else None

    q_data = QUESTIONS_DB.get(current_question_id)
    children = q_data["children"] if q_data else []
    for child_text in children:
        if child_text in TEXT_TO_ID:
            return TEXT_TO_ID[child_text]

    fallback = [qid for qid in QUESTIONS_DB.keys() if qid != current_question_id]
    return random.choice(fallback) if fallback else current_question_id


def random_choice(seq):
    return random.choice(seq)


def generate_audio_feedback(stt_text: str, keywords: str | None):
    prompt = (
        "답변 점수(0-100)와 피드백을 JSON으로: {'score': 0, 'feedback': '...'}\n"
        f"답변: {stt_text}"
    )
    try:
        gpt_res = client.chat.completions.create(
            model="gpt-4o-mini", messages=[{"role": "user", "content": prompt}]
        )
        payload = json.loads(gpt_res.choices[0].message.content)
    except Exception as exc:
        print(f"Audio feedback error: {exc}")
        payload = {"score": 0, "feedback": "평가 실패"}

    return {
        "stt_text": stt_text,
        "keyword_score": calculate_keyword_score(stt_text, keywords),
        "feedback_score": payload.get("score"),
        "feedback_text": payload.get("feedback"),
    }
