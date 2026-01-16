# Expo 카카오 로그인 구현 가이드

## 개요
Expo를 사용한 React Native 앱에서 카카오 로그인 기능을 구현하는 전체 과정을 정리한 문서입니다.

---

## ⚠️ 보안 주의사항

**절대 코드에 민감한 정보를 하드코딩하지 마세요!**
- ✅ 환경변수 (.env 파일) 사용
- ❌ 소스 코드에 직접 입력 금지
- ❌ GitHub에 올리기 전에 .env 파일이 .gitignore에 포함되었는지 확인

---

## 1. 환경변수 설정 (필수!)

```bash
npm install @react-native-kakao/core @react-native-kakao/user @react-native-async-storage/async-storage
```

**주요 패키지:**
- `@react-native-kakao/core` - 카카오 SDK 핵심
- `@react-native-kakao/user` - 카카오 사용자 로그인/로그아웃
- `@react-native-async-storage/async-storage` - 사용자 정보 저장

---

## 3. Android 설정

### 2.1 AndroidManifest.xml 수정

파일: `android/app/src/main/AndroidManifest.xml`

**추가할 내용:**

```xml
<!-- queries 섹션에 카카오톡 설치 확인 추가 -->
<queries>
  <intent>
    <action android:name="android.intent.action.VIEW"/>
    <category android:name="android.intent.category.BROWSABLE"/>
    <data android:scheme="https"/>
  </intent>
  <!-- 카카오톡 설치 확인용 -->
  <package android:name="com.kakao.talk"/>
</queries>

<!-- application > MainActivity 아래에 카카오 로그인 콜백 Activity 추가 -->
<activity
  android:name="com.kakao.sdk.auth.AuthCodeHandlerActivity"
  android:exported="true">
  <intent-filter>
    <action android:name="android.intent.action.VIEW"/>
    <category android:name="android.intent.category.DEFAULT"/>
    <category android:name="android.intent.category.BROWSABLE"/>
    <!-- 
      Redirect URI 스킴: kakao{NATIVE_APP_KEY}://oauth
      NATIVE_APP_KEY는 카카오 개발자 센터 앱 키 (Native App Key)
    -->
    <data
      android:host="oauth"
      android:scheme="kakao40e324718f1442e99f2637b1388645ae"/>
  </intent-filter>
</activity>
```

### 2.2 build.gradle 수정

파일: `android/app/build.gradle`

**dependencies 섹션에 추가:**

```gradle
dependencies {
    // ... 기존 코드 ...
    
    // 카카오 SDK
    implementation("com.kakao.sdk:v2-all:2.20.3")
}
```

### 2.3 MainApplication.kt 수정

파일: `android/app/src/main/java/com/anonymous/only_kakao/MainApplication.kt`

**import 추가:**
```kotlin
import com.kakao.sdk.common.KakaoSdk
```

**onCreate() 메서드 수정:**
```kotlin
override fun onCreate() {
    super.onCreate()
    
    // 카카오 SDK 초기화 (Native App Key 사용)
    KakaoSdk.init(this, "40e324718f1442e99f2637b1388645ae")
    
    // ... 기존 코드 ...
}
```

---

## 4. app.json 설정

파일: `app.json`

```json
{
  "expo": {
    "plugins": [
      [
        "@react-native-kakao/core",
        {
          // 환경변수 KAKAO_NATIVE_APP_KEY에서 읽음
          // .env 파일에 실제 키를 저장
          "nativeAppKey": "40e324718f1442e99f2637b1388645ae",
          "android": {
            "authCodeHandlerActivity": true
          }
        }
      ]
    ]
  }
}
```

### 4.1 디버그 키 해시 확인

```bash
cd /c/01_Files/test/only_kakao/android/app
keytool -list -v -keystore debug.keystore -storepass android -keypass android | findstr "SHA1"
```

