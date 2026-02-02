import type { MyCardSummary } from '@/types/mycard';

export type ViewType =
  | 'exchange'
  | 'contacts'
  | 'chat'
  | 'chat_detail'
  | 'biometric'
  | 'mycards'
  | 'mycard_detail'
  | 'map'
  | 'notifications'
  | 'nfc_exchange'
  | 'account'
  | 'notices'
  | 'guide'
  | 'settings';

export type ModalType =
  | 'NONE'
  | 'SCANNER'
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
  | 'SIGNUP'
  | 'NFC_EXCHANGE'
  | 'USER_GUIDE'
  | 'SETTINGS'
  | 'ACCOUNT'
  | 'NOTICES';

export type ScanPurpose = 'ADD_CARD' | 'EXCHANGE';

export interface ScanModalPayload {
  purpose: ScanPurpose;
  myCardId?: number;
  extraData?: Record<string, any>;
}

export interface ExchangeSession {
  sessionId: string;
  myOneTimeCode: string;
  expiresAt: string;
}

export interface ScreenState {
  hasStarted: boolean;
  currentView: ViewType;
  activeTab: 'card' | 'pass';
  selectedCard: MyCardSummary | null;
  selectedMyCard: { card: Partial<MyCardSummary>; index: number } | null;
  editingMyCardIndex: number | null;
  payload?: Record<string, any>;
}

export interface ModalState {
  type: ModalType;
  payload?: Record<string, any>;
  openedAt?: number; // 중복 오픈 방지
}

export interface AppState {
  screen: ScreenState;
  modal: ModalState;
  isRefreshingMyInfo: boolean;
  isScanning?: boolean; // 스캔 진행 중 플래그
  user?: {
    id?: number;
    email?: string;
    name?: string;
  };
  accessToken?: string;
}

export type AppAction =
  | { type: 'START_APP' }
  | { type: 'NAVIGATE'; view: ViewType; payload?: Record<string, any> }
  | { type: 'SET_ACTIVE_TAB'; tab: 'card' | 'pass' }
  | { type: 'SELECT_CARD'; card: MyCardSummary | null }
  | { type: 'SELECT_MY_CARD'; card: Partial<MyCardSummary>; index: number }
  | { type: 'DESELECT_MY_CARD' }
  | { type: 'EDIT_MY_CARD'; index: number }
  | { type: 'CLEAR_EDIT_INDEX' }
  | { type: 'OPEN_MODAL'; modal: ModalType; payload?: Record<string, any> }
  | { type: 'CLOSE_MODAL' }
  | { type: 'SET_REFRESHING'; value: boolean }
  | { type: 'OPEN_SCAN_MODAL'; purpose: ScanPurpose; payload?: Record<string, any> }
  | { type: 'CLOSE_SCAN_MODAL' }
  | { type: 'SET_SCANNING'; value: boolean }
  | { type: 'OPEN_NFC_EXCHANGE_MODAL'; session: ExchangeSession; partnerCard: Partial<MyCardSummary>; partnerUserId: number; accessToken: string }
  | { type: 'CLOSE_NFC_EXCHANGE_MODAL' }
  | { type: 'RESET_APP' };
