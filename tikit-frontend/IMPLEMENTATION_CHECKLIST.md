# 모달 아키텍처 리팩토링 - 최종 구현 체크리스트

## ✅ 파일 변경 사항

### A. 타입 정의 (app.types.ts)
- [x] ScanPurpose 타입 추가: `'ADD_CARD' | 'EXCHANGE'`
- [x] ScanModalPayload 인터페이스 추가
- [x] ModalState에 `openedAt` 추가 (중복 방지)
- [x] AppState에 `isScanning` 플래그 추가
- [x] AppAction에 3개 새 액션 추가:
  - `OPEN_SCAN_MODAL`
  - `CLOSE_SCAN_MODAL`
  - `SET_SCANNING`

### B. Reducer (app.reducer.ts)
- [x] initialState에 `isScanning: false` 추가
- [x] `OPEN_SCAN_MODAL` 케이스 구현 (중복 오픈 방지)
- [x] `CLOSE_SCAN_MODAL` 케이스 구현
- [x] `SET_SCANNING` 케이스 구현

### C. 새 컴포넌트/훅
- [x] ScanModal.tsx 생성 (UI만 담당)
- [x] useModalActions.ts 생성 (헬퍼 훅)

### D. AppModals.tsx 리팩토링
- [x] CardScanner import 제거 → ScanModal import 추가
- [x] CreateCardForm import 제거 (미사용)
- [x] SCANNER 모달 구현 변경 (새로운 dispatch 방식)
- [x] CREATE_MODAL에서 OPEN_SCAN_MODAL 호출로 변경
- [x] 모달 전환 시 setTimeout 추가 (100ms)
- [x] CLOSE_SCAN_MODAL 사용

### E. useAppHandlers.ts
- [x] handleScanComplete 로직 업데이트:
  - ADD_CARD: CLOSE_SCAN_MODAL + CREATE_FORM
  - EXCHANGE: CLOSE_SCAN_MODAL + 보관함 추가

### F. AppScreen.tsx
- [x] ExchangeFlow: `OPEN_SCAN_MODAL` with purpose='EXCHANGE'
- [x] ContactsList: `OPEN_SCAN_MODAL` with purpose='EXCHANGE'

---

## 🔍 이중 모달이 발생하지 않는 이유

### 1. 단일 모달 소유자
```
AppModals만이 <Modal> 컴포넌트를 렌더링함
└── ScanModal, CreateCardModal, CreateCard 등은 <View>만 반환
```

### 2. OPEN_SCAN_MODAL 중복 방지
```typescript
// app.reducer.ts - OPEN_SCAN_MODAL 케이스
if (state.modal.type === 'SCANNER') {
  return state;  // 이미 SCANNER가 열려있으면 무시
}
```

### 3. 명시적 모달 전환
```typescript
// CREATE_MODAL에서 SCANNER로 전환 시
dispatch({ type: 'CLOSE_MODAL' });
setTimeout(() => {
  dispatch({ type: 'OPEN_SCAN_MODAL', purpose: 'ADD_CARD' });
}, 100);
```
- CLOSE_MODAL로 CREATE_MODAL이 먼저 닫힘
- 100ms 지연 후 SCANNER 열림
- 동시에 두 개의 Modal이 visible=true가 되지 않음

### 4. 스캔 완료 후 명시적 닫기
```typescript
// useAppHandlers.ts - handleScanComplete
dispatch({ type: 'CLOSE_SCAN_MODAL' });
setTimeout(() => {
  dispatch({ 
    type: 'OPEN_MODAL', 
    modal: 'CREATE_FORM',
    payload: { draftCard: scannedCard }
  });
}, 100);
```
- SCANNER를 먼저 닫음
- 100ms 후 CREATE_FORM 열음

---

## 🧪 테스트 시나리오

### 시나리오 1: "새 명함 추가" 플로우 (스캔 경로)
**기대 결과**: 이중 모달 없이 순차적 전환

```
1. MyCardsCollection "+" 버튼 클릭
   → dispatch({ type: 'OPEN_MODAL', modal: 'CREATE_MODAL' })
   → CREATE_MODAL 열림 ✓

2. "📷 명함 스캔" 선택
   → dispatch({ type: 'CLOSE_MODAL' })
   → setTimeout(...OPEN_SCAN_MODAL...)
   → CREATE_MODAL 닫힘 (100ms 지연)
   → SCANNER 열림 ✓

3. "스캔 시뮬레이션" 클릭
   → mockCard 생성
   → onScanComplete(mockCard)
   → handleScanComplete(mockCard, 'add_card')
   → dispatch({ type: 'CLOSE_SCAN_MODAL' })
   → SCANNER 닫힘 ✓

4. setTimeout(...OPEN_MODAL CREATE_FORM...)
   → 100ms 후 CREATE_FORM 열림 ✓
   → draftCard 초기값 설정됨 ✓

5. 명함 정보 입력 후 "저장"
   → onCreateCard 호출
   → dispatch({ type: 'CLOSE_MODAL' })
   → CREATE_FORM 닫힘 ✓
```

