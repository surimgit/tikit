import React, { useEffect, Dispatch, SetStateAction } from 'react';
import { View, Modal, StyleSheet } from 'react-native';
import { MyCardSummary } from '@/types/mycard';
import { CardScanResultResponse } from '@/types/cardscan';
import { AppState } from './state/app.types';
import { fetchMyCardDetail } from '@/services/mycard';
import { isSuccess } from '@/utils/http';

// 모달 컴포넌트들
import { CreateCardModal } from '@/components/BusinessCard/CreateCardModal';
// import { CreateCard } from '@/components/BusinessCard/CreateCard';
import { CreateCardForm } from '@/components/BusinessCard/CreateCardForm';
import { EditCardForm } from '@/components/BusinessCard/EditCardForm';
import { NotificationCenter } from '@/screens/social/NotificationCenter';
// import { MyCardDetail } from '@/components/MyCardDetail';
import { MyCardDetail } from '@/screens/wallet/MyCardDetail';
// import { SharedWithList } from '@/components/SharedWithList';
import { CardTimeline } from '@/components/BusinessCard/CardTimeline';
// import { NFCExchangeModal } from '@/screens/exchange/NFCExchangeModal';
import { NFCScreen } from '@/screens/exchange/NFCScreen';
// import { ScanModal } from '@/components/ScanModal';
import { ScanModal } from '@/components/exchange/ScanModal';
import { NotificationFeed } from '@/screens/social/NotificationFeed';
// import { MyInfoScreen } from '@/screens/MyInfoScreen';
import { MyInfoScreen } from '@/screens/profile/MyInfoScreen';
import { SharedCardList } from '@/screens/wallet/SharedCardList';
import { TimelinePage } from '@/screens/wallet/TimelinePage';
import { UserGuidePage } from '@/components/sidebar/UserGuidePage';
import { SettingsPage } from '@/components/sidebar/SettingsPage';
import { AccountPage } from '@/components/sidebar/AccountPage';
import { NoticesPage } from '@/components/sidebar/NoticesPage';

interface AppModalsProps {
  state: any;
  dispatch: React.Dispatch<any>;
  myCards: Partial<MyCardSummary>[];
  setMyCards: (cards: Partial<MyCardSummary>[]) => void;
  notifications: any[];
  userInfo: any;
  accessToken: string | null;
  isRefreshingMyInfo: boolean;
  // Handlers
  onScanComplete: (card: CardScanResultResponse, source?: string) => void;
  onCreateCard: (card: Partial<MyCardSummary>) => void;
  onSetMainCard: (id: number) => void;
  onNotificationClick: (notification: any) => void;
  onMarkAsRead: (id: number) => void;
  onMarkAllAsRead: () => void;
  onDeleteAllNotifications: () => void;

  // ✅ [수정됨] void -> Promise<void> (MyInfoScreen 에러 해결!)
  onRefreshMyInfo: () => Promise<void>;

  onDeleteMyCard: (index: number) => void;
  // onDeleteAllNotifications?: () => void | Promise<void>;
  onCompleteNFCExchange: () => void;
  onProfileUpdated?: (nextUserInfo: any) => void;
}

