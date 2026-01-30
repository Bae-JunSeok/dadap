import json
import asyncio
from openai import AsyncOpenAI
from app.core.config import settings
from app.core.prompts import PORTFOLIO_SYSTEM_PROMPT, PORTFOLIO_USER_PROMPT_TEMPLATE


class PortfolioService:
    def __init__(self):
        client_kwargs = {"api_key": settings.OPENAI_API_KEY}
        if settings.OPENAI_API_BASE:
            client_kwargs["base_url"] = settings.OPENAI_API_BASE
        self.client = AsyncOpenAI(**client_kwargs)

    async def generate_questions(self, document_text: str):
        """
        총 9세트의 질문을 확보하기 위해 반복 호출합니다.
        주제(Topic) 중복을 방지하기 위해 생성된 주제를 추적하여 프롬프트에 반영합니다.
        """
        all_questions = []
        accumulated_topics = set() # [NEW] 이미 사용된 주제들을 저장 (Set으로 중복 제거)
        target_count = 9 

        # 3번 반복 (3세트 * 3회 = 9세트)
        for i in range(3):
            if len(all_questions) >= target_count:
                break

            print(f"🔄 [질문 생성] {i+1}번째 배치 요청 중... (현재 {len(all_questions)}/{target_count}개)")
            
            # [핵심] 이전 주제들을 '금지 목록' 문자열로 변환
            if accumulated_topics:
                topics_str = ", ".join(accumulated_topics)
                previous_questions_text = f"""
                ⚠️ 다음 주제들은 이미 질문했습니다. 절대 다시 묻지 마세요:
                [{topics_str}]
                
                위 주제를 제외하고, 포트폴리오의 다른 부분(다른 기술, 다른 에피소드)을 찾아 질문하세요.
                """
            else:
                previous_questions_text = "없음 (첫 번째 요청)"

            try:
                # 1. 프롬프트 생성
                user_prompt = PORTFOLIO_USER_PROMPT_TEMPLATE.format(
                    document_text=document_text,
                    previous_questions=previous_questions_text
                )

                # 2. GPT 호출
                response = await self.client.chat.completions.create(
                    model="gpt-4o-mini", 
                    messages=[
                        {"role": "system", "content": PORTFOLIO_SYSTEM_PROMPT},
                        {"role": "user", "content": user_prompt}
                    ],
                    response_format={"type": "json_object"},
                    temperature=0.8 + (i * 0.1) # 0.8, 0.9, 1.0 -> 다양성을 위해 온도를 조금 더 높임
                )
                
                # 3. 결과 파싱
                batch_result = json.loads(response.choices[0].message.content)
                new_questions = batch_result.get("questions", [])
                
                # 4. 결과 합치기 및 주제 수집
                for q in new_questions:
                    all_questions.append(q)
                    # AI가 생성한 주제(topic)를 금지 목록에 추가
                    if "topic" in q:
                        accumulated_topics.add(q["topic"])
                        print(f"   📌 추출된 주제: {q['topic']}")

            except Exception as e:
                print(f"⚠️ {i+1}번째 배치 생성 실패: {e}")
                # 실패해도 멈추지 않고 다음 루프 진행

        print(f"✅ 최종 생성된 주제 목록: {list(accumulated_topics)}")
        
        # 정확히 target_count개로 맞춰서 반환
        return {"questions": all_questions[:target_count]}