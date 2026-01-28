#!/bin/bash

# ==============================================================================
# [Blue/Green Deployment Script - Final Fix 2]
# ==============================================================================

# [설정] 환경에 맞게 파일명 및 경로 지정
DOCKER_COMPOSE_FILE="docker-compose.dev.yml"
SERVICE_URL_INC="./nginx/conf.d-dev/service-url.inc"

echo "🚀 [Deploy] Starting Blue/Green deployment..."

# 0. Docker Compose 명령어 감지
if docker compose version >/dev/null 2>&1; then
    DOCKER_CMD="docker compose"
else
    DOCKER_CMD="docker-compose"
fi
echo "🛠 [Config] Using command: $DOCKER_CMD"

# 1. 현재 실행 중인 컨테이너 확인
IS_BLUE=$(docker ps --format "{{.Names}}" | grep tikit-backend-dev-blue)

if [ -z "$IS_BLUE" ]; then
    echo "🎯 [Target] Current: Green (or None) -> Deploying: BLUE"
    CURRENT_COLOR="green"
    NEW_COLOR="blue"
    NEW_PORT=8081
else
    echo "🎯 [Target] Current: Blue -> Deploying: GREEN"
    CURRENT_COLOR="blue"
    NEW_COLOR="green"
    NEW_PORT=8082
fi

# 2. 새 컨테이너 빌드 및 실행
echo "🐳 [Docker] Starting $NEW_COLOR container..."

# ==============================================================================
# [수정됨] 청소(Clean)를 먼저 해야 충돌이 안 납니다!
# ==============================================================================
echo "🧹 [Clean] Removing pending $NEW_COLOR container..."
# 실행하기 전에, 그 자리에 있는 좀비 컨테이너를 먼저 치워야 함
docker rm -f tikit-backend-dev-$NEW_COLOR 2>/dev/null || true

# 그 다음 실행 (DB/Redis 건드리지 않음 --no-deps)
echo "🚀 [Start] Booting up $NEW_COLOR..."
$DOCKER_CMD -f $DOCKER_COMPOSE_FILE up -d --build --no-deps backend-dev-$NEW_COLOR

# 3. 헬스 체크 (Health Check)
echo "🏥 [Health Check] Waiting for server to be ready..."
sleep 15  # 15초 대기 (스프링 시동 시간)

for i in {1..10}; do
    response=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:$NEW_PORT/api/v1/dev/health)
    
    if [ "$response" -ge 200 ] && [ "$response" -lt 500 ]; then
        echo "✅ [Health Check] $NEW_COLOR is ready! (HTTP $response)"
        break
    else
        echo "⏳ [Health Check] Waiting... ($i/10) (HTTP $response)"
        sleep 5
    fi

    if [ "$i" -eq 10 ]; then
        echo "❌ [Error] $NEW_COLOR failed to respond. Deployment stopped."
        docker stop tikit-backend-dev-$NEW_COLOR
        exit 1
    fi
done

# 4. Nginx 설정 파일 업데이트
echo "📝 [Nginx] Updating service-url.inc..."
echo "set \$service_url http://tikit-backend-dev-$NEW_COLOR:8080;" > $SERVICE_URL_INC

# 5. Nginx 리로드
echo "🔄 [Nginx] Reloading configuration..."
docker exec tikit-nginx-dev nginx -s reload

# 6. 구 버전 컨테이너 정리
echo "🛑 [Stop] Stopping old version ($CURRENT_COLOR)..."
if [ "$CURRENT_COLOR" == "blue" ]; then
    OLD_CONTAINER="tikit-backend-dev-blue"
else
    OLD_CONTAINER="tikit-backend-dev-green"
fi

docker stop $OLD_CONTAINER 2>/dev/null || true
docker rm $OLD_CONTAINER 2>/dev/null || true

echo "🎉 [Success] Deployment completed! Active server: $NEW_COLOR"