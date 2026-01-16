# 🎫 TIKIT: 멀티 페르소나 명함 & NFC 출입증 서비스

![Generic badge](https://img.shields.io/badge/Status-Development-yellow.svg)
![Generic badge](https://img.shields.io/badge/Platform-Android%20%7C%20iOS-blue.svg)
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
| **API** | Kakao Maps API, Firebase Cloud Messaging (FCM) |

<br>

## 💡 Key Technical Decisions (핵심 기술적 의사결정)

프로젝트를 진행하며 마주친 문제들과 이를 해결하기 위한 기술적 선택입니다.

### 1️⃣ 개인정보 보호를 위한 기기 식별 전략 (IMEI vs UUID)
- **Issue:** 중복 로그인 방지 및 기기별 알림 관리를 위해 기기 식별자가 필요했으나, 최신 OS 정책상 IMEI 수집이 불가.
- **Decision:** 앱 최초 실행 시 **UUID(v4)**를 생성하여 로컬 스토리지에 영구 저장하는 방식 채택.
- **Result:** 개인정보 정책을 위반하지 않으면서도 유니크한 기기 식별이 가능한 **"Logical Device ID"** 체계 구축.

### 2️⃣ 비용 효율적인 On-Device OCR 도입
- **Issue:** 명함 스캔 이미지를 서버로 전송할 경우 트래픽 비용 증가 및 응답 지연 우려.
- **Decision:** **Google ML Kit**을 활용하여 클라이언트(App) 내부에서 텍스트를 추출하는 **On-Device OCR** 적용.
- **Result:** 서버 리소스 비용 **0원**, 오프라인 상태에서도 빠른 인식 속도 확보. (UX 및 검증을 위해 원본 이미지는 비동기로 S3 백업)

### 3️⃣ Redis Stack을 활용한 'AI 검색 & 캐싱' 통합
- **Issue:** 명함 뒷면 메모의 "의미 기반 검색(Semantic Search)"과 로그인 세션 관리가 동시에 필요.
- **Decision:** 별도의 Vector DB(Pinecone 등) 대신 **Redis Stack** 하나로 인프라 통합.
- **Result:** 로그인 세션(Key-Value)과 벡터 검색(Vector Search)을 단일 DB로 처리하여 **관리 포인트 최소화 및 비용 절감.**

### 4️⃣ 확장성을 고려한 'Card 중심' 출입 권한 설계
- **Issue:** 한 유저가 '직장인'으로서의 출입 권한과 '동호회원'으로서의 권한을 분리해야 함.
- **Decision:** 출입증(`AccessPasses`)의 주체를 사용자(`User`)가 아닌 명함(`Card`)으로 설정.
- **Result:** 기존 명함에 권한을 부여하거나, 1회용 임시 출입증(Guest Card)을 발급하는 등 다양한 시나리오를 **단일 테이블 구조**로 해결.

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

| ID | 기능명 | 구현 상세 (Logic) |
| :--- | :--- | :--- |
| **SYS-01** | **권한 요청** | Android 13+ 대응을 위해 `READ_MEDIA_IMAGES` 권한 분기 처리. |
| **SYS-02** | **권한 거부 대응** | 필수 권한 거부 시 **Blocking Modal**을 띄워 설정 화면으로 유도 (심사 준수). |
| **EXCH-03** | **명함 스캔** | Camera Overlay UI 제공 및 추출된 텍스트 자동 입력 (UX 최적화). |
| **CHAT-01** | **실시간 채팅** | WebSocket 연결 유실 시 **FCM(Push Notification)**으로 자동 전환. |

<br>

