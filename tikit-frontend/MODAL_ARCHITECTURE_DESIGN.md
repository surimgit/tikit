# 모달 아키텍처 리팩토링 설계

## A. 최종 파일 구조

```
src/
├── app/
│   ├── AppModals.tsx                 (단일 모달 관리자)
│   ├── AppScreen.tsx                 (변경 없음)
│   ├── App.tsx                       (변경 없음)
│   └── state/
│       ├── app.types.ts              (ModalType, ModalPayload 확장)
│       └── app.reducer.ts            (dispatch 로직)
│
├── components/
│   ├── ScanModal.tsx                 (NEW: 단일 스캔 모달, UI만 담당)
│   └── BusinessCard/
│       ├── CardScanner.tsx           (레거시, 삭제 예정)
│       ├── CreateCardModal.tsx       (변경 없음)
│       ├── CreateCard.tsx            (변경 없음)
│       ├── ExchangeFlow.tsx          (dispatch로 변경)
│       └── ...
│
└── hooks/
    └── useModalActions.ts            (NEW: openScanModal, closeScanModal 헬퍼)
```

## B. 모달 상태 설계

### B-1. ModalType 확장
```typescript
export type ModalType = 
  | 'NONE'
  | 'SCANNER'                  // 통합 스캔 모달
  | 'CREATE_MODAL'
  | 'CREATE_FORM'
  | 'EDIT_FORM'
  | 'NOTIFICATIONS'
  | 'MY_INFO'
  | 'MYCARD_DETAIL'
  | 'SHARED_WITH'
  | 'TIMELINE'
  | 'PASSWORD_RESET'
  | 'FIND_ID'
  | 'SIGNUP';

export type ScanPurpose = 'ADD_CARD' | 'EXCHANGE';

export interface ScanModalPayload {
  purpose: ScanPurpose;
  extraData?: Record<string, any>;
}

export interface ModalState {
  type: ModalType;
  payload?: Record<string, any>;
  // 중복 오픈 방지를 위한 타임스탬프
  openedAt?: number;
}

export interface AppState {
  screen: ScreenState;
  modal: ModalState;
  isRefreshingMyInfo: boolean;
  // 스캔 중 플래그 (중복 실행 방지)
  isScanning?: boolean;
}
```

### B-2. AppAction 확장
```typescript
export type AppAction =
  // 기존
  | { type: 'START_APP' }
  | { type: 'NAVIGATE'; view: ViewType }
  | { type: 'SELECT_CARD'; card: BusinessCard | null }
  | { type: 'SELECT_MY_CARD'; card: Partial<BusinessCard>; index: number }
  | { type: 'DESELECT_MY_CARD' }
  | { type: 'EDIT_MY_CARD'; index: number }
  | { type: 'CLEAR_EDIT_INDEX' }
  | { type: 'OPEN_MODAL'; modal: ModalType; payload?: Record<string, any> }
  | { type: 'CLOSE_MODAL' }
  | { type: 'SET_REFRESHING'; value: boolean }
  // 신규 (명시적인 스캔 모달 제어)
  | { type: 'OPEN_SCAN_MODAL'; purpose: ScanPurpose; payload?: Record<string, any> }
  | { type: 'CLOSE_SCAN_MODAL' }
  | { type: 'SET_SCANNING'; value: boolean };
```

### B-3. useModalActions 훅
```typescript
// hooks/useModalActions.ts
export function useModalActions(dispatch: React.Dispatch<AppAction>) {
  return {
    openScanModal: (purpose: ScanPurpose, payload?: Record<string, any>) => {
      dispatch({ 
        type: 'OPEN_SCAN_MODAL', 
        purpose, 
        payload 
      });
    },
    closeScanModal: () => {
      dispatch({ type: 'CLOSE_SCAN_MODAL' });
    },
    openModal: (modal: ModalType, payload?: Record<string, any>) => {
      dispatch({ 
        type: 'OPEN_MODAL', 
        modal, 
        payload 
      });
    },
    closeModal: () => {
      dispatch({ type: 'CLOSE_MODAL' });
    },
  };
}
```

## C. 데이터 흐름 (시퀀스)

### C-1. "새 명함 추가" 플로우
```
MyCardsCollection
  ↓ (onAddCard)
AppModals dispatch OPEN_MODAL CREATE_MODAL
  ↓ (사용자가 "스캔" 선택)
dispatch OPEN_SCAN_MODAL { purpose: 'ADD_CARD' }
  ↓
AppModals 렌더링: <ScanModal purpose="ADD_CARD" />
  ↓ (스캔 완료)
onScanComplete(scannedCard)
  → useAppHandlers.handleScanComplete
    → if purpose === 'ADD_CARD': dispatch OPEN_MODAL CREATE_FORM with draftCard
    → (자동으로 CLOSE_SCAN_MODAL 처리)
  ↓
CREATE_FORM 렌더링
```

### C-2. "명함 교환" 플로우
```
ContactsList 또는 ExchangeFlow
  ↓ (onScanCard 또는 onOpenScanner)
dispatch OPEN_SCAN_MODAL { purpose: 'EXCHANGE' }
  ↓
AppModals 렌더링: <ScanModal purpose="EXCHANGE" />
  ↓ (스캔 완료)
onScanComplete(scannedCard)
  → useAppHandlers.handleScanComplete
    → if purpose === 'EXCHANGE': 보관함에 추가
    → dispatch CLOSE_SCAN_MODAL
  ↓
SCANNER 닫힘 → 보관함 뷰로 이동
```

## D. 중복/경합 방지 전략

1. **중복 오픈 방지**
   - AppState에 `isScanning` 플래그
   - reducer에서 OPEN_SCAN_MODAL 시 이미 스캔 중이면 무시

2. **모달 전환 타이밍**
   - close 후 약간의 지연 (100ms) 후 다른 모달 open
   - InteractionManager.runAfterInteractions 고려

3. **onScanComplete 보호**
   - 한 번만 실행되도록 useCallback 의존성 관리
   - handleScanComplete 내에서 dispatch 전에 상태 확인

## E. 테스트 시나리오

### E-1. 교환 플로우
1. ExchangeFlow의 "명함 스캔" 버튼 클릭 → SCANNER 오픈
2. 스캔 완료 → 보관함에 저장 → SCANNER 닫힘
3. 다시 스캔 버튼 클릭 → SCANNER 재오픈 (중복 X)

### E-2. 추가 플로우
1. MyCardsCollection "추가" 버튼 → CREATE_MODAL 오픈
2. "스캔" 선택 → SCANNER 오픈 (CREATE_MODAL은 닫히지 않음)
3. 스캔 완료 → CREATE_FORM 오픈 (SCANNER 닫힘)
4. "취소" → CREATE_FORM 닫힘 (CREATE_MODAL은 상태 유지)

### E-3. 경합 방지
1. SCANNER 열린 상태에서 다시 OPEN_SCAN_MODAL 호출 → 무시
2. SCANNER에서 빠르게 스캔 완료 버튼 클릭 2회 → 한 번만 처리
