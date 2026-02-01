# 1. 베이스 이미지: 젠킨스 LTS (JDK 21 포함)
FROM jenkins/jenkins:lts-jdk21

# 2. 루트 권한으로 전환 (설치를 위해)
USER root

# 3. 필수 유틸리티 및 [중요] Docker CLI 설치
# docker.io가 있어야 젠킨스가 도커 명령어를 쓸 수 있습니다.
RUN apt-get update && \
    apt-get install -y wget unzip docker.io && \
    rm -rf /var/lib/apt/lists/*

# Node.js 20.x 설치 (React Native 빌드 필수)
RUN mkdir -p /etc/apt/keyrings && \
    curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | gpg --dearmor -o /etc/apt/keyrings/nodesource.gpg && \
    echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_20.x nodistro main" | tee /etc/apt/sources.list.d/nodesource.list && \
    apt-get update && \
    apt-get install -y nodejs && \
    npm install -g yarn
RUN curl -L "https://github.com/docker/compose/releases/download/v2.29.1/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose && \
    chmod +x /usr/local/bin/docker-compose
# 4. 안드로이드 SDK 환경 변수 설정
ENV ANDROID_HOME /opt/android-sdk-linux
ENV PATH ${PATH}:${ANDROID_HOME}/cmdline-tools/latest/bin:${ANDROID_HOME}/platform-tools

# 5. 안드로이드 SDK 다운로드 및 설치
RUN mkdir -p ${ANDROID_HOME}/cmdline-tools \
    && wget -q https://dl.google.com/android/repository/commandlinetools-linux-10406996_latest.zip -O /tmp/tools.zip \
    && unzip -q /tmp/tools.zip -d ${ANDROID_HOME}/cmdline-tools \
    && mv ${ANDROID_HOME}/cmdline-tools/cmdline-tools ${ANDROID_HOME}/cmdline-tools/latest \
    && rm /tmp/tools.zip

# 6. 라이선스 동의 및 필수 패키지 설치
RUN yes | sdkmanager --licenses \
    && sdkmanager "platform-tools" "platforms;android-34" "build-tools;34.0.0"

# 7. 타임존 설정 (한국 시간 - 로그 확인용)
ENV TZ=Asia/Seoul
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone

# 8. 다시 젠킨스 유저로 전환
USER jenkins