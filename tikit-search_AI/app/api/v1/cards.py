from fastapi import APIRouter, HTTPException
from app.schemas.card_schema import CardIndexRequest
from app.services.ai_service import AIService
from app.services.redis_service import RedisService

router = APIRouter()
redis = RedisService()
ai = AIService(redis.client)

@router.post("/index")
async def index_card(request: CardIndexRequest):
    try:
        # 1. 문맥 생성 및 임베딩 (OpenAI)
        # request 객체 자체를 넘겨야 함
        context = ai.create_context_string(request)
        vector = ai.get_embedding(context)

        # 2. Redis 저장 (Upsert) - 모든 메타데이터 포함
        # RedisService.upsert_card를 호출
        redis.upsert_card(
            request.user_id, 
            request.card_id, 
            request.version, 
            vector,
            request.name,
            request.company,
            request.location_name,
            request.exchange_date,
            context,
            request.weather,
            request.group_category,
            request.tags,
            request.memo
        )


        return {
            "code": "SU",
            "message": "OK",
            "data": {"card_id": request.card_id, "version": request.version}
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail={"code": "ERR_INTERNAL", "message": str(e)})

@router.delete("/{user_id}/{card_id}")
async def delete_card(user_id: int, card_id: int):
    success = redis.delete_card(user_id, card_id)
    if not success:
        return {"code": "SU", "message": "Already deleted", "data": {"user_id": user_id, "card_id": card_id}}
    
    return {"code": "SU", "message": "OK", "data": {"user_id": user_id, "card_id": card_id}}