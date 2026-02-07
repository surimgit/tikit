# 📱 TIKIT NFC 기능 기술 명세서 (발표 자료용)

이 문서는 발표 자료(PPT)에 사용하실 수 있도록 기획 의도와 기술적 구현 내용을 정리한 자료입니다.

---

## 1. NFC 명함 교환 (P2P Exchange)

### 💡 핵심 기술 개념
Android의 **HCE (Host Card Emulation)** 기술과 **NFC Reader Mode**를 활용하여, 별도의 리더기 없이 스마트폰끼리 뒷면을 맞대어 데이터를 주고받습니다.

### 🛠 기술 스택 (Tech Stack)
- **Frontend**: React Native, `react-native-nfc-manager`
- **Native (Android)**: Java (`HostApduService`), XML (AID 설정)
- **Protocol**: ISO 7816-4 APDU (통신 규격)

### 🔄 데이터 흐름도 (Sequence Diagram)

```mermaid
sequenceDiagram
    participant R as "Receiver (받는 사람 / Reader 모드)"
    participant S as "Sender (주는 사람 / HCE 모드)"
    
    Note over R: "교환 신청" 모드 활성화
    Note over S: "교환 대기" 모드 활성화 (HceService 실행)
    
    R->>S: 1. 태그 감지 (ISO-DEP)
    R->>S: 2. SELECT AID (F0010203040506) 요청
    S-->>R: 3. 상태 코드 90 00 (성공) 응답
    
    R->>S: 4. GET_DATA 명령어 전송
    S-->>R: 5. 내 토큰 데이터 + 90 00 응답
    
    Note over R: 6. 토큰 수신 및 명함 데이터 처리
```

### 🔑 주요 구현 포인트
1.  **고유 AID (Application ID)**: `F0010203040506`이라는 고유 ID를 `apduservice.xml`에 등록하여, TIKIT 앱끼리만 정확히 연결되도록 설계했습니다.
2.  **백그라운드 서비스**: `HceService.java`가 백그라운드에서 동작하며, 화면이 켜져 있으면 앱을 직접 열지 않아도 AID 호출에 응답할 수 있습니다.
3.  **토큰 교환 방식**: 사용자 ID와 카드 ID를 바이트(Byte) 배열로 변환하여 APDU 프로토콜을 통해 안전하게 전송합니다.

---

## 2. 모바일 사원증/출입증 태깅 (Access Pass)

### 💡 핵심 기술 개념
스마트폰을 실제 플라스틱 출입증처럼 사용하여, 회사나 행사장의 출입 단말기에 태깅할 수 있도록 구현했습니다.

### 🛠 구현 전략
- **Service 재사용**: 명함 교환에 사용된 안정적인 `HceService` 인프라를 확장하여 구현했습니다.
- **시각적 피드백**: `AccessPassTagging.tsx`에서 햅틱 반응과 시각 효과(물결, 반짝임)를 주어 태깅 경험을 극대화했습니다.

### 📐 시스템 아키텍처

```mermaid
graph LR
    subgraph "Smartphone (사용자)"
        A[React Native UI] -->|시각 효과| B(출입증 화면)
        C[Android System] -->|백그라운드| D[HceService]
        D -->|에뮬레이션| E[NFC 컨트롤러]
    end
    
    subgraph "Physical World (현실)"
        F[출입문/단말기] -.->|NFC 자기장| E
        E -.->|카드 신호| F
    end
```

### 🚀 차별점 및 기술적 도전
- **Zero-Click Access**: `AndroidManifest.xml`에 `HOST_APDU_SERVICE`를 선언적으로 등록하여, 사용자가 앱을 실행하지 않고 화면만 켜진 상태에서도 출입문 태깅이 가능하도록 Android 표준 보안 동작을 준수했습니다.
- **동적 디자인 시스템**: `cardDesign.ts`의 로직을 통해 특정 ID의 카드가 선택되면 자동으로 '보안 출입증' 테마(다크 그레이, 방패 아이콘)로 UI가 전환됩니다.