**검증 포인트**:
- [ ] 동시에 2개 이상의 Modal이 visible=true가 아님
- [ ] 각 모달 전환에서 brief flash가 없음 (또는 100ms 이상)
- [ ] CREATE_FORM에서 draftCard가 초기값으로 입력됨

---

### 시나리오 2: "새 명함 추가" 플로우 (수동 입력 경로)
**기대 결과**: CREATE_MODAL → CREATE_FORM

```
1. MyCardsCollection "+" 버튼
   → CREATE_MODAL 열림 ✓

2. "✏️ 직접 입력" 선택
   → dispatch({ type: 'CLOSE_MODAL' })
   → setTimeout(...OPEN_MODAL CREATE_FORM...)
   → CREATE_MODAL 닫힘
   → CREATE_FORM 열림 ✓

3. 직접 입력 후 "저장"
   → onCreateCard 호출
   → CREATE_FORM 닫힘 ✓
```

---

### 시나리오 3: "명함 교환" 플로우 (ExchangeFlow)
**기대 결과**: 스캔 완료 후 보관함으로 이동

```
1. ExchangeFlow "명함 스캔" 버튼
   → dispatch({ type: 'OPEN_SCAN_MODAL', purpose: 'EXCHANGE' })
   → SCANNER 열림 (purpose='EXCHANGE') ✓

2. "스캔 시뮬레이션"
   → handleScanComplete(mockCard, undefined)
   → purpose === 'EXCHANGE'
   → 보관함에 추가
   → dispatch({ type: 'CLOSE_SCAN_MODAL' })
   → dispatch({ type: 'NAVIGATE', view: 'contacts' })
   → SCANNER 닫힘 + contacts 뷰로 이동 ✓

3. 보관함에 새 명함이 표시됨 ✓
```

---

### 시나리오 4: "명함 교환" 플로우 (ContactsList)
**기대 결과**: ContactsList 내 스캔 버튼 작동

```
1. ContactsList 스캔 버튼
   → dispatch({ type: 'OPEN_SCAN_MODAL', purpose: 'EXCHANGE' })
   → SCANNER 열림 ✓

2. 스캔 완료 후 보관함에 추가 ✓
```

---

### 시나리오 5: 빠른 이중 클릭 방지
**기대 결과**: 중복 실행 없음

```
1. ExchangeFlow "명함 스캔" 버튼 클릭
   → dispatch({ type: 'OPEN_SCAN_MODAL', purpose: 'EXCHANGE' })
   → SCANNER 열림 ✓

2. 즉시 다시 버튼 클릭
   → dispatch({ type: 'OPEN_SCAN_MODAL', purpose: 'EXCHANGE' })
   → reducer에서:
      if (state.modal.type === 'SCANNER') return state;
   → 무시됨 ✓
   → SCANNER이 2개 열리지 않음 ✓
```

---

### 시나리오 6: 스캔 중 취소
**기대 결과**: 스캔 닫고 이전 화면 유지

```
1. ExchangeFlow "명함 스캔" → SCANNER 열림 ✓

2. SCANNER의 "✕" 버튼 클릭
   → onClose()
   → dispatch({ type: 'CLOSE_SCAN_MODAL' })
   → SCANNER 닫힘 ✓
   → ExchangeFlow 화면 유지 ✓
```

---

## 🎯 아키텍처 원칙 확인

| 원칙 | 구현 상태 | 검증 방법 |
|------|---------|---------|
| 단일 모달 소유자 | ✅ AppModals만 Modal 렌더링 | grep `<Modal` src/ (ScanModal.tsx 제외) |
| 단일 스캔 모달 | ✅ ScanModal 하나만 존재 | ls src/components/*Modal.tsx |
| 진입점 분리 | ✅ ExchangeFlow는 dispatch만 함 | ExchangeFlow에 onOpenScanner prop만 있음 |
| 스캔 결과 분기 | ✅ purpose 기반 분기 | handleScanComplete에서 ADD_CARD/EXCHANGE 구분 |
| ScanModal 역할 | ✅ UI만 담당 | ScanModal에 로직 없음 |
| 기존 기능 보존 | ✅ prop 변경 최소화 | onOpenScanner 구현만 변경 |
| TypeScript | ✅ 모든 파일 .ts/.tsx | 타입 정의 완료 |