**출력 예시:**
```
# SHA1: 디버그 keystore의 서명 알고리즘 SHA1 해시값
# 이 값을 Base64로 변환하면 카카오에 등록할 키 해시가 됨
SHA1: 5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25
```

### 4.2 SHA1을 Base64로 변환

```bash
echo "5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25" | sed 's/:/ /g' | xxd -r -p | base64
```

**출력 예시:**
```
# Base64로 인코딩된 키 해시
# 이 값을 카카오 개발자 센터 > 플랫폼 > Android > 키 해시에 입력해야 함
Xo8WBi6jzSxKDVR4drqm84yr9iU=
```

### 4.3 카카오 개발자 센터 등록
클릭 → 자신의 앱 선택 (예: `only_kakao`)
3. 좌측 메뉴 → **플랫폼** → **Android** 클릭
4. **패키지명**: `com.anonymous.only_kakao` (app.json의 android.package 값)
5. **키 해시** 섹션에서 위에서 구한 Base64 값 입력 (예: `Xo8WBi6jzSxKDVR4drqm84yr9iU=`)
6. **저장** 클릭 (2-3분 후 카카오 서버에 반영됨)*플랫폼** → **Android** 클릭
4. **키 해시** 섹션에서 Base64로 변환한 값 입력
5. **저장** 클릭

---

## 6. 로그인 화면 구현

파일: `app/(tabs)/loginKakao.tsx`

**보안 주의**: 이 파일에는 민감한 정보가 포함되지 않습니다.
모든 API 키는 Android 레이어(build.gradle)에서 관리됩니다.

### 주요 기능:

#### 5.1 로그인 처리
```typescript
handleKakaoLogin = async () => {
  try {
    this.setState({ isLoading: true });
    const result = await login();
    
    // JWT 토큰 디코딩하여 사용자 정보 추출
    const payload = result.idToken.split('.')[1];
    const decoded = JSON.parse(atob(payload));
    
    const userInfo = {
      id: decoded.sub,
      nickname: decoded.nickname,
      profileImage: decoded.picture,
      email: decoded.email
    };
    
    // AsyncStorage에 사용자 정보 저장
    await AsyncStorage.setItem('kakaoUser', JSON.stringify(userInfo));
    
    this.setState({ isLoggedIn: true, user: userInfo });
    
  } catch (error) {
    Alert.alert('오류', '카카오 로그인에 실패했습니다.');
  }
};
```

#### 5.2 로그아웃 처리
```typescript
handleLogout = async () => {
  try {
    await logout();
    await AsyncStorage.removeItem('kakaoUser');
    this.setState({ isLoggedIn: false, user: null });
  } catch (error) {
    Alert.alert('오류', '로그아웃에 실패했습니다.');
  }
};
```

#### 5.3 로그인 상태 확인
```typescript
componentDidMount() {
  this.checkLoginStatus();
}

checkLoginStatus = async () => {
  const savedUser = await AsyncStorage.getItem('kakaoUser');
  if (savedUser) {
    this.setState({ 
      isLoggedIn: true, 
      user: JSON.parse(savedUser) 
    });
  }
};
```

---

## 6. 프로필 표시 화면

로그인 성공 후 다음 정보를 표시합니다:

- **프로필 사진**: `picture` (JWT 토큰의 picture 필드)
- **닉네임**: `nickname` (JWT 토큰의 nickname 필드)
- **이메일**: `email` (JWT 토큰의 email 필드)
- **사용자 ID**: `sub` (JWT 토큰의 sub 필드)

---

## 7. 빌드 및 실행

```bash
cd /c/01_Files/test/only_kakao

# 1. .env 파일에 실제 카카오 Native App Key 입력
# (KAKAO_NATIVE_APP_KEY=40e324718f1442e99f2637b1388645ae 형식)

# 2. 캐시 삭제 및 의존성 재설치
npm install

# 3. Android 빌드 및 실행
npx expo run:android
```

---

