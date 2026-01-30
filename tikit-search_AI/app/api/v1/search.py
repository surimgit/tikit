from fastapi import APIRouter, HTTPException
from app.schemas.card_schema import SearchRequest
from app.services.ai_service import AIService
from app.services.redis_service import RedisService

router = APIRouter()
redis_service = RedisService()
ai_service = AIService(redis_service.client)

@router.post("/search")
async def search_cards(request: SearchRequest):
    try:
        # AI 서비스가 임베딩 변환 및 검색을 모두 수행
        results = await ai_service.search_cards(request.user_id, request.query, request.top_k)

        return {
            "code": "SU",
            "message": "OK",
            "data": {"results": results}
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail={"code": "ERR_INTERNAL", "message": str(e)})