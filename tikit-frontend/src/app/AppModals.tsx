import React from 'react';
import { View, Modal } from 'react-native';
import { BusinessCard, Notification } from '@/types/index';
import { AppState } from './state/app.types';

// 모달 컴포넌트들
import { CardScanner } from '@/components/BusinessCard/CardScanner';
import { CreateCardModal } from '@/components/BusinessCard/CreateCardModal';
import { CreateCardForm } from '@/components/BusinessCard/CreateCardForm';
import { NotificationCenter } from '@/components/NotificationCenter';
import { MyCardDetail } from '@/components/BusinessCard/MyCardDetail';
import { SharedWithList } from '@/components/SharedWithList';
import { CardTimeline } from '@/components/BusinessCard/CardTimeline';
import { MyInfoScreen } from '@/screens/MyInfoScreen';

interface AppModalsProps {
  state: AppState;
  dispatch: React.Dispatch<any>;
  myCards: Partial<BusinessCard>[];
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
}

export const AppModals: React.FC<AppModalsProps> = ({
  state,
  dispatch,
  myCards,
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
  onRefreshMyInfo,
}) => {
  const { screen, modal } = state;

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

      {/* 명함 생성/수정 폼 */}
      <Modal visible={modal.type === 'CREATE_FORM'} animationType="slide" transparent={false}>
        <CreateCardForm
          initialData={screen.editingMyCardIndex !== null ? myCards[screen.editingMyCardIndex] : undefined}
          onSave={onCreateCard}
          onBack={() => {
            dispatch({ type: 'CLEAR_EDIT_INDEX' });
            if (!screen.selectedMyCard) {
              dispatch({ type: 'OPEN_MODAL', modal: 'CREATE_MODAL' });
            } else {
              dispatch({ type: 'CLOSE_MODAL' });
            }
          }}
        />
      </Modal>

      {/* 내 명함 상세 */}
      {screen.selectedMyCard && (
        <Modal visible={modal.type === 'MYCARD_DETAIL'} animationType="slide" transparent={false}>
          <MyCardDetail
            card={screen.selectedMyCard.card}
            onBack={() => dispatch({ type: 'DESELECT_MY_CARD' })}
            onEdit={() => dispatch({ type: 'EDIT_MY_CARD', index: screen.selectedMyCard!.index })}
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
