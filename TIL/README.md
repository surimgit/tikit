# **Architecture Overview (전체 구조도)**

AWS EC2 단일 인스턴스 내에서 Docker 기반으로 구동되는 올인원(All-in-One) 아키텍처
>

![티킷_시스템_아키텍쳐](./티킷_시스템_아키텍쳐.png)

### Tech Stack & Version (기술 스택 상세)

| 분류 | 기술명 (Tech) | 버전 (Version) | 역할 및 비고 |
| --- | --- | --- | --- |
| **Server** | AWS EC2 | Ubuntu 22.04 LTS | 수령받을 예정 |
| **Language** | Java / JDK | **21 (LTS)** | Temurin OpenJDK 사용 |
| **Framework** | Spring Boot | 3.5.9 | Gradle 빌드 시스템 |
| **Database** | MySQL | **8.0** | 공용 DB (EC2 호스팅) |
| **Cache** | Redis | Alpine | 인증 토큰 및 세션 캐싱 |
| **Infra** | Docker | Latest | 컨테이너 가상화 (All-in-One) |
| **Proxy** | Nginx | Latest | SSL 인증(Let's Encrypt), 포트 포워딩 |
| **CI/CD** | Jenkins | LTS | 자동 배포 파이프라인 구축 |

## **Architecture Layers (계층별 상세 설명)**

### **Tier 1: 유입 계층**

- **Component:** **Nginx**
- **Role:** 외부의 모든 요청을 가장 먼저 받아내는 관문
- **Key Tasks:**
    - **SSL Terminatio:** HTTPS 암호화를 여기서 해제하여 내부 트래픽 부담 감소
    - **Reverse Proxy:** `/api` 요청은 Spring으로, 정적 파일 요청은 별도 처리하는 등 교통 정리를 담당

### **Tier 2: 애플리케이션 계층**

- **Component:** **Spring Boot (Container)**
- **Role:** 실제 비즈니스 로직을 처리하는 계층
- **Key Tasks:**
    - **Stateless:** 서버가 재시작되어도 상태를 기억하지 않도록 설계(세션은 Redis에 위임)하여, 언제든 컨테이너를 갈아끼울 수 있는 **유연성**을 확보

### **Tier 3: Persistence Layer (데이터 계층)**

- **Components:** **MySQL 8.0**, **Redis**
- **Role:** 데이터의 영속성과 성능
- **Structure:**
    - **MySQL:** 회원 정보, 명함 데이터 등 핵심 원장 데이터를 저장하고 **Volume Mount**를 통해 컨테이너가 삭제되어도 데이터는 EC2 디스크에 안전하게 남음.
    - **Redis:** 로그인 토큰(Refresh Token) 및 자주 조회되는 명함 데이터를 캐싱하여 DB 부하 감소

### **Tier 4: Management Layer (관리 계층)**

- **Components:** **Jenkins**, **Docker Socket**, **GitLab**, **S3**
- **Role:** 개발 효율성과 배포 자동화
- **Key Feature:**
    - **All-in-One CD:** 별도의 배포 서버 없이, Jenkins가 **Docker Socket 공유 기술**을 이용해 EC2 내부의 Spring 컨테이너를 직접 제어

## 트래픽 흐름

**1. Request Processing (요청 처리)**

- **진입 (Entry):** 사용자는 `https://api.tikit.com` (예시)으로 접속합니다.
- **보안 (SSL/TLS):** **Nginx**가 443 포트(HTTPS)에서 요청을 받아 SSL 복호화를 수행합니다.
- **라우팅 (Routing):**
    - `/api/**` 로 시작하는 요청 $\rightarrow$ **Spring Boot (Container Port 8080)**로 전달
    - 그 외 요청 $\rightarrow$ Nginx 설정에 따라 차단하거나 정적 페이지 반환
- **데이터 처리:** Spring Boot는 필요에 따라 **MySQL(3306)** 혹은 **Redis(6379)**와 내부망으로 통신하여 데이터를 가져옵니다.

**2. Frontend Deployment (프론트엔드 배포 정책)**

> Note: 본 프로젝트의 Frontend는 Mobile App이므로 EC2 내부에 컨테이너로 배포되지 않습니다.
> 
- **React Native:** 사용자 단말(Mobile Device)에서 실행되며, EC2 서버와는 오직 **REST API (JSON)** 및 **WebSocket**으로만 통신합니다.
- **Artifact:** `.apk` (Android) / `.ipa` (iOS) 형태로 빌드되어 별도 스토어 또는 스토리지(S3)를 통해 배포됩니다.

## CI/CD Pipeline (배포 자동화 프로세스)

개발자가 코드를 수정하여 `master` 브랜치에 반영했을 때, 서버에 자동으로 배포되는 기술적 흐름

### **1. Code Push & Trigger (이벤트 발생)**

- Backend 개발자가 GitLab 저장소의 `master` 브랜치에 코드를 `Push`
- GitLab에 설정된 **Webhook**이 Jenkins 서버에 신호를 보내 "새로운 코드가 업데이트되었다"고 알림.

### **2. Build & Test (빌드 및 테스트)**

- Jenkins가 GitLab에서 최신 코드를 `Clone`
- `./gradlew clean build` 명령어를 실행하여 코드 컴파일 및 **JUnit 단위 테스트**를 수행
- **[검증]** 테스트에 실패할 경우 파이프라인은 즉시 중단되며 배포가 진행X
- 빌드 성공 시, 실행 가능한 `.jar` 파일(Artifact) 생성

### **3. Containerization (도커 이미지 생성)**

- 프로젝트 최상단의 `Dockerfile`을 읽어 실행 가능한 Docker Image를 x빌드
- Jenkins는 EC2 호스트의 도커 소켓(`docker.sock`)을 공유받아 사용하므로, 별도의 레지스트리 전송 없이 로컬에 이미지 생성

### **4. Deployment (컨테이너 교체 및 배포)**

- **Stop & Remove:** 기존에 8080 포트에서 실행 중이던 구버전 Spring Boot 컨테이너를 중지하고 삭제
- **Run New Container:** 방금 빌드한 최신 이미지를 기반으로 새로운 컨테이너를 실행
- **Port Mapping:** 호스트의 내부 포트와 컨테이너의 8080 포트를 연결하여 Nginx가 트래픽을 전달.

### **5. Service Live (배포 완료)**

- 새로운 컨테이너가 Spring Boot 초기화를 마치면(약 10~30초 소요), Nginx를 통해 다시 정상적인 API 요청 처리가 가능

# 개발가이드

---

# GITLAB

## 1. 깃랩 클론

### C 드라이브 혹은 자신이 프로젝트를 관리할 루트 폴더로 이동.

- tikit 폴더를 따로 만들지 마시고, **C면 C**, **SSAFY면 SSAFY**에서 터미널을 열어 주시면 됩니다.

### **git clone https://lab.ssafy.com/s14-webmobile4-sub1/S14P11E103.git**

- tikit-backend, tikit-frontend 프로젝트 폴더가 들어 있습니다.
- 현재는 스프링 프로젝트만 만들어져 있습니다.

## 2. 개발 환경 설정

### 필수 파일 배치 (보안)

보안상 Git에 포함되지 않은 설정 파일들을 제가 따로 공유해 드립니다. 아래 경로에 **정확히** 넣어주세요.

- **Backend:** `tikit-backend/src/main/resources/application.yml`

### 로컬 데이터베이스(MySQL) 설정

모두의 코드가 수정 없이 돌아가려면 **DB 이름과 계정 정보**가 반드시 일치해야 합니다.

- **DB 이름:** `tikit_db`
- **사용자명:** `root`
- **비밀번호:** `1234`
- **DB 생성 명령어:**
    
    ```sql
    CREATE DATABASE tikit_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
    ```
    

### 개발 툴(IDE) 권장 설정

- **IntelliJ / VS Code:** `Lombok` 플러그인 설치 필수.
- **Java 버전:** JDK **21** (팀 공통 버전 확인).

---

## 3. 반드시 브랜치 생성 후 기능마다 개발

### **cd tikit-backend OR cd tikit-frontend**

### develop 브랜치로 이동하고 task 브랜치를 새로 만들어주셔야 합니다!

### git checkout develop
git pull origin develop

- **브랜치 명명 규칙** (**소문자**만 사용)
    - **형식:** `파트/타입-도메인-상세내용`
    - **파트:** `fe` (Frontend), `be` (Backend), `infra` (Infrastructure)
- **도메인(Domain) 기준**
    - **백엔드:** API의 첫 번째 경로명 (`auth`, `user`, `po` 등)
    
    | **분류** | **도메인명(Domain)** | **예시 브랜치명** | **대상 작업** |
    | --- | --- | --- | --- |
    | **인증/인가** | `auth` | `be/feat-auth-login` | 로그인, 회원가입, 토큰 처리 |
    | **회원 관리** | `user` | `be/fix-user-profile` | 마이페이지, 회원 정보 수정 |
    | **게시판/글** | `post` | `be/feat-post-list` | 게시글 CRUD 로직 |
    | **알림** | `alarm` | `be/feat-alarm-push` | 푸시 알림, 실시간 알림 |
    | **공통/설정** | `common` | `be/chore-common-config` | DB 설정, 전역 예외 처리 |
- **프론트엔드:**
    - 공통 UI: `layout`, `common`, `design`
    - 페이지별: `main`, `search`, `mypage` 등
    
    | **분류** | **도메인명(Domain)** | **예시 브랜치명** | **대상 작업** |
    | --- | --- | --- | --- |
    | **공통 레이아웃** | `layout` | `fe/feat-layout-navbar` | 하단 탭바, 상단 헤더, 사이드바 |
    | **공통 컴포넌트** | `common` | `fe/feat-common-button` | 공통 버튼, 모달, 입력창 |
    | **메인 화면** | `main` | `fe/feat-main-banner` | 홈 화면 UI 및 배너 |
    | **회원/마이페이지** | `user` | `fe/style-user-mypage` | 프로필 화면, 설정 화면 |
    | **설정/통신** | `core` | `fe/chore-core-axios` | API 인스턴스 설정, 라우터 설정 |
- **작업 종류:**
    
    
    | 커밋 유형 | 의미 |
    | --- | --- |
    | `Feat` | 새로운 기능 추가 |
    | `Fix` | 버그 수정 |
    | `Docs` | 문서 수정 |
    | `Style` | 코드 formatting, 세미콜론 누락, 코드 자체의 변경이 없는 경우 |
    | `Refactor` | 코드 리팩토링 |
    | `Test` | 테스트 코드, 리팩토링 테스트 코드 추가 |
    | `Chore` | 패키지 매니저 수정, 그 외 기타 수정 ex) .gitignore |
    | `Design` | CSS 등 사용자 UI 디자인 변경 |
    | `Comment` | 필요한 주석 추가 및 변경 |
    | `Rename` | 파일 또는 폴더 명을 수정하거나 옮기는 작업만인 경우 |
    | `Remove` | 파일을 삭제하는 작업만 수행한 경우 |
    | `!BREAKING CHANGE` | 커다란 API 변경의 경우 |
    | `!HOTFIX` | 급하게 치명적인 버그를 고쳐야 하는 경우 |
