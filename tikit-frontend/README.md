
  # Tikit - Smart Business Card Exchange

디지털 명함 교환 및 관리 플랫폼 (React Native + Expo)

## 프로젝트 개요

Tikit은 NFC/QR 코드를 통해 명함을 교환하고, 명함을 디지털로 관리할 수 있는 모바일 애플리케이션입니다.

- **디자인**: [Figma](https://www.figma.com/design/JMG9aKUccPzE8rvoMTf0TX/Smart-Business-Card-Exchange)
- **프레임워크**: React Native (Expo SDK 51)
- **언어**: TypeScript
- **상태 관리**: useReducer + Custom Hooks
- **인증**: Kakao Login, JWT

## 주요 기능

### 📇 명함 관리
- 내 명함 생성/수정/삭제
- 명함 스캔 (OCR)
- 명함 교환 (NFC/QR)
- 명함 보관함 (카테고리별 정리)

### 👥 교환 & 공유
- NFC 기반 명함 교환
- QR 코드 교환
- 명함 공유 내역 추적
- 교환 히스토리 타임라인

### 🔐 인증 & 보안
- 카카오 로그인
- 일반 로그인/회원가입
- 생체 인증 (지문/얼굴)
- JWT 토큰 관리

### 📍 기타 기능
- 명함 교환 위치 지도
- 명함 업데이트 알림
- 채팅 (준비 중)

## 폴더 구조

```
tikit-frontend/
├── src/
│   ├── app/                      # 앱 핵심 로직 (리팩토링됨)
│   │   ├── state/
│   │   │   ├── app.types.ts      # 상태 타입 정의
│   │   │   └── app.reducer.ts    # Reducer + initialState
│   │   ├── useAppHandlers.ts     # 비즈니스 로직 핸들러 훅
│   │   ├── AppScreen.tsx         # 화면 렌더 분기 컴포넌트
│   │   └── AppModals.tsx         # 모달 렌더 컴포넌트
│   │
│   ├── components/               # 재사용 가능한 컴포넌트
│   │   ├── BusinessCard/         # 명함 관련 컴포넌트
│   │   │   ├── ExchangeCard.tsx
│   │   │   ├── CardScanner.tsx
│   │   │   ├── CreateCardForm.tsx
│   │   │   ├── CreateCardModal.tsx
│   │   │   ├── MyCardDetail.tsx
│   │   │   └── CardTimeline.tsx
│   │   ├── BottomNav.tsx         # 하단 네비게이션
│   │   ├── HamburgerMenu.tsx     # 햄버거 메뉴
│   │   ├── ExchangeFlow.tsx      # 명함 교환 플로우
│   │   ├── ContactsList.tsx      # 명함 보관함
│   │   ├── SharedWithList.tsx    # 공유 내역
│   │   └── NotificationCenter.tsx
│   │
│   ├── screens/                  # 전체 화면 컴포넌트
│   │   ├── MainLanding.tsx       # 랜딩/로그인 화면
│   │   ├── SignupScreen.tsx      # 회원가입
│   │   ├── FindIdScreen.tsx      # 아이디 찾기
│   │   ├── PasswordResetScreen.tsx
│   │   ├── MyInfoScreen.tsx      # 내 정보
│   │   ├── CardDetail.tsx        # 명함 상세
│   │   ├── MyCardsCollection.tsx # 내 명함 모음
│   │   ├── NotificationFeed.tsx  # 알림 피드
│   │   ├── MapView.tsx           # 지도 뷰
│   │   ├── ChatPage.tsx          # 채팅
│   │   └── BiometricTest.tsx     # 생체 인증 테스트
│   │
│   ├── hooks/                    # 커스텀 훅
│   │   ├── useKakaoAuth.ts       # 카카오 로그인
│   │   ├── useMyCards.ts         # 내 명함 관리
│   │   ├── useNotifications.ts   # 알림 관리
│   │   ├── useBiometric.ts       # 생체 인증
│   │   ├── useKakaoAuth.ts       # 카카오 인증
│   │   └── useAddress.ts         # 주소 관리
│   │
│   ├── api/                      # API 호출
│   │   └── myCards.ts
│   │
│   ├── auth/                     # 인증 관련 유틸
│   │   ├── login.ts
│   │   ├── signup.ts
│   │   ├── kakaoLogin.ts
│   │   ├── tokenStorage.ts
│   │   ├── me.ts
│   │   └── ...
│   │
│   ├── config/                   # 설정
│   │   └── api.ts                # API 기본 URL
│   │
│   ├── types/                    # 타입 정의
│   │   └── index.ts
│   │
│   ├── styles/                   # 스타일
│   │   └── app.styles.ts
│   │
│   ├── data/                     # Mock 데이터
│   │   └── mockData.ts
│   │
│   ├── utils/                    # 유틸리티
│   │
│   └── App.tsx                   # 메인 앱
│
├── android/                      # Android 네이티브
│   ├── app/
│   │   ├── src/main/java/com/tikit/
│   │   │   └── MainApplication.kt  # Kakao SDK 초기화
│   │   └── build.gradle
│   └── build.gradle
│
├── app.json                      # Expo 설정
├── package.json
└── tsconfig.json
```

## 아키텍처 (리팩토링됨)

### 이전 구조의 문제점
- App.tsx가 639줄로 비대함
- 상태/타입/reducer/handlers/UI가 한 파일에 섞임
- 유지보수 및 테스트 어려움

### 리팩토링 후 구조

#### 1. **상태 관리 분리** (`src/app/state/`)
- `app.types.ts`: 모든 타입 정의 (ModalType, AppState, AppAction)
- `app.reducer.ts`: reducer 함수 + initialState

#### 2. **핸들러 로직 분리** (`src/app/useAppHandlers.ts`)
- 비즈니스 로직을 커스텀 훅으로 추출
- 명함 생성, 수정, 삭제, 교환 등 모든 핸들러 관리
- 의존성 주입 패턴으로 테스트 용이

#### 3. **화면 렌더 분리** (`src/app/AppScreen.tsx`)
- 로그인 전/후 화면 분기
- selectedCard 우선 처리
- MainLanding, ExchangeFlow, ContactsList 등 라우팅

#### 4. **모달 렌더 분리** (`src/app/AppModals.tsx`)
- 모든 Modal 컴포넌트 관리
- Scanner, CreateForm, Notifications, MyInfo 등
- Modal visible 조건 캡슐화

#### 5. **App.tsx는 조립만** (~100줄)
```tsx
export default function App() {
  // 1. Hooks
  const [state, dispatch] = useReducer(appReducer, initialState);
  const { isLoggedIn, ... } = useKakaoAuth();
  const { myCards, ... } = useMyCards(...);
  const handlers = useAppHandlers({ state, dispatch, ... });

  // 2. UI 조립
  return (
    <View>
      <HamburgerMenu ... />
      <AppScreen state={state} dispatch={dispatch} {...handlers} />
      <BottomNav ... />
      <AppModals state={state} dispatch={dispatch} {...handlers} />
    </View>
  );
}
```

**장점:**
- 관심사 분리 (Separation of Concerns)
- 단일 책임 원칙 (Single Responsibility)
- 테스트 용이성
- 재사용성 향상
- 가독성 대폭 개선

## 실행 방법

### 1. 의존성 설치
```bash
npm install
# 또는
yarn install
```

### 2. 개발 서버 시작
```bash
npm run dev
# 또는
npx expo start
```

### 3. Android 빌드 (개발 빌드)
```bash
npx expo run:android
```

### 4. 에뮬레이터 연결 설정
```bash
# Metro bundler 연결 (8081)
adb reverse tcp:8081 tcp:8081

# 백엔드 API 연결 (8080)
adb reverse tcp:8080 tcp:8080
```

### 5. 환경 변수 설정
`.env` 또는 `app.json`에서 설정:
```json
{
  "expo": {
    "extra": {
      "EXPO_PUBLIC_API_BASE": "http://10.0.2.2:8080"
    }
  }
}
```

## 개발 가이드

### 새로운 화면 추가
1. `/src/screens/` 에 화면 컴포넌트 생성
2. `/src/app/AppScreen.tsx` 에 라우팅 추가
3. 필요시 `/src/app/state/app.types.ts` 에 ViewType 추가

### 새로운 모달 추가
1. 모달 컴포넌트 생성
2. `/src/app/state/app.types.ts` 에 ModalType 추가
3. `/src/app/AppModals.tsx` 에 모달 렌더 추가

### 새로운 핸들러 추가
1. `/src/app/useAppHandlers.ts` 에 핸들러 함수 추가
2. return 객체에 export
3. 필요한 컴포넌트에서 props로 전달

### 상태 추가/수정
1. `/src/app/state/app.types.ts` 에 타입 정의
2. `/src/app/state/app.reducer.ts` 에 액션 처리
3. `dispatch()` 로 상태 변경

## 기술 스택

- **Frontend**: React Native, Expo SDK 51, TypeScript
- **State**: useReducer, Custom Hooks
- **Navigation**: Modal-based (react-navigation 미사용)
- **Auth**: Kakao SDK, JWT
- **Native**: Kakao SDK v2.20.1, Biometric (LocalAuthentication)
- **Dev Tools**: Metro Bundler, ADB

## 주요 의존성

```json
{
  "@react-native-kakao/core": "^2.20.1",
  "@react-native-kakao/user": "^2.20.1",
  "expo": "~51.0.0",
  "react": "18.2.0",
  "react-native": "0.74.5"
}
```

## 문제 해결

### Metro 연결 실패
```bash
adb reverse tcp:8081 tcp:8081
adb shell am force-stop com.tikit
```

### Kakao 로그인 크래시
- MainApplication.kt에 `KakaoSdk.init()` 확인
- build.gradle에 Kakao SDK 의존성 확인

### 빌드 실패
```bash
cd android && ./gradlew clean
cd .. && npx expo run:android
```

## 라이선스

MIT License

## 기여

Pull Request 환영합니다!
  
