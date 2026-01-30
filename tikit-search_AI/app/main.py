from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from app.api.v1 import cards, search
from app.services.redis_service import RedisService

# Lifespan: 앱 시작 시 실행할 로직 정의
@asynccontextmanager
async def lifespan(app: FastAPI):
    # 시작 시 인덱스 생성 시도
    try:
        redis_service = RedisService()
        redis_service.create_index()
        print("[AI-System] Redis Index initialized.")
    except Exception as e:
        print(f"[AI-System] Failed to initialize Redis Index: {e}")
    yield
    # 종료 시 로직 (필요하면 추가)

app = FastAPI(title="Business Card AI API", lifespan=lifespan)

# 전역 예외 처리기: 모든 서버 내부 오류를 JSON 형식으로 반환
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={
            "status": "error",
            "error_code": "INTERNAL_SERVER_ERROR",
            "message": f"AI 서버 오류: {str(exc)}"
        }
    )

# 라우터 등록
app.include_router(cards.router, prefix="/v1/cards", tags=["Indexing & Management"])
app.include_router(search.router, prefix="/v1/cards", tags=["Search"])

@app.get("/health")
def health_check():
    return {"status": "ok"}