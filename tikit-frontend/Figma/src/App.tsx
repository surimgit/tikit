import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Modal,
  Dimensions,
  Alert,
} from 'react-native';
import { BusinessCard, ViewType, Notification, SharedWithEntry, ExchangeSession } from './types/index';
import { mockCards } from './data/mockData';
import { MainLanding } from './components/MainLanding';
import { ExchangeCard } from './components/ExchangeCard';
import { BumpSimulator } from './components/BumpSimulator';
import { SuccessAnimation } from './components/SuccessAnimation';
import { MatchConfirmation } from './components/MatchConfirmation';
import { ExchangeComplete } from './components/ExchangeComplete';
import { ContactsList } from './components/ContactsList';
import { CardDetail } from './components/CardDetail';
import { CardScanner } from './components/CardScanner';
import { CreateCardModal } from './components/CreateCardModal';
import { CreateCardForm } from './components/CreateCardForm';
import { NotificationFeed } from './components/NotificationFeed';
import { NotificationCenter } from './components/NotificationCenter';
import { SharedWithList } from './components/SharedWithList';
import { CardTimeline } from './components/CardTimeline';
import { MapView } from './components/MapView';
import { MyCardsCollection } from './components/MyCardsCollection';
import { MyCardDetail } from './components/MyCardDetail';
import { BottomNav } from './components/BottomNav';
import { ChatPage } from './components/ChatPage';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function App() {
  const [hasStarted, setHasStarted] = useState(false);
  const [currentView, setCurrentView] = useState<ViewType>('exchange');
  const [theme, setTheme] = useState<'dark' | 'light' | 'otaku'>('dark');
  const [cards, setCards] = useState<BusinessCard[]>(mockCards);
  const [myCards, setMyCards] = useState<Partial<BusinessCard>[]>([
    {
      name: '홍길동',
      company: 'Smart Connect',
      position: '프로덕트 매니저',
      category: 'work',
      sharedWith: [],
      history: [],
    },
    {
      name: '홍길동',
      company: '서울대학교',
      position: '컴퓨터공학과 3학년',
      category: 'school',
      sharedWith: [],
      history: [],
    },
  ]);

  const [selectedCard, setSelectedCard] = useState<BusinessCard | null>(null);
  const [selectedMyCard, setSelectedMyCard] = useState<{card: Partial<BusinessCard>, index: number} | null>(null);
  const [showSharedWith, setShowSharedWith] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);
  const [showContactScanner, setShowContactScanner] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [editingMyCardIndex, setEditingMyCardIndex] = useState<number | null>(null);

  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'card_updated',
      title: '강다혜님이 명함을 수정했습니다',
      message: '직책과 이메일 정보가 변경되었습니다.',
      cardId: '1',
      cardName: '김민수',
      cardCategory: 'work',
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      isRead: false,
      changeDetails: [
        { field: '직책', oldValue: 'Software Engineer', newValue: 'Senior Software Engineer' },
        { field: '이메일', oldValue: 'minsu.kim@techcorp.kr', newValue: 'minsu.kim@techcorp.co.kr' }
      ]
    },
  ]);

  const [exchangeSession, setExchangeSession] = useState<ExchangeSession>({ status: 'idle' });

  const handleSwipeUp = () => {
    setExchangeSession({ status: 'ready' });
  };

  const handleBump = () => {
    setExchangeSession({ status: 'matching' });
    const mockMatchedCard: BusinessCard = {
      id: Date.now().toString(),
      name: '강다혜',
      company: 'Innovation Labs',
      position: 'Software Engineer',
      email: 'dahye@innovationlabs.com',
      phone: '010-7890-1234',
      exchangedAt: new Date(),
      location: { lat: 37.5547, lng: 126.9707, address: '서울역 광장' },
      category: 'work'
    };
    setExchangeSession({ status: 'matching', matchedUser: mockMatchedCard });
  };

  const handleSuccessAnimationComplete = () => {
    if (exchangeSession.matchedUser) {
      setExchangeSession({ status: 'confirming', matchedUser: exchangeSession.matchedUser });
    }
  };

  const handleConfirmMatch = () => {
    if (exchangeSession.matchedUser) {
      const newCard: BusinessCard = exchangeSession.matchedUser as BusinessCard;
      setCards([newCard, ...cards]);
      setExchangeSession({ status: 'completed', matchedUser: newCard });
    }
  };

  const handleRejectMatch = () => {
    setExchangeSession({ status: 'ready' });
  };

  const handleExchangeComplete = () => {
    setExchangeSession({ status: 'idle' });
    setCurrentView('contacts');
    if (exchangeSession.matchedUser) {
      setSelectedCard(exchangeSession.matchedUser);
    }
  };

  const handleCancelExchange = () => {
    setExchangeSession({ status: 'idle' });
  };

  const handleSelectCard = (card: BusinessCard) => {
    setSelectedCard(card);
  };

  const handleUpdateCard = (updatedCard: BusinessCard) => {
    setCards(cards.map((c) => c.id === updatedCard.id ? updatedCard : c));
    setSelectedCard(updatedCard);
  };

  const handleScanComplete = (scannedCard: Partial<BusinessCard>) => {
    const newCard: BusinessCard = {
      ...scannedCard,
      id: Date.now().toString(),
      exchangedAt: new Date(),
      location: { lat: 37.5219, lng: 126.9245, address: '여의도 IFC몰' },
    } as BusinessCard;
    setCards([newCard, ...cards]);
    setShowContactScanner(false);
    setShowScanner(false);
    setSelectedCard(newCard);
    setCurrentView('contacts');
    Alert.alert('성공', `${scannedCard.name}님의 명함이 보관함에 저장되었습니다!`);
  };

  const handleCreateCard = (cardData: Partial<BusinessCard>) => {
    if (editingMyCardIndex !== null) {
      const updatedCards = [...myCards];
      updatedCards[editingMyCardIndex] = cardData;
      setMyCards(updatedCards);
      setEditingMyCardIndex(null);
    } else {
      setMyCards([...myCards, cardData]);
    }
    setShowCreateForm(false);
    setShowCreateModal(false);
    setCurrentView('exchange');
  };

  const handleViewChange = (view: ViewType) => {
    if (view === 'create') {
      setShowCreateModal(true);
    } else {
      setCurrentView(view);
      setSelectedCard(null);
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    const card = cards.find(c => c.id === notification.cardId);
    if (card) {
      setSelectedCard(card);
      setCurrentView('contacts');
      setShowNotifications(false);
    }
  };

  const handleMarkAsRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const handleMarkAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
  };

  const styles = getThemedStyles(theme);

  const renderView = () => {
    if (selectedCard) {
      return (
        <CardDetail
          card={selectedCard}
          onBack={() => setSelectedCard(null)}
          onUpdate={handleUpdateCard}
          theme={theme}
        />
      );
    }

    switch (currentView) {
      case 'exchange':
        return (
          <View style={styles.exchangeContainer}>
            <View style={styles.topBar}>
              <TouchableOpacity
                onPress={() => setShowScanner(true)}
                style={styles.scanButton}
              >
                <Text style={styles.scanButtonText}>명함 스캔</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.exchangeArea}>
              {exchangeSession.status === 'idle' && (
                <ExchangeCard
                  cards={myCards}
                  onSwipeUp={handleSwipeUp}
                  isReady={false}
                  onCardClick={(index) => setSelectedMyCard({ card: myCards[index], index })}
                />
              )}
            </View>
          </View>
        );

      case 'contacts':
        return (
          <ContactsList
            cards={cards}
            onSelectCard={handleSelectCard}
            onDeleteCard={(cardId) => {
              const updatedCards = cards.map(c => c.id === cardId ? { ...c, deletedAt: new Date() } : c);
              setCards(updatedCards);
            }}
            onRestoreCard={(cardId) => {
              const updatedCards = cards.map(c => {
                if (c.id === cardId) {
                  const { deletedAt, ...rest } = c;
                  return rest;
                }
                return c;
              });
              setCards(updatedCards);
            }}
            onPermanentDelete={(cardId) => setCards(cards.filter(c => c.id !== cardId))}
            onOpenMap={() => setCurrentView('map')}
            onScanCard={() => setShowContactScanner(true)}
            theme={theme}
          />
        );

      case 'mycards':
        return (
          <MyCardsCollection
            myCards={myCards}
            onAddCard={() => setShowCreateModal(true)}
            onEditCard={(index) => console.log('Edit card:', index)}
            onDeleteCard={(index) => setMyCards(myCards.filter((_, i) => i !== index))}
            onViewCard={(index) => setSelectedMyCard({ card: myCards[index], index })}
            theme={theme}
            onThemeChange={setTheme}
          />
        );

      case 'map':
        return (
          <MapView
            cards={cards}
            onSelectCard={handleSelectCard}
            onBack={() => setCurrentView('contacts')}
            theme={theme}
          />
        );

      case 'notifications':
        return (
          <NotificationFeed
            notifications={notifications}
            onClose={() => setCurrentView('exchange')}
            onNotificationClick={handleNotificationClick}
            onMarkAsRead={handleMarkAsRead}
            onMarkAllAsRead={handleMarkAllAsRead}
            theme={theme}
          />
        );

      case 'chat':
        return <ChatPage theme={theme} />;

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      
      <View style={styles.statusBar}>
        <Text style={styles.statusTime}>9:41</Text>
        <View style={styles.statusIcons}>
          <Text style={styles.statusIcon}>📶 🔋</Text>
        </View>
      </View>

      <View style={styles.mainContent}>
        {hasStarted && currentView !== 'chat' && (
          <TouchableOpacity
            onPress={() => setShowNotifications(true)}
            style={styles.notificationButton}
          >
            <Text style={styles.bellIcon}>🔔</Text>
            {notifications.filter(n => !n.isRead).length > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{notifications.filter(n => !n.isRead).length}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}

        {hasStarted ? (
          renderView()
        ) : (
          <MainLanding 
            onStart={() => setHasStarted(true)} 
            theme={theme}
            onThemeChange={setTheme}
          />
        )}
      </View>

      {hasStarted && (
        <BottomNav currentView={currentView} onViewChange={handleViewChange} />
      )}

      {exchangeSession.status === 'ready' && (
        <BumpSimulator
          isReady={true}
          onBump={handleBump}
          onCancel={handleCancelExchange}
        />
      )}

      {exchangeSession.status === 'matching' && (
        <SuccessAnimation onComplete={handleSuccessAnimationComplete} />
      )}

      {exchangeSession.status === 'confirming' && (
        <MatchConfirmation
          matchedCard={exchangeSession.matchedUser || null}
          onConfirm={handleConfirmMatch}
          onReject={handleRejectMatch}
        />
      )}

      {exchangeSession.status === 'completed' && (
        <ExchangeComplete
          card={exchangeSession.matchedUser || null}
          onClose={handleExchangeComplete}
        />
      )}

      <Modal visible={showContactScanner || showScanner} animationType="slide" transparent={false}>
        <CardScanner
          onScanComplete={handleScanComplete}
          onClose={() => {
            setShowContactScanner(false);
            setShowScanner(false);
          }}
        />
      </Modal>

      <Modal visible={showCreateModal} animationType="slide" transparent={true}>
        <CreateCardModal
          onSelectScan={() => {
            setShowCreateModal(false);
            setShowContactScanner(true);
          }}
          onSelectManual={() => {
            setShowCreateModal(false);
            setShowCreateForm(true);
          }}
          onClose={() => setShowCreateModal(false)}
        />
      </Modal>

      <Modal visible={showCreateForm} animationType="slide" transparent={false}>
        <CreateCardForm
          initialData={editingMyCardIndex !== null ? myCards[editingMyCardIndex] : undefined}
          onSave={handleCreateCard}
          onBack={() => {
            setShowCreateForm(false);
            setEditingMyCardIndex(null);
            if (!selectedMyCard) setShowCreateModal(true);
          }}
        />
      </Modal>

      {selectedMyCard && !showSharedWith && !showTimeline && !showCreateForm && (
        <Modal visible={true} animationType="slide" transparent={false}>
          <MyCardDetail
            card={selectedMyCard.card}
            onBack={() => setSelectedMyCard(null)}
            onEdit={() => {
              setEditingMyCardIndex(selectedMyCard.index);
              setShowCreateForm(true);
            }}
            onViewSharedWith={() => setShowSharedWith(true)}
            onViewTimeline={() => setShowTimeline(true)}
            theme={theme}
          />
        </Modal>
      )}

      <Modal visible={showNotifications} animationType="slide" transparent={true}>
        <NotificationCenter
          notifications={notifications}
          onClose={() => setShowNotifications(false)}
          onNotificationClick={handleNotificationClick}
          onMarkAsRead={handleMarkAsRead}
          onMarkAllAsRead={handleMarkAllAsRead}
          theme={theme}
        />
      </Modal>
    </View>
  );
}

function getThemedStyles(theme: 'dark' | 'light' | 'otaku') {
  const isDark = theme === 'dark';
  const isOtaku = theme === 'otaku';
  const bgColor = isDark ? '#111827' : isOtaku ? '#FF1493' : '#FFFFFF';
  const textColor = isDark || isOtaku ? '#FFFFFF' : '#000000';

  return StyleSheet.create({
    container: { flex: 1, backgroundColor: '#030712' },
    statusBar: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 24,
      paddingTop: 12,
      paddingBottom: 8,
      backgroundColor: bgColor,
    },
    statusTime: { color: textColor, fontSize: 12, fontWeight: '600' },
    statusIcons: { flexDirection: 'row', gap: 12 },
    statusIcon: { fontSize: 12 },
    mainContent: { flex: 1 },
    notificationButton: {
      position: 'absolute',
      top: 16,
      right: 16,
      zIndex: 30,
      backgroundColor: '#1F2937',
      borderRadius: 24,
      padding: 12,
    },
    bellIcon: { fontSize: 20 },
    badge: {
      position: 'absolute',
      top: -4,
      right: -4,
      backgroundColor: '#EF4444',
      borderRadius: 10,
      width: 20,
      height: 20,
      justifyContent: 'center',
      alignItems: 'center',
    },
    badgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: 'bold' },
    exchangeContainer: { flex: 1, backgroundColor: '#111827' },
    topBar: {
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: '#1F2937',
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    scanButton: { backgroundColor: '#2563EB', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
    scanButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '500' },
    exchangeArea: { flex: 1 },
  });
}
