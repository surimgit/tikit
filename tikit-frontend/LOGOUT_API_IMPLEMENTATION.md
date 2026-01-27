# 로그아웃 API 구현 - 최종 정리

## 📋 구현 내용

### 1. 로그아웃 API (src/auth/logout.ts)

**엔드포인트**: `POST /api/v1/auth/logout`

**기능**:
- 현재 사용자의 refresh 토큰을 서버에서 폐기
- Authorization 헤더에 accessToken 전송

**응답 코드**:
- `200 OK`: 로그아웃 성공 (refresh 토큰 폐기됨)
- `401 Unauthorized`: 토큰이 유효하지 않거나 이미 로그아웃됨
- 서버 오류 시: 에러 로깅하지만 로컬 로그아웃은 진행

**특징**:
- API 설정이 없으면 경고 메시지만 출력 (개발 환경용)
- 서버 호출 실패해도 로컬 상태 초기화는 진행 (사용자 경험 우선)

### 2. useKakaoAuth.ts 수정

**handleLogout 로직 순서**:

```
1. 서버에 로그아웃 요청 (refresh 토큰 폐기)
   └─ POST /api/v1/auth/logout
   └─ accessToken을 Authorization 헤더에 포함
   
2. 카카오 SDK 로그아웃 (카카오 로그인인 경우)
   └─ kakaoLogout()
   
3. 로컬 상태 초기화
   ├─ userInfo = null
   ├─ isLoggedIn = false
   ├─ loginType = null
   ├─ accessToken = null
   └─ refreshToken = null
   
4. 사용자 피드백
   └─ Alert 표시
```

---

## 🔄 로그아웃 플로우 (전체)

```
사용자가 로그아웃 요청
    ↓
HamburgerMenu.onLogout() → handleLogout() 호출
    ↓
(1) logoutApi(accessToken) 호출
    ├─ POST /api/v1/auth/logout
    ├─ Authorization: Bearer {accessToken}
    └─ 서버: refresh 토큰 폐기 (invalidate)
    ↓
(2) loginType === 'kakao'이면 kakaoLogout() 호출
    ├─ Kakao SDK 로그아웃 (선택적)
    └─ 카카오 세션 제거
    ↓
(3) 로컬 상태 초기화
    ├─ userInfo = null
    ├─ isLoggedIn = false
    ├─ accessToken = null
    ├─ refreshToken = null
    └─ loginType = null
    ↓
(4) Alert "로그아웃되었습니다" 표시
    ↓
HomeScreen / LoginScreen으로 이동
```

---

## 🎯 API 스펙

### POST /api/v1/auth/logout

**요청 헤더**:
```
POST /api/v1/auth/logout HTTP/1.1
Host: i14e103.p.ssafy.io:8000
Authorization: Bearer {accessToken}
Content-Type: application/json
```

**요청 본문**: (선택적)
```json
{}
```

**성공 응답 (200)**:
```json
{
  "message": "Logout successful",
  "data": null
}
```

**401 응답** (토큰 만료/유효하지 않음):
```json
{
  "message": "Unauthorized",
  "error": "Invalid or expired token"
}
```

---

## ✅ 체크리스트

- [x] logout.ts 생성 (API 호출 함수)
- [x] useKakaoAuth.ts에 logout import 추가
- [x] handleLogout에 logoutApi 호출 추가
- [x] 서버 호출 → SDK 로그아웃 → 로컬 상태 초기화 순서 확인
- [x] 에러 처리 (서버 실패해도 로컬 로그아웃)
- [x] TypeScript 타입 확인

---

## 🧪 테스트 시나리오

### 시나리오 1: 정상 로그아웃 (토큰 유효)
```
1. 로그인 상태에서 HamburgerMenu의 로그아웃 클릭
2. 서버: POST /api/v1/auth/logout → 200 OK
   └─ refresh 토큰 폐기됨
3. 로컬: userInfo/accessToken 초기화
4. 화면: "로그아웃되었습니다" Alert 표시
5. 결과: LoginScreen으로 이동
```

### 시나리오 2: 토큰 만료 로그아웃
```
1. 만료된 accessToken으로 로그아웃 시도
2. 서버: POST /api/v1/auth/logout → 401 Unauthorized
3. 클라이언트: 401 감지하고 경고 로그만 출력
4. 로컬: 여전히 상태 초기화 진행
5. 결과: LoginScreen으로 이동 (사용자 경험 보장)
```

### 시나리오 3: 서버 연결 불가
```
1. API_BASE_URL 미설정 상태에서 로그아웃
2. 경고 메시지: "EXPO_PUBLIC_API_BASE가 설정되지 않아..."
3. 로컬: 상태 초기화 (API 호출 건너뜀)
4. 결과: LoginScreen으로 이동
```

### 시나리오 4: 카카오 로그인의 경우
```
1. 카카오로 로그인한 사용자가 로그아웃
2. 서버: refresh 토큰 폐기
3. SDK: kakaoLogout() 호출 (카카오 세션 제거)
4. 로컬: 상태 초기화
5. 결과: 완전한 로그아웃 (서버 + SDK + 로컬)
```

### 시나리오 5: 일반 로그인의 경우
```
1. 이메일/비밀번호로 로그인한 사용자가 로그아웃
2. 서버: refresh 토큰 폐기
3. SDK: kakaoLogout() 스킵 (loginType !== 'kakao')
4. 로컬: 상태 초기화
5. 결과: 서버 + 로컬 로그아웃
```

---

## 💡 주의사항

1. **refresh 토큰 폐기 순서**: 로그아웃 전에 accessToken이 존재해야 함
2. **에러 처리**: 서버 실패해도 로컬 로그아웃은 진행 (UX 우선)
3. **토큰 초기화 타이밍**: 서버 호출 후 로컬 상태 초기화 (재요청 방지)
4. **카카오 로그아웃**: loginType 확인 후 선택적 호출

---

## 🔒 보안 고려사항

✅ **accessToken으로 요청** (사용자 인증)
✅ **refresh 토큰 폐기** (재로그인 강제)
✅ **로컬 토큰 완전 제거** (메모리에서도 삭제)
✅ **401 처리** (이미 로그아웃된 경우 대응)
✅ **에러 로깅** (보안 이슈 추적)

