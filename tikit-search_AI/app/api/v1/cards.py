from fastapi import APIRouter, HTTPException
from app.schemas.card_schema import CardIndexRequest
from app.services.ai_service import AIService
from app.services.redis_service import RedisService

router = APIRouter()
redis_service = RedisService()
ai_service = AIService(redis_service.client)

@router.post("/index")
async def index_card(request: CardIndexRequest):
    try:
        # AI 서비스에 전체 위임 (문맥 생성 -> 임베딩 -> Redis 저장)
        result = await ai_service.upsert_card(request)

        return {
            "code": "SU",
            "message": "OK",
            "data": result
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail={"code": "ERR_INTERNAL", "message": str(e)})

@router.delete("/{user_id}/{card_id}")
async def delete_card(user_id: int, card_id: int):
    success = redis_service.delete_card(user_id, card_id)
    msg = "OK" if success else "Already deleted"
    return {"code": "SU", "message": msg, "data": {"user_id": user_id, "card_id": card_id}}