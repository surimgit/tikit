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
import { BusinessCard, ViewType, Notification, SharedWithEntry, ExchangeSession } from './types/index';
import { mockCards } from './data/mockData';
import { API_BASE_URL } from './config/api';

import { MainLanding } from './screens/MainLanding';
import { ExchangeCard } from './components/ExchangeCard';
import { NFCExchange } from './components/NFCExchange';
import { SuccessAnimation } from './components/SuccessAnimation';
import { MatchConfirmation } from './components/MatchConfirmation';
import { ExchangeComplete } from './components/ExchangeComplete';
import { ContactsList } from './components/ContactsList';
import { CardDetail } from './screens/CardDetail';
import { CardScanner } from './components/CardScanner';
import { CreateCardModal } from './components/CreateCardModal';
import { CreateCardForm } from './components/CreateCardForm';
import { NotificationFeed } from './screens/NotificationFeed';
import { NotificationCenter } from './components/NotificationCenter';
import { SharedWithList } from './components/SharedWithList';
import { CardTimeline } from './components/CardTimeline';
import MapView from './screens/MapView';
import { MyCardsCollection } from './screens/MyCardsCollection';
import { MyCardDetail } from './components/MyCardDetail';
import { BottomNav } from './components/BottomNav';
import { ChatPage } from './screens/ChatPage';
import { BiometricTest } from './screens/BiometricTest';
import { PasswordResetScreen } from './screens/PasswordResetScreen';


