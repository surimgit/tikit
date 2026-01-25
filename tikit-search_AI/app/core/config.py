from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    OPENAI_API_KEY: str
    REDIS_HOST: str = "localhost"
    REDIS_PORT: int = 6379
    INDEX_NAME: str = "card_index"
    VECTOR_DIM: int = 3072  # 기본값 설정

    class Config:
        env_file = ".env"

settings = Settings()