import redis
from redis.commands.search.field import VectorField, TagField, NumericField
from redis.commands.search.indexDefinition import IndexDefinition, IndexType
from redis.commands.search.query import Query

class RedisService:
    def __init__(self):
        self.client = redis.Redis(host=settings.REDIS_HOST, port=settings.REDIS_PORT)
        self.index_name = "idx:business_cards"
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

    def upsert_card(self, user_id, card_id, version, vector, name, company, location_name, content):
        key = f"card:{user_id}:{card_id}"
        self.client.hset(key, mapping={
            "user_id": user_id,
            "card_id": card_id,
            "version": version,
            "name": name,
            "company": company if company else "",
            "location_name": location_name,
            "content": content,
            "vector": bytes(vector) # 리스트 형태의 벡터를 바이트로 변환하여 저장
        })

    def search(self, user_id, query_vector, top_k, query_text=""):
        # Hybrid Search: 텍스트 쿼리가 있으면 필터링/매칭에 활용
        # 여기서는 간단하게 "user_id 필터 + 텍스트 검색(있을 경우) + 벡터 검색" 조합 사용
        
        # 기본 쿼리: 해당 유저의 데이터만 (user_id는 NumericField로 설정됨)
        # initialize_redis.py에서는 NumericField로 되어 있으므로 범위 쿼리 사용
        if query_text.strip():
            # 텍스트 검색어가 있으면 이름, 회사, 내용 등에서 검색
            base_query = f"@user_id:[{user_id} {user_id}] (@name:{query_text} | @company:{query_text} | @content:{query_text})"
        else:
            base_query = f"@user_id:[{user_id} {user_id}]"

        # 벡터 검색 결합 (Hybrid)
        final_query = f"({base_query})=>[KNN {top_k} @vector $vec AS score]"
        
        q = Query(final_query).sort_by("score").return_fields("card_id", "score", "name", "company").dialect(2)
        
        # 벡터 파라미터 전달
        res = self.client.ft(self.index_name).search(q, query_params={"vec": bytes(query_vector)})
        
        return [{"card_id": int(doc.card_id), "score": 1 - float(doc.score)} for doc in res.docs]

    def delete_card(self, user_id, card_id):
        key = f"card:{user_id}:{card_id}"
        return self.client.delete(key) > 0