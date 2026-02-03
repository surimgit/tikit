import redis
import numpy as np
from redis.commands.search.field import VectorField, TagField, NumericField
from redis.commands.search.indexDefinition import IndexDefinition, IndexType
from redis.commands.search.query import Query
from app.core.config import settings

class RedisService:
    def __init__(self):
        self.client = redis.Redis(host=settings.REDIS_HOST, port=settings.REDIS_PORT)
        self.index_name = settings.INDEX_NAME
        self.vector_dim = 3072  # OpenAI text-embedding-3-large 차원

    def create_index(self):
        """벡터 검색을 위한 인덱스 생성 (3072차원 설정)"""
        try:
            schema = (
                TagField("user_id"),
                NumericField("version"),
                VectorField("vector", "HNSW", {
                    "TYPE": "FLOAT32",
                    "DIM": self.vector_dim,
                    "DISTANCE_METRIC": "COSINE"
                })
            )
            self.client.ft(self.index_name).create_index(
                fields=schema,
                definition=IndexDefinition(prefix=["card:"], index_type=IndexType.HASH)
            )
        except:
            pass  # 이미 인덱스가 있으면 무시함

    def upsert_card(self, user_id, card_id, version, vector, name, company, location_name, exchange_date, content, weather, group_category, tags, memo):
        key = f"card:{user_id}:{card_id}"
        print(f"DEBUG: Upserting card {key} with user_id={user_id}")
        self.client.hset(key, mapping={
            "user_id": user_id,
            "card_id": card_id,
            "version": version,
            "name": name,
            "company": company if company else "",
            "location_name": location_name, # 위치 정보 추가
            "exchange_date": exchange_date, # 날짜 정보 추가
            "content": content,
            "vector": np.array(vector).astype(np.float32).tobytes(), # 리스트 형태의 벡터를 바이트로 변환하여 저장
            # 메타데이터도 저장 (검색 결과 표기에 사용 가능)
            "weather": weather if weather else "",
            "group_category": group_category if group_category else "",
            "tags": tags if tags else "",
            "memo": memo if memo else ""
        })

    def search(self, user_id, query_vector, top_k, query_text=""):
        # Hybrid Search
        print(f"DEBUG: Searching with user_id={user_id}, query_text='{query_text}'")
        
        # [수정] 텍스트 매칭 필터 제거: 
        # 기존 방식은 본문에 검색어(예: '인공지능')가 정확히 텍스트로 존재해야만 검색되었습니다.
        # 벡터 검색의 장점(의미 기반 검색)을 살리기 위해, 텍스트 필터는 제거하고 
        # 오직 'user_id' 범위 제한 + 'Vector Similarity'로만 검색합니다.
        base_query = f"@user_id:[{user_id} {user_id}]"

        final_query = f"({base_query})=>[KNN {top_k} @vector $vec AS score]"
        print(f"DEBUG: Final Query: {final_query}")
        
        q = Query(final_query).sort_by("score").return_fields("card_id", "user_id", "score", "name", "company").dialect(2)
        
        try:
            res = self.client.ft(self.index_name).search(q, query_params={"vec": np.array(query_vector).astype(np.float32).tobytes()})
            print(f"DEBUG: Found {res.total} results")
            return [{"card_id": int(doc.card_id), "score": 1 - float(doc.score)} for doc in res.docs]
        except Exception as e:
            print(f"DEBUG: Search Error: {e}")
            raise e

    def delete_card(self, user_id, card_id):
        key = f"card:{user_id}:{card_id}"
        return self.client.delete(key) > 0