- **예시:** `be/feat-auth-login`, `fe/feat-layout-navbar`
- 형식: git checkout -b [브랜치명]
**Ex. git checkout -b be/feat-auth-login**

---

## 4. 커밋 메시지 및 푸쉬 규칙

- **형식:** `[파트] 타입: 상세내용` (타입은 대문자 시작)
- **이유:** 모노레포 특성상 파트 구분을 최우선으로 하여 가독성을 높임.

### [파트별 커밋 예시]

| **파트** | **예시 커밋 메시지** |
| --- | --- |
| **Backend** | `[BE] Feat: 로그인 API 구현` |
| **Frontend** | `[FE] Style: 메인 페이지 하단바 디자인 수정` |

```bash
# 1. 내 파트 폴더로 이동
cd tikit-backend  # 또는 cd tikit-frontend

# 2. 작업 브랜치 생성 (반드시 develop에서 생성)
git checkout -b be/feat-auth-login

# 3. 코드 수정 후 빌드 테스트 (백엔드 필수)
./gradlew clean build  # BUILD SUCCESS 확인 필수

# 4. 커밋 및 푸시
git add .
git commit -m "[BE] Feat: 로그인 API 구현"
git push origin be/feat-auth-login
```

---

## 5. 작업 종료 및 로컬 동기화

