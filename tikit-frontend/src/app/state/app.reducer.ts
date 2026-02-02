import { AppState, AppAction } from './app.types';

export const initialState: AppState = {
    screen: {
        hasStarted: false,
        currentView: 'exchange',
        selectedCard: null,
        selectedMyCard: null,
        editingMyCardIndex: null,
    },
    modal: { type: 'NONE' },
    isRefreshingMyInfo: false,
    isScanning: false,
};

export function appReducer(state: AppState, action: AppAction): AppState {
    switch (action.type) {
        case 'START_APP':
            return {
                ...state,
                screen: { ...state.screen, hasStarted: true },
            };

        case 'NAVIGATE':
            return {
                ...state,
                screen: {
                    ...state.screen,
                    currentView: action.view,
                    selectedCard: null,
                    selectedMyCard: null,
                    params: action.params,
                },
                modal: {
                    type: action.view === 'nfc_exchange' ? 'NONE' : state.modal.type,
                    payload: action.payload || state.modal.payload,
                },
            };

        case 'SELECT_CARD':
            return {
                ...state,
                screen: { ...state.screen, selectedCard: action.card },
            };

        case 'SELECT_MY_CARD':
            return {
                ...state,
                screen: { ...state.screen, selectedMyCard: { card: action.card, index: action.index } },
                modal: { type: 'MYCARD_DETAIL' },
            };

        case 'DESELECT_MY_CARD':
            return {
                ...state,
                screen: { ...state.screen, selectedMyCard: null },
                modal: { type: 'NONE' },
            };

        case 'EDIT_MY_CARD':
            return {
                ...state,
                screen: { ...state.screen, editingMyCardIndex: action.index },
                modal: { type: 'CREATE_FORM' },
            };

        case 'CLEAR_EDIT_INDEX':
            return {
                ...state,
                screen: { ...state.screen, editingMyCardIndex: null },
            };

        case 'OPEN_MODAL':
            return {
                ...state,
                screen: {
                    ...state.screen,
                    // payload에 editingIndex가 있으면 설정
                    editingMyCardIndex: action.payload?.editingIndex ?? state.screen.editingMyCardIndex,
                },
                modal: { type: action.modal, payload: action.payload },
            };

        case 'CLOSE_MODAL':
            return {
                ...state,
                modal: { type: 'NONE' },
            };

        case 'SET_REFRESHING':
            return {
                ...state,
                isRefreshingMyInfo: action.value,
            };

        case 'OPEN_SCAN_MODAL':
            // 중복 오픈 방지: 이미 SCANNER가 열려있으면 무시
            if (state.modal.type === 'SCANNER') {
                return state;
            }
            return {
                ...state,
                modal: {
                    type: 'SCANNER',
                    payload: {
                        purpose: action.purpose,
                        ...action.payload,
                    },
                    openedAt: Date.now(),
                },
                isScanning: true,
            };

        case 'CLOSE_SCAN_MODAL':
            return {
                ...state,
                modal: { type: 'NONE' },
                isScanning: false,
            };

        case 'SET_SCANNING':
            return {
                ...state,
                isScanning: action.value,
            };

        case 'OPEN_NFC_EXCHANGE_MODAL':
            return {
                ...state,
                modal: {
                    type: 'NFC_EXCHANGE',
                    payload: {
                        session: action.session,
                        partnerCard: action.partnerCard,
                    },
                    openedAt: Date.now(),
                },
            };

        case 'CLOSE_NFC_EXCHANGE_MODAL':
            return {
                ...state,
                modal: { type: 'NONE' },
            };

        case 'RESET_APP':
            // 로그아웃 시 앱 상태를 완전히 초기화하여 MainLanding으로 돌아가게 함
            return initialState;

        default:
            return state;
    }
}
