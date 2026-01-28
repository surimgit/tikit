#!/bin/bash

# ==============================================================================
# [Blue/Green Deployment Script - Final Version]
# ==============================================================================

# [설정] 환경에 맞게 파일명 및 경로 지정
DOCKER_COMPOSE_FILE="docker-compose.dev.yml"
# 주의: Nginx 컨테이너와 볼륨 마운트된 호스트 경로 확인 필수 (conf.d-dev)
SERVICE_URL_INC="./nginx/conf.d-dev/service-url.inc"

echo "🚀 [Deploy] Starting Blue/Green deployment..."

# 0. Docker Compose 명령어 감지
if docker compose version >/dev/null 2>&1; then
    DOCKER_CMD="docker compose"
else
    DOCKER_CMD="docker-compose"
fi
echo "🛠 [Config] Using command: $DOCKER_CMD"

# 1. 현재 실행 중인 컨테이너 확인 (Blue가 켜져 있나?)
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

# [청소] 배포할 자리에 있는 좀비 컨테이너 제거
echo "🧹 [Clean] Removing pending $NEW_COLOR container..."
docker rm -f tikit-backend-dev-$NEW_COLOR 2>/dev/null || true

# [실행] --no-deps로 DB 재시작 방지
echo "🚀 [Start] Booting up $NEW_COLOR..."
$DOCKER_CMD -f $DOCKER_COMPOSE_FILE up -d --build --no-deps backend-dev-$NEW_COLOR

# 3. 헬스 체크 (Health Check)
echo "🏥 [Health Check] Waiting for server to be ready..."
# 아까 부팅에 20초 걸렸으므로 여유 있게 25초 대기
sleep 25

for i in {1..10}; do
    # [핵심] 컨테이너 내부(8080)에서 직접 헬스 체크 (외부 포트 무관)
    # 엔드포인트: /api/v1/health (컨트롤러 주소)
    
    if docker exec tikit-backend-dev-$NEW_COLOR curl -s http://127.0.0.1:8080/api/v1/health >/dev/null 2>&1; then
        HTTP_CODE=$(docker exec tikit-backend-dev-$NEW_COLOR curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8080/api/v1/health)
    elif docker exec tikit-backend-dev-$NEW_COLOR wget -q --spider http://127.0.0.1:8080/api/v1/health >/dev/null 2>&1; then
        HTTP_CODE=200
    else
        HTTP_CODE=000
    fi
    
    if [ "$HTTP_CODE" -ge 200 ] && [ "$HTTP_CODE" -lt 500 ]; then
        echo "✅ [Health Check] $NEW_COLOR is ready! (Internal Check: $HTTP_CODE)"
        break
    else
        echo "⏳ [Health Check] Waiting... ($i/10) (HTTP Code: $HTTP_CODE)"
        sleep 5
    fi

    if [ "$i" -eq 10 ]; then
        echo "❌ [Error] $NEW_COLOR failed to respond."
        echo "📜 [Log Tail] Checking logs for debugging..."
        docker logs --tail 20 tikit-backend-dev-$NEW_COLOR
        
        # 실패 시 컨테이너 종료
        docker stop tikit-backend-dev-$NEW_COLOR
        exit 1
    fi
done

# 4. Nginx 설정 파일 업데이트
echo "📝 [Nginx] Updating service-url.inc..."
# 내부 통신이므로 포트는 무조건 8080
echo "set \$service_url http://tikit-backend-dev-$NEW_COLOR:8080;" > $SERVICE_URL_INC

# 5. Nginx 리로드
echo "🔄 [Nginx] Reloading configuration..."
# Nginx 컨테이너 이름 확인 (tikit-nginx-dev)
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