**머지(Merge)**가 완료된 후, **내 컴퓨터(로컬)**를 최신 상태로 유지하고 다음 작업을 준비하는 필수 과정입니다.

- 로컬 브랜치 삭제 및 마스터 이동

작업이 끝난 브랜치는 로컬에서도 지워주는 것이 깔끔합니다.

```bash
# 1. 디벨롭 브랜치로 복귀
git checkout develop

# 2. 작업이 끝난 로컬 브랜치 삭제 (안전하게 -d 사용)
# 예: git branch -d be/feat-auth-login
git branch -d [방금_작업한_브랜치명]
```

- 디벨롭 브랜치 최신화 (중요!)

다른 팀원이 머지한 최신 코드들을 내 컴퓨터로 가져와서 동기화합니다.

```bash
# 서버의 최신 코드를 내 마스터 브랜치에 반영
git pull origin develop
```

---

## 6. 새로운 작업 시작

다시 새로운 기능을 만들 때는 반드시 **최신화된 develop**에서 시작해야 합니다.

```bash
# 1. (현재 develop 브랜치인지 확인 후) 새로운 브랜치 생성
# 형식: git checkout -b 파트/타입-도메인-상세내용
git checkout -b be/feat-user-logout

# 2. 다시 각자 파트 폴더로 이동하여 개발 시작
cd tikit-backend  # 또는 cd tikit-frontend
```

# CICD 개인 공부(미완)
## 개념

### CI: Continuous Integration (지속적인 통합)

- 개발 → 빌드 → 테스트를 자동화하는 것

### **CD: Continuous Deployment (지속적인 배포)**

- 배포를 자동화하는 것

## 필요성

- 프로젝트를 담당하는 인원이 많을 때
    - 인원이 많아질수록 코드 변경 정도와 충돌이 심해지고, 각자 작업한 코드가 프로젝트에 정상적으로 반영되는지가 더욱 중요해진다.
- 프로젝트의 규모가 크고 복잡할 때
    - 다양한 환경을 고려할 확률이 높아질수록 이에 따라 배포 시 필요한 작업이 많아질 수 있다.

그럼 이제 개발자의 코딩에서 부터 사용자의 서비스 이용까지 배포의 흐름을 한번 싹 잡고 갈 필요가 있다.

모든 용어는 나중에 개념을 잡도록 할 테니 일단 용어의 뜻은 제쳐두고 파이프라인 부터 알아보자

1. 생산(개발자의 코딩)
- 개발자:
    - Java 코드를 작성하고 테스트한다
    - git push
- GitHub Actions(CI)
    - master(main)에 push된 코드를 테스트하고 gradle build로 jar 파일을 생성한다
    - 작성된 DockerFile을 읽어서 jar파일과 jdk, 의존성 라이브러리를 합쳐서 Docker Image를 생성한다
1. 유통
- Docker Hub / AWS ECR (Registry)
    - 행동: GitHub Actions를 통해 만들어진 DockerImage를 docker push 명령어로 이미지를 업로드한다.
1. 판매 (CD)
- AWS EC2에 설치된 Docker Engine에게 GitHub Actions가 명령을 내린다
- 깃허브 액션이 SSH(Secure Shell)에 접속하여 로그인에 성공해서 명령을 내림
- docker pull: hub or ECR에서 최신 Docker Image를 땡겨옴
- docker stop: 지금 돌고 있는 도커 이미지 중지
- docker run: 방금 가져온 도커 이미지 실행
- EC2 내부에서 이미지를 통해 생성된 컨테이너 실행(Spring Boot)
1. 사용자의 소비
- 사용자가 브라우저창의 EC2의 IP주소를 입력
- 요청이 넷을 타고 EC2에 도착
- Port 80을 통과하여 생성되어 있는 컨테이너 안으로 들어감
- Spring Boot가 요청을 받아서 HTTP 통신으로 사용자에게 전달

# 0-1. Docker

Go언어로 작성된 리눅스 **컨테이너 기반**으로하는 **오픈소스 가상화 플랫폼**이다.

DockerFile, Docker Image, Docker Hub, Docker, Docker Container가 배포에 필요한 Docker의 개념들이다.

### DockerImage

컨테이너를 실행할 수 있는 실행파일, 설정 값 들을 가지고 있는 게임CD, 냉동식품 그 자체라고 생각하면 편하다.

읽기 전용 파일이 겹겹이 쌓인 일종의 층이며 보통 이런 구조로 이루어져 있다.

1. OS(ubuntu, linux)
2. JDK
3. Spring Boot
4. 사용자

핵심 목적은 중복 제거와 속도 향상이다.

가상머신(VM)으로 서버를 배포할 경우, 프로젝트 A, 프로젝트 B를 각각 다른 os로 돌리게 되며 이럴 경우 무거워질 수 있다.

하지만 도커 이미지를 이용하면 레이어(리눅스 + 자바)를 깔고 도커 이미지 A에 프로젝트 a를 올리고, 도커 이미지 B에 프로젝트 b를 올려도 레이어(리눅스 + 자바)를 AWS EC2 디스크에 저장해두고 재사용할 수 있다.

사용자가 URL을 타고 들어갔을 때 AWS EC2 서버에서 디스크에 저장된 이미지를 읽어서 사용자에게 보여주는 방식이다.

### Dockerfile

도커 이미지를 만들기 위한 설명서이자 설계도이다.

확장자가 없는 텍스트 파일.

Ex. OS, JDK, Spring Boot

