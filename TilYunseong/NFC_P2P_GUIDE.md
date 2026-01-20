# NFC P2P 통신 가이드

## P2P (Peer-to-Peer) NFC란?

P2P NFC는 두 개의 NFC 지원 기기가 서로 근거리에서 양방향 통신을 할 수 있는 기능입니다. 하나의 기기가 태그 역할을 하는 것이 아니라, 두 기기가 동등한 수준에서 데이터를 주고받습니다.

## 특징

- **양방향 통신**: 데이터를 송수신할 수 있음
- **실시간 처리**: 기기 간 직접 통신
- **확장성**: 더 많은 데이터 전송 가능
- **인증 가능**: 양쪽 기기 확인 가능

## P2P 모드

### 1. 송신자 (Initiator)
- 메시지를 입력하고 "Send via P2P" 클릭
- 다른 기기를 기다림
- 수신자 기기와 가까워지면 자동 전송

### 2. 수신자 (Responder)  
- "Receive via P2P" 클릭
- 메시지를 기다림
- 송신자 기기와 가까워지면 메시지 수신
- 수신한 메시지는 히스토리에 저장됨

## 사용 방법

### 기본 단계

1. **두 기기 준비**
   - nfcTest 앱을 두 기기에 설치
   - 두 기기 모두 NFC 활성화 확인

2. **Device A (송신자)**
   - P2P 탭으로 이동
   - "Message to send" 필드에 전송할 메시지 입력
   - "📤 Send via P2P" 버튼 클릭
   - 확인 대화상자에서 "Send" 선택

3. **Device B (수신자)**
   - P2P 탭으로 이동
   - "📥 Receive via P2P" 버튼 클릭
   - 확인 대화상자에서 "Ready" 선택

4. **기기 연결**
   - 두 기기의 NFC 안테나 부분을 마주보게 배치
   - 등 부분끼리 가까이 대기 (약 5-10cm 이내)
   - 접촉할 필요는 없지만 충분히 가까워야 함

5. **메시지 수신**
   - Device B에서 메시지가 수신되면 "Received Message" 박스에 표시
   - "Message History"에 모든 수신 메시지 저장

## 지원되는 기술

P2P NFC는 다음 NFC 기술을 사용합니다:

- **ISO-DEP** (ISO 14443-4)
  - NFC Forum Type 4 기반
  - 가장 광범위하게 지원
  - 최대 32KB까지 전송 가능

- **NFC-F** (JIS 6319-4)
  - 일부 Asian 기기에서 지원

## 메시지 형식

P2P로 전송되는 메시지는 다음과 같이 구성됩니다:

```json
{
  "id": "1234567890",
  "data": "실제 메시지 내용",
  "timestamp": 1234567890000,
  "deviceName": "Device A"
}
```

- **id**: 메시지의 고유 ID (타임스탬프 기반)
- **data**: 실제 전송할 메시지 (최대 200자)
- **timestamp**: 메시지 생성 시간 (밀리초)
- **deviceName**: 송신자 기기명

## 기술 사항

### 메시지 인코딩
- NDEF (NFC Data Exchange Format) 표준 사용
- 텍스트 레코드로 JSON 데이터 전송
- UTF-8 인코딩

### 통신 프로토콜
1. **발견 단계**: 기기가 근처에 있으면 자동 인식
2. **활성화 단계**: ISO-DEP 기술 요청
3. **데이터 교환**: NDEF 메시지 전송
4. **연결 해제**: 기기 분리 시 자동 종료

## 주의사항

### 성공적인 P2P 통신을 위해

1. **기기 위치**
   - 두 기기를 등 부분끼리 마주보게 배치
   - 가능한 한 가까이 (2-5cm 이내 권장)
   - 금속이나 전자기 간섭 피하기

2. **NFC 안테나**
   - 기기의 NFC 안테나 위치 확인
   - 대부분 기기 상단이나 후면에 위치
   - 손이 안테나를 덮지 않도록 주의

3. **시간 제한**
   - 기기가 너무 빨리 떨어지지 않게 주의
   - 메시지가 충분히 전송될 때까지 기다리기 (1-2초)

4. **배터리**
   - NFC는 저전력 기술이지만 안정적인 전력 필요
   - 절전 모드에서는 NFC가 비활성화될 수 있음

### 문제 해결

**"Failed to initiate peer mode"**
- NFC가 비활성화되어 있는지 확인
- NFC 설정을 열고 활성화
- 앱을 재시작

**메시지가 전송되지 않음**
- 두 기기의 거리 확인
- 안테나 위치 재확인
- 기기를 약간 이동해보기

**"There was a problem loading the project"**
- 터널 모드로 앱 재시작
- Metro 번들러 캐시 초기화

## 고급 기능

### 메시지 히스토리 관리
- 모든 수신한 메시지는 자동으로 저장됨
- "Clear" 버튼으로 히스토리 초기화
- 메시지 클릭으로 상세 정보 확인

### 다중 통신
- 하나의 기기가 여러 기기로부터 메시지 수신 가능
- 각 메시지의 타임스탬프로 순서 파악

## Android 네이티브 설정

### AndroidManifest.xml 권한
```xml
<uses-permission android:name="android.permission.NFC"/>
<uses-feature android:name="android.hardware.nfc" android:required="false"/>
```

### Intent Filters
```xml
<intent-filter>
  <action android:name="android.nfc.action.TECH_DISCOVERED"/>
  <category android:name="android.intent.category.DEFAULT"/>
</intent-filter>
```

## 성능 정보

- **최대 메시지 크기**: 200자 (NDEF 제한 제외)
- **최대 전송 속도**: ~106 kbps (NFC Forum Type 4)
- **최적 거리**: 2-5cm
- **최대 거리**: 약 10cm
- **응답 시간**: 1-2초

## 참고 자료

- [react-native-nfc-manager GitHub](https://github.com/revtel/react-native-nfc-manager)
- [NFC Forum](https://nfcpy.readthedocs.io/)
- [Android NFC Documentation](https://developer.android.com/guide/topics/connectivity/nfc)
- [ISO 14443 Standard](https://en.wikipedia.org/wiki/ISO/IEC_14443)

## 실험 아이디어

1. **메시지 암호화**: P2P로 전송하는 메시지 암호화
2. **그룹 통신**: 여러 기기 간 릴레이 통신
3. **위치 공유**: P2P로 좌표 데이터 교환
4. **게임**: NFC P2P를 이용한 간단한 멀티플레이 게임
5. **결제**: P2P NFC를 이용한 간단한 결제 시뮬레이션
