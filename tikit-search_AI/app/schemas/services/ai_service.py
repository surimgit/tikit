import numpy as np
from openai import OpenAI
from redis.commands.search.query import Query
from app.core.config import settings

class AIService:
    def __init__(self, redis_client):
        # OpenAI 클라이언트 초기화 (GMS Proxy 설정 적용)
        self.client = OpenAI(
            api_key=settings.OPENAI_API_KEY,
            base_url=settings.OPENAI_BASE_URL
        )
        self.redis = redis_client
        self.model = "text-embedding-3-large"

    def create_context_string(self, req):
        # [두괄식 전략] 이름과 회사를 가장 앞에 배치하여 변별력 극대화
        base = f"{req.name}({req.company if req.company else '소속 없음'})"
        
        # [중요] content(직책/소개)가 누락되어 있어서 추가함
        if req.content:
            base += f" - {req.content}"

        context = f"만난 곳: {req.location_name}, 일시: {req.exchange_date}"
        
        if req.weather: context += f", 날씨: {req.weather}"
        if req.group_category: context += f", 폴더: {req.group_category}"
        if req.tags: context += f", 태그: {req.tags}"
        if req.memo: context += f", 메모: {req.memo}"
        
        return f"{base}. {context}"

    def get_embedding(self, text: str):
        # OpenAI 임베딩 생성 (3072 차원)
        response = self.client.embeddings.create(
            input=[text],
            model=self.model
        )
        return response.data[0].embedding

    async def upsert_card(self, req):
        text = self.create_context_string(req)
        embedding = self.get_embedding(text)
        vector = np.array(embedding, dtype=np.float32).tobytes()

        # 키 구조: card:{user_id}:{card_id}
        key = f"card:{req.user_id}:{req.card_id}"
        self.redis.hset(key, mapping={
            "user_id": req.user_id,
            "card_id": req.card_id,
            "version": req.version,
            "content": text,
            "vector": vector
        })
        return {"card_id": req.card_id, "version": req.version}

    async def search_cards(self, user_id: int, query_text: str, top_k: int):
        # 검색어 임베딩 생성
        query_embedding = self.get_embedding(query_text)
        query_vector = np.array(query_embedding, dtype=np.float32).tobytes()

        # Redis VSS 쿼리 (특정 user_id 데이터만 필터링)
        # KNN 검색 시 3072차원 벡터와 비교하도록 설정됨
        base_query = f"@user_id:[{user_id} {user_id}]=>[KNN {top_k} @vector $vec AS score]"
        q = Query(base_query).sort_by("score").return_fields("card_id", "score").dialect(2)
        
        results = self.redis.ft(settings.INDEX_NAME).search(q, query_params={"vec": query_vector})
        
        # 코사인 유사도 점수 변환 (1 - distance)
        return [{"card_id": int(doc.card_id), "score": 1 - float(doc.score)} for doc in results.docs]