- Dockerfile은 DockerImage를 생성하기 위한 스크립트(설정파일)이다.
- 여러가지 명령어를 토대로 Dockerfile을 작성한 후 빌드하면
- Docker는 Dockerfile에 나열된 명령문을 차례대로 수행하며 DockerImage를 생성해준다.
- Dockerfile을 읽을 줄 안다는 것은 해당 이미지가 어떻게 구성되어 있는지 알 수 있다는 의미이다.

장점

- **(1) 이미지가 어떻게 만들어졌는지를 기록한다.**
    - 보통 사람들은 완성된 이미지를 가져다 쓰기 때문에 이미지가 어떻게 만들어졌는지에 대해서는 알 필요가 없다.
    - 그러나 개발자의 경우라면 조금 다르다. 어떠한 애플리케이션을 담고 있는 이미지가 설치 되기 위한 과정은 어떠한지, 중간에 어떠한 과정을 수정해야 하는지 등을 알아야 하는 경우가 있다.
    - 예를 들어 raw한 상태의 우분투 이미지에서 자신이 원하는 애플리케이션을 담은 이미지를 만들어내기까지, 그 과정들을 기록하고 수정하며 바꿔나갈 수 있다는 것이다.
    - 이는 Dockerfile이 자동화된 스크립트 형태이기 때문이다.
- **(2) 배포에 용이하다.**
    - 사용자는 그 스크립트를 실행시키기만 하면 스스로가 그 Dockerfile에 해당하는 이미지를 얻을 수 있기 때문이다.
    - 실제로 Docker Hub에 가면, Dockerfile로 이미지를 배포하고 있는 사람들을 심심찮게 볼 수 있다. 물론 이미지로 배포하는 사람도 있지만.
- **(3) 컨테이너(이미지)가 특정 행동을 수행하도록 한다.**
    - 컨테이너 환경에서 애플리케이션을 개발하다 보면, 특정 행동을 취하도록 하는 컨테이너를(이미지를) 만들어야 할 때가 있다.
    - 이는 사실 말로서 설명하기는 좀 어렵고, 실제 개발을 하다보면 '아, 이거 Dockerfile 쓰면 좀 간단해 지겠구나...' 라는 생각이 머릿속에서 불현듯 번개처럼 스칠때가 있다.

### **Docker Container**

많은 사람들이 "이미지와 컨테이너가 뭐가 달라요?"라고 묻습니다. 기술적으로 가장 중요한 차이는 **"쓰기 권한(Writable)"**의 유무입니다.

**기술적 정의 (Technical Definition)**

- **이미지(Image):** **Read-only (읽기 전용)**. 3단 레이어(OS+JDK+Spring)가 꽁꽁 얼어붙어 절대 변하지 않습니다.
- **컨테이너(Container):** **Image + Writable Layer (쓰기 가능한 얇은 층)**.
    - 이미지 위에 **'얇은 비닐 한 장(Container Layer)'**을 덮어서 실행한 상태입니다.
    - Spring Boot가 실행되면서 생기는 **로그(Log)나 임시 파일**은 원본 이미지를 건드리지 않고, 이 **얇은 비닐 층에만 기록**됩니다.

**(2) 핵심 특징: 격리성 (Isolation)**

컨테이너는 EC2(Host OS) 입장에서 보면 그냥 **'프로세스(Process)'**일 뿐입니다. 하지만 아주 독특한 프로세스입니다.

- **자신만의 감옥:** 컨테이너는 자신이 독립된 컴퓨터라고 착각하게 만듭니다.
- **격리된 요소:**
    - **PID:** 자신만의 프로세스 번호를 가짐.
    - **Network:** 자신만의 IP와 포트(8080)를 가짐.
    - **Filesystem:** 자신만의 폴더 구조(`/app`, `/var/lib` 등)를 가짐.

**(3) 생명주기 (Lifecycle)**

컨테이너는 **"쓰고 버리는 일회용품(Ephemeral)"**이라는 철학을 가집니다.

1. **생성 (Create):** 이미지로부터 컨테이너를 만듦.
2. **실행 (Start):** `java -jar app.jar`가 실행되어 메모리에 올라감.
3. **중지 (Stop):** 프로세스가 종료됨. (데이터는 남아있음)
4. **삭제 (Remove):** 컨테이너를 지움. **이때 '쓰기 레이어(비닐)'에 적힌 모든 데이터(로그 등)도 함께 소멸함.**

### **Docker Hub**

- **정의:** 도커 이미지(**Docker Image**)만을 전문적으로 보관하고 배포하는 **레지스트리(Registry)** 서비스입니다.
- **특징 (Protocol-aware):**
    - 단순한 파일 저장이 아니라, 도커 엔진과 대화할 수 있는 **전용 언어(Docker API)**를 씁니다.
    - `docker push`, `docker pull` 같은 명령어를 알아듣습니다.
    - 이미지의 **버전(Tag)** 관리, **레이어(Layer)** 캐싱 등의 기능을 제공합니다.
- **비유:** **"앱 스토어(App Store)"** 또는 **"서점"**.
    - 책(이미지)이 분류되어 있고, 저자(게시자)가 있고, 누구나 와서 책을 읽거나(Pull) 출판(Push)할 수 있습니다.
- **주 용도:**
    - `nginx`, `mysql` 같은 **공식 이미지 다운로드**.
    - 내가 만든 서버 이미지를 인터넷상에 배포.

### **Docker Compose**

- **정의: 단일 서버에서 여러개의 컨테이너를 하나의 서비스로 정의해 컨테이너의 묶음으로 관리할 수 있는 작업 환경을 제공하는 관리 도구**
- 여러 개의 컨테이너가 하나의 어플리케이션으로 동작할 때 도커 컴포즈를 사용하지 않는다면, 이를 테스트하려면 각 컨테이너를 하나씩 생성해야 한다.
    - 여러 개의 run 명령어를 docker-compose.yml 파일로 한번에 실행 시킬 수 있다.

### **AWS ECR (S3의 기술적 활용)**

