import redis
from redis.commands.search.field import VectorField, TagField, NumericField
from redis.commands.search.indexDefinition import IndexDefinition, IndexType
from app.core.config import settings

class RedisService:
    def __init__(self):
        self.client = redis.Redis(host=settings.REDIS_HOST, port=settings.REDIS_PORT, decode_responses=False)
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

    def upsert_card(self, user_id, card_id, version, vector):
        key = f"card:{user_id}:{card_id}"
        self.client.hset(key, mapping={
            "user_id": user_id,
            "card_id": card_id,
            "version": version,
            "vector": bytes(vector) # 리스트 형태의 벡터를 바이트로 변환하여 저장
        })

    def delete_card(self, user_id, card_id):
        key = f"card:{user_id}:{card_id}"
        return self.client.delete(key) > 0