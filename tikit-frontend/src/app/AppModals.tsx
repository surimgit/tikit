import React, { useEffect } from 'react';
import { View, Modal } from 'react-native';
import { MyCardSummary } from '@/types/mycard';
import { CardScanResultResponse } from '@/types/cardscan';
import { AppState } from './state/app.types';
import { fetchMyCardDetail } from '@/services/mycard';
import { isSuccess } from '@/utils/http';

// 모달 컴포넌트들
import { ScanModal } from '@/components/ScanModal';
import { CreateCardModal } from '@/components/BusinessCard/CreateCardModal';
import { CreateCard } from '@/components/BusinessCard/CreateCard';
import { EditCardForm } from '@/components/BusinessCard/EditCardForm';
import { NotificationCenter } from '@/components/NotificationCenter';
import { MyCardDetail } from '@/components/MyCardDetail';
import { SharedWithList } from '@/components/SharedWithList';
import { CardTimeline } from '@/components/BusinessCard/CardTimeline';
import { NFCExchangeModal } from '@/components/NFCExchangeModal';
import { MyInfoScreen } from '@/screens/MyInfoScreen';

interface AppModalsProps {
  state: AppState;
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
  onRefreshMyInfo: () => Promise<void>;
  onDeleteMyCard: (index: number) => void;
  onDeleteAllNotifications?: () => void | Promise<void>;
}