- **AWS ECR:** AWS에서 제공하는 **"비공개 Docker Hub"**입니다.
- **작동 원리:**
    1. 겉모습은 Docker Hub와 똑같습니다. (`docker push/pull` 사용 가능)
    2. 하지만 **내부적으로는 이미지 파일들을 S3에 저장**합니다.
    3. 즉, AWS가 **"S3라는 튼튼한 창고 위에, 도커 말을 알아듣는 점원(ECR)을 세워둔 형태"**입니다

# 0-2. AWS EC2

**1. VPC (Virtual Private Cloud): "사유지"**
• **정의:** AWS 클라우드 안에 귀하만을 위해 격리된 **가상 네트워크 공간**입니다.
• **특징:**
    ◦ 다른 사람의 VPC와는 완전히 차단되어 있습니다.
    ◦ 귀하가 허락하지 않는 한 누구도 들어올 수 없습니다.
    ◦ EC2를 만들려면 무조건 VPC라는 땅이 먼저 있어야 합니다.’-

**2. Subnet (서브넷): "구역 나누기"**
VPC라는 큰 땅을 용도에 따라 **작은 구역**으로 나누는 것입니다.
• **Public Subnet (공개 구역):**
    ◦ **비유:** **1층 로비, 안내 데스크.**
    ◦ **특징:** 외부 인터넷과 직접 연결됩니다. **웹 서버(Spring Boot)**나 **사용자에게 보여줄 프론트엔드**를 여기에 둡니다.
    ◦ **필수 요소:** 공인 IP(Public IP)를 가집니다.
• **Private Subnet (비공개 구역):**
    ◦ **비유:** **지하 연구소, 금고.**
    ◦ **특징:** 외부에서 절대 직접 접속할 수 없습니다. 해킹 위험이 있는 **데이터베이스(DB)**나 **중요한 백엔드 로직**을 여기에 숨깁니다.
    ◦ **필수 요소:** 사설 IP(Private IP)만 가집니다.

**3. Internet Gateway (IGW): "정문"**
• **정의:** VPC와 바깥세상(인터넷)을 연결하는 **유일한 통로**입니다.
• **역할:**
    ◦ 사용자가 웹 브라우저로 들어올 때(Inbound) 이 문을 통과합니다.
    ◦ 서버가 응답을 보낼 때(Outbound) 이 문을 통과합니다.
• **위치:** **Public Subnet**에 연결됩니다. (Private Subnet에는 연결되지 않습니다.)

**4. NAT Gateway (Network Address Translation): "문서 수발실"**
귀하가 가장 궁금해했던 개념입니다.
• **문제 상황:** 지하 연구소(Private Subnet)에 있는 직원은 보안 때문에 밖으로 나가는 문이 없습니다. 그런데 **업무상 외부 자료(업데이트 파일)**를 다운로드해야 한다면?
• **해결책 (NAT):**
    1. 연구소 직원이 **1층 로비에 있는 문서 수발실(NAT Gateway)**로 요청을 보냅니다. ("이 파일 좀 받아주세요.")
    2. 수발실 직원이 **정문(IGW)**을 통해 밖으로 나가서 파일을 받아옵니다.
    3. 받아온 파일을 지하 연구소로 전달해줍니다.
• **핵심 (단방향성):**
    ◦ **내부 → 외부:** 가능 (요청 대리 수행)
    ◦ **외부 → 내부:** **불가능** (외부인은 수발실을 통해 연구소로 들어갈 수 없음)
• **주의:** 앞서 말씀드렸듯 **비용이 발생**합니다.

**5. Security Group (보안 그룹): "방 앞의 경호원"**
• **정의:** EC2 인스턴스 바로 앞에서 트래픽을 허용/차단하는 **가상 방화벽**입니다.
• **작동 방식 (Whitelist):** 기본적으로 **모두 차단**하고, **허락된 사람만** 들여보냅니다.
• **설정 예시 (Spring Boot 서버용):**
    ◦ `Port 22 (SSH)`: **관리자(나)**만 들어오세요. (내 집 IP만 허용)
    ◦ `Port 80 (HTTP)`: **전 세계 누구나** 들어오세요. (사용자 접속용)
    ◦ `Port 8080 (Spring)`: **80번 포트를 통과한 요청**만 받으세요.

### **배치 규칙 (Deployment Rule)**

1. **VPC 선택:** "어느 아파트 단지에 입주하시겠습니까?" (예: `My-VPC`)
2. **Subnet 선택:** "몇 동(Public/Private)으로 가시겠습니까?" (예: `Public-Subnet-A`)
3. **EC2 생성:** "자, 여기 입주하십시오."

# 0-3. Nginx

# 0-4. Jenkins

# 0-4. Jenkins

# 1. CI

주로 Git 등의 버전 관리 툴로 협업을 하며 특정 브랜치에 작업했던 내용을 Merge 하게 된다.

이제 앱의 배포를 해야 할 때, 대표적으로 master 브랜치를 추출해 배포해야 한다.

하지만 이 master 브랜치에도 오류가 있을 수 있다.

- 코드 충돌을 수정하고 반영할 때
- 누락된 작업 내용을 반영할 때 등등

버전 관리 툴을 사용하며 코드를 정리할 때 이런 이슈가 충분히 있을 수 있다.

이러한 경우 배포하기 전에 반드시 필요한 과정이

- 배포할 브랜치에서 프로젝트 빌드가 잘 되는지
- 로직 오류 검증을 위한 테스트 코드를 실행하고 결과를 확인해 주는지
- 컨벤션 및 코드 스타일 규칙을 지켰는지

이 과정들을 자동을 확인해 주는 과정, 즉 새로운 코드 변경 사항이 반영될 때마다 빌드 및 테스트 코드를 실행하고 개발자가 놓칠 수 있는 내용을 인지해서 바로 수정을 가능하게 하는 시스템이 CI(지속적인 통합)이다.

### - 표준 CI 파이프라인 워크플로우

일반적인 CI 시스템은 다음 5단계의 순환 과정을 거친다.

