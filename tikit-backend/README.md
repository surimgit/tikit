# TIKIT Backend

디지털 명함 교환과 NFC 출입 권한을 처리하는 Spring Boot 기반 백엔드입니다. JWT 기반 인증, 명함 최신화 동기화, 위치/날씨 기반 교환 기록, AI 검색 연동을 포함합니다.

## 주요 기능

- 로그인/회원가입 + JWT 인증
- 명함 CRUD 및 명함 최신화 동기화
- 1:1 및 1:N 명함 교환 (교환 히스토리/위치 저장)
- OCR/AI 검색 연동 (벡터 인덱싱, 하이브리드 검색)
- NFC 기기 프로비저닝/등록, 출입증 발급 및 검증
- 보안 경보: 허가되지 않은 태깅 시 권한 박탈 + 보안팀 알림

## 사용 스택

- Java 21, Spring Boot 3.5
- Spring MVC, Spring Security (OAuth2 Resource Server)
- Spring Data JPA, MySQL 8
- Redis (토큰/세션/캐시)
- AWS S3, Firebase Admin(푸시)
- Springdoc OpenAPI (Swagger UI)

## 아키텍처 및 패턴 (MVC)

- Controller: 요청/응답 처리 및 API 스펙 정의
- Service: 비즈니스 로직, 트랜잭션
- Repository: DB 접근 (JPA)
- DTO: 요청/응답 모델 분리

## 실행 방법

```bash
# 로컬 실행
cd tikit-backend
./gradlew bootRun
```

프로필

- `local`: 로컬 개발용 DB/Redis
- `dev`: 개발 컨테이너 환경
- `prod`: 운영 환경

필요 환경 변수(요약)

