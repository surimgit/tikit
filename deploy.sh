#!/bin/bash

# ==============================================================================
# [Blue/Green Deployment Script]
# 1. Check current running container
# 2. Start new container (New Color)
# 3. Health Check
# 4. Update Nginx variable file (service-url.inc)
# 5. Reload Nginx
# 6. Stop old container (Old Color)
# ==============================================================================

# Configuration
DOCKER_COMPOSE_FILE="docker-compose.dev.yml"
SERVICE_URL_INC="./nginx/conf.d-dev/service-url.inc"

echo "🚀 [Deploy] Starting Blue/Green deployment..."

# 1. Check current running container
IS_BLUE=$(docker ps --format "{{.Names}}" | grep tikit-backend-dev-blue)

if [ -z "$IS_BLUE" ]; then
    # Blue is down => Green is running => Start Blue
    CURRENT_COLOR="green"
    NEW_COLOR="blue"
    NEW_PORT=8081
else
    # Blue is up => Start Green
    CURRENT_COLOR="blue"
    NEW_COLOR="green"
    NEW_PORT=8082
fi

echo "🔄 [Switch] Current: $CURRENT_COLOR -> New: $NEW_COLOR"

# Check for docker compose availability
if docker compose version >/dev/null 2>&1; then
    DOCKER_CMD="docker compose"
else
    DOCKER_CMD="docker-compose"
fi

echo "🐳 [Docker] Starting $NEW_COLOR container..."
# Command fixed: use detected command
$DOCKER_CMD -f $DOCKER_COMPOSE_FILE up -d --build backend-dev-$NEW_COLOR

# 3. Health Check
echo "🏥 [Health Check] Waiting for server to be ready..."
sleep 10 

for i in {1..10}; do
    # Check Health Check Endpoint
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

# 4. Update Nginx variable file
echo "📝 [Nginx] Updating service-url.inc..."
# Important: Use container name for internal Docker network
echo "set \$service_url http://tikit-backend-dev-$NEW_COLOR:8080;" > $SERVICE_URL_INC

# 5. Reload Nginx
echo "🔄 [Nginx] Reloading configuration..."
docker exec tikit-nginx-dev nginx -s reload

# 6. Stop old container
echo "🛑 [Stop] Stopping old version ($CURRENT_COLOR)..."
docker stop tikit-backend-dev-$CURRENT_COLOR
# docker rm tikit-backend-dev-$CURRENT_COLOR # Uncomment if you want to remove the container

echo "🎉 [Success] Deployment completed! Active server: $NEW_COLOR"