1. **Code Commit:** 개발자가 로컬에서 작업한 코드를 원격 저장소(GitHub, GitLab 등)에 푸시한다.
2. **Trigger:** CI 서버(GitHub Actions, Jenkins)가 코드 변경을 감지하고 파이프라인을 시작한다.
3. **Build:**
    - 소스 코드를 컴파일한다.
    - 의존성 라이브러리를 다운로드한다. (Gradle, Maven, npm 등)
    - 실행 가능한 아티팩트(JAR, APK, Static Files)를 생성한다.
4. **Test:**
    - 단위 테스트(Unit Test)를 수행한다. (JUnit, Jest)
    - 정적 분석(Lint)을 수행하여 코드 스타일과 잠재적 결함을 확인한다.
5. **Feedback:**
    - 성공 시: 다음 단계(CD)로 넘어가거나 빌드 아티팩트를 저장한다.
    - 실패 시: 즉시 개발자에게 알림(Slack, Email)을 보내 수정을 요구한다. **(Broken Build Rule: 빌드가 깨지면 최우선으로 복구해야 한다.)**

# 2. CD

CI를 통해 안정화된 앱을 배포하는 과정이 CD이다.

### -  CI/CD 파이프라인의 CD 단계 워크플로우

CD 파이프라인은 CI가 생성한 빌드 아티팩트(Artifact)를 가져와 다음 과정을 수행한다.

1. **Provisioning (인프라 준비):**
    - 애플리케이션이 실행될 환경(서버, 클라우드 리소스)을 준비한다. (예: Terraform, Ansible)
    - Docker 컨테이너를 실행하거나, 기존 서버의 환경 설정을 업데이트한다.
2. **Deployment (배포 실행):**
    - 새로운 버전의 애플리케이션을 타겟 서버에 전송하고 구동한다.
    - **Web:** AWS EC2, S3, Kubernetes Cluster 등으로 전송.
    - **App:** Google Play Console, TestFlight로 업로드.
3. **Verification (배포 검증):**
    - 배포 직후 'Smoke Test'(기본 기능 작동 여부 확인)를 수행하여 서버가 정상적으로 떴는지 확인한다.
4. **Monitoring (모니터링):**
    - 배포 후 에러율이나 응답 속도를 모니터링하며, 문제 발생 시 자동으로 이전 버전으로 되돌리는 **롤백(Rollback)** 기능을 포함하기도 한다.

참고: https://jtm0609.tistory.com/129

# 3. 실습

# [Android CI/CD] 1. 보안 키(Keystore) 관리 및 GitHub Secrets 등록

안드로이드 앱의 자동 배포(CD)를 구축하기 위해서는 앱의 소유권을 증명하는 서명 키(`Keystore`)를 GitHub Actions(CI 서버)가 사용할 수 있도록 안전하게 전달해야 한다.

## 1. 개념 및 기술적 배경 (Why?)

### 1.1. Keystore(.jks)란 무엇인가?

- **정의:** 개발자의 개인 키(Private Key)와 인증서(Certificate)가 담긴 **바이너리 암호화 파일**.
- **용도:** 앱을 Google Play Store에 배포하거나 업데이트할 때, **이 앱은 내가 만든 것이 맞다**라고 증명하는 디지털 도장 역할을 한다.
- **중요성:** 한 번 잃어버리면 동일한 앱 ID(Package Name)로 **영구적으로 업데이트가 불가능**하다. (보안상 절대 타인에게 공유해서는 안 됨)

### 1.2. 왜 Base64로 인코딩하는가?

GitHub Secrets와 같은 환경 변수 저장소는 **텍스트(String)** 데이터만 저장할 수 있다.

- **문제:** `.jks` 파일은 텍스트가 아닌 **이진 데이터(Binary)**이므로, 복사/붙여넣기 시 데이터가 깨져서(Null Byte 누락 등) 사용할 수 없게 된다.
- **해결:** 이진 데이터를 ASCII 문자열(텍스트)로 안전하게 변환하는 **Base64 인코딩**을 수행하여 저장하고, CI 실행 시 다시 디코딩하여 원본 파일로 복원한다.

---

## 2-1. 설정 절차 (Process)

### Step 1. Keystore 생성 (Android Studio)

1. **메뉴:** `Build` →`Generate Signed Bundle / APK...`
2. **설정:** `APK` 선택 → `Key store path`에서 `Create new...` 클릭.
3. **입력:**
    - **Path:** 프로젝트 루트(Project Root)에 `release.jks` 이름으로 저장.
    - **Password:** 키스토어 비밀번호 (강력한 암호 권장).
    - **Key Alias:** 키 별칭 (보통 `key0` 또는 앱 이름).
    - **Key Password:** Alias 비밀번호.
4. **완료:** 생성 후 프로젝트 루트에 파일이 있는지 확인.

### Step 2. 보안 설정 (Git Ignore) **[CRITICAL]**

생성된 키 파일이 Git 원격 저장소에 노출되지 않도록 즉시 차단해야 한다.

- **파일:** 프로젝트 최상위 `.gitignore`
- **추가 내용:**코드 스니펫
    
    `# Keystore files
    *.jks
    *.keystore`
    
- **검증:** 터미널에 `git status` 입력 시 `release.jks`가 보이지 않아야 함.

### Step 3. Base64 인코딩 (Encoding)

바이너리 파일을 텍스트 파일로 변환한다.

- **Windows (PowerShell / CMD):**PowerShell
    
    `certutil -encode release.jks keystore_base64.txt`
    
- **Mac / Linux:**Bash
    
    `base64 -i release.jks > keystore_base64.txt`
    

### Step 4. GitHub Secrets 등록

변환된 텍스트 내용과 비밀번호들을 GitHub 저장소의 비밀 금고에 저장한다.

- **위치:** GitHub Repository → `Settings` → `Secrets and variables` → `Actions` → `New repository secret`

| **Secret Name (변수명)** | **Value (값)** | **설명** |
| --- | --- | --- |
| **ANDROID_KEYSTORE_BASE64** | `keystore_base64.txt` 내용 전체 | `-----BEGIN...` 부터 `...END-----` 는 삭제 후 복사할 것 |
| **ANDROID_KEYSTORE_PASSWORD** | 사용자가 설정한 비밀번호 | Keystore 비밀번호 |
| **ANDROID_KEY_ALIAS** | 사용자가 설정한 별칭 | 예: `key0` |
| **ANDROID_KEY_PASSWORD** | 사용자가 설정한 비밀번호 | Key(Alias) 비밀번호 |