export function AppModals({
  state,
  dispatch,
  myCards,
  setMyCards,
  notifications,
  userInfo,
  accessToken,
  isRefreshingMyInfo,
  onScanComplete,
  onCreateCard,
  onSetMainCard,
  onNotificationClick,
  onMarkAsRead,
  onMarkAllAsRead,
  onDeleteAllNotifications,
  onRefreshMyInfo,
  onDeleteMyCard,
  onProfileUpdated,
  // }) => {
  //   const { screen, modal } = state;

  //   // 명함 상세 정보를 로드 (필요시 API에서)
  //   useEffect(() => {
  //     const loadCardDetail = async () => {
  //       try {
  //         if (!['MYCARD_DETAIL', 'EDIT_FORM'].includes(modal.type)) return;
  //         if (!screen.selectedMyCard) return;

  //         const card = screen.selectedMyCard.card;
  //         const cardIndex = screen.selectedMyCard.index;

  //         // 현재 데이터가 기본 필드를 가지고 있으면 사용
  //         if (card && (card.nickname || card.cardId)) {
  //           return; // 데이터가 충분하면 더 이상 로드 안 함
  //         }

  //         // 데이터가 비어있으면 myCards에서 다시 꺼내기
  //         if (cardIndex !== undefined && myCards[cardIndex]) {
  //           dispatch({ 
  //             type: 'SELECT_MY_CARD', 
  //             card: myCards[cardIndex], 
  //             index: cardIndex 
  //           });
  //           return;
  //         }

  //         // 그것도 없으면 cardId로 API 호출
  //         const cardId = card?.cardId;
  //         if (cardId && accessToken) {
  //           const result = await fetchMyCardDetail(accessToken, cardId);
  //           if (isSuccess(result)) {
  //             dispatch({ 
  //               type: 'SELECT_MY_CARD', 
  //               card: result.data, 
  //               index: cardIndex 
  //             });
  //           } else {
  //             console.warn('명함 상세 조회 실패:', result.errors);
  //           }
  //         }
  //       } catch (e) {
  //         console.warn('명함 로드 오류:', e);
  //       }
  //     };
  //     loadCardDetail();
  //   }, [modal.type, accessToken, myCards]);

  //   // Fetch history when opening timeline
  //   const [timelineHistory, setTimelineHistory] = React.useState([] as any[]);
  //   useEffect(() => {
  //     const loadHistory = async () => {
  //       if (modal.type !== 'TIMELINE') return;
  //       const id = (screen.selectedMyCard?.card as any)?.cardId as number | undefined;
  //       if (!id || !accessToken) {
  //         setTimelineHistory((screen.selectedMyCard?.card as any)?.history || []);
  //         return;
  //       }
  //       // TODO: history API가 아직 services/mycard에 없음 - 필요시 추가
  //       console.warn('변경 이력 조회 API 미구현 - 로컬 history 사용');
  //       setTimelineHistory((screen.selectedMyCard?.card as any)?.history || []);
  //     };
  //     loadHistory();
  //   }, [modal.type, accessToken, screen.selectedMyCard?.card]);

  //   return (
  //     <>
  //       {/* ============================================ */}
  //       {/* 1. 단일 스캔 모달 (AppModals에서만 관리) */}
  //       {/* ============================================ */}
  //       <Modal visible={modal.type === 'SCANNER'} animationType="slide" transparent={false}>
  //         {modal.type === 'SCANNER' && modal.payload?.purpose && (
  //           <ScanModal
  //             purpose={modal.payload.purpose}
  //             accessToken={accessToken}
  //             onScanComplete={(card) => {
  //               const purpose = modal.payload?.purpose;
  //               onScanComplete(card, purpose === 'ADD_CARD' ? 'add_card' : undefined);
  //             }}
  //             onClose={() => dispatch({ type: 'CLOSE_SCAN_MODAL' })}
  onCompleteNFCExchange,
}: AppModalsProps) {

  return (
    <>
      {/* 1a. 명함 생성 방법 선택 모달 */}
      {state.modal.type === 'CREATE_MODAL' && (
        <Modal
          visible={true}
          transparent={true}
          animationType="fade"
          onRequestClose={() => dispatch({ type: 'CLOSE_MODAL' })}
        >
          <CreateCardModal
            onClose={() => dispatch({ type: 'CLOSE_MODAL' })}
            // [Fix] purpose를 payload가 아닌 최상위 속성으로 전달 (Reducer 호환성)
            onSelectScan={() => dispatch({ type: 'OPEN_SCAN_MODAL', purpose: 'ADD_CARD' })}
            onSelectManual={() => dispatch({ type: 'OPEN_MODAL', modal: 'CREATE_FORM' })}
          />
        </Modal>
      )}

      {/* 1b. 명함 직접 생성 폼 */}
      {state.modal.type === 'CREATE_FORM' && (
        <Modal
          visible={true}
          animationType="slide"
          onRequestClose={() => dispatch({ type: 'CLOSE_MODAL' })}
        >
          <CreateCardForm
            onBack={() => dispatch({ type: 'CLOSE_MODAL' })}
            onSave={onCreateCard}
            initialData={
              state.screen.editingMyCardIndex !== null && myCards[state.screen.editingMyCardIndex]
                ? myCards[state.screen.editingMyCardIndex]
                : state.modal.payload?.draftCard
            }
          />
        </Modal>
      )}


      {/* 2. 스캔 모달 */}
      {state.modal.type === 'SCANNER' && (
        <Modal
          visible={true}
          animationType="slide"
          onRequestClose={() => dispatch({ type: 'CLOSE_SCAN_MODAL' })}
        >
          <ScanModal
            accessToken={accessToken || ''}
            purpose={state.modal.payload?.purpose || 'EXCHANGE'}
            onClose={() => dispatch({ type: 'CLOSE_SCAN_MODAL' })}
            // [Fix] ScanModal에서 전달받은 purpose를 최우선으로 사용
            onScanComplete={(data: any, childPurpose?: any) => {
              const effectivePurpose = childPurpose || state.modal.payload?.purpose;
              console.log('[AppModals] Scan Complete. Effective Purpose:', effectivePurpose);

              onScanComplete(
                data,
                effectivePurpose === 'ADD_CARD' ? 'add_card' : 'exchange'
              );
            }}
          />
        </Modal>
      )}

      {/* 3. NFC 교환 모달 */}
      {state.modal.type === 'NFC_EXCHANGE' && (
        <NFCScreen
          visible={true}
          onClose={() => dispatch({ type: 'CLOSE_NFC_EXCHANGE_MODAL' })}
          step={state.nfc.step}
          partnerCard={state.modal.payload?.partnerCard}
          onComplete={onCompleteNFCExchange}
        />
      )}

      {/* 4. 알림 센터 */}
      <Modal
        visible={state.modal.type === 'NOTIFICATIONS'}
        animationType="slide"
        transparent={true}
        onRequestClose={() => dispatch({ type: 'CLOSE_MODAL' })}
      >
        {state.modal.type === 'NOTIFICATIONS' && (() => {
          console.log('[AppModals] 알림 모달 렌더링');
          console.log('[AppModals] notifications:', notifications);
          console.log('[AppModals] notifications type:', typeof notifications);
          const safeNotifications = Array.isArray(notifications) ? notifications : [];
          console.log('[AppModals] safeNotifications 개수:', safeNotifications.length);

          return (
            <NotificationFeed
              notifications={safeNotifications}
              onClose={() => dispatch({ type: 'CLOSE_MODAL' })}
              onNotificationClick={onNotificationClick}
              onMarkAsRead={onMarkAsRead}
              onMarkAllAsRead={onMarkAllAsRead}
              onDeleteAll={onDeleteAllNotifications}
            />
          );
        })()}
      </Modal>

      {/* 5. 내 정보 모달 */}
      <Modal
        visible={state.modal.type === 'MY_INFO'}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => dispatch({ type: 'CLOSE_MODAL' })}
      >
        <MyInfoScreen
          userInfo={userInfo}
          isRefreshing={isRefreshingMyInfo}
          onRefresh={onRefreshMyInfo}
          onClose={() => dispatch({ type: 'CLOSE_MODAL' })}
          onLogout={async () => {
            dispatch({ type: 'CLOSE_MODAL' });
          }}
        />
      </Modal>

      {/* 6. 이용 가이드 */}
      <Modal
        visible={state.modal.type === 'USER_GUIDE'}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => dispatch({ type: 'CLOSE_MODAL' })}
      >
        <UserGuidePage onBack={() => dispatch({ type: 'CLOSE_MODAL' })} />
      </Modal>

      {/* 7. 환경설정 */}
      <Modal
        visible={state.modal.type === 'SETTINGS'}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => dispatch({ type: 'CLOSE_MODAL' })}
      >
        <SettingsPage onBack={() => dispatch({ type: 'CLOSE_MODAL' })} />
      </Modal>

      {/* 8. 계정 관리 */}
      <Modal
        visible={state.modal.type === 'ACCOUNT'}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => dispatch({ type: 'CLOSE_MODAL' })}
      >
        <AccountPage
          userInfo={userInfo}
          accessToken={accessToken}
          onProfileUpdated={onProfileUpdated}
          onBack={() => dispatch({ type: 'CLOSE_MODAL' })}
        />
      </Modal>

      {/* 9. 공지사항 */}
      <Modal
        visible={state.modal.type === 'NOTICES'}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => dispatch({ type: 'CLOSE_MODAL' })}
      >
        <NoticesPage onBack={() => dispatch({ type: 'CLOSE_MODAL' })} />
      </Modal>

      {/* 10. 내 명함 상세 */}
      {state.modal.type === 'MYCARD_DETAIL' && state.screen.selectedMyCard && (
        <Modal
          visible={true}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => dispatch({ type: 'DESELECT_MY_CARD' })}
        >
          <MyCardDetail
            card={state.screen.selectedMyCard.card}
            onBack={() => dispatch({ type: 'DESELECT_MY_CARD' })}
            onEdit={() => dispatch({ type: 'EDIT_MY_CARD', index: state.screen.selectedMyCard.index })}
            onDelete={() => {
              onDeleteMyCard(state.screen.selectedMyCard.index);
              dispatch({ type: 'DESELECT_MY_CARD' });
            }}
            onViewSharedWith={() => dispatch({ type: 'OPEN_MODAL', modal: 'SHARED_CARD_LIST' })}
            onViewTimeline={() => dispatch({ type: 'OPEN_MODAL', modal: 'TIMELINE' })}
            onSetMainCard={() => {
              if (state.screen.selectedMyCard.card.id) {
                onSetMainCard(state.screen.selectedMyCard.card.id);
              }
            }}
          />
        </Modal>
      )}

      {/* 11. 명함 공유 목록 */}
      {state.modal.type === 'SHARED_CARD_LIST' && state.screen.selectedMyCard && (
        <Modal
          visible={true}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => dispatch({ type: 'OPEN_MODAL', modal: 'MYCARD_DETAIL' })}
        >
          <SharedCardList
            cardOwnerName={state.screen.selectedMyCard.card.name || '사용자'}
            cardCategory={state.screen.selectedMyCard.card.category === 'work' ? '직장' : state.screen.selectedMyCard.card.category || '일반'}
            primaryColor={
              state.screen.selectedMyCard.card.designType === 'blue' ? '#6366F1' :
                state.screen.selectedMyCard.card.designType === 'green' ? '#10B981' :
                  state.screen.selectedMyCard.card.designType === 'red' ? '#EF4444' :
                    state.screen.selectedMyCard.card.designType === 'brown' ? '#92400E' :
                      state.screen.selectedMyCard.card.designType === 'purple' ? '#7C3AED' :
                        '#6366F1'
            }
            onBack={() => dispatch({ type: 'OPEN_MODAL', modal: 'MYCARD_DETAIL' })}
          />
        </Modal>
      )}

      {/* 11. 명함 공유 목록 */}
      {state.modal.type === 'SHARED_CARD_LIST' && state.screen.selectedMyCard && (
        <Modal
          visible={true}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => dispatch({ type: 'OPEN_MODAL', modal: 'MYCARD_DETAIL' })}
        >
          <SharedCardList
            cardOwnerName={state.screen.selectedMyCard.card.name || '사용자'}
            cardCategory={state.screen.selectedMyCard.card.category === 'work' ? '직장' : state.screen.selectedMyCard.card.category || '일반'}
            primaryColor={
              state.screen.selectedMyCard.card.designType === 'blue' ? '#6366F1' :
                state.screen.selectedMyCard.card.designType === 'green' ? '#10B981' :
                  state.screen.selectedMyCard.card.designType === 'red' ? '#EF4444' :
                    state.screen.selectedMyCard.card.designType === 'brown' ? '#92400E' :
                      state.screen.selectedMyCard.card.designType === 'purple' ? '#7C3AED' :
                        '#6366F1'
            }
            onBack={() => dispatch({ type: 'OPEN_MODAL', modal: 'MYCARD_DETAIL' })}
          />
        </Modal>
      )}

      {/* 12. 명함 타임라인 */}
      {state.modal.type === 'TIMELINE' && state.screen.selectedMyCard && (
        <Modal
          visible={true}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => dispatch({ type: 'OPEN_MODAL', modal: 'MYCARD_DETAIL' })}
        >
          <TimelinePage
            cardOwnerName={state.screen.selectedMyCard.card.name || '사용자'}
            cardCategory={state.screen.selectedMyCard.card.category === 'work' ? '직장' : state.screen.selectedMyCard.card.category || '일반'}
            primaryColor={
              state.screen.selectedMyCard.card.designType === 'blue' ? '#6366F1' :
                state.screen.selectedMyCard.card.designType === 'green' ? '#10B981' :
                  state.screen.selectedMyCard.card.designType === 'red' ? '#EF4444' :
                    state.screen.selectedMyCard.card.designType === 'brown' ? '#92400E' :
                      state.screen.selectedMyCard.card.designType === 'purple' ? '#7C3AED' :
                        '#6366F1'
            }
            gradientColors={
              state.screen.selectedMyCard.card.designType === 'blue' ? ['#6366F1', '#8B5CF6'] :
                state.screen.selectedMyCard.card.designType === 'green' ? ['#10B981', '#3B82F6'] :
                  state.screen.selectedMyCard.card.designType === 'red' ? ['#EF4444', '#F97316'] :
                    state.screen.selectedMyCard.card.designType === 'brown' ? ['#92400E', '#DC2626'] :
                      state.screen.selectedMyCard.card.designType === 'purple' ? ['#7C3AED', '#EC4899'] :
                        ['#6366F1', '#8B5CF6']
            }
            onBack={() => dispatch({ type: 'OPEN_MODAL', modal: 'MYCARD_DETAIL' })}
          />
        </Modal>
      )}
    </>
  );
}
