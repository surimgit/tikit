import { BusinessCard, ViewType } from '@/types/index';

export type ModalType = 
  | 'NONE'
  | 'SCANNER'
  | 'CONTACT_SCANNER'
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

export interface ScreenState {
  hasStarted: boolean;
  currentView: ViewType;
  selectedCard: BusinessCard | null;
  selectedMyCard: { card: Partial<BusinessCard>; index: number } | null;
  editingMyCardIndex: number | null;
}

export interface ModalState {
  type: ModalType;
  payload?: Record<string, any>;
}

export interface AppState {
  screen: ScreenState;
  modal: ModalState;
  isRefreshingMyInfo: boolean;
}

export type AppAction =
  | { type: 'START_APP' }
  | { type: 'NAVIGATE'; view: ViewType }
  | { type: 'SELECT_CARD'; card: BusinessCard | null }
  | { type: 'SELECT_MY_CARD'; card: Partial<BusinessCard>; index: number }
  | { type: 'DESELECT_MY_CARD' }
  | { type: 'EDIT_MY_CARD'; index: number }
  | { type: 'CLEAR_EDIT_INDEX' }
  | { type: 'OPEN_MODAL'; modal: ModalType; payload?: Record<string, any> }
  | { type: 'CLOSE_MODAL' }
  | { type: 'SET_REFRESHING'; value: boolean };
