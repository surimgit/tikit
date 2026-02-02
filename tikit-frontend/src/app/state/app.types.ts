import { BusinessCard, ViewType } from '@/types/index';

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
    selectedCard: BusinessCard | null;
    selectedMyCard: { card: Partial<BusinessCard>; index: number } | null;
    editingMyCardIndex: number | null;
    params?: any;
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
    | { type: 'NAVIGATE'; view: ViewType; params?: any; payload?: Record<string, any> }
    | { type: 'SELECT_CARD'; card: BusinessCard | null }
    | { type: 'SELECT_MY_CARD'; card: Partial<BusinessCard>; index: number }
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
