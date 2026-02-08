# 포팅 매뉴얼 (Porting Manual)

## 1. 프로젝트 빌드 및 환경 구성 (Project Build & Environment)

### 1.1 기술 스택 및 버전 상세 (Tech Stack & Versions)

GitLab 소스 클론 이후 빌드 및 배포를 위한 정확한 버전 및 설정 정보입니다.

| 분류 (Category) | 항목 (Item)    | 상세 사양 (Specifications) | 비고                                     |
| :-------------- | :------------- | :------------------------- | :--------------------------------------- |
| **OS**          | **Server OS**  | **Ubuntu 24.04 LTS**       | AWS EC2 (t3.large 권장)                  |
| **Runtime**     | **Java (JVM)** | **OpenJDK 21**             | Eclipse Temurin (Spring Boot 3.5.9 지원) |
|                 | **Python**     | **3.11-slim**              | AI Service (FastAPI)                     |
|                 | **Node.js**    | **v18.x / v20.x**          | Frontend Build (React Native Expo)       |
| **Web Server**  | **Nginx**      | **Docker Image (Latest)**  | Reverse Proxy, SSL Termination           |
| **WAS**         | **Backend**    | **Spring Boot 3.5.9**      | Embedded Tomcat, Gradle 8.x Build        |
|                 | **AI Server**  | **Uvicorn 0.40.0**         | FastAPI 0.128.0 (ASGI Server)            |
| **Database**    | **RDBMS**      | **MySQL 8.0**              | Character Set: `utf8mb4`                 |
|                 | **NoSQL**      | **Redis Stack (Latest)**   | Caching & Vector Search 지원             |
| **CI/CD**       | **Jenkins**    | **LTS-JDK21**              | Docker-in-Docker Pipeline 사용           |
| **IDE**         | **Backend**    | **IntelliJ IDEA 2024.x**   | Lombok 플러그인 필수                     |
|                 | **Frontend**   | **VS Code (Latest)**       | React Native Tools 확장 설치 권장        |

### 1.2 주요 설정 파일 및 DB 접속 정보 (Configuration Files)

프로젝트 구동에 필수적인 DB 접속 정보, 포트, 인증 키가 정의된 파일 목록입니다.

#### A. Backend (Spring Boot)

- **환경 변수 주입 파일**: `tikit-backend/src/main/resources/application-prod.yml`
  - 설명: 실제 DB 접속 정보는 코드에 하드코딩되지 않고 OS 환경 변수(`${...}`)를 참조합니다.
  - 참조 변수: `${DB_HOST}`, `${DB_NAME}`, `${DB_USERNAME}`, `${DB_PASSWORD}`, `${REDIS_HOST}`
- **공통 설정 파일**: `tikit-backend/src/main/resources/application.yml`
  - 설명: AWS S3, Kakao OAuth, JWT 기본 설정 등이 포함되어 있습니다.
- **Firebase 키**: `tikit-backend/src/main/resources/firebase-key.json`
  - 설명: 서버에서 앱으로 푸시 알림(FCM)을 보내기 위한 비공개 키 파일입니다. (보안 주의)

#### B. Frontend (React Native)

- **Expo 설정**: `tikit-frontend/app.json`
  - 설명: 앱 패키지명(`com.smartconnect.cardexchange`), 버전, 권한(카메라, 위치 등), Kakao Native App Key가 정의되어 있습니다.
- **Google Services**: `tikit-frontend/google-services.json`
  - 설명: Android 앱 빌드 시 필요한 Firebase 연동 파일입니다.

#### C. Infrastructure (Docker & Nginx)

- **운영 배포 설정**: `docker-compose.yml`
  - 설명: MySQL, Redis, AI Service 컨테이너 정의 및 네트워크(`tikit-network`), 볼륨 설정이 포함됩니다.
- **Nginx 라우팅**: `nginx/conf.d/default.conf` & `service-url.inc`
  - 설명: 80 -> 443(SSL) 리다이렉트 및 Blue/Green 배포를 위한 동적 업스트림 변수(`$service_url`) 설정이 포함되어 있습니다.

### 1.3 환경 변수 상세 가이드 (Environment Variables)

빌드 및 배포 시 **프로젝트 루트(`/`)에 `.env` 파일**을 생성하여 아래 값을 필수로 입력해야 합니다.