export const AppModals: React.FC<AppModalsProps> = ({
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
}) => {
  const { screen, modal } = state;

  // 명함 상세 정보를 로드 (필요시 API에서)
  useEffect(() => {
    const loadCardDetail = async () => {
      try {
        if (!['MYCARD_DETAIL', 'EDIT_FORM'].includes(modal.type)) return;
        if (!screen.selectedMyCard) return;

        const card = screen.selectedMyCard.card;
        const cardIndex = screen.selectedMyCard.index;

        // 현재 데이터가 기본 필드를 가지고 있으면 사용
        if (card && (card.nickname || card.cardId)) {
          return; // 데이터가 충분하면 더 이상 로드 안 함
        }

        // 데이터가 비어있으면 myCards에서 다시 꺼내기
        if (cardIndex !== undefined && myCards[cardIndex]) {
          dispatch({ 
            type: 'SELECT_MY_CARD', 
            card: myCards[cardIndex], 
            index: cardIndex 
          });
          return;
        }

        // 그것도 없으면 cardId로 API 호출
        const cardId = card?.cardId;
        if (cardId && accessToken) {
          const result = await fetchMyCardDetail(accessToken, cardId);
          if (isSuccess(result)) {
            dispatch({ 
              type: 'SELECT_MY_CARD', 
              card: result.data, 
              index: cardIndex 
            });
          } else {
            console.warn('명함 상세 조회 실패:', result.errors);
          }
        }
      } catch (e) {
        console.warn('명함 로드 오류:', e);
      }
    };
    loadCardDetail();
  }, [modal.type, accessToken, myCards]);

  // Fetch history when opening timeline
  const [timelineHistory, setTimelineHistory] = React.useState([] as any[]);
  useEffect(() => {
    const loadHistory = async () => {
      if (modal.type !== 'TIMELINE') return;
      const id = (screen.selectedMyCard?.card as any)?.cardId as number | undefined;
      if (!id || !accessToken) {
        setTimelineHistory((screen.selectedMyCard?.card as any)?.history || []);
        return;
      }
      // TODO: history API가 아직 services/mycard에 없음 - 필요시 추가
      console.warn('변경 이력 조회 API 미구현 - 로컬 history 사용');
      setTimelineHistory((screen.selectedMyCard?.card as any)?.history || []);
    };
    loadHistory();
  }, [modal.type, accessToken, screen.selectedMyCard?.card]);

  return (
    <>
      {/* ============================================ */}
      {/* 1. 단일 스캔 모달 (AppModals에서만 관리) */}
      {/* ============================================ */}
      <Modal visible={modal.type === 'SCANNER'} animationType="slide" transparent={false}>
        {modal.type === 'SCANNER' && modal.payload?.purpose && (
          <ScanModal
            purpose={modal.payload.purpose}
            accessToken={accessToken}
            onScanComplete={(card) => {
              const purpose = modal.payload?.purpose;
              onScanComplete(card, purpose === 'ADD_CARD' ? 'add_card' : undefined);
            }}
            onClose={() => dispatch({ type: 'CLOSE_SCAN_MODAL' })}
          />
        )}
      </Modal>

      {/* ============================================ */}
      {/* 2. 명함 생성 방법 선택 (스캔/수동) */}
      {/* ============================================ */}
      <Modal visible={modal.type === 'CREATE_MODAL'} animationType="slide" transparent={false}>
        <CreateCardModal
          onSelectScan={() => {
            dispatch({ type: 'CLOSE_MODAL' });
            setTimeout(() => {
              dispatch({ type: 'OPEN_SCAN_MODAL', purpose: 'ADD_CARD' });
            }, 100);
          }}
          onSelectManual={() => {
            dispatch({ type: 'CLOSE_MODAL' });
            setTimeout(() => {
              dispatch({ type: 'OPEN_MODAL', modal: 'CREATE_FORM' });
            }, 100);
          }}
          onClose={() => dispatch({ type: 'CLOSE_MODAL' })}
        />
      </Modal>

      {/* ============================================ */}
      {/* 3. 명함 생성 폼 (새로 만들 때) */}
      {/* ============================================ */}
      <Modal visible={modal.type === 'CREATE_FORM' && screen.selectedMyCard === null} animationType="slide" transparent={false}>
        {modal.type === 'CREATE_FORM' && screen.selectedMyCard === null && (
          <CreateCard
            userInfo={userInfo}
            initialData={modal.payload?.draftCard}
            onSave={onCreateCard}
            onBack={() => {
              dispatch({ type: 'CLEAR_EDIT_INDEX' });
              dispatch({ type: 'CLOSE_MODAL' });
            }}
          />
        )}
      </Modal>

      {/* 명함 수정 폼 (기존 명함 수정할 때) */}
      <Modal visible={modal.type === 'EDIT_FORM' && screen.selectedMyCard !== null} animationType="slide" transparent={false}>
        {modal.type === 'EDIT_FORM' && screen.selectedMyCard && (
          <EditCardForm
            initialData={screen.selectedMyCard.card}
            onSave={onCreateCard}
            onBack={() => {
              dispatch({ type: 'CLEAR_EDIT_INDEX' });
              dispatch({ type: 'OPEN_MODAL', modal: 'MYCARD_DETAIL' });
            }}
          />
        )}
      </Modal>

      {/* 내 명함 상세 */}
      <Modal visible={screen.selectedMyCard !== null && modal.type === 'MYCARD_DETAIL'} animationType="slide" transparent={false}>
        {screen.selectedMyCard && (
          <MyCardDetail
            card={screen.selectedMyCard.card}
            onBack={() => dispatch({ type: 'DESELECT_MY_CARD' })}
            onEdit={() => {
              // 수정 모드: editingMyCardIndex 설정 후 EDIT_FORM 열기
              dispatch({ 
                type: 'OPEN_MODAL', 
                modal: 'EDIT_FORM',
                payload: { editingIndex: screen.selectedMyCard?.index }
              });
            }}
            onDelete={() => {
              const isMainCard = screen.selectedMyCard?.card?.isMainCard;
              const message = isMainCard 
                ? '메인 명함입니다. 삭제 시 다른 명함이 자동으로 메인으로 설정됩니다.\n정말로 삭제하시겠습니까?'
                : '정말로 이 명함을 삭제하시겠습니까?';
              
              console.warn('명함 삭제 확인:', message);
              // TODO: 사용자 확인 UI 구현 필요 (Alert 대체)
              if (screen.selectedMyCard) {
                onDeleteMyCard(screen.selectedMyCard.index);
                dispatch({ type: 'DESELECT_MY_CARD' });
                dispatch({ type: 'CLOSE_MODAL' });
              }
            }}
            onViewSharedWith={() => dispatch({ type: 'OPEN_MODAL', modal: 'SHARED_WITH' })}
            onViewTimeline={() => dispatch({ type: 'OPEN_MODAL', modal: 'TIMELINE' })}
            onSetMainCard={() => {
              if (screen.selectedMyCard?.card?.cardId && accessToken) {
                onSetMainCard(screen.selectedMyCard.card.cardId as number);
              }
            }}
          />
        )}
      </Modal>

      {/* 명함 공유 대상 목록 */}
      <Modal visible={screen.selectedMyCard !== null && modal.type === 'SHARED_WITH'} animationType="slide" transparent={false}>
        {screen.selectedMyCard && (
          <SharedWithList
            cardName={screen.selectedMyCard.card?.nickname || ''}
            sharedWith={
              // screen.selectedMyCard.card?.sharedWith || 
              []}
            onBack={() => dispatch({ type: 'OPEN_MODAL', modal: 'MYCARD_DETAIL' })}
            onRemoveUser={() => {}}
            onRestoreUser={() => {}}
            onPermanentDelete={() => {}}
          />
        )}
      </Modal>

      {/* 변경 이력 타임라인 */}
      <Modal visible={screen.selectedMyCard !== null && modal.type === 'TIMELINE'} animationType="slide" transparent={false}>
        {screen.selectedMyCard && (
          <CardTimeline
            cardName={screen.selectedMyCard.card?.nickname || ''}
            history={(timelineHistory as any) || []}
            onBack={() => dispatch({ type: 'OPEN_MODAL', modal: 'MYCARD_DETAIL' })}
          />
        )}
      </Modal>

      {/* 알림센터 */}
      <Modal visible={modal.type === 'NOTIFICATIONS'} animationType="slide" transparent={true}>
        <NotificationCenter
          notifications={notifications}
          onClose={() => dispatch({ type: 'CLOSE_MODAL' })}
          onNotificationClick={onNotificationClick}
          onMarkAsRead={onMarkAsRead}
          onMarkAllAsRead={onMarkAllAsRead}
          onDeleteAll={onDeleteAllNotifications}
        />
      </Modal>

      {/* 내 정보 */}
      <Modal visible={modal.type === 'MY_INFO'} animationType="slide" transparent={false}>
        <MyInfoScreen
          userInfo={userInfo}
          onClose={() => dispatch({ type: 'CLOSE_MODAL' })}
          isRefreshing={isRefreshingMyInfo}
          onRefresh={onRefreshMyInfo}
        />
      </Modal>

      {/* NFC 교환 모달 (이중 모달 방지: View 컴포넌트) */}
      <Modal visible={modal.type === 'NFC_EXCHANGE'} animationType="fade" transparent={true}>
        {modal.type === 'NFC_EXCHANGE' && modal.payload?.session && modal.payload?.partnerCard && (
          <NFCExchangeModal
            session={modal.payload.session}
            partnerCard={modal.payload.partnerCard}
            partnerUserId={modal.payload.partnerUserId}
            accessToken={modal.payload.accessToken}
            onCancel={() => dispatch({ type: 'CLOSE_NFC_EXCHANGE_MODAL' })}
          />
        )}
      </Modal>
    </>
  );
};