// MainLanding에서 이동할 페이지들
import { SignupScreen } from './screens/SignupScreen';
import { MyInfoScreen } from './screens/MyInfoScreen';
import { FindIdScreen } from './screens/FindIdScreen';
// 카카오 로그인
import { useKakaoAuth, UserInfo } from './hooks/useKakaoAuth';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function App() {
  // 카카오 인증 hook 사용
  const {
    isLoggedIn,
    userInfo,
    handleLogin,
    handleSimpleLogin,
    handleNormalLogin,
    handleLogout,
    loadMyInfo,
    setAccessToken,
    setRefreshToken,
    setUserInfo,
    setIsLoggedIn,
  } = useKakaoAuth();

  const [hasStarted, setHasStarted] = useState(false);
  const [currentView, setCurrentView] = useState<ViewType>('exchange');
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

  // 명함 관련 상태
  const [selectedCard, setSelectedCard] = useState<BusinessCard | null>(null); // 선택된 타인의 명함 (상세보기용)
  const [selectedMyCard, setSelectedMyCard] = useState<{card: Partial<BusinessCard>, index: number} | null>(null); // 선택된 내 명함 (상세보기용)
  
  // 모달 및 화면 표시 상태
  const [showSharedWith, setShowSharedWith] = useState(false); // 명함 공유 대상 목록 모달
  const [showTimeline, setShowTimeline] = useState(false); // 명함 히스토리 타임라인 모달
  const [showContactScanner, setShowContactScanner] = useState(false); // 연락처에서 명함 스캔 모달
  const [showScanner, setShowScanner] = useState(false); // 명함 스캔 모달
  const [showCreateForm, setShowCreateForm] = useState(false); // 명함 생성/수정 폼 모달
  const [showCreateModal, setShowCreateModal] = useState(false); // 명함 생성 방법 선택 모달 (스캔/수동)
  const [showNotifications, setShowNotifications] = useState(false); // 알림센터 모달
  const [showHamburgerMenu, setShowHamburgerMenu] = useState(false); // 햄버거 메뉴 표시 여부
  
  // 인증 관련 화면 상태
  const [showPasswordReset, setShowPasswordReset] = useState(false); // 비밀번호 재설정 화면
  const [showFindId, setShowFindId] = useState(false); // 아이디 찾기 화면
  const [showSignup, setShowSignup] = useState(false); // 회원가입 화면
  const [showMyInfo, setShowMyInfo] = useState(false); // 내 정보 조회 화면
  
  // 편집 및 로딩 상태
  const [editingMyCardIndex, setEditingMyCardIndex] = useState<number | null>(null); // 현재 편집 중인 내 명함 인덱스
  const [isRefreshingMyInfo, setIsRefreshingMyInfo] = useState(false); // 내 정보 새로고침 중 여부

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
  const [activeMyCardIndex, setActiveMyCardIndex] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [oneTimeCode, setOneTimeCode] = useState<string | null>(null);

  const deriveMyToken = (card: Partial<BusinessCard> | undefined, index: number) => {
    return card?.id ?? `local-${index + 1}`;
  };

  // 교환 세션 생성 (서버에 세션 등록)
  const createExchangeSession = async (myToken: string): Promise<{ sessionId: string; oneTimeCode: string }> => {
    if (!API_BASE_URL) {
      console.warn('EXPO_PUBLIC_API_BASE가 설정되지 않아 모의 세션을 생성합니다.');
      const mockSessionId = `session-${Date.now()}`;
      const mockCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      return { sessionId: mockSessionId, oneTimeCode: mockCode };
    }

    const response = await fetch(`${API_BASE_URL}/exchange/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ myToken, method: 'nfc' }),
    });

    if (!response.ok) {
      const message = await response.text();
      throw new Error(`세션 생성 실패: ${response.status} ${message}`);
    }

    const data = await response.json();
    return { sessionId: data.sessionId, oneTimeCode: data.oneTimeCode };
  };

  // 교환 확인 (양측 confirm으로 최종 교환 성립)
  const confirmExchange = async (sessionId: string, myToken: string, peerOneTimeCode?: string): Promise<{ status: string; peerCard?: BusinessCard }> => {
    if (!API_BASE_URL) {
      console.warn('EXPO_PUBLIC_API_BASE가 설정되지 않아 모의 확인을 진행합니다.');
      return {
        status: 'confirmed',
        peerCard: {
          id: `peer-${Date.now()}`,
          name: '상대방 사용자',
          company: 'Demo Corp',
          position: '동료',
          category: 'work',
          exchangedAt: new Date(),
        },
      };
    }

    const response = await fetch(`${API_BASE_URL}/exchange/sessions/${sessionId}/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: myToken, oneTimeCode: peerOneTimeCode }),
    });

    if (!response.ok) {
      const message = await response.text();
      throw new Error(`교환 확인 실패: ${response.status} ${message}`);
    }

    const data = await response.json();
    return { status: data.status, peerCard: data.peerCard || data.card };
  };

  const exchangeCardTokens = async (myToken: string, peerToken: string): Promise<BusinessCard> => {
    // If API base is not configured, return a mock for development
    if (!API_BASE_URL) {
      console.warn('EXPO_PUBLIC_API_BASE가 설정되지 않아 모의 명함을 반환합니다.');
      return {
        id: peerToken,
        name: '상대방 사용자',
        company: 'Demo Corp',
        position: '동료',
        category: 'work',
        exchangedAt: new Date(),
      };
    }

    const response = await fetch(`${API_BASE_URL}/cards/exchange`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ myToken, peerToken }),
    });

    if (!response.ok) {
      const message = await response.text();
      throw new Error(`교환 실패: ${response.status} ${message}`);
    }

    const data = await response.json();
    return (data.card || data) as BusinessCard;
  };

  // 로그인 상태에 따른 화면 자동 전환
  useEffect(() => {
    if (isLoggedIn) {
      setHasStarted(true);
    } else {
      setHasStarted(false);
    }
  }, [isLoggedIn]);

  const handleSwipeUp = async () => {
    if (!myCards.length) {
      Alert.alert('내 명함이 없습니다', '먼저 내 명함을 만들어주세요.', [
        { text: '확인' },
      ]);
      return;
    }

    const activeCard = myCards[activeMyCardIndex] || myCards[0];
    const myToken = deriveMyToken(activeCard, activeMyCardIndex);

    try {
      const { sessionId: newSessionId, oneTimeCode: newCode } = await createExchangeSession(myToken);
      setSessionId(newSessionId);
      setOneTimeCode(newCode);
      setExchangeSession({ status: 'ready' });
      console.log('교환 세션 생성:', { sessionId: newSessionId, oneTimeCode: newCode });
    } catch (error: any) {
      console.error('세션 생성 실패:', error);
      Alert.alert('교환 시작 실패', error?.message || '세션을 생성할 수 없습니다.');
    }
  };

  const handlePeerToken = async (peerToken: string) => {
    if (!sessionId) {
      Alert.alert('오류', '세션이 생성되지 않았습니다.');
      setExchangeSession({ status: 'idle' });
      return;
    }

    const activeCard = myCards[activeMyCardIndex] || myCards[0];
    const myToken = deriveMyToken(activeCard, activeMyCardIndex);

    try {
      // peerToken을 1회 코드로 간주하고 confirm 요청
      const result = await confirmExchange(sessionId, myToken, peerToken);

      if (result.status === 'confirmed' && result.peerCard) {
        // 양측 확인 완료, 교환 성립
        setExchangeSession({ status: 'matching', matchedUser: result.peerCard });
      } else if (result.status === 'pending') {
        // 한쪽만 확인, 상대방 대기 중
        Alert.alert('대기 중', '상대방이 확인할 때까지 기다려주세요.');
        setExchangeSession({ status: 'idle' });
      } else {
        throw new Error('알 수 없는 상태입니다.');
      }
    } catch (error: any) {
      console.error('교환 확인 실패:', error);
      Alert.alert('교환 실패', error?.message || '교환 확인 중 오류가 발생했습니다.');
      setExchangeSession({ status: 'idle' });
      setSessionId(null);
      setOneTimeCode(null);
    }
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
    setSessionId(null);
    setOneTimeCode(null);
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

  const handleLogoutAndCloseMenu = async () => {
    setShowHamburgerMenu(false);
    await handleLogout();
  };

  const styles = getThemedStyles();

  const renderView = () => {
    if (selectedCard) {
      return (
        <CardDetail
          card={selectedCard}
          onBack={() => setSelectedCard(null)}
          onUpdate={handleUpdateCard}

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
                  onCardChange={setActiveMyCardIndex}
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


          />
        );

      case 'map':
        return (
          <MapView
            cards={cards}
            onCardPress={handleSelectCard}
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

          />
        );

      case 'chat':
        return <ChatPage />;

      case 'biometric':
        return <BiometricTest />;

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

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

                {isLoggedIn && (
                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => {
                      setShowHamburgerMenu(false);
                      setShowMyInfo(true);
                    }}
                  >
                    <Text style={styles.menuItemIcon}>👤</Text>
                    <Text style={styles.menuItemText}>{userInfo?.nickname || userInfo?.name || '내 정보'}</Text>
                  </TouchableOpacity>
                )}

                {isLoggedIn && <View style={styles.menuDivider} />}
                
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
                    onPress={handleLogoutAndCloseMenu}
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
        ) : showPasswordReset ? (
          <PasswordResetScreen 
            onBack={() => setShowPasswordReset(false)}

          />
        ) : showFindId ? (
          <FindIdScreen
            onBack={() => setShowFindId(false)}

          />
        ) : showSignup ? (
          <SignupScreen 
            onBack={() => setShowSignup(false)}
            onSignupSuccess={async (accessToken?: string, refreshToken?: string, userData?: any) => {
              // 회원가입 성공 후 자동 로그인 처리
              console.log('회원가입 성공, accessToken:', accessToken);
              
              try {
                if (accessToken && refreshToken) {
                  // 토큰 설정
                  setAccessToken(accessToken);
                  setRefreshToken(refreshToken);
                  
                  // userInfo 로드
                  let userInfo: UserInfo | null = null;
                  try {
                    userInfo = await loadMyInfo(accessToken);
                  } catch (err) {
                    console.warn('회원가입 후 userInfo 조회 실패:', err);
                    // 응답에서 전달받은 userData 사용
                    if (userData) {
                      userInfo = {
                        id: userData.id || userData.loginId || '',
                        userId: userData.userId,
                        loginId: userData.loginId,
                        nickname: userData.nickname || userData.name || '사용자',
                        name: userData.name,
                        email: userData.email,
                      };
                    }
                  }
                  
                  if (userInfo) {
                    setUserInfo(userInfo);
                  }
                  
                  // 로그인 완료
                  setIsLoggedIn(true);
                  setShowSignup(false);
                  
                  Alert.alert(
                    '회원가입 완료',
                    `${userInfo?.nickname || userInfo?.name || '사용자'}님, 환영합니다!`,
                    [{ text: '확인' }]
                  );
                }
              } catch (error: any) {
                console.error('회원가입 후 처리 오류:', error);
              }
            }}

          />
        ) : (
          <MainLanding 
            onStart={() => setHasStarted(true)}
            onLogin={handleLogin}
            onNormalLogin={async (email, password) => {
              const success = await handleNormalLogin(email, password);
              if (success) {
                setHasStarted(true);
              }
            }}
            onSimpleLogin={handleSimpleLogin}
            onPasswordReset={() => setShowPasswordReset(true)}
            onFindId={() => setShowFindId(true)}
            onSignup={() => setShowSignup(true)}


          />
        )}
      </View>

      {hasStarted && (
        <BottomNav currentView={currentView} onViewChange={handleViewChange} />
      )}

      {exchangeSession.status === 'ready' && sessionId && oneTimeCode && (
        <NFCExchange
          visible={true}
          myToken={oneTimeCode}
          onPeerToken={handlePeerToken}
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

        />
      </Modal>

      <Modal visible={showMyInfo} animationType="slide" transparent={false}>
        <MyInfoScreen
          userInfo={userInfo}

          onClose={() => setShowMyInfo(false)}
          isRefreshing={isRefreshingMyInfo}
          onRefresh={async () => {
            if (isRefreshingMyInfo) return;
            try {
              setIsRefreshingMyInfo(true);
              await loadMyInfo();
            } catch (error: any) {
              Alert.alert('내 정보 조회 실패', error?.message || '내 정보를 불러올 수 없습니다.');
            } finally {
              setIsRefreshingMyInfo(false);
            }
          }}
        />
      </Modal>
    </View>
  );
}

function getThemedStyles() {
  const bgColor = '#111827';
  const textColor = '#FFFFFF';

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
