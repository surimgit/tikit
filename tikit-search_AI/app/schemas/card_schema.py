from pydantic import BaseModel
from typing import Optional, List

# 명함 저장 요청 (메모 제외)
class CardIndexRequest(BaseModel):
    user_id: int
    card_id: int
    version: int
    name: str
    company: Optional[str] = None
    location_name: str
    exchange_date: str
    content: Optional[str] = None  # 명함 내용(직책, 소개 등) 추가
    
    # 추가된 필드들 (백엔드와 통일)
    weather: Optional[str] = None
    group_category: Optional[str] = None
    tags: Optional[str] = None
    memo: Optional[str] = None

# 검색 요청 및 응답 규격은 동일하게 유지
class SearchRequest(BaseModel):
    user_id: int
    query: str
    top_k: int = 8

class SearchResult(BaseModel):
    card_id: int
    score: float

class SearchResponse(BaseModel):
    results: List[SearchResult]