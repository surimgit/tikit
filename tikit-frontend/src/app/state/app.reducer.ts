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

    default:
      return state;
  }
}
