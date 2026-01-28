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

# [청소] 배포할 자리에 있는 좀비 컨테이너 제거 (충돌 방지 핵심!)
echo "🧹 [Clean] Removing pending $NEW_COLOR container..."
docker rm -f tikit-backend-dev-$NEW_COLOR 2>/dev/null || true

# [실행] --no-deps로 DB 재시작 방지
echo "🚀 [Start] Booting up $NEW_COLOR..."
$DOCKER_CMD -f $DOCKER_COMPOSE_FILE up -d --build --no-deps backend-dev-$NEW_COLOR

# 3. 헬스 체크 (Health Check) - 호스트 기반 체크로 변경 (안전함)
echo "🏥 [Health Check] Waiting for server to be ready..."
sleep 20 # 스프링 부트 시동 대기

for i in {1..10}; do
    # EC2 호스트에서 포트(8081 or 8082)로 직접 찌릅니다.
    # 엔드포인트가 /api/v1/dev/health 인지 /api/health 인지 확인 필요 (여기선 dev/health로 가정)
# (수정 전)
# response=$(curl ... http://127.0.0.1:8080/api/v1/health)

# (수정 후) Actuator 사용 추천
if docker exec tikit-backend-dev-$NEW_COLOR curl -s http://127.0.0.1:8080/actuator/health >/dev/null 2>&1; then
    HTTP_CODE=$(docker exec tikit-backend-dev-$NEW_COLOR curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8080/actuator/health)
    if [ "$HTTP_CODE" -ge 200 ] && [ "$HTTP_CODE" -lt 500 ]; then
        echo "✅ [Health Check] $NEW_COLOR is ready! (HTTP $HTTP_CODE)"
        break
    else
        echo "⏳ [Health Check] Waiting... ($i/10) (HTTP $HTTP_CODE)"
        sleep 5
    fi

    if [ "$i" -eq 10 ]; then
        echo "❌ [Error] $NEW_COLOR failed to respond. Deployment stopped."
        # 실패 시 로그 꼬리 보여주기
        docker logs --tail 20 tikit-backend-dev-$NEW_COLOR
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