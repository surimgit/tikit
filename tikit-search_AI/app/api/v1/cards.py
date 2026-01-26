from fastapi import APIRouter, HTTPException
from app.schemas.card_schema import CardIndexRequest

router = APIRouter()
ai = AIService()
redis = RedisService()

@router.post("/index")
async def index_card(request: CardIndexRequest):
    try:
        # 1. 문맥 생성 및 임베딩 (OpenAI)
        context = ai.create_context_string(
            request.name, request.company, request.location_name, 
            request.exchange_date, request.weather
        )
        vector = ai.get_embedding(context)

        # 2. Redis 저장 (Upsert)
        redis.upsert_card(request.user_id, request.card_id, request.version, vector)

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