- `JWT_SECRET`, `JWT_ACCESS_MINUTES`, `JWT_REFRESH_DAYS`
- `DB_HOST`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`
- `REDIS_HOST`, `REDIS_PORT`
- `AWS_ACCESS_KEY`, `AWS_SECRET_KEY`, `S3_BUCKET_NAME`
- `CDN_URL`

## Swagger UI 사용법 및 적용 범위

- Swagger UI: `/swagger-ui.html`
- OpenAPI JSON: `/api-docs`
- 적용 범위: 컨트롤러에 정의된 API 전반 (springdoc + OpenAPI annotation 기반)
- 인증이 필요한 API는 Swagger에서 `Authorization: Bearer <accessToken>` 헤더를 설정해야 호출 가능

## 보안 적용 상태

- Stateless JWT 인증 (OAuth2 Resource Server)
- 기본 정책
  - 공개: `/api/v1/auth/*`, `/api/v1/devices/provision`, `/api/v1/pass/verify`, `/api/*/health/**`, Swagger
  - 관리자 전용: `/api/v1/admin/**` (ROLE_ADMIN)
  - 그 외 `/api/v1/**`: 인증 필요
- 비밀번호는 BCrypt 해시 저장
- CORS 전체 허용(개발/운영 상황에 맞게 제한 가능)

## API 목록 (요약)

인증 표시

- `PUBLIC`: 인증 불필요
- `BEARER`: `Authorization: Bearer <accessToken>` 필요
- `DEVICE`: `X-Device-Token` 헤더 필요

### Auth

| Method | Path | 설명 | 인증 |
| --- | --- | --- | --- |
| POST | `/api/v1/auth/signup` | 일반 회원가입 | PUBLIC |
| POST | `/api/v1/auth/login` | 로컬 로그인 | PUBLIC |
| POST | `/api/v1/auth/refresh` | 토큰 재발급 | PUBLIC |
| POST | `/api/v1/auth/logout` | 로그아웃 | BEARER |
| POST | `/api/v1/auth/find-id` | 아이디 찾기 | PUBLIC |
| POST | `/api/v1/auth/password/reset` | 비밀번호 초기화 | PUBLIC |
| GET | `/api/v1/auth/oauth/kakao` | 카카오 로그인 시작 | PUBLIC |
| GET | `/api/v1/auth/oauth/kakao/callback` | 카카오 콜백 | PUBLIC |
| POST | `/api/v1/auth/oauth/kakao/token` | 카카오 토큰 교환 | PUBLIC |

### User / Account

| Method | Path | 설명 | 인증 |
| --- | --- | --- | --- |
| GET | `/api/v1/users/me` | 내 정보 조회 | BEARER |
| PATCH | `/api/v1/users/me` | 내 정보 수정 | BEARER |
| PUT | `/api/v1/users/me/fcm-token` | FCM 토큰 등록/갱신 | BEARER |
| DELETE | `/api/v1/users/me` | 회원 탈퇴 | BEARER |
| POST | `/api/v1/account/devices` | 계정 장비 UID 등록 | BEARER |
| GET | `/api/v1/account/devices` | 계정 장비 UID 목록 | BEARER |
| DELETE | `/api/v1/account/devices/{deviceUid}` | 계정 장비 UID 삭제 | BEARER |

### Cards

| Method | Path | 설명 | 인증 |
| --- | --- | --- | --- |
| GET | `/api/v1/my-cards` | 내 명함 목록 | BEARER |
| POST | `/api/v1/my-cards` | 내 명함 생성 | BEARER |
| GET | `/api/v1/my-cards/{cardId}` | 내 명함 상세 | BEARER |
| PATCH | `/api/v1/my-cards/{cardId}` | 내 명함 수정 | BEARER |
| DELETE | `/api/v1/my-cards/{cardId}` | 내 명함 삭제 | BEARER |
| PUT | `/api/v1/my-cards/default` | 기본 명함 설정 | BEARER |
| GET | `/api/v1/my-cards/{cardId}/history` | 내 명함 히스토리 | BEARER |
| POST | `/api/v1/cards/scan` | 명함 OCR 스캔 요청 | BEARER |
| GET | `/api/v1/cards/scan/{jobId}` | 스캔 결과 조회 | BEARER |

### Exchange

| Method | Path | 설명 | 인증 |
| --- | --- | --- | --- |
| POST | `/api/v1/exchange/sessions` | 1:1 교환 즉시 확정 | BEARER |
| POST | `/api/v1/exchange/sessions/group` | 1:N 그룹 교환 세션 생성 | BEARER |
| POST | `/api/v1/exchange/sessions/group/confirm` | 그룹 교환 확정(코드 입력) | BEARER |

### Wallet

| Method | Path | 설명 | 인증 |
| --- | --- | --- | --- |
| GET | `/api/v1/wallet/sync/full` | 전체 동기화 | BEARER |
| GET | `/api/v1/wallet/sync` | 증분 동기화 | BEARER |
| GET | `/api/v1/wallet/search` | AI 검색 | BEARER |
| GET | `/api/v1/wallet/cards` | 명함첩 목록 | BEARER |
| GET | `/api/v1/wallet/cards/{cardId}` | 명함첩 상세 | BEARER |
| DELETE | `/api/v1/wallet/cards/{cardId}` | 명함 삭제(휴지통 이동) | BEARER |
| GET | `/api/v1/wallet/trash` | 휴지통 목록 | BEARER |
| DELETE | `/api/v1/wallet/trash/{cardId}` | 휴지통 카드 삭제 | BEARER |
| PATCH | `/api/v1/wallet/restore/{cardId}` | 휴지통 복구 | BEARER |
| GET | `/api/v1/wallet/cards/{cardId}/met-location` | 만난 장소 조회 | BEARER |
| GET | `/api/v1/wallet/history/{cardId}` | 내 명함 교환 내역 | BEARER |
| GET | `/api/v1/wallet/cards/{cardId}/history` | 타인 명함 히스토리 | BEARER |

### Notifications

| Method | Path | 설명 | 인증 |
| --- | --- | --- | --- |
| GET | `/api/v1/notifications` | 알림 목록 조회 | BEARER |
| POST | `/api/v1/notifications/read-all` | 알림 전체 읽음 처리 | BEARER |
| DELETE | `/api/v1/notifications` | 알림 전체 삭제 | BEARER |
| GET | `/api/v1/notifications/{notificationId}` | 알림 상세 조회 | BEARER |

### NFC Devices & Pass

| Method | Path | 설명 | 인증 |
| --- | --- | --- | --- |
| POST | `/api/v1/devices/keys` | 기기 공개키 등록 | BEARER |
| POST | `/api/v1/devices/provision` | 기기 프로비저닝 | PUBLIC |
| POST | `/api/v1/devices` | 기기 등록 + 소유자 출입증 발급 | BEARER |
| POST | `/api/v1/devices/{deviceId}/token/reissue` | 기기 토큰 재발급 | BEARER |
| POST | `/api/v1/device-groups` | 권한 그룹 생성 | BEARER |
| POST | `/api/v1/device-groups/{groupId}/devices/{deviceId}` | 그룹-기기 매핑 추가 | BEARER |
| DELETE | `/api/v1/device-groups/{groupId}/devices/{deviceId}` | 그룹-기기 매핑 해제 | BEARER |
| GET | `/api/v1/device-groups/{groupId}/devices` | 그룹별 기기 목록 | BEARER |
| GET | `/api/v1/devices/{deviceId}/device-groups` | 기기별 그룹 목록 | BEARER |
| POST | `/api/v1/pass/verify` | 출입 태깅 검증 | DEVICE |
| GET | `/api/v1/pass/{passId}` | 출입증 상세 | BEARER |
| GET | `/api/v1/pass` | 임시 출입증 목록 | BEARER |
| POST | `/api/v1/pass/admin/passes` | 관리자 출입증 발급 | BEARER(ADMIN) |
| POST | `/api/v1/pass/admin/passes/{passId}/revoke` | 관리자 출입증 회수 | BEARER(ADMIN) |

### Security

| Method | Path | 설명 | 인증 |
| --- | --- | --- | --- |
| GET | `/api/v1/security/alerts` | 보안 알림 목록 | BEARER |
| GET | `/api/v1/security/alerts/{alertId}` | 보안 알림 상세 | BEARER |
| POST | `/api/v1/security/teams/members` | 보안팀 멤버 등록 | BEARER |
| GET | `/api/v1/security/teams/members` | 보안팀 멤버 목록 | BEARER |
| DELETE | `/api/v1/security/teams/members/{memberUserId}` | 보안팀 멤버 해제 | BEARER |

### Chat (REST)

| Method | Path | 설명 | 인증 |
| --- | --- | --- | --- |
| POST | `/api/v1/chat/room` | 채팅방 생성 | BEARER |
| POST | `/api/v1/chat/room/{roomId}/invite` | 채팅방 초대 | BEARER |
| POST | `/api/v1/chat/room/{roomId}/leave` | 채팅방 퇴장 | BEARER |
| GET | `/api/v1/chat/rooms` | 내 채팅방 목록 | BEARER |
| GET | `/api/v1/chat/room/{roomId}/messages` | 채팅 내역 조회 | BEARER |
| GET | `/api/v1/chat/room/{roomId}/invite-candidates` | 초대 대상 조회 | BEARER |
| PATCH | `/api/v1/chat/room/{roomId}` | 채팅방 이름 변경 | BEARER |
| GET | `/api/v1/chat/room/{roomId}/participants` | 채팅방 참여자 조회 | BEARER |

### OCR / Image / Health

| Method | Path | 설명 | 인증 |
| --- | --- | --- | --- |
| POST | `/api/v1/ocr/analyze` | 명함 이미지 OCR 분석 | BEARER |
| POST | `/api/v1/images/upload` | 이미지 업로드 (S3) | BEARER |
| GET | `/api/v1/health` | 헬스체크 | PUBLIC |

### Chat (WebSocket)

- STOMP 메시지: `@MessageMapping("/chat/message")`
- 보안 허용 경로: `/ws-stomp/**` (SecurityConfig 기준)

## 주요 엔티티 요약 (표)

| 엔티티 | 테이블 | 역할 | 주요 컬럼 |
| --- | --- | --- | --- |
| User | users | 사용자 계정 | `userId`, `loginId`, `password`, `name`, `email`, `phoneNumber`, `provider`, `fcmToken`, `deviceUuid`, `mainCardId`, `isAdmin`, `createdAt`, `updatedAt` |
| Card | cards | 사용자 명함(페르소나) | `cardId`, `owner(user_id)`, `cardType`, `nickname`, `cardEmail`, `personPhone`, `companyPhone`, `faxNum`, `position`, `organization`, `address`, `webUrl`, `introduction`, `profileImageUrl`, `designTemplate`, `isPublic`, `createdAt`, `updatedAt` |
| CardHistory | card_history | 명함 변경 이력 | `historyId`, `card(card_id)`, `fieldName`, `oldValue`, `newValue`, `createdAt` |
| Relation | relations | 명함첩 관계(내 명함첩에 상대 명함 저장) | `relationId`, `owner(owner_id)`, `targetCard(target_card_id)`, `status`, `memo`, `tags`, `folderId`, `meetAt`, `meetPlaceName`, `meetPlaceAddr`, `meetKakaoPlaceId`, `meetLat`, `meetLng`, `meetWeather`, `meetTemp`, `createdAt` |
| WalletSyncState | wallet_sync_state | 명함첩 동기화 상태 | `ownerId`, `lastUpdateId`, `pendingCardIds(JSON)`, `occurredAt` |
| NfcDevice | nfc_devices | NFC 출입 장비 | `deviceId`, `name`, `authToken(해시)`, `securityContact`, `ownerUser(owner_user_id)`, `deviceUid`, `locationName`, `locationAddr`, `status`, `note`, `createdAt` |
| NfcDeviceKey | nfc_device_keys | 장비 공개키 레지스트리 | `keyId`, `deviceUid`, `publicKeyPem`, `active`, `createdAt` |
| NfcDeviceProvision | nfc_device_provisions | 프로비저닝 임시 저장 | `provisionId`, `deviceUid`, `authTokenHash`, `issuedAt`, `expiresAt` |
| NfcDeviceGroup | nfc_device_groups | NFC 권한 그룹 | `groupId`, `ownerUser(owner_user_id)`, `name`, `createdAt` |
| NfcDeviceGroupMap | nfc_device_group_map | 권한 그룹-기기 매핑 | `groupId`, `deviceId` (복합키) |
| AccessPass | access_passes | 출입증 | `passId`, `card(card_id)`, `nfcUuid`, `isMaster`, `startAt`, `endAt`, `status`, `group(group_id)`, `issuerUser(issuer_user_id)`, `revokedAt`, `revokedReason`, `createdAt` |
| PassRequest | pass_requests | 임시 출입증 발급 이력 | `requestId`, `requesterUser`, `issuerUser`, `card`, `group`, `device`, `status`, `startAt`, `endAt`, `reason`, `note`, `createdAt`, `updatedAt`, `decidedAt` |
| NotificationEntity | notifications | 알림 | `notificationId`, `user(user_id)`, `notiType`, `title`, `message`, `relatedUrl`, `isRead`, `createdAt` |

---

필요하면 API 목록/시퀀스 다이어그램/ERD 요약까지 확장해서 정리할 수 있습니다.
