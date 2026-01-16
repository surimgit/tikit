# 🎫 TIKIT: 멀티 페르소나 명함 & NFC 출입증 서비스

![Generic badge](https://img.shields.io/badge/Status-Development-yellow.svg)
![Generic badge](https://img.shields.io/badge/Platform-Android-blue.svg)
![Generic badge](https://img.shields.io/badge/License-MIT-green.svg)

> **"나를 정의하는 수많은 모습, TIKIT 하나로 연결하다."**
>
> 본캐(직장인)와 부캐(동호회, 모임)를 구분하여 관리하는 **디지털 명함 지갑**이자,
> NFC 기술을 활용한 **스마트 출입증** 플랫폼입니다.

<br>

## 🛠️ Tech Stack

| 분류 | 기술 스택 |
| :--- | :--- |
| **Frontend** | ![React Native](https://img.shields.io/badge/React_Native-20232A?style=flat-square&logo=react&logoColor=61DAFB) **Google ML Kit** (OCR) |
| **Backend** | ![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F?style=flat-square&logo=springboot&logoColor=white) ![JPA](https://img.shields.io/badge/JPA-59666C?style=flat-square) **QueryDSL** |
| **Database** | ![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white) **Redis Stack** (Vector Search & Cache) |
| **Infra** | ![AWS](https://img.shields.io/badge/AWS_EC2-232F3E?style=flat-square&logo=amazon-aws&logoColor=white) ![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white) |
| **API** | Kakao Maps API|

<br>

## 💡 Key Technical Decisions (핵심 기술적 의사결정)

프로젝트를 진행하며 마주친 문제들과 이를 해결하기 위한 기술적 선택입니다.

### 1️⃣ 개인정보 보호를 위한 기기 식별 전략 (IMEI vs UUID)
- **Issue:** 중복 로그인 방지 및 기기별 알림 관리를 위해 기기 식별자가 필요했으나, 최신 OS 정책상 IMEI 수집이 불가.
- **Decision:** 앱 최초 실행 시 **UUID(v4)**를 생성하여 로컬 스토리지에 영구 저장하는 방식 채택.
- **Result:** 개인정보 정책을 위반하지 않으면서도 유니크한 기기 식별이 가능한 **"Logical Device ID"** 체계 구축.

### 2️⃣ Redis Stack을 활용한 'AI 검색 & 캐싱' 통합
- **Issue:** 명함 뒷면 메모의 "의미 기반 검색(Semantic Search)"과 로그인 세션 관리가 동시에 필요.
- **Decision:** 별도의 Vector DB(Pinecone 등) 대신 **Redis Stack** 하나로 인프라 통합.
- **Result:** 로그인 세션(Key-Value)과 벡터 검색(Vector Search)을 단일 DB로 처리하여 **관리 포인트 최소화 및 비용 절감.**

### 3️⃣ 확장성을 고려한 'Card 중심' 출입 권한 설계
- **Issue:** 한 유저가 '직장인'으로서의 출입 권한과 '동호회원'으로서의 권한을 분리해야 함.
- **Decision:** 출입증(`AccessPasses`)의 주체를 사용자(`User`)가 아닌 명함(`Card`)으로 설정.
- **Result:** 기존 명함에 권한을 부여하거나, 1회용 임시 출입증(Guest Card)을 발급하는 등 다양한 시나리오를 **단일 테이블 구조**로 해결.

### 4️⃣ 
<br>

## 💾 ERD Structure

> 멀티 페르소나와 출입 관리 시스템을 통합한 정규화된 DB 설계입니다.

### 핵심 엔티티 관계 (Entity Relationships)
* **Users (1) : Cards (N)**
  * 한 유저는 여러 개의 명함(본캐, 부캐, 임시출입증)을 가집니다.
  * `type`: `GENERAL`(일반), `PASS`(출입증)으로 구분하여 관리.
* **Relations (Wallet)**
  * 명함 교환 시 `Cards`와 `Cards` 사이의 관계를 저장합니다.
  * `status`: `WAITING` → `LINKED` → `TRASH` 생애 주기를 가집니다.
* **AccessPasses**
  * 특정 `Card`에 NFC 게이트 출입 권한을 부여합니다.
  * `start_at` ~ `end_at` 기간 설정을 통해 임시 출입증 기능을 구현합니다.

<br>

## 📱 System Requirements (주요 시스템 명세)

Android 13(Galaxy S23) 및 최신 iOS 환경을 고려하여 설계되었습니다.

## 📋 Requirements Specification (요구사항 명세)
> **
> TIKIT 서비스의 핵심 기능을 **사용자(User)**와 **관리자(Admin)** 관점에서 분석하고,
> 이를 실제 개발 가능한 수준의 **상세 명세(User Flow, API)**로 구체화했습니다.

<br>

### 1. 기능 요구사항 분석 (Functional Analysis)
서비스의 전체적인 흐름을 파악하기 위해 **메뉴(Service)**와 **필요 기능(Function)**을 정의한 단계입니다.
사용자가 앱 내에서 수행할 수 있는 모든 액션을 **[공통, 사용자, 커뮤니티, 알림, 출입증, 관리자]** 6가지 카테고리로 분류하여 도출했습니다.

| 구분 | 서비스(메뉴) | 필요 기능 | 기능 설명 |
| :--- | :--- | :--- | :--- |
| **공통** | 회원가입 | 회원가입 | [아이디, 비밀번호, 이름, 핸드폰 번호, 생일, 성별, 주소]를 입력 |
| | | 회원가입 예외처리 | [핸드폰 번호, 이메일] 중 중복된 값이 있다면 회원가입 실패 |
| | 로그인 | 일반 로그인 | 사용자의 아이디와 비밀번호가 DB에 저장된 정보와 같다면 로그인 |
| | | 소셜 로그인 | 카카오 인증 로그인 (네이버, 구글 후순위) |
| | 회원 정보 관리 | 아이디 찾기 | 사용자 이름과 폰 번호로 아이디 찾기 |
| | | 비밀번호 찾기 | [사용자 아이디, 이름, 전화번호]가 일치하면 비밀번호 변경 |
| **사용자** | 명함 교환 | 명함 선택 | 스와이프해서 교환하고자 하는 명함을 선택 |
| | | 명함 교환 | 상대방을 찾은 후 명함 교환 (NFC) |
| | | 명함 스캔 | 카메라로 명함 인식 후 저장 |
| | | 명함 공유 | 난수 코드를 생성해서 단체에게 내 명함 정보를 공유 (1:다수) |
| | 내 명함 관리 | 명함 생성 | 새로운 명함 생성 (직접 입력 및 스캔 두 가지 방법) |
| | | 명함 수정 | 선택한 명함의 정보 수정 |
| | | 명함 삭제 | 선택한 명함 삭제 |
| | | 명함 조회 | 선택한 명함 세부 정보 조회 |
| | 명함첩 관리 | 명함 조회 | 내 명함첩 목록 조회 |
| | | 명함 상세 조회 | 선택한 다른 사용자의 명함 상세 정보 조회 |
| | | 명함 검색 | 이름, 회사, 태그 등으로 명함 검색 |
| | | 메모 작성 | 명함 상세 조회 후 해당 명함 뒷면에 메모 작성 |
| | | 명함 삭제 | 선택한 다른 사용자의 명함을 휴지통으로 이동 |
| | | 명함 영구 삭제 | 휴지통에 있는 명함 영구 삭제 |
| | | 만난 장소 조회 | 지도에서 명함을 교환한 위치 확인 가능 |
| **커뮤니티** | 채팅방 | 채팅방 조회 | 현재 진행 중인 채팅방 목록 조회 |
| | | 채팅방 검색 | 이름 또는 소속 정보로 채팅방 검색 |
| | | 채팅방 생성 | 초대할 사용자들을 선택 후 새로운 채팅 시작 |
| | | 채팅방 초대 | 현재 채팅방에 다른 사용자 초대 (명함으로 초대) |
| | | 채팅방 나가기 | 현재 채팅방에서 나가기 |
| **알림** | 알림 | 알림 조회 | 알림 버튼 클릭 시 알림창이 나타나 알림 조회 |
| | | 알림 상세 조회 | 알림 선택 시 해당 알림 상세 정보 페이지로 이동 |
| | | 알림 읽음 처리 | 모두 읽음 클릭 시 모든 알림을 읽음 처리 |
| | | 명함 수락/거절 | 기존 지인에게 새로운 명함을 공유받을 경우 수락/거절 선택 |
| | | 알림 삭제 | 삭제 버튼 클릭 시 모든 알림 삭제 |
| **출입증** | 출입증 | 임시 출입증 신청 | 관리자에게 임시 출입증 발급 신청 |
| | | 출입증 사용 | 발급받은 임시 출입증으로 해당 게이트 출입 가능 |
| **관리자** | 임시 출입증 | 임시 출입증 목록 조회 | 사용자에게 제공한 임시 출입증 목록 조회 |
| | | 임시 출입증 발급 | 사용자에게 임시 출입증 발급 |
| | | 출입 권한 부여 | 임시 출입증에 선택한 NFC 기기 출입 권한 부여 |
| | | 출입 권한 회수 | 임시 출입증에 선택한 NFC 기기 출입 권한 회수 |
| | | 임시 출입증 회수 | 발급한 임시 출입증을 회수(삭제) |
| | 보안 관리 | 보안팀 배정 | NFC 기기마다 보안팀 연락처 등록 (비인가 접근 시 호출) |

<br>

### 2. 상세 기능 명세서 (Detailed Specification)
도출된 요구사항을 바탕으로 **Frontend(화면/로직)**와 **Backend(API/데이터)**가 어떻게 상호작용해야 하는지 정의한 기술 명세서입니다.
각 기능마다 고유한 **ID(Auth, Exch, Wall 등)**를 부여하여 개발 및 QA 과정에서 추적 가능하도록 설계했습니다.

* **ID 체계:** `CATEGORY` - `NUMBER` (예: AUTH-01)
* **User Flow:** 사용자의 구체적인 행동 흐름
* **Tech Spec:** 필요한 API 엔드포인트 및 클라이언트 내부 로직

| ID | 기능명 | 상세 설명 (User Flow) | Front-End (화면/로직) | Back-End (API/데이터) |
| :--- | :--- | :--- | :--- | :--- |
| **AUTH-01** | 일반 회원가입 | 사용자는 필수 정보를 입력하여 서비스에 가입한다. | 1. 입력 폼 구현<br>2. 주소 찾기 API 연동<br>3. 유효성 검사 | 1. POST `/api/auth/signup`<br>2. BCrypt 암호화 저장<br>3. DB Insert |
| **AUTH-02** | 중복 가입 방지 | 휴대폰 번호 또는 이메일 중복 시 가입을 차단한다. | 1. '중복 확인' 버튼 또는 실시간 체크<br>2. 에러 메시지 노출 | 1. GET `/api/auth/check-duplicate`<br>2. DB 조회 (existsByEmail, Phone) |
| **AUTH-03** | 일반 로그인 | ID와 비밀번호를 입력하여 서비스에 접속한다. | 1. 로그인 UI 구현<br>2. Token 저장 (SecureStorage)<br>3. 메인 화면 이동 | 1. POST `/api/auth/login`<br>2. ID/PW 검증<br>3. JWT 발급 |
| **AUTH-04** | 소셜 로그인 | 카카오 계정을 연동하여 간편하게 로그인한다. | 1. 카카오 SDK 연동<br>2. 인가 코드 수신 | 1. POST `/api/auth/kakao`<br>2. 회원 정보 획득 및 로그인/가입 처리 |
| **AUTH-05** | 아이디 찾기 | 사용자 이름과 폰 번호로 가입된 아이디를 찾는다. | 1. 정보 입력 폼<br>2. 결과 모달 출력 | 1. POST `/api/auth/find-id`<br>2. 이름+폰번호 매칭 조회 |
| **AUTH-06** | 비밀번호 재설정 | ID, 이름, 전화번호 일치 시 비밀번호를 변경한다. | 1. 신원 확인 폼<br>2. 새 비밀번호 입력 화면 | 1. POST `/api/auth/verify-user`<br>2. PUT `/api/auth/reset-pw` |
| **EXCH-01** | 명함 선택 | 사용자는 스와이프하여 교환할 내 명함을 선택한다. | 1. Swipe UI 구현<br>2. 좌우 스와이프 명함 선택 | (Client Logic) |
| **EXCH-02** | 명함 교환 | NFC 태깅을 통해 상대방을 찾고 명함을 교환한다. | 1. NFC 태깅 트리거 (위로 스와이프)<br>2. HCE/Reader 모드 활성화 | 1. POST `/api/exchange`<br>2. 매칭 및 데이터 반환 |
| **EXCH-03** | 명함 스캔 | 카메라로 종이 명함을 촬영하여 정보를 인식/저장한다. | 1. 카메라 UI & Overlay<br>2. **Google ML Kit (OCR)** 연동 | 1. POST `/api/cards` (재사용)<br>2. S3 이미지 업로드 |
| **EXCH-04** | 명함 공유 | 난수 코드를 생성하여 다수에게 내 명함을 공유한다. | 1. '코드 생성' 버튼 및 UI<br>2. 상대방 코드 입력 폼 | 1. POST `/api/share/code`<br>2. GET `/api/share/{code}` |
| **EXCH-05** | 신규 명함 수락 | 공유받은 신규 명함 알림에서 수락 또는 거절을 선택한다. | 1. [수락]/[거절] 버튼 구현<br>2. 목록 갱신 | 1. POST `/api/exchange/respond`<br>2. Relations 데이터 생성 |
| **MY-01** | 명함 생성 | 새로운 명함을 생성한다. (직접 입력 및 스캔) | 1. 정보 입력 폼<br>2. 유효성 검사 | 1. POST `/api/cards`<br>2. S3 업로드 & DB Insert |
| **MY-02** | 명함 수정 | 선택한 명함의 정보를 수정한다. | 1. 기존 데이터 로드<br>2. 수정 완료 액션 | 1. PUT `/api/cards/{id}`<br>2. DB Update |
| **MY-03** | 명함 삭제 | 더 이상 사용하지 않는 내 명함을 삭제한다. | 1. 삭제 확인 모달<br>2. 목록 새로고침 | 1. DELETE `/api/cards/{id}` |
| **MY-04** | 명함 조회 | 내 명함의 세부 정보를 조회한다. | 1. 명함 상세 UI<br>2. 수정 버튼 연결 | 1. GET `/api/cards/{id}` |
| **WALL-01** | 명함첩 조회 | 내 명함첩(받은 명함 목록)을 조회한다. | 1. 리스트 UI<br>2. 검색 필터 적용 | 1. GET `/api/wallet`<br>2. 검색 쿼리 처리 |
| **WALL-02** | 명함 상세 조회 | 타인의 명함 상세 정보를 조회한다. | 1. 상세 정보 UI<br>2. 전화/문자 액션 연결 | 1. GET `/api/cards/{id}` |
| **WALL-03** | 메모 작성 | 명함 뒷면에 메모를 작성한다. | 1. 명함 뒤집기 UI<br>2. 메모 입력 및 반영 | 1. PUT `/api/relations/{id}/memo` |
| **WALL-04** | 명함 삭제 | 타인의 명함을 휴지통으로 이동시킨다. | 1. 휴지통 이동 안내<br>2. 목록 제외 처리 | 1. PATCH `/api/wallet/{id}/trash` |
| **WALL-05** | 영구 삭제 | 휴지통에 있는 명함을 영구히 삭제한다. | 1. 휴지통 UI<br>2. 영구 삭제 경고 | 1. DELETE `/api/wallet/{id}` |
| **WALL-06** | 만난 장소 조회 | 지도에서 명함을 교환한 위치를 확인한다. | 1. 지도 SDK (Naver/Kakao)<br>2. 마커 표시 | (DB 위경도 데이터 활용) |
| **CHAT-01** | 채팅방 조회 | 진행 중인 채팅방 목록을 조회한다. | 1. 채팅방 리스트 UI<br>2. 안 읽은 메시지 표시 | 1. GET `/api/chat/rooms` |
| **CHAT-02** | 채팅방 생성 | 초대할 사용자를 선택하여 채팅방을 만든다. | 1. 친구 선택 UI<br>2. 방 생성 후 이동 | 1. POST `/api/chat/rooms` |
| **CHAT-03** | 채팅방 초대 | 현재 채팅방에 다른 사용자를 추가한다. | 1. 초대 가능 목록 모달<br>2. 시스템 메시지 출력 | 1. POST `/api/chat/invite` |
| **CHAT-04** | 채팅방 나가기 | 현재 채팅방에서 나간다. | 1. 나가기 버튼<br>2. 목록 갱신 | 1. DELETE `/api/chat/rooms/{id}` |
| **PASS-01** | 임시 출입증 신청 | 관리자에게 임시 출입증 발급을 신청한다. | 1. 신청 사유/기간 입력<br>2. 대기 상태 표시 | 1. POST `/api/pass/request` |
| **PASS-02** | 출입증 사용 | 게이트에 폰을 태그하여 출입한다. | 1. NFC HCE 활성화<br>2. 진동 피드백 | (HCE 통신 및 검증 로직) |
| **ADM-PASS** | 임시 출입증 관리 | 관리자가 출입증을 발급, 권한 부여, 회수한다. | 1. 관리자 대시보드 UI<br>2. 권한 설정 모달 | 1. `/api/admin/passes` 관련 API |
| **SYS-01** | 필수 권한 요청 | 앱 최초 실행 시 필수 권한을 요청한다. | 1. OS 버전 체크<br>2. 권한 라이브러리 호출 | (Client Logic) |
| **SYS-02** | 권한 거부 대응 | 권한 거부 시 설정 화면으로 유도한다. | 1. Blocking Modal 출력<br>2. 설정 이동 버튼 | (Client Logic) |

| ID | 기능명 | 구현 상세 (Logic) |
| :--- | :--- | :--- |
| **SYS-01** | **권한 요청** | Android 13+ 대응을 위해 `READ_MEDIA_IMAGES` 권한 분기 처리. |
| **SYS-02** | **권한 거부 대응** | 필수 권한 거부 시 **Blocking Modal**을 띄워 설정 화면으로 유도 (심사 준수). |
| **EXCH-03** | **명함 스캔** | Camera Overlay UI 제공 및 추출된 텍스트 자동 입력 (UX 최적화). |
| **CHAT-01** | **실시간 채팅** | WebSocket 연결 유실 시 **FCM(Push Notification)**으로 자동 전환. |

<br>

<br>

## 💾 Database Schema (SQL)

> MySQL 8.0 환경에서 바로 실행 가능한 DDL 스크립트입니다.
> `utf8mb4` 설정을 통해 이모지(😀) 저장을 완벽하게 지원하며, `Cards` 중심의 외래키 전략이 적용되어 있습니다.

![TIKIT ERD 구조도](./images/ERD.png)
<br>

<details>
<summary><b>🖱️ 클릭하여 전체 SQL 쿼리문 보기</b></summary>
<br>

```sql
-- 1. 데이터베이스 생성 및 설정
CREATE DATABASE IF NOT EXISTS tikit_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE tikit_db;

-- 2. 사용자 (Users)
CREATE TABLE users (
    user_id       BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '사용자 고유 ID',
    login_id      VARCHAR(50) UNIQUE COMMENT '로그인 아이디',
    password      VARCHAR(255) COMMENT 'BCrypt 암호화 비밀번호',
    name          VARCHAR(50) NOT NULL COMMENT '실명',
    email         VARCHAR(100) UNIQUE COMMENT '계정 찾기용 이메일',
    phone_number  VARCHAR(20) UNIQUE COMMENT '본인인증 및 찾기용 전화번호',
    provider      VARCHAR(20) DEFAULT 'GENERAL' COMMENT 'kakao, google, general',
    fcm_token     VARCHAR(255) COMMENT 'FCM 토큰 (로그아웃 시 NULL)',
    device_uuid   VARCHAR(100) COMMENT '기기 식별 UUID',
    is_admin      BOOLEAN DEFAULT FALSE COMMENT '관리자 여부',
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT '사용자 관리 테이블';

-- 3. 명함 (Cards)
CREATE TABLE cards (
    card_id           BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '명함 고유 ID',
    user_id           BIGINT NOT NULL COMMENT '명함 소유자',
    type              ENUM('GENERAL', 'PASS') DEFAULT 'GENERAL' COMMENT '일반명함, 임시출입증',
    nickname          VARCHAR(50) COMMENT '명함에 표시될 이름',
    card_email        VARCHAR(100) COMMENT '명함용 이메일',
    card_phone        VARCHAR(20) COMMENT '명함용 연락처',
    position          VARCHAR(50) COMMENT '직책',
    organization      VARCHAR(100) COMMENT '소속',
    introduction      TEXT COMMENT '자기소개',
    profile_image_url VARCHAR(255) COMMENT 'S3 이미지 URL',
    design_template   INT DEFAULT 1 COMMENT '디자인 테마 ID',
    is_public         BOOLEAN DEFAULT TRUE COMMENT '검색 노출 여부',
    version           BIGINT DEFAULT 1 COMMENT '데이터 동기화 버전',
    is_default        BOOLEAN DEFAULT FALSE COMMENT '대표 명함 여부',
    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) COMMENT '명함(페르소나) 테이블';

-- 4. 관계 및 명함첩 (Relations)
CREATE TABLE relations (
    relation_id    BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_id       BIGINT NOT NULL COMMENT '명함을 가진 사람(User ID)',
    target_card_id BIGINT NOT NULL COMMENT '저장된 명함(Card ID)',
    status         ENUM('LINKED', 'WAITING', 'TRASH') DEFAULT 'WAITING' COMMENT '연결됨, 대기중, 휴지통',
    memo           VARCHAR(1000) COMMENT '뒷면 메모',
    tags           VARCHAR(255) COMMENT '태그 (#개발자, #부산)',
    group_category VARCHAR(50) COMMENT '사용자 지정 폴더명',
    meet_at        DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '교환 시간',
    latitude       DOUBLE COMMENT '만난 장소 위도',
    longitude      DOUBLE COMMENT '만난 장소 경도',
    address        VARCHAR(255) COMMENT '만난 장소 주소',
    FOREIGN KEY (owner_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (target_card_id) REFERENCES cards(card_id) ON DELETE CASCADE
) COMMENT '명함첩(관계) 테이블';

-- 5. 그룹 (Groups)
CREATE TABLE `groups` (
    group_id   BIGINT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(100) NOT NULL COMMENT '그룹명',
    category   ENUM('SCHOOL', 'COMPANY', 'CLUB', 'OTHER') DEFAULT 'OTHER',
    code       VARCHAR(50) UNIQUE COMMENT '입장 코드',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT '소속/그룹 정의';

-- 6. 그룹 멤버 (GroupMembers)
CREATE TABLE group_members (
    id        BIGINT AUTO_INCREMENT PRIMARY KEY,
    group_id  BIGINT NOT NULL,
    card_id   BIGINT NOT NULL COMMENT '참여한 명함',
    joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (group_id) REFERENCES `groups`(group_id) ON DELETE CASCADE,
    FOREIGN KEY (card_id) REFERENCES cards(card_id) ON DELETE CASCADE
) COMMENT '그룹 소속 멤버';

-- 7. 채팅방 (ChatRooms)
CREATE TABLE chat_rooms (
    room_id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    type             ENUM('DM', 'GROUP') DEFAULT 'DM',
    related_group_id BIGINT COMMENT '그룹 채팅일 경우 연결',
    created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (related_group_id) REFERENCES `groups`(group_id) ON DELETE SET NULL
) COMMENT '채팅방';

-- 8. 채팅 참여자 (ChatParticipants)
CREATE TABLE chat_participants (
    room_id              BIGINT NOT NULL,
    card_id              BIGINT NOT NULL COMMENT '참여자(명함)',
    last_read_message_id BIGINT DEFAULT 0 COMMENT '안 읽은 메시지 계산용',
    joined_at            DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (room_id, card_id),
    FOREIGN KEY (room_id) REFERENCES chat_rooms(room_id) ON DELETE CASCADE,
    FOREIGN KEY (card_id) REFERENCES cards(card_id) ON DELETE CASCADE
) COMMENT '채팅방 참여자 목록';

-- 9. 채팅 메시지 (ChatMessages)
CREATE TABLE chat_messages (
    message_id     BIGINT AUTO_INCREMENT PRIMARY KEY,
    room_id        BIGINT NOT NULL,
    sender_card_id BIGINT COMMENT '보낸 사람(탈퇴 시 NULL 가능)',
    content        TEXT COMMENT '메시지 내용',
    msg_type       ENUM('TEXT', 'IMAGE', 'SYSTEM') DEFAULT 'TEXT',
    created_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES chat_rooms(room_id) ON DELETE CASCADE,
    FOREIGN KEY (sender_card_id) REFERENCES cards(card_id) ON DELETE SET NULL
) COMMENT '채팅 메시지 로그';

-- 10. 알림 (Notifications)
CREATE TABLE notifications (
    notification_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT NOT NULL,
    type            ENUM('EXCHANGE_REQ', 'CHAT_INVITE', 'SECURITY_ALERT', 'ETC'),
    message         VARCHAR(255) NOT NULL,
    related_url     VARCHAR(255) COMMENT '클릭 시 이동할 링크/ID',
    is_read         BOOLEAN DEFAULT FALSE,
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) COMMENT '알림 목록';

-- 11. NFC 장비 (NfcDevices)
CREATE TABLE nfc_devices (
    device_id        BIGINT AUTO_INCREMENT PRIMARY KEY,
    name             VARCHAR(100) NOT NULL COMMENT '기기 이름 (기숙사 정문)',
    security_contact VARCHAR(20) COMMENT '보안 담당자 연락처'
) COMMENT 'NFC 태깅 장비(게이트)';

-- 12. 출입증 (AccessPasses)
CREATE TABLE access_passes (
    pass_id    BIGINT AUTO_INCREMENT PRIMARY KEY,
    card_id    BIGINT NOT NULL COMMENT '권한을 부여받은 명함 ID',
    nfc_key    VARCHAR(255) NOT NULL COMMENT '기기 검증용 암호화 키',
    start_at   DATETIME NOT NULL COMMENT '시작 시간',
    end_at     DATETIME NOT NULL COMMENT '만료 시간',
    status     ENUM('PENDING', 'ACTIVE', 'EXPIRED', 'REVOKED') DEFAULT 'PENDING' COMMENT '대기, 유효, 만료, 회수',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (card_id) REFERENCES cards(card_id) ON DELETE CASCADE
) COMMENT '발급된 출입증 관리';

-- 13. 권한 매핑 (PassGateMap)
CREATE TABLE pass_gate_map (
    map_id    BIGINT AUTO_INCREMENT PRIMARY KEY,
    pass_id   BIGINT NOT NULL,
    device_id BIGINT NOT NULL COMMENT '출입 가능한 게이트',
    FOREIGN KEY (pass_id) REFERENCES access_passes(pass_id) ON DELETE CASCADE,
    FOREIGN KEY (device_id) REFERENCES nfc_devices(device_id) ON DELETE CASCADE
) COMMENT '출입증-게이트 다대다 매핑';
