# 1. Base Image (Java 21)
FROM gradle:jdk21-jammy AS builder

# 2. 작업 디렉토리 설정
WORKDIR /app

# 3. 소스 코드 복사 (의존성 캐싱을 위해 build.gradle 먼저 복사)
COPY build.gradle settings.gradle ./
COPY src ./src

# 4. 빌드 수행 (테스트 제외하고 빌드하여 속도 향상)
RUN gradle clean build -x test --no-daemon

# --- 실행 단계 (Runtime Stage) ---
FROM eclipse-temurin:21-jre-jammy

WORKDIR /app

# 5. 빌드된 JAR 파일 복사
COPY --from=builder /app/build/libs/*.jar app.jar

# 6. 실행 명령어
# 컨테이너가 시작될 때 스프링 부트를 실행합니다.
ENTRYPOINT ["java", "-jar", "app.jar"]