from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, Float

from .db import Base, engine


class InterviewLog(Base):
    __tablename__ = "interview_logs"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, index=True)
    mode = Column(String)
    speaker = Column(String)
    content = Column(Text)
    timestamp = Column(DateTime, default=datetime.now)


class InterviewResult(Base):
    __tablename__ = "interview_results"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, index=True)
    question_id = Column(Integer, nullable=True)
    question_text = Column(Text)
    answer_text = Column(Text)
    model_answer = Column(Text)
    keyword_score = Column(Integer, default=0)
    vision_analysis = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.now)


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
