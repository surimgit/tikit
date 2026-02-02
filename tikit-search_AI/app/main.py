from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from app.api.v1 import cards, search, ocr

app = FastAPI(title="Business Card AI API")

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
app.include_router(ocr.router, prefix="/v1/ocr", tags=["OCR"])

@app.get("/health")
def health_check():
    return {"status": "ok"}