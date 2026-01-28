#!/bin/bash

# ==============================================================================
# [Blue/Green Deployment Script - Final Version]
# ==============================================================================

# [설정] 환경에 맞게 파일명 및 경로 지정
DOCKER_COMPOSE_FILE="docker-compose.dev.yml"
# 주의: docker-compose.yml에서 마운트한 호스트 경로와 일치해야 함
SERVICE_URL_INC="./nginx/conf.d-dev/service-url.inc"

echo "🚀 [Deploy] Starting Blue/Green deployment..."

# 0. Docker Compose 명령어 감지 (V1 vs V2 호환성)
if docker compose version >/dev/null 2>&1; then
    DOCKER_CMD="docker compose"
else
    DOCKER_CMD="docker-compose"
fi
echo "🛠 [Config] Using command: $DOCKER_CMD"

# 1. 현재 실행 중인 컨테이너 확인 (Blue가 켜져 있나?)
IS_BLUE=$(docker ps --format "{{.Names}}" | grep tikit-backend-dev-blue)

if [ -z "$IS_BLUE" ]; then
    # Blue가 없으면(Green이 켜져 있거나 둘 다 꺼져 있음) -> Blue 배포
    echo "🎯 [Target] Current: Green (or None) -> Deploying: BLUE"
    CURRENT_COLOR="green"
    NEW_COLOR="blue"
    NEW_PORT=8081
else
    # Blue가 켜져 있음 -> Green 배포
    echo "🎯 [Target] Current: Blue -> Deploying: GREEN"
    CURRENT_COLOR="blue"
    NEW_COLOR="green"
    NEW_PORT=8082
fi

# 2. 새 컨테이너 빌드 및 실행
echo "🐳 [Docker] Starting $NEW_COLOR container..."
# [핵심 수정 ⭐] --no-deps: DB/Redis 재시작 방지 (이거 없으면 DB 충돌남)
$DOCKER_CMD -f $DOCKER_COMPOSE_FILE up -d --build --no-deps backend-dev-$NEW_COLOR

# [핵심 수정 ⭐] 배포할 자리에 좀비 컨테이너가 있으면 강제 삭제하고 시작
echo "🧹 [Clean] Removing pending $NEW_COLOR container..."
docker rm -f tikit-backend-dev-$NEW_COLOR 2>/dev/null || true

# 3. 헬스 체크 (Health Check)
echo "🏥 [Health Check] Waiting for server to be ready..."
sleep 10  # 스프링 부트 시동 시간 대기

for i in {1..10}; do
    # 작성해주신 엔드포인트 반영 (/api/v1/dev/health)
    response=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:$NEW_PORT/api/v1/dev/health)
    
    # 200~499 사이면 서버가 뜬 것으로 간주 (401 Unauthorized도 서버는 살아있는 것임)
    if [ "$response" -ge 200 ] && [ "$response" -lt 500 ]; then
        echo "✅ [Health Check] $NEW_COLOR is ready! (HTTP $response)"
        break
    else
        echo "⏳ [Health Check] Waiting... ($i/10) (HTTP $response)"
        sleep 5
    fi

    if [ "$i" -eq 10 ]; then
        echo "❌ [Error] $NEW_COLOR failed to respond. Deployment stopped."
        # 실패 시 방금 띄운 컨테이너 중지
        docker stop tikit-backend-dev-$NEW_COLOR
        exit 1
    fi
done

# 4. Nginx 설정 파일 업데이트 (스위칭)
echo "📝 [Nginx] Updating service-url.inc..."
# 도커 내부 통신이므로 컨테이너 이름(tikit-backend-dev-...)과 내부 포트(8080) 사용
echo "set \$service_url http://tikit-backend-dev-$NEW_COLOR:8080;" > $SERVICE_URL_INC

# 5. Nginx 리로드 (설정 적용)
echo "🔄 [Nginx] Reloading configuration..."
# Nginx 컨테이너 이름이 'tikit-nginx-dev'인지 확인 필수
docker exec tikit-nginx-dev nginx -s reload

# 6. 구 버전 컨테이너 정리
echo "🛑 [Stop] Stopping old version ($CURRENT_COLOR)..."
if [ "$CURRENT_COLOR" == "blue" ]; then
    OLD_CONTAINER="tikit-backend-dev-blue"
else
    OLD_CONTAINER="tikit-backend-dev-green"
fi

docker stop $OLD_CONTAINER
# [추가] 정지 후 삭제까지 해줘야 깔끔함 (다음 배포 때 충돌 방지)
docker rm $OLD_CONTAINER || true

echo "🎉 [Success] Deployment completed! Active server: $NEW_COLOR"