import redis
from redis.commands.search.field import VectorField, NumericField, TextField, TagField
from redis.commands.search.indexDefinition import IndexDefinition, IndexType
import os
from dotenv import load_dotenv

# .env 파일 로드
load_dotenv()

def initialize_vector_index():
    # 1. Redis 연결 설정
    host = os.getenv("REDIS_HOST", "localhost")
    port = int(os.getenv("REDIS_PORT", 6379))
    index_name = os.getenv("INDEX_NAME", "card_index")
    vector_dim = int(os.getenv("VECTOR_DIM", 3072))  # OpenAI 3-large 기준

    client = redis.Redis(host=host, port=port, decode_responses=True)

    # 2. 기존 인덱스 삭제 (존재할 경우)
    try:
        client.ft(index_name).dropindex(delete_documents=True)
        print(f"기존 인덱스 '{index_name}' 및 데이터를 삭제했습니다.")
    except:
        print(f"삭제할 기존 인덱스가 없습니다. 새로 생성을 시작합니다.")

    # 3. 인덱스 필드 정의
    schema = (
        NumericField("user_id"),  # 사용자별 필터링을 위한 숫자 필드 (TagField가 더 적합할 수 있음)
        TextField("name"),
        TextField("company"),
        TextField("location_name"),
        TextField("exchange_date"), # 날짜 검색을 위한 텍스트 필드 추가
        TextField("weather"),       # 날씨 검색 추가 (맑음, 흐림 등)
        TextField("content"),     # 전체 문맥 텍스트
        VectorField(
            "vector",
            "HNSW",  # 고속 검색을 위한 알고리즘
            {
                "TYPE": "FLOAT32",
                "DIM": vector_dim,       # 3072 차원 설정
                "DISTANCE_METRIC": "COSINE"  # 코사인 유사도 기준
            }
        )
    )

    # 4. 인덱스 생성
    # prefix는 'card:'로 시작하는 모든 Hash 데이터를 인덱싱하겠다는 의미
    definition = IndexDefinition(prefix=["card:"], index_type=IndexType.HASH)

    try:
        client.ft(index_name).create_index(fields=schema, definition=definition)
        print(f"✅ 성공: '{index_name}' 인덱스가 {vector_dim}차원으로 생성되었습니다.")
    except Exception as e:
        print(f"❌ 실패: 인덱스 생성 중 오류 발생: {e}")

if __name__ == "__main__":
    initialize_vector_index()