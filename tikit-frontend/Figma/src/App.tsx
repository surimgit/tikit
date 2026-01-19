import React, { useState, useEffect } from 'react';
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
import { login, logout, me } from '@react-native-kakao/user';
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
  const [showHamburgerMenu, setShowHamburgerMenu] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState<{id: string, nickname?: string, email?: string} | null>(null);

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

  // 로그인 상태에 따른 화면 자동 전환
  useEffect(() => {
    if (isLoggedIn) {
      setHasStarted(true);
    } else {
      setHasStarted(false);
    }
  }, [isLoggedIn]);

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

  const handleLogin = async () => {
    try {
      const token = await login();
      console.log('카카오 로그인 성공:', token);
      
      // idToken이 없으면 에러 처리
      if (!token.idToken) {
        throw new Error('idToken이 없습니다.');
      }
      
      // JWT 토큰(idToken) 디코딩하여 사용자 정보 추출
      const payload = token.idToken.split('.')[1];
      
      // Base64URL을 Base64로 변환 (- → +, _ → /)
      let base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      
      // padding 추가 (길이가 4의 배수가 되도록)
      const pad = base64.length % 4;
      if (pad) {
        if (pad === 1) {
          throw new Error('Invalid base64 string');
        }
        base64 += new Array(5 - pad).join('=');
      }
      
      // UTF-8 디코딩을 위해 decodeURIComponent와 escape 사용
      const decoded = JSON.parse(decodeURIComponent(escape(atob(base64))));
      console.log('디코딩된 사용자 정보:', decoded);
      
      setUserInfo({
        id: decoded.sub,
        nickname: decoded.nickname,
        email: decoded.email,
      });
      setIsLoggedIn(true);
      setShowHamburgerMenu(false);
      
      Alert.alert(
        '로그인 성공',
        `${decoded.nickname || '사용자'}님, 환영합니다!`,
        [{ text: '확인' }]
      );
    } catch (error: any) {
      console.error('카카오 로그인 실패:', error);
      Alert.alert(
        '로그인 실패',
        error.message || '로그인 중 오류가 발생했습니다.',
        [{ text: '확인' }]
      );
    }
  };

  const handleSimpleLogin = async () => {
    try {
      const token = await login({
        useKakaoAccountLogin: true,
        prompts: ['SelectAccount'],
      });

      let nickname = '사용자';

      // 우선 idToken으로 파싱 시도 (OIDC 활성화 필요)
      if (token.idToken) {
        const payload = token.idToken.split('.')[1];
        let base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
        const pad = base64.length % 4;
        if (pad) {
          if (pad === 1) {
            throw new Error('Invalid base64 string');
          }
          base64 += new Array(5 - pad).join('=');
        }
        const decoded = JSON.parse(decodeURIComponent(escape(atob(base64))));
        console.log('간편 로그인 사용자 정보(idToken):', decoded);

        nickname = decoded.nickname || nickname;
        setUserInfo({
          id: decoded.sub,
          nickname: decoded.nickname,
          email: decoded.email,
        });
      } else {
        // idToken이 없으면 accessToken 기반 me()로 사용자 정보 조회
        const user = await me();
        console.log('간편 로그인 사용자 정보(me):', user);
        nickname = user.nickname || user.name || nickname;
        setUserInfo({
          id: user.id?.toString(),
          nickname: user.nickname ?? user.name ?? undefined,
          email: user.email,
        });
      }

      setIsLoggedIn(true);
      setShowHamburgerMenu(false);

      Alert.alert('로그인 성공', `${nickname}님, 환영합니다!`, [
        { text: '확인' },
      ]);
    } catch (error: any) {
      console.error('카카오 간편 로그인 실패:', error);
      Alert.alert(
        '로그인 실패',
        error.message || '로그인 중 오류가 발생했습니다.',
        [{ text: '확인' }]
      );
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      console.log('카카오 로그아웃 성공');
      
      setUserInfo(null);
      setIsLoggedIn(false);
      setShowHamburgerMenu(false);
      
      Alert.alert(
        '로그아웃',
        '로그아웃되었습니다.',
        [{ text: '확인' }]
      );
    } catch (error: any) {
      console.error('카카오 로그아웃 실패:', error);
      Alert.alert(
        '로그아웃 실패',
        error.message || '로그아웃 중 오류가 발생했습니다.',
        [{ text: '확인' }]
      );
    }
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

      <View style={styles.mainContent}>
        {hasStarted && currentView !== 'chat' && (
          <>
            <TouchableOpacity
              onPress={() => setShowHamburgerMenu(!showHamburgerMenu)}
              style={styles.hamburgerButton}
            >
              <View style={styles.hamburgerIcon}>
                <View style={styles.hamburgerLine} />
                <View style={styles.hamburgerLine} />
                <View style={styles.hamburgerLine} />
              </View>
            </TouchableOpacity>
            
            {showHamburgerMenu && (
              <View style={styles.hamburgerMenu}>
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => {
                    setShowHamburgerMenu(false);
                    setShowNotifications(true);
                  }}
                >
                  <Text style={styles.menuItemIcon}>🔔</Text>
                  <Text style={styles.menuItemText}>알림</Text>
                  {notifications.filter(n => !n.isRead).length > 0 && (
                    <View style={styles.menuBadge}>
                      <Text style={styles.menuBadgeText}>{notifications.filter(n => !n.isRead).length}</Text>
                    </View>
                  )}
                </TouchableOpacity>
                
                <View style={styles.menuDivider} />
                
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => {
                    setShowHamburgerMenu(false);
                    setCurrentView('mycards');
                  }}
                >
                  <Text style={styles.menuItemIcon}>💳</Text>
                  <Text style={styles.menuItemText}>내 명함</Text>
                </TouchableOpacity>
                
                <View style={styles.menuDivider} />
                
                {isLoggedIn ? (
                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={handleLogout}
                  >
                    <Text style={styles.menuItemIcon}>🚪</Text>
                    <Text style={styles.menuItemText}>로그아웃</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={handleLogin}
                  >
                    <Text style={styles.menuItemIcon}>🔑</Text>
                    <Text style={styles.menuItemText}>로그인</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </>
        )}

        {hasStarted ? (
          renderView()
        ) : (
          <MainLanding 
            onStart={() => setHasStarted(true)}
            onLogin={handleLogin}
            onSimpleLogin={handleSimpleLogin}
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
    hamburgerButton: {
      position: 'absolute',
      top: 16,
      right: 16,
      zIndex: 30,
      backgroundColor: '#1F2937',
      borderRadius: 24,
      padding: 12,
      width: 48,
      height: 48,
      justifyContent: 'center',
      alignItems: 'center',
    },
    hamburgerIcon: {
      width: 24,
      height: 18,
      justifyContent: 'space-between',
    },
    hamburgerLine: {
      width: '100%',
      height: 3,
      backgroundColor: '#FFFFFF',
      borderRadius: 2,
    },
    hamburgerMenu: {
      position: 'absolute',
      top: 72,
      right: 16,
      backgroundColor: '#1F2937',
      borderRadius: 12,
      paddingVertical: 8,
      minWidth: 200,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 8,
      zIndex: 40,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    menuItemIcon: {
      fontSize: 20,
      marginRight: 12,
    },
    menuItemText: {
      color: '#FFFFFF',
      fontSize: 16,
      flex: 1,
    },
    menuDivider: {
      height: 1,
      backgroundColor: '#374151',
      marginHorizontal: 12,
    },
    menuBadge: {
      backgroundColor: '#EF4444',
      borderRadius: 10,
      paddingHorizontal: 6,
      paddingVertical: 2,
      minWidth: 20,
      alignItems: 'center',
    },
    menuBadgeText: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: 'bold',
    },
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
