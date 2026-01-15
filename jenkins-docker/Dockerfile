# 1. 베이스 이미지: 젠킨스 LTS (JDK 21 포함)
FROM jenkins/jenkins:lts-jdk21

# 2. 루트 권한으로 전환 (설치를 위해)
USER root

# 3. 필수 유틸리티 설치
RUN apt-get update && apt-get install -y wget unzip

# 4. 안드로이드 SDK 환경 변수 설정
ENV ANDROID_HOME /opt/android-sdk-linux
ENV PATH ${PATH}:${ANDROID_HOME}/cmdline-tools/latest/bin:${ANDROID_HOME}/platform-tools

# 5. 안드로이드 SDK 다운로드 및 설치 (Command Line Tools)
RUN mkdir -p ${ANDROID_HOME}/cmdline-tools \
    && wget -q https://dl.google.com/android/repository/commandlinetools-linux-10406996_latest.zip -O /tmp/tools.zip \
    && unzip -q /tmp/tools.zip -d ${ANDROID_HOME}/cmdline-tools \
    && mv ${ANDROID_HOME}/cmdline-tools/cmdline-tools ${ANDROID_HOME}/cmdline-tools/latest \
    && rm /tmp/tools.zip

# 6. 라이선스 동의 및 필수 패키지 설치
RUN yes | sdkmanager --licenses \
    && sdkmanager "platform-tools" "platforms;android-34" "build-tools;34.0.0"

# 7. 다시 젠킨스 유저로 전환
USER jenkins