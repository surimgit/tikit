from fastapi import APIRouter, HTTPException
from app.schemas.card_schema import SearchRequest
from app.services.ai_service import AIService
from app.services.redis_service import RedisService

router = APIRouter()
redis = RedisService()
ai = AIService(redis.client)

@router.post("/search")
async def search_cards(request: SearchRequest):
    try:
        # 1. 검색어 벡터화
        query_vector = ai.get_embedding(request.query)

        # 2. Redis 유사도 검색 (Hybrid Search 적용)
        # request.query를 텍스트 검색어로도 전달
        results = redis.search(request.user_id, query_vector, request.top_k, query_text=request.query)

        return {
            "code": "SU",
            "message": "OK",
            "data": {"results": results}
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail={"code": "ERR_INTERNAL", "message": str(e)})