import React, { useEffect } from 'react';
import { View, Modal, Alert } from 'react-native';
import { BusinessCard, Notification } from '@/types/index';
import { AppState } from './state/app.types';

// 모달 컴포넌트들
import { ScanModal } from '@/components/ScanModal';
import { CardScanner } from '@/components/BusinessCard/CardScanner';
import { CreateCardModal } from '@/components/BusinessCard/CreateCardModal';
import { CreateCard } from '@/components/BusinessCard/CreateCard';
import { EditCardForm } from '@/components/BusinessCard/EditCardForm';
import { NotificationCenter } from '@/components/NotificationCenter';
import { MyCardDetail } from '@/components/BusinessCard/MyCardDetail';
import { SharedWithList } from '@/components/SharedWithList';
import { CardTimeline } from '@/components/BusinessCard/CardTimeline';
import { NFCExchangeModal } from '../components/NFCExchangeModal';
import { fetchMyCardHistory } from '@/api/myCards';
import { MyInfoScreen } from '@/screens/MyInfoScreen';
import { getMyCardById } from '@/api/myCards';

interface AppModalsProps {
  state: AppState;
  dispatch: React.Dispatch<any>;
  myCards: Partial<BusinessCard>[];
  setMyCards: (cards: Partial<BusinessCard>[]) => void;
  notifications: Notification[];
  userInfo: any;
  accessToken: string | null;
  isRefreshingMyInfo: boolean;
  // Handlers
  onScanComplete: (card: Partial<BusinessCard>, source?: string) => void;
  onCreateCard: (card: Partial<BusinessCard>) => void;
  onSetMainCard: (id: string) => void;
  onNotificationClick: (notification: Notification) => void;
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onRefreshMyInfo: () => Promise<void>;
  onDeleteMyCard: (index: number) => void;
  onCompleteNFCExchange: () => Promise<void>;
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
  onCompleteNFCExchange,
}) => {
  const { screen, modal } = state;

  // Fetch fresh detail when opening MyCardDetail
  useEffect(() => {
    const fetchDetail = async () => {
      try {
        if (modal.type !== 'MYCARD_DETAIL') return;
        const id = (screen.selectedMyCard?.card as any)?.id as string | undefined;
        if (!accessToken || !id) return;
        const latest = await getMyCardById(accessToken, id);
        // Update selected card with latest data
        if (screen.selectedMyCard) {
          dispatch({ type: 'SELECT_MY_CARD', card: latest, index: screen.selectedMyCard.index });
        }
        // Sync myCards list
        const idx = myCards.findIndex((c) => (c as any)?.id === id);
        if (idx >= 0) {
          const updated = [...myCards];
          updated[idx] = latest;
          setMyCards(updated);
        }
      } catch (e) {
        // Silently ignore to avoid disrupting UX
        console.warn('내 명함 상세 조회 실패:', e);
      }
    };
    fetchDetail();
    // Trigger when modal opens or selected ID changes
  }, [modal.type, accessToken, screen.selectedMyCard?.card, myCards]);

  // Fetch history when opening timeline
  const [timelineHistory, setTimelineHistory] = React.useState([] as any[]);
  useEffect(() => {
    const loadHistory = async () => {
      if (modal.type !== 'TIMELINE') return;
      const id = (screen.selectedMyCard?.card as any)?.id as string | undefined;
      if (!id || !accessToken) {
        setTimelineHistory(screen.selectedMyCard?.card?.history || []);
        return;
      }
      try {
        const entries = await fetchMyCardHistory(accessToken, id);
        setTimelineHistory(entries);
      } catch (err) {
        console.warn('변경 이력 조회 실패, 로컬 history 사용:', err);
        setTimelineHistory(screen.selectedMyCard?.card?.history || []);
      }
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
          <CardScanner
            onScanComplete={(card) => {
              const purpose = modal.payload?.purpose;
              onScanComplete(card, purpose === 'ADD_CARD' ? 'add_card' : undefined);
            }}
            onClose={() => dispatch({ type: 'CLOSE_SCAN_MODAL' })}
            accessToken={accessToken || undefined}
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
      {/* 3. 명함 생성 폼 */}
      {/* ============================================ */}
      <Modal visible={modal.type === 'CREATE_FORM'} animationType="slide" transparent={false}>
        {screen.selectedMyCard === null && (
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

      {/* 명함 수정 폼 */}
      <Modal visible={modal.type === 'EDIT_FORM'} animationType="slide" transparent={false}>
        {screen.selectedMyCard && (
          <EditCardForm
            initialData={screen.selectedMyCard.card}
            onSave={onCreateCard}
            onBack={() => {
              dispatch({ type: 'CLEAR_EDIT_INDEX' });
              dispatch({ type: 'CLOSE_MODAL' });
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
            onEdit={() => dispatch({ type: 'OPEN_MODAL', modal: 'EDIT_FORM' })}
            onDelete={() => {
              const isMainCard = screen.selectedMyCard?.card?.isMainCard;
              const message = isMainCard 
                ? '메인 명함입니다. 삭제 시 다른 명함이 자동으로 메인으로 설정됩니다.\n정말로 삭제하시겠습니까?'
                : '정말로 이 명함을 삭제하시겠습니까?';
              
              Alert.alert(
                '명함 삭제',
                message,
                [
                  { text: '취소', style: 'cancel' },
                  {
                    text: '삭제',
                    style: 'destructive',
                    onPress: () => {
                      if (screen.selectedMyCard) {
                        onDeleteMyCard(screen.selectedMyCard.index);
                        dispatch({ type: 'DESELECT_MY_CARD' });
                        dispatch({ type: 'CLOSE_MODAL' });
                      }
                    },
                  },
                ],
              );
            }}
            onViewSharedWith={() => dispatch({ type: 'OPEN_MODAL', modal: 'SHARED_WITH' })}
            onViewTimeline={() => dispatch({ type: 'OPEN_MODAL', modal: 'TIMELINE' })}
            onSetMainCard={() => {
              if (screen.selectedMyCard?.card?.id && accessToken) {
                onSetMainCard(screen.selectedMyCard.card.id);
              }
            }}
          />
        )}
      </Modal>

      {/* 명함 공유 대상 목록 */}
      <Modal visible={screen.selectedMyCard !== null && modal.type === 'SHARED_WITH'} animationType="slide" transparent={false}>
        {screen.selectedMyCard && (
          <SharedWithList
            cardName={screen.selectedMyCard.card?.name || ''}
            sharedWith={screen.selectedMyCard.card?.sharedWith || []}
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
            cardName={screen.selectedMyCard.card?.name || ''}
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
            onComplete={onCompleteNFCExchange}
            onCancel={() => dispatch({ type: 'CLOSE_NFC_EXCHANGE_MODAL' })}
          />
        )}
      </Modal>
    </>
  );
};
