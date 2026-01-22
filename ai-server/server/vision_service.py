import base64
import os
import shutil
import time
import uuid
from io import BytesIO

from .config import VIDEO_DIR
from .openai_client import client

try:
    import moviepy.editor as mp
    import imageio.v2 as imageio
except Exception:
    mp = None
    imageio = None


HAS_VIDEO_LIBS = mp is not None and imageio is not None

os.makedirs(VIDEO_DIR, exist_ok=True)


def save_video_upload(file, session_id: str):
    filename = f"{session_id}_{int(time.time() * 1000)}_{uuid.uuid4().hex}.webm"
    input_path = os.path.join(VIDEO_DIR, filename)
    with open(input_path, "wb") as out:
        shutil.copyfileobj(file.file, out)
        size = out.tell()
    public_url = f"/static/videos/{filename}"
    return input_path, public_url, size


def analyze_video(input_path: str):
    if mp is None:
        raise RuntimeError("moviepy 또는 imageio 라이브러리가 없습니다.")

    clip = mp.VideoFileClip(input_path)
    duration = clip.duration or 0
    frames = []
    sample_times = [duration * 0.25, duration * 0.75] if duration > 0 else [0]
    for t in sample_times:
        if t > duration:
            continue
        try:
            frame = clip.get_frame(t)
            buf = BytesIO()
            imageio.imwrite(buf, frame, format="png")
            b64 = base64.b64encode(buf.getvalue()).decode("utf-8")
            frames.append({"type": "image_url", "image_url": {"url": f"data:image/png;base64,{b64}"}})
        except Exception:
            continue

    summary = "프레임 추출 실패"
    if frames:
        gpt_res = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": [{"type": "text", "text": "면접 태도를 3줄로 평가해줘."}, *frames]}],
        )
        summary = gpt_res.choices[0].message.content

    return {
        "vision_summary": summary,
        "frames_used": len(frames),
        "duration_sec": duration,
    }
