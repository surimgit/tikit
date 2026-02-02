import type { MyCardSummary } from '@/types/mycard';

export type ViewType = 'exchange' | 'contacts' | 'chat' | 'biometric' | 'mycards' | 'map' | 'notifications' | 'nfc_exchange';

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
  | 'NFC_EXCHANGE';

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
  selectedCard: any | null; // TODO: WalletCardSummary
  selectedMyCard: { card: Partial<MyCardSummary>; index: number } | null;
  editingMyCardIndex: number | null;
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
<<<<<<< HEAD
  | { type: 'NAVIGATE'; view: ViewType }
  | { type: 'SELECT_CARD'; card: MyCardSummary | null }
  | { type: 'SELECT_MY_CARD'; card: Partial<MyCardSummary>; index: number }
=======
  | { type: 'NAVIGATE'; view: ViewType; payload?: Record<string, any> }
  | { type: 'SELECT_CARD'; card: BusinessCard | null }
  | { type: 'SELECT_MY_CARD'; card: Partial<BusinessCard>; index: number }
>>>>>>> c801842739cff65bd574988c062bff82fb9a455e
  | { type: 'DESELECT_MY_CARD' }
  | { type: 'EDIT_MY_CARD'; index: number }
  | { type: 'CLEAR_EDIT_INDEX' }
  | { type: 'OPEN_MODAL'; modal: ModalType; payload?: Record<string, any> }
  | { type: 'CLOSE_MODAL' }
  | { type: 'SET_REFRESHING'; value: boolean }
  | { type: 'OPEN_SCAN_MODAL'; purpose: ScanPurpose; payload?: Record<string, any> }
  | { type: 'CLOSE_SCAN_MODAL' }
  | { type: 'SET_SCANNING'; value: boolean }
  | { type: 'OPEN_NFC_EXCHANGE_MODAL'; session: ExchangeSession; partnerCard: Partial<BusinessCard> }
  | { type: 'CLOSE_NFC_EXCHANGE_MODAL' }
  | { type: 'RESET_APP' };
