#!/bin/bash

# ==============================================================================
# [Blue/Green 배포 스크립트 - 동적 변수 방식]
# ==============================================================================

# 설정 파일 경로
DOCKER_COMPOSE_FILE="docker-compose.dev.yml"
SERVICE_URL_INC="./nginx/conf.d-dev/service-url.inc"

echo "🚀 [Deploy] Blue/Green 배포를 시작합니다."

# 1. 현재 실행 중인 컨테이너 확인 (Blue가 켜져 있는지 확인)
IS_BLUE=$(docker ps --format "{{.Names}}" | grep tikit-backend-dev-blue)

if [ -z "$IS_BLUE" ]; then
    # Blue가 꺼져있음 == Green이 돌고 있음 ==> Blue를 켤 차례
    CURRENT_COLOR="green"
    NEW_COLOR="blue"
    NEW_PORT=8081
else
    # Blue가 켜져있음 == Blue가 돌고 있음 ==> Green을 켤 차례
    CURRENT_COLOR="blue"
    NEW_COLOR="green"
    NEW_PORT=8082
fi

echo "🔄 [Switch] 현재: $CURRENT_COLOR -> 배포할 색상: $NEW_COLOR"

# 2. 새로운 컨테이너 실행
echo "🐳 [Docker] $NEW_COLOR 컨테이너를 실행합니다..."
docker-compose -f $DOCKER_COMPOSE_FILE up -d --build backend-dev-$NEW_COLOR

# 3. Health Check
echo "🏥 [Health Check] 서버가 올라올 때까지 대기합니다..."
sleep 10 

for i in {1..10}; do
    # Health Check Endpoint 찌르기
    response=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:$NEW_PORT/api/v1/dev/health)
    
    if [ "$response" -ge 200 ] && [ "$response" -lt 500 ]; then
        echo "✅ [Health Check] $NEW_COLOR 정상 응답! (HTTP $response)"
        break
    else
        echo "⏳ [Health Check] 대기 중... ($i/10) (HTTP $response)"
        sleep 5
    fi

    if [ "$i" -eq 10 ]; then
        echo "❌ [Error] $NEW_COLOR 서버 응답 없음. 배포 실패!"
        docker stop tikit-backend-dev-$NEW_COLOR
        exit 1
    fi
done

# 4. Nginx 설정 변경 (동적 변수 파일 덮어쓰기)
echo "📝 [Nginx] service-url.inc 파일을 업데이트합니다."
# 중요: 컨테이너 내부 8080포트로 연결 (도커 네트워크 상의 이름 사용)
echo "set \$service_url http://tikit-backend-dev-$NEW_COLOR:8080;" > $SERVICE_URL_INC

# 5. Nginx Reload
echo "🔄 [Nginx] 설정을 재로딩합니다..."
docker exec tikit-nginx-dev nginx -s reload

# 6. 이전 컨테이너 종료
echo "🛑 [Stop] 이전 버전($CURRENT_COLOR)을 종료합니다."
docker stop tikit-backend-dev-$CURRENT_COLOR
# docker rm tikit-backend-dev-$CURRENT_COLOR # (필요시 주석 해제하여 삭제)

echo "🎉 [Success] 배포 완료! 현재 활성화된 서버: $NEW_COLOR"