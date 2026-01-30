from pydantic import BaseModel
from typing import Optional, List

# 명함 저장 요청 (메모 제외 -> 포함으로 변경)
class CardIndexRequest(BaseModel):
    user_id: int
    card_id: int
    version: int  # 데이터 버전 관리용
    name: str
    company: Optional[str] = None
    location_name: str  # 예: 스타벅스 강남점
    exchange_date: str  # 예: 2025년 8월 15일
    
    # 추가된 필드 (AI 문맥 생성용)
    weather: Optional[str] = None
    group_category: Optional[str] = None
    tags: Optional[str] = None
    memo: Optional[str] = None

# 검색 요청 및 응답 규격은 동일하게 유지
class SearchRequest(BaseModel):
    user_id: int
    query: str
    top_k: int = 5

class SearchResult(BaseModel):
    card_id: int
    score: float

class SearchResponse(BaseModel):
    results: List[SearchResult]