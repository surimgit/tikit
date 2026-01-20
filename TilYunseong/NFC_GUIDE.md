# NFC 테스트 앱 - 사용 가이드

## 구현된 기능

### 1. NFC 태그 읽기
- NFC 태그를 스캔하여 정보를 읽을 수 있습니다
- 태그 ID, 기술 유형, NDEF 메시지 내용 표시

### 2. NFC 태그 쓰기
- 텍스트를 NFC 태그에 쓸 수 있습니다
- NDEF 형식으로 저장

### 3. NFC 상태 확인
- NFC 지원 여부 확인
- NFC 활성화 상태 확인
- NFC 설정으로 바로 이동 가능

## 빌드 및 실행 방법

### Android 디바이스에서 실행

```bash
cd nfcTest

# 개발 빌드 실행
npx expo run:android

# 또는 APK 빌드
eas build --platform android --profile preview
```

### 필요한 권한

AndroidManifest.xml에 이미 추가되어 있습니다:
- `android.permission.NFC` - NFC 사용 권한
- `android.hardware.nfc` - NFC 하드웨어 기능 (선택사항)

### NFC Intent Filters

다음 Intent Filters가 설정되어 있습니다:
- `NDEF_DISCOVERED` - NDEF 형식 태그 발견 시
- `TAG_DISCOVERED` - 모든 NFC 태그 발견 시
- `TECH_DISCOVERED` - 특정 기술 타입 태그 발견 시

## 사용 방법

1. **NFC 활성화**: 디바이스에서 NFC가 활성화되어 있는지 확인
2. **태그 읽기**: 
   - "Start Reading" 버튼 클릭
   - NFC 태그를 디바이스 뒷면에 가까이 대기
   - 태그 정보가 화면에 표시됩니다
3. **태그 쓰기**:
   - 쓸 텍스트 입력
   - "Write to Tag" 버튼 클릭
   - 확인 후 NFC 태그를 디바이스에 가까이 대기

## 지원되는 NFC 기술

- ISO-DEP (ISO 14443-4)
- NFC-A (ISO 14443-3A)
- NFC-B (ISO 14443-3B)
- NFC-F (JIS 6319-4)
- NFC-V (ISO 15693)
- NDEF
- NDEF Formatable
- MIFARE Classic
- MIFARE Ultralight

## 주의사항

- NFC는 Android 디바이스에서만 동작합니다
- 실제 NFC 하드웨어가 있는 기기에서만 테스트 가능합니다
- 에뮬레이터에서는 NFC 기능이 작동하지 않습니다
- 일부 디바이스는 NFC를 지원하지 않을 수 있습니다

## 파일 구조

```
nfcTest/
├── hooks/
│   └── nfc/
│       └── useNFC.ts          # NFC 커스텀 Hook
├── app/
│   └── (tabs)/
│       └── index.tsx           # NFC UI 화면
└── android/
    └── app/
        └── src/
            └── main/
                ├── AndroidManifest.xml  # NFC 권한 및 Intent Filters
                └── res/
                    └── xml/
                        └── nfc_tech_filter.xml  # NFC 기술 필터
```

## 패키지

- `react-native-nfc-manager`: NFC 기능을 위한 React Native 라이브러리