---

### ※ 주의사항

- `keystore_base64.txt` 파일도 보안상 중요하므로, GitHub 등록이 끝나면 **즉시 삭제**할 것.
- GitHub Secrets에 등록된 값은 다시 볼 수 없으므로(Update만 가능), 비밀번호 등은 별도 관리자(1Password 등)에 백업해둘 것.

### Step 5. Gradle 설정 (build.gradle.kts)

안드로이드 빌드 시스템(Gradle)이 로컬 환경과 CI 환경(GitHub Actions)을 구분하여 서명 키를 가져오도록 로직을 작성한다.

- **파일 위치:** `app/build.gradle.kts` (Module level)
- **수정 내용:** `android { ... }` 블록 내부에 아래 코드를 적용한다.

```jsx
android {
    // ... 기존 설정 (namespace, compileSdk 등) ...

    // [Step 1] 서명 설정 (Signing Configs)
    signingConfigs {
        create("release") {
            // CI 환경: GitHub Secrets에서 환경변수로 주입된 값을 사용
            if (System.getenv("ANDROID_KEYSTORE_PASSWORD") != null) {
                storeFile = file("release.jks")
                storePassword = System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("ANDROID_KEY_ALIAS")
                keyPassword = System.getenv("ANDROID_KEY_PASSWORD")
            } else {
                // 로컬 환경: 파일이 존재하면 하드코딩된 값(또는 local.properties) 사용
                // (주의: 로컬용 release.jks가 없으면 빌드 에러가 날 수 있으므로 예외처리 권장)
                val keystoreFile = file("release.jks")
                if (keystoreFile.exists()) {
                    storeFile = keystoreFile
                    storePassword = "YOUR_LOCAL_PASSWORD" // 필요 시 입력
                    keyAlias = "key0"
                    keyPassword = "YOUR_LOCAL_PASSWORD" // 필요 시 입력
                }
            }
        }
    }

    // [Step 2] 빌드 타입에 서명 적용
    buildTypes {
        getByName("release") {
            // 위에서 만든 'release' 서명 설정을 적용
            signingConfig = signingConfigs.getByName("release")
            
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
}
```

---

## 2-2. GitHub Actions 워크플로우 설정

자원 효율성과 목적에 따라 워크플로우를 **배포용(Release)**과 **검증용(PR Check)**으로 이원화하여 운영한다.

### Step 1. 배포용 워크플로우 (Release Build)

코드가 `master` 브랜치에 병합(Push)되어 확정되었을 때만 실행된다. 무거운 작업(서명, APK 생성)을 수행한다.

- **파일 경로:** `.github/workflows/android-release.yml`
- **트리거:** `master` 브랜치에 `push` 발생 시
- **코드: YML OR YAML**

```jsx
name: Android Release Build

on:
  push:
    branches: [ "master" ]

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
    - name: Checkout Code
      uses: actions/checkout@v4

    - name: Set up JDK 17
      uses: actions/setup-java@v4
      with:
        java-version: '17'
        distribution: 'temurin'
        cache: gradle

    - name: Grant execute permission for gradlew
      run: chmod +x gradlew

    # [핵심] Secrets를 파일로 복원 (Base64 Decoding)
    # 전제조건: Secret의 문자열에 헤더(BEGIN CERTIFICATE 등)가 제거된 순수 Base64 값이어야 함.
    - name: Decode Keystore
      env:
        ENCODED_STRING: ${{ secrets.ANDROID_KEYSTORE_BASE64 }}
      run: |
        echo "$ENCODED_STRING" > keystore-b64.txt
        base64 -d -i keystore-b64.txt > app/release.jks

    # [핵심] Release 빌드 (환경변수 주입)
    - name: Build Release APK
      env:
        ANDROID_KEYSTORE_PASSWORD: ${{ secrets.ANDROID_KEYSTORE_PASSWORD }}
        ANDROID_KEY_ALIAS: ${{ secrets.ANDROID_KEY_ALIAS }}
        ANDROID_KEY_PASSWORD: ${{ secrets.ANDROID_KEY_PASSWORD }}
      run: ./gradlew assembleRelease

    # 결과물 업로드 (Actions 탭에서 다운로드 가능)
    - name: Upload Release APK
      uses: actions/upload-artifact@v4
      with:
        name: app-release
        path: app/build/outputs/apk/release/app-release.apk
```

### Step 2. 검증용 워크플로우 (PR Check)

개발 중인 코드(Feature)가 `master`에 합쳐지기 전, 안전성을 검증하기 위해 실행된다. 가벼운 작업(테스트, 디버그 빌드)만 수행한다.

- **파일 경로:** `.github/workflows/android-check.yml`
- **트리거:** `pull_request` 발생 시
- **코드: YAML OR YML**

```jsx
name: Android PR Check

on:
  pull_request:
    branches: [ "master" ]

jobs:
  check:
    runs-on: ubuntu-latest

    steps:
    - name: Checkout Code
      uses: actions/checkout@v4

    - name: Set up JDK 17
      uses: actions/setup-java@v4
      with:
        java-version: '17'
        distribution: 'temurin'
        cache: gradle

    - name: Grant execute permission for gradlew
      run: chmod +x gradlew

    # [핵심] 키 없이 로직 검증만 수행 (Debug 빌드 + 유닛 테스트)
    - name: Run Tests and Debug Build
      run: ./gradlew testDebugUnitTest assembleDebug
```

### Step 3. PR CI 검증

- **Step 1. 가상 브랜치 생성 및 코드 수정 (Local)**

현재 `master` 브랜치에 있다면, 실험용 브랜치를 따서 이동해야 합니다. 터미널에 다음을 순서대로 입력하십시오.

1. **브랜치 생성 및 이동:**Bash
    
    `git checkout -b feat/test-pr-action`
    
    *(해석: `feat/test-pr-action`이라는 이름의 새 브랜치를 만들고 그쪽으로 건너갑니다.)*
    
