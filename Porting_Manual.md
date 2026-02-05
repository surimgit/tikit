# 📘 포팅 매뉴얼 (Porting Manual)

## 1. 프로젝트 개요
* **프로젝트명:** TIKIT (팀 코드: E103)
* **배포 환경:** AWS EC2 (Single Instance, t3.large 권장)
* **운영 체제:** Ubuntu 24.04 LTS
* **아키텍처 특징:**
    * Docker Compose를 활용하여 **Prod(운영)**와 **Dev(개발)** 환경을 단일 서버 내에서 논리적으로 격리.
    * **Prod:** 포트 443 (HTTPS) 사용, 외부 접근 최소화.
    * **Dev:** 포트 8443 (HTTPS) 사용, 프로젝트 격리(`-p dev`) 및 네트워크 분리 적용.

---

## 2. 개발 환경 및 기술 스택 (Versions)

| 구분 | 기술 스택 | 버전 (Version) | 비고 |
| :--- | :--- | :--- | :--- |
| **OS** | Ubuntu Linux | 24.04 LTS | AWS EC2 Environment |
| **Container** | Docker | 24.0.x 이상 | Container Runtime |
| **Orchestration**| Docker Compose | v2.29.1 | Multi-Container Management |
| **Language** | Java (JDK) | **OpenJDK 21** | Eclipse Temurin (Backend) |
| **Framework** | Spring Boot | 3.x | Backend Framework |
| **Web Server** | Nginx | Latest (Docker) | Reverse Proxy & SSL Termination |
| **Database** | MySQL | 8.0 | Prod/Dev 각각 격리 운영 |
| **Cache** | Redis | Redis Stack (Latest) | Vector Search 기능 포함 |
| **CI/CD** | Jenkins | LTS-JDK21 | Docker-in-Docker (DinD) 구성 |
| **IDE** | IntelliJ IDEA | 2024.x | Backend 개발 |
| **IDE** | VS Code | Latest | Frontend/Infra 개발 |

---

## 3. 빌드 및 배포 가이드 (Deployment)

**[주의]** 본 프로젝트는 Prod와 Dev 환경이 공존하므로, 배포 시 반드시 **프로젝트 이름(`-p`) 플래그**를 사용해야 합니다.

### 3.1 사전 요구 사항 (Prerequisites)
1.  **Docker & Docker Compose 설치 완료**
2.  **SSL 인증서 발급 (Let's Encrypt)**
    * 인증서 경로: `/etc/letsencrypt/live/i14e103.p.ssafy.io/`
    * 해당 경로가 Docker Volume으로 Nginx에 마운트되어야 함.
3.  **방화벽(UFW) 설정**
    * **ALLOW:** `22`(SSH), `80`(HTTP), `443`(HTTPS), `8443`(Dev HTTPS)
    * **DENY:** `8000`, `8080`, `3306` 등 애플리케이션 직접 접근 포트 차단.

### 3.2 환경 변수 설정 (.env)
프로젝트 루트 경로(`~/S14P11E103/`)에 `.env` 파일을 생성하고 아래 내용을 작성합니다.

```bash
# ========================================
# Database Configuration
# ========================================
DB_ROOT_PASSWORD=xxxx
DB_USERNAME=xxxx
DB_PASSWORD=xxxx

# ========================================
# AWS S3 & CloudFront
# ========================================
AWS_ACCESS_KEY=xxxx
AWS_SECRET_KEY=xxxx
S3_BUCKET_NAME=xxxx
CDN_URL=xxxx

# ========================================
# AI & External APIs
# ========================================
OPENAI_API_KEY=xxxx
CLOVA_OCR_URL=xxxx
CLOVA_OCR_KEY=xxxx

# ========================================
# Application Settings
# ========================================
JWT_SECRET=xxxx

3.3 배포 명령어 (Commands)A. 운영(Production) 환경 배포URL: https://i14e103.p.ssafy.io구성: Jenkins(CI/CD), Nginx(Main), DB(Prod), Redis(Prod), Backend(Prod)명령어:Bash# 1. 프로젝트 루트 폴더로 이동
cd ~/S14P11E103

# 2. 운영용 컨테이너 실행 (프로젝트명: prod)
# 주의: -p prod 옵션 사용 필수
docker compose -p prod -f docker-compose.yml up -d --build
B. 개발(Development) 환경 배포URL: https://i14e103.p.ssafy.io:8443구성: Nginx(Dev), DB(Dev), Redis(Dev), Backend(Dev)특징: HTTP(8000) 접근 시 HTTPS(8443)으로 강제 리다이렉트명령어:Bash# 1. 프로젝트 루트 폴더로 이동
cd ~/S14P11E103

# 2. 개발용 컨테이너 실행 (프로젝트명: dev)
# 주의: -p dev 옵션을 생략하면 Prod 컨테이너와 이름 충돌 및 삭제 발생
docker compose -p dev -f docker-compose.dev.yml up -d --build
4. 데이터베이스 접속 정보보안 강화를 위해 DB 및 Redis 포트는 외부 IP(0.0.0.0)에 개방되지 않았으며, Localhost(127.0.0.1)에만 바인딩되어 있습니다.외부(Local PC)에서 접속하려면 SSH 터널링 설정이 필수입니다.환경서비스컨테이너명내부 포트호스트 바인딩 (Localhost)접속 방법ProdMySQLtikit-db3306(바인딩 없음)Docker Exec 또는 내부망 접속DevMySQLtikit-db-dev33063307 (127.0.0.1)SSH Tunneling (Local:3307 -> Remote:3307)DevRedistikit-redis-dev63796379 (127.0.0.1)SSH Tunneling (Local:6379 -> Remote:6379)DB Dump 파일 위치: exec/dump_latest.sql5. 외부 서비스 정보서비스명활용 용도비고OpenAI API검색 결과 요약 및 사용자 추천 멘트 생성GPT-4o / 3.5 Turbo 활용Naver Clova OCR영수증 이미지 텍스트 추출Custom API Gateway 연동AWS S3사용자 업로드 이미지 및 정적 파일 저장소Public Access 차단 설정6. 시연 시나리오 (Demonstration)서비스 접속: 브라우저에서 https://i14e103.p.ssafy.io 접속 (HTTPS 적용 확인)회원가입/로그인: '카카오로 시작하기' 버튼 클릭 -> 소셜 로그인 완료 후 메인 대시보드 이동티켓 등록 (OCR):[티켓 등록] 버튼 클릭영수증/티켓 이미지 업로드Naver Clova OCR 인식 결과 확인 및 수정 후 저장AI 검색:검색창에 "이번 달 서울에서 열리는 재즈 페스티벌 찾아줘" 입력OpenAI 기반 검색 결과, 요약 정보, 추천 티켓 리스트 확인마이페이지:등록한 티켓 목록 확인 및 통계 그래프 확인