// React Native용 README

# Smart Business Card Exchange - React Native

React Native (Expo)로 변환된 스마트 명함 교환 앱입니다.

## 설치 및 실행

```bash
# 의존성 설치
npm install

# 개발 서버 시작
npm start

# iOS에서 실행
npm run ios

# Android에서 실행
npm run android

# 웹에서 실행
npm run web
```

## 주요 변경사항

### 웹 → React Native 변환

1. **UI 프레임워크**
   - HTML 요소 (div, button, input) → React Native 컴포넌트 (View, TouchableOpacity, TextInput)
   - CSS/Tailwind → StyleSheet API
   - Radix UI / shadcn/ui → 네이티브 컴포넌트로 재구현

2. **애니메이션**
   - Framer Motion → React Native Reanimated
   - CSS transitions → Animated API

3. **네비게이션**
   - 단순 상태 관리 → React Navigation (준비됨)

4. **센서 및 기능**
   - Expo Haptics (진동)
   - Expo Sensors (가속도계)
   - Expo Location (위치)
   - React Native Maps (지도)

5. **스타일링**
   - Tailwind CSS 클래스 → StyleSheet.create()
   - 다크/라이트/오타쿠 테마 지원 유지

## 프로젝트 구조

```
├── index.js                 # Expo 진입점
├── app.json                # Expo 설정
├── babel.config.js         # Babel 설정
├── src/
│   ├── App.tsx            # 메인 앱 컴포넌트
│   ├── types/             # TypeScript 타입 정의
│   ├── components/        # React Native 컴포넌트
│   ├── data/             # Mock 데이터
│   ├── utils/            # 유틸리티 함수
│   └── styles/           # 공통 스타일 (제거됨)
```

## 기능

- ⚡ 명함 교환 (Bump 시뮬레이션)
- 💼 내 명함 관리 (카테고리별: 직장/학교/동아리/게임)
- 👥 연락처 보관함
- 🗺️ 지도 기반 명함 위치 보기
- 💬 채팅 기능
- 🔔 실시간 알림
- 📷 명함 스캔 (시뮬레이션)
- 🎨 테마 변경 (다크/라이트/오타쿠)

## 개발 환경

- React Native 0.74.1
- Expo SDK 51
- TypeScript ~5.3.3
- React Navigation 6
- React Native Reanimated 3
- React Native Maps

## 참고사항

- 실제 명함 스캔 기능은 시뮬레이션으로 구현됨
- NFC/Bump 기능은 테스트를 위해 버튼으로 시뮬레이션
- 실제 배포 시 카메라, 위치, NFC 권한 설정 필요


## 프로젝트 배포
```bash
# eas 의존성 설치
npm install --global eas-cli

# android 버전 빌드
# expo 아이디 비밀번호 필요
eas build -p android

# 터미널 창의 링크 다운로드 후 압축 해제
```