2. **임의의 파일 수정:**
    - 프로젝트 내의 아무 파일이나 수정하십시오.
    - 가장 안전한 방법은 `README.md` 파일에 한 줄을 추가하거나, `build.gradle.kts`에 엔터를 한 번 쳐서 공백을 만드는 것입니다. (내용이 바뀌었다는 것만 Git이 인식하면 됩니다.)
3. **커밋 및 푸시:**Bash
    
    `git add .
    git commit -m "Test: PR Action trigger check"
    git push origin feat/test-pr-action`
    

---

- **Step 2. Pull Request 생성 (GitHub Web)**

이제 코드가 GitHub에 올라갔으니, PR을 생성하여 트리거를 당길 차례입니다.

1. **GitHub 저장소 접속:** 웹브라우저로 귀하의 리포지토리에 접속하십시오.
2. **배너 클릭:** 상단에 노란색 배경으로 **"feat/test-pr-action had recent pushes..."** 라는 알림과 함께 **[Compare & pull request]** 버튼이 떴을 것입니다. 클릭하십시오.
    - (안 뜬다면 `Pull requests` 탭 $\rightarrow$ `New pull request` $\rightarrow$ `compare: feat/test-pr-action` 선택)
3. **PR 생성:** 제목과 내용은 대충 적고 녹색 **[Create pull request]** 버튼을 클릭하십시오.

---

- **Step 3. 검증 및 관찰 (Observation)**

PR이 생성되면 화면이 전환됩니다. 이제 **대화창(Conversation)의 맨 아래쪽**을 주시하십시오.

1. **진행 중 (Queued / In progress):**
    - **"Android PR Check / check (pull_request)"** 항목이 나타나고 노란색 점이 회전해야 합니다.
    - **클릭:** 옆의 `Details`를 누르면 `android-check.yml`이 실행되는 로그를 볼 수 있습니다.
    - *(참고: 이때 `Android Release Build`는 실행되지 않아야 정상입니다. 우리는 `release` 봇은 부르지 않았기 때문입니다.)*
2. **결과 확인:**
    - 약 1~2분 뒤 **초록색 체크(✅ All checks have passed)**가 뜨면 검증 성공입니다.
    - 이는 **"이 코드는 최소한 빌드와 테스트는 통과했다"**는 것을 봇이 보증한 것입니다.

---

## 3. 운영 전략 (Operational Strategy)

| **구분** | **PR Check (android-check.yml)** | **Release Build (android-release.yml)** |
| --- | --- | --- |
| **목적** | 코드 안정성 사전 검증 (CI) | 최종 산출물 생성 및 배포 (CD) |
| **실행 시점** | Pull Request 생성/수정 시 | PR Merge 직후 (Master Push) |
| **필요 권한** | 없음 (Secrets 불필요) | **GitHub Secrets 필수** |
| **산출물** | Pass/Fail 상태값 (✅/❌) | **Signed APK (`app-release.apk`)** |

### 추후에 공부하고 사용 예정

### **(1) Fastlane (배포 자동화 도구)**

- **정체:** 앱 배포를 위한 **스크립트 모음집(Command Line Tool)**입니다. (Ruby 기반)
- **역할:** 귀하가 손으로 해야 하는 귀찮은 일들을 코드로 대신해 줍니다.
    - 스크린샷 자동 촬영
    - 버전 번호 올리기
    - 서명(Signing) 처리
    - **결과물을 구글 플레이스토어나 Firebase로 전송**
- **비유:** "숙련된 배달 기사님" (시키는 대로 물건을 목적지까지 배달해 줌)

### **(2) Firebase App Distribution (테스트용 배포처)**

- **정체:** 구글이 제공하는 **베타 테스터용 앱 배포 플랫폼**입니다.
- **역할:** 개발 중인 앱을 **테스터(QA팀, 기획자, 친구들)**에게 쉽게 설치하게 해줍니다.
    - 테스터 이메일로 초대장 발송.
    - 테스터는 링크만 누르면 앱 설치 가능 (Play 스토어 심사 불필요).
- **비유:** "사내 물류 창고" (고객에게 팔기 전에 직원들이 먼저 써보는 곳

### **(3) 올인원 EC2에서 db 방어 하는법**

**3. 해결책: NAT 없이 "철벽 방어" 하는 법**
NAT 게이트웨이를 사지 않고도(돈 안 들이고), DB를 안전하게 보호하는 두 가지 단계가 있습니다.
**Step 1: AWS Security Group (1차 방어막 - 방화벽)**
EC2의 설정 화면(AWS 콘솔)에서 **보안 그룹(Security Group)**을 수정해야 합니다.
• **Inbound Rule (인바운드 규칙):**
    ◦ **Port 3306:** `0.0.0.0/0` (전체 허용) $\rightarrow$ **삭제** 하십시오.
    ◦ **수정안:** `My IP` (내 집 IP) 또는 팀원의 IP만 허용하십시오.
    ◦ **효과:** 허용된 IP 외에는 포트가 열려있는지조차 모르게 됩니다. (Packet Drop)
**Step 2: SSH Tunneling (2차 방어막 - 완전 격리)**
이것이 **현업 개발자들이 사용하는 진짜 정석(Best Practice)**입니다.
1. `docker-compose.yml`에서 `ports: - "3306:3306"`을 **삭제**합니다.
    ◦ 이렇게 하면 DB는 오직 같은 도커망에 있는 **스프링(Spring)**하고만 대화할 수 있습니다. (외부 접속 원천 차단)
2. **"그럼 나는 워크벤치로 어떻게 들어가?"**
    ◦ **SSH Tunneling**을 사용합니다.
    ◦ 워크벤치가 EC2에 **SSH(22번 포트)**로 먼저 로그인한 뒤, EC2 내부에서 로컬 접속(`localhost:3306`)을 하는 방식입니다.
    ◦ **장점:** 3306 포트를 인터넷에 아예 노출하지 않아도 되므로 **보안 등급이 최상**으로 올라갑니다.