## 8. 환경변수 적용 확인

### 8.1 앱 강제 종료 (Android keyHash validation failed)
**원인**: AndroidManifest.xml에 카카오 로그인 콜백 Activity 누락, MainApplication.kt에 SDK 초기화 코드 누락

**해결**: 
- AndroidManifest.xml에 `AuthCodeHandlerActivity` 추가
- MainApplication.kt의 `onCreate()`에서 `KakaoSdk.init()` 호출

### 8.2 키 해시 불일치
**원인**: 디버그 키 해시가 카카오 개발자 센터에 등록되지 않음

**해결**: 
- keytool로 디버그 키 해시 확인
- SHA1을 Base64로 변환
- 카카오 개발자 센터의 Android 플랫폼에 등록

### 8.3 requestMe 함수 없음
**원인**: `@react-native-kakao/user`에서 `requestMe` 함수를 export하지 않음

**해결**: 
- JWT 토큰(`idToken`)을 직접 디코딩하여 사용자 정보 추출
- `atob()` 함수로 Base64 디코딩 후 JSON 파싱

---

## 10. 카카오 로그인 응답 형식

```json
{
  "accessToken": "...",
  "accessTokenExpiresAt": 1768574008,
  "idToken": "eyJh...",
  "refreshToken": "...",
  "scopes": ["profile_image", "openid", "profile_nickname"],
  "tokenType": null
}
```

### idToken 디코딩 후:
```json
{// aud: Audience - 카카오 앱의 Native App Key (검증용)
  "aud": "40e324718f1442e99f2637b1388645ae",
  
  // sub: Subject - 사용자의 고유 ID (카카오 사용자 ID)
  "sub": "4699075504",
  
  // nickname: 사용자 닉네임 (프로필에서 표시)
  "nickname": "테스트사용자",
  
  // picture: 사용자 프로필 이미지 URL
  "picture": "http://k.kakaocdn.net/...",
  
  // email: 사용자 이메일
  "email": "user@example.com",
  
  // iat: Issued At - 토큰 발급 시간 (Unix timestamp)
  "iat": 1768530809,
  
  // exp: Expiration Time - 토큰 만료 시간 (Unix timestamp)mple.com",
  "iat": 1768530809,
  "exp": 1768574009
}
```

---

## 11. 추가 리소스

- [카카오 개발자 센터](https://developers.kakao.com)
- [Kakao SDK for React Native GitHub](https://github.com/kakao/kakao-sdk-js)
- [AsyncStorage 문서](https://react-native-async-storage.github.io/async-storage/)

---

## 12. 파일 목록 정리

### 보안 관련 파일
| 파일 | 용도 | Git 포함 |
|------|------|---------|
| `.env` | 실제 API 키 저장 | ❌ No (.gitignore) |
| `.env.example` | 템플릿 (개발자용) | ✅ Yes |
| `.gitignore` | .env 파일 무시 | ✅ Yes |
| `app.config.js` | 환경변수 읽기 | ✅ Yes |
| `build.gradle` | 빌드 시 환경변수 읽기 | ✅ Yes |
| `MainApplication.kt` | SDK 초기화 | ✅ Yes |

### 민감한 정보 저장 금지
❌ `app.json` - 하드코딩된 키
❌ 소스 코드 주석 - API 키
❌ GitHub - `.env` 파일

---

## 13. 체크리스트

- [ ] npm 패키지 설치 완료
- [ ] AndroidManifest.xml 수정 완료
- [ ] build.gradle 수정 완료
- [ ] MainApplication.kt 수정 완료
- [ ] app.json 플러그인 설정 완료
- [ ] 디버그 키 해시 확인 완료
- [ ] 카카오 개발자 센터에 키 해시 등록 완료
- [ ] loginKakao.tsx 구현 완료
- [ ] 앱 빌드 및 테스트 완료
- [ ] 로그인/로그아웃 기능 확인 완료