```bash
# ========================================
# 1. Database Connection (MySQL & Redis)
# ========================================
DB_HOST=tikit-db                  # Docker Compose Service Name
DB_NAME=tikit                     # Database Schema Name
DB_ROOT_PASSWORD=xxxxxxxx         # Root Password
DB_USERNAME=site_user             # Application User
DB_PASSWORD=xxxxxxxx              # Application Password
REDIS_HOST=tikit-redis            # Redis Host (Docker Service Name)
REDIS_PORT=6379

# ========================================
# 2. AWS S3 & CloudFront (Image Server)
# ========================================
AWS_ACCESS_KEY=xxxxxxxxxxxxxxxxxxxx
AWS_SECRET_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
S3_BUCKET_NAME=tikit-user-images
CDN_URL=https://dnmsu2spha214.cloudfront.net

# ========================================
# 3. Security & Validation
# ========================================
JWT_SECRET=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx # 512bit 이상 권장

# ========================================
# 4. AI & External API Keys
# ========================================
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxxxxx
CLOVA_OCR_URL=https://xxxxxxxx.apigw.ntruss.com/custom/v1/...
CLOVA_OCR_KEY=xxxxxxxxxxxxxxxxxxxxxxxx
```

### 1.4 배포 시 특이사항 (Deployment Notes)

**1. 무중단 배포 (Blue/Green Deployment) 구조**

- **스크립트**: `deploy-prod.sh` (운영), `deploy.sh` (개발)
- **동작 원리**:
  1.  현재 실행 중인 컨테이너(`blue` 또는 `green`)를 확인합니다.
  2.  새로운 버전의 컨테이너를 반대편 색상(`green` 또는 `blue`)으로 실행합니다 (`--no-deps` 옵션 사용).
  3.  `curl` 명령어로 새 컨테이너의 `/api/v1/health` 엔드포인트를 10회 체크합니다.
  4.  정상 응답(200 OK) 확인 시, Nginx 컨테이너 내부의 `/etc/nginx/conf.d/service-url.inc` 파일을 수정하여 트래픽을 변경합니다.
  5.  `nginx -s reload` 실행 후 구 버전 컨테이너를 종료합니다.

**2. SSL 인증서 마운트**

- Docker Compose의 Nginx 서비스는 호스트의 `/etc/letsencrypt` 경로를 읽기 전용으로 마운트합니다.
- 배포 전 Certbot 등을 통해 `i14e103.p.ssafy.io` 도메인에 대한 인증서가 호스트에 발급되어 있어야 합니다.

**3. Jenkins CI/CD 권한**

- Jenkins 컨테이너는 호스트의 Docker 소켓(`/var/run/docker.sock`)을 공유받아 실행됩니다 (Docker-in-Docker).
- 따라서 호스트의 `docker-compose.yml` 및 `nginx` 설정 파일을 직접 제어할 수 있습니다.

---

## 2. 외부 서비스 정보 (External Services)

프로젝트 구동을 위해 필요한 외부 API 및 서비스 가입/설정 정보입니다.

| 서비스명 (Service)    | 용도 (Usage)                                  | 설정 및 가입 필요 사항                                                                                                                  | 비용 (Pricing)       |
| :-------------------- | :-------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------- | :------------------- |
| **Kakao Developers**  | **소셜 로그인 (OAuth)**                       | 1. 애플리케이션 생성<br>2. 플랫폼(Android/Web) 등록<br>3. `app.json`에 `nativeAppKey` 등록 (`40e32471...`)<br>4. Redirect URI 설정 필수 | 무료                 |
| **OpenAI API**        | **AI 검색 (Embedding)**<br>**추천 멘트 생성** | 1. API Key 발급 필요<br>2. `.env`의 `OPENAI_API_KEY`에 등록<br>3. 모델: `text-embedding-3-small` / `gpt-4o`                             | 유료 (종량제)        |
| **Naver Cloud Clova** | **OCR (영수증 인식)**                         | 1. Naver Cloud Platform 가입<br>2. Clova OCR Custom Domain 생성 및 배포<br>3. APIGW Invoke URL & Secret Key 발급 후 `.env` 등록         | 유료 (종량제)        |
| **AWS S3**            | **이미지 스토리지**                           | 1. S3 버킷 생성 (`tikit-user-images`)<br>2. Public Access 차단 및 IAM User 생성 (`S3FullAccess`)<br>3. Access/Secret Key 발급           | 유료 (프리티어 가능) |
| **AWS CloudFront**    | **CDN (이미지 전송)**                         | 1. S3 버킷을 Origin으로 설정<br>2. HTTPS 인증서 연동 (ACM)<br>3. 배포 도메인(`dnmsu...cloudfront.net`) `.env` 등록                      | 유료 (트래픽당)      |
| **Google Firebase**   | **FCM (푸시 알림)**                           | 1. 프로젝트 생성 및 Android 앱 추가<br>2. `google-services.json` 다운로드 -> Frontend 폴더<br>3. 서비스 계정 키 생성 -> Backend 폴더    | 무료 (기본)          |
