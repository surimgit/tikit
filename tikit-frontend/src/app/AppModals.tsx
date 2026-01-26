import React, { useEffect } from 'react';
import { View, Modal, Alert } from 'react-native';
import { BusinessCard, Notification } from '@/types/index';
import { AppState } from './state/app.types';

// 모달 컴포넌트들
import { CardScanner } from '@/components/BusinessCard/CardScanner';
import { CreateCardModal } from '@/components/BusinessCard/CreateCardModal';
import { CreateCardForm } from '@/components/BusinessCard/CreateCardForm';
import { CreateCard } from '@/components/BusinessCard/CreateCard';
import { EditCardForm } from '@/components/BusinessCard/EditCardForm';
import { NotificationCenter } from '@/components/NotificationCenter';
import { MyCardDetail } from '@/components/BusinessCard/MyCardDetail';
import { SharedWithList } from '@/components/SharedWithList';
import { CardTimeline } from '@/components/BusinessCard/CardTimeline';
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
  onScanComplete: (card: Partial<BusinessCard>) => void;
  onCreateCard: (card: Partial<BusinessCard>) => void;
  onSetMainCard: (id: string) => void;
  onNotificationClick: (notification: Notification) => void;
  onMarkAsRead: (id: string) => void;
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
      {/* 명함 스캔 모달들 */}
      <Modal visible={modal.type === 'SCANNER' || modal.type === 'CONTACT_SCANNER'} animationType="slide" transparent={false}>
        <CardScanner
          onScanComplete={onScanComplete}
          onClose={() => dispatch({ type: 'CLOSE_MODAL' })}
        />
      </Modal>

      {/* 명함 생성 방법 선택 */}
      <Modal visible={modal.type === 'CREATE_MODAL'} animationType="slide" transparent={true}>
        <CreateCardModal
          onSelectScan={() => dispatch({ type: 'OPEN_MODAL', modal: 'CONTACT_SCANNER' })}
          onSelectManual={() => dispatch({ type: 'OPEN_MODAL', modal: 'CREATE_FORM' })}
          onClose={() => dispatch({ type: 'CLOSE_MODAL' })}
        />
      </Modal>

      {/* 명함 생성 폼 */}
      <Modal visible={modal.type === 'CREATE_FORM'} animationType="slide" transparent={false}>
        <CreateCard
          onSave={onCreateCard}
          onBack={() => {
            dispatch({ type: 'CLEAR_EDIT_INDEX' });
            dispatch({ type: 'OPEN_MODAL', modal: 'CREATE_MODAL' });
          }}
        />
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
      {screen.selectedMyCard && (
        <Modal visible={modal.type === 'MYCARD_DETAIL'} animationType="slide" transparent={false}>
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
        </Modal>
      )}

      {/* 명함 공유 대상 목록 */}
      {screen.selectedMyCard && (
        <Modal visible={modal.type === 'SHARED_WITH'} animationType="slide" transparent={false}>
          <View style={{ flex: 1, backgroundColor: '#111827' }}>
            <SharedWithList
              cardName={screen.selectedMyCard.card?.name || ''}
              sharedWith={screen.selectedMyCard.card?.sharedWith || []}
              onBack={() => dispatch({ type: 'OPEN_MODAL', modal: 'MYCARD_DETAIL' })}
              onRemoveUser={() => {}}
              onRestoreUser={() => {}}
              onPermanentDelete={() => {}}
            />
          </View>
        </Modal>
      )}

      {/* 변경 이력 타임라인 */}
      {screen.selectedMyCard && (
        <Modal visible={modal.type === 'TIMELINE'} animationType="slide" transparent={false}>
          <CardTimeline
            cardName={screen.selectedMyCard.card?.name || ''}
            history={(timelineHistory as any) || []}
            onBack={() => dispatch({ type: 'OPEN_MODAL', modal: 'MYCARD_DETAIL' })}
          />
        </Modal>
      )}

      {/* 명함 히스토리 */}
      {screen.selectedMyCard && (
        <Modal visible={modal.type === 'TIMELINE'} animationType="slide" transparent={false}>
          <View style={{ flex: 1, backgroundColor: '#111827' }}>
            <CardTimeline
              cardName={screen.selectedMyCard.card?.name || ''}
              history={screen.selectedMyCard.card?.history || []}
              onBack={() => dispatch({ type: 'OPEN_MODAL', modal: 'MYCARD_DETAIL' })}
            />
          </View>
        </Modal>
      )}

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
    </>
  );
};
