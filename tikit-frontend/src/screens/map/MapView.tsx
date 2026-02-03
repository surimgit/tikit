import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { WebView } from 'react-native-webview';
import { Feather } from '@expo/vector-icons';
import * as Location from 'expo-location';
import type { WalletCardSummary } from '@/types/wallet';
import { mapViewStyles as styles } from '@/styles/screens/map/mapView.styles';

interface MapViewScreenProps {
  cards?: WalletCardSummary[];
  onCardPress?: (card: WalletCardSummary) => void;
  onBack?: () => void;
}

const MapViewScreen = ({ cards = [], onCardPress, onBack }: MapViewScreenProps) => {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [selectedCard, setSelectedCard] = useState<WalletCardSummary | null>(null);
  const [showCardModal, setShowCardModal] = useState(false);
  const [showListModal, setShowListModal] = useState(false);
  const webViewRef = useRef<WebView>(null);

  // 위치 권한 요청 및 현재 위치 가져오기
  useEffect(() => {
    (async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          console.log('위치 권한이 거부되었습니다. 기본 위치(서울)를 사용합니다.');
          return;
        }
        let location = await Location.getCurrentPositionAsync({});
        setLocation(location);
      } catch (error) {
        console.log('위치를 가져올 수 없습니다. 기본 위치(서울)를 사용합니다.', error);
      }
    })();
  }, []);

  // 위치 정보가 있는 명함만 필터링
  const cardsWithLocation = cards.filter(card => 
    card.meetLat !== undefined || card.meetLng !== undefined
  );

  // 지도에 표시할 마커 데이터 생성
  const markers = cardsWithLocation.map(card => ({
    id: card.cardId,
    lat: card.meetLat ?? 37.5665,
    lng: card.meetLng ?? 126.9780,
    name: card.nickname || '이름 없음',
    company: card.organization,
  }));

  const centerLat = location?.coords.latitude || 37.5665;
  const centerLng = location?.coords.longitude || 126.9780;

  // 카카오 JavaScript 앱 키
  const KAKAO_JS_KEY = '11f1fb21aacdf2cd4a16e78a537615a4';

  // injectedJavaScript: WebView가 로드된 후 실행될 스크립트
  const injectedJavaScript = `
    (function() {
      console.log('[Injected] Starting script injection');
      
      // 카카오 SDK 로드 함수
      function loadKakaoSDK() {
        return new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.type = 'text/javascript';
          script.src = 'https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_JS_KEY}&autoload=false';
          
          script.onload = () => {
            if (typeof kakao !== 'undefined') {
              window.ReactNativeWebView.postMessage(JSON.stringify({
                type: 'log',
                message: '✅ [Injected] kakao SDK 로드 성공'
              }));
              resolve();
            } else {
              reject(new Error('kakao 객체 없음'));
            }
          };
          
          script.onerror = (e) => {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'log',
              message: '❌ [Injected] SDK 로드 실패'
            }));
            reject(e);
          };
          
          document.head.appendChild(script);
        });
      }
      
      // SDK 로드 시작
      loadKakaoSDK()
        .then(() => {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'log',
            message: '[Injected] SDK 로드 완료, Maps API 초기화 중...'
          }));
        })
        .catch(error => {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'log',
            message: '[Injected] SDK 로드 실패: ' + error.message
          }));
        });
    })();
    
    true; // 이것이 없으면 일부 플랫폼에서 에러 발생
  `;

  // 카카오맵을 표시할 HTML (간소화된 버전)
  const mapHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
  <style>
    body, html {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
    }
    #map {
      width: 100%;
      height: 100%;
    }
    .error-message {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      text-align: center;
      z-index: 1000;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <div id="error" class="error-message" style="display: none;">
    <h3>지도를 불러올 수 없습니다</h3>
    <p id="error-text"></p>
    <button onclick="window.location.reload()">다시 시도</button>
  </div>
  
  <script>
    window.sendLog = function(msg) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'log', message: msg }));
      }
      console.log('[MAP]', msg);
    };

    window.showError = function(msg) {
      sendLog('ERROR: ' + msg);
      const errorDiv = document.getElementById('error');
      const errorText = document.getElementById('error-text');
      errorText.textContent = msg;
      errorDiv.style.display = 'block';
      document.getElementById('map').style.display = 'none';
    };

    sendLog('[Base] HTML 로드됨');

    // 지도 초기화 함수를 전역으로 노출
    window.initMap = function() {
      sendLog('[Base] initMap 호출됨');
      
      if (typeof kakao === 'undefined') {
        showError('카카오 객체를 찾을 수 없습니다');
        return;
      }
      
      sendLog('[Base] kakao 객체 확인, Maps API 로드 중...');
      
      kakao.maps.load(function() {
        sendLog('[Base] ✅ Maps API 로드 완료');
        
        try {
          const container = document.getElementById('map');
          if (!container) {
            showError('지도 컨테이너를 찾을 수 없습니다.');
            return;
          }
          
          const options = {
            center: new kakao.maps.LatLng(${centerLat}, ${centerLng}),
            level: 3
          };
          
          const map = new kakao.maps.Map(container, options);
            window.map = map; // 전역에 저장하여 외부에서 접근 가능하게
          sendLog('[Base] 마커 데이터: ' + markersData.length + '개');

          markersData.forEach(function(markerData) {
            const position = new kakao.maps.LatLng(markerData.lat, markerData.lng);
            const marker = new kakao.maps.Marker({ 
              position: position,
              map: map
            });
            
            // 인포윈도우 생성
            const infowindow = new kakao.maps.InfoWindow({
              content: '<div style="padding:5px;font-size:12px;width:150px;">' +
                       '<strong>' + markerData.name + '</strong><br/>' +
                       (markerData.company ? markerData.company : '') +
                       '</div>'
            });
            
            // 마커 클릭 이벤트
            kakao.maps.event.addListener(marker, 'click', function() {
              sendLog('[Base] 마커 클릭: ' + markerData.id);
              if (window.ReactNativeWebView) {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                  type: 'markerClick',
                  cardId: markerData.id
                }));
              }
              infowindow.open(map, marker);
            });
            
            // 지도 클릭시 인포윈도우 닫기
            kakao.maps.event.addListener(map, 'click', function() {
              infowindow.close();
            });
          });

          sendLog('[Base] ✅ 마커 ' + markersData.length + '개 추가 완료!');
          
        } catch (error) {
          showError('지도 생성 중 오류: ' + error.message);
        }
      });
    };
    
    // 2초 후에도 kakao가 로드되지 않으면 에러 표시
    setTimeout(function() {
      if (typeof kakao !== 'undefined' && typeof window.initMap === 'function') {
        window.initMap();
      } else if (typeof kakao === 'undefined') {
        showError('카카오 SDK 로드 타임아웃 (네트워크 연결을 확인하세요)');
      }
    }, 3000);
  </script>
</body>
</html>
  `;

  // WebView에서 메시지 받기
  const handleWebViewMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);

      // 로그 메시지 처리
      if (data.type === 'log') {
        console.log('[WebView]', data.message);
        return;
      }

      // 마커 클릭 처리
      if (data.type === 'markerClick') {
        const card = cardsWithLocation.find(c => c.cardId === data.cardId);
        if (card) {
          setSelectedCard(card);
          setShowCardModal(true);
        }
      }
    } catch (error) {
      console.error('[WebView Error]', error);
    }
  };

  // 특정 카드로 지도 이동
  const moveToCard = (card: WalletCardSummary) => {
    if (card.meetLat && card.meetLng && webViewRef.current) {
      const script = `
        if (typeof kakao !== 'undefined' && window.map) {
          var moveLatLon = new kakao.maps.LatLng(${card.meetLat}, ${card.meetLng});
          window.map.setCenter(moveLatLon);
          window.map.setLevel(3);
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'log',
            message: '지도 이동 완료: ' + '${card.nickname}'
          }));
        }
        true;
      `;
      webViewRef.current.injectJavaScript(script);
    }
  };

  return (
    <View style={styles.container}>
      {/* WebView 지도 */}
      <WebView
        ref={webViewRef}
        originWhitelist={['*']}
        source={{
          html: mapHtml,
          baseUrl: 'https://map.kakao.com'
        }}
        injectedJavaScript={injectedJavaScript}
        style={styles.map}
        onMessage={handleWebViewMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowFileAccess={true}
        allowUniversalAccessFromFileURLs={true}
        mixedContentMode="always"
        cacheEnabled={false}
        onError={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          console.error('❌ WebView 에러:', nativeEvent);
        }}
        onHttpError={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          console.error('❌ HTTP 에러:', nativeEvent.statusCode, nativeEvent.url);
        }}
        onLoadStart={() => console.log('🔄 WebView 로드 시작')}
        onLoadEnd={() => console.log('✅ WebView 로드 완료')}
        onLoadProgress={({ nativeEvent }) => {
          console.log('📊 WebView 로드 진행률:', Math.round(nativeEvent.progress * 100) + '%');
        }}
      />

      {/* 뒤로가기 버튼 */}
      {onBack && (
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
        >
          <Feather name="arrow-left" size={24} color="#1F1B24" />
        </TouchableOpacity>
      )}

      {/* 명함 목록 버튼 */}
      <TouchableOpacity
        style={styles.listButton}
        onPress={() => setShowListModal(true)}
      >
        <Feather name="clipboard" size={18} color="#7C3AED" />
        <Text style={styles.listButtonText}>목록보기 ({cardsWithLocation.length})</Text>
      </TouchableOpacity>

      {/* 하단 정보 패널 */}
      <View style={styles.infoPanel}>
        <View style={styles.infoPanelHeader}>
          <Feather name="map-pin" size={18} color="#EF4444" />
          <Text style={styles.infoPanelTitle}>
            명함 교환 장소 {cardsWithLocation.length}곳
          </Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cardScroll}>
          {cardsWithLocation.map((card) => (
            <TouchableOpacity
              key={card.cardId}
              style={styles.miniCard}
              onPress={() => {
                moveToCard(card);
                setSelectedCard(card);
                setShowCardModal(true);
              }}
            >
              <View style={styles.miniAvatar}>
                <Text style={styles.miniAvatarText}>{(card.nickname || 'N').charAt(0)}</Text>
              </View>
              <View style={styles.miniCardInfo}>
                <Text style={styles.miniCardName}>{card.nickname || '이름 없음'}</Text>
                <Text style={styles.miniCardCompany}>{card.organization}</Text>
                <View style={styles.miniCardLocationRow}>
                  <Feather name="map-pin" size={10} color="#9CA3AF" />
                  <Text style={styles.miniCardLocation}>{card.meetPlaceAddr || '위치 정보 없음'}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* 명함 상세 정보 모달 */}
      <Modal
        visible={showCardModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCardModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedCard && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>명함 정보</Text>
                  <TouchableOpacity
                    onPress={() => setShowCardModal(false)}
                    style={styles.closeButton}
                  >
                    <Text style={styles.closeButtonText}>✕</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.cardInfo}>
                  <Text style={styles.cardName}>{selectedCard.nickname || '이름 없음'}</Text>
                  <Text style={styles.cardCompany}>{selectedCard.organization}</Text>
                  <Text style={styles.cardPosition}>{selectedCard.position}</Text>
                  
                  <View style={styles.divider} />
                  
                  {selectedCard.cardEmail && (
                    <Text style={styles.cardDetail}>📧 {selectedCard.cardEmail}</Text>
                  )}
                  {selectedCard.personPhone && (
                    <Text style={styles.cardDetail}>📱 {selectedCard.personPhone}</Text>
                  )}
                  {selectedCard.meetPlaceAddr && (
                    <Text style={styles.cardDetail}>
                      📍 {selectedCard.meetPlaceAddr}
                    </Text>
                  )}
                  {selectedCard.meetAt && (
                    <Text style={styles.cardDetail}>
                      🕐 교환일: {new Date(selectedCard.meetAt).toLocaleString('ko-KR')}
                    </Text>
                  )}
                  
                  {selectedCard.memo && (
                    <>
                      <View style={styles.divider} />
                      <Text style={styles.notesLabel}>메모</Text>
                      <Text style={styles.notesText}>{selectedCard.memo}</Text>
                    </>
                  )}
                </View>

                <TouchableOpacity
                  style={styles.viewDetailButton}
                  onPress={() => {
                    setShowCardModal(false);
                    if (onCardPress && selectedCard) {
                      onCardPress(selectedCard);
                    }
                  }}
                >
                  <Text style={styles.viewDetailButtonText}>전체 정보 보기</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* 명함 목록 모달 */}
      <Modal
        visible={showListModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowListModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>명함 교환 장소 목록</Text>
              <TouchableOpacity
                onPress={() => setShowListModal(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {cardsWithLocation.map((card, index) => (
                <TouchableOpacity
                  key={card.cardId}
                  style={{
                    backgroundColor: '#3B3547',
                    borderRadius: 12,
                    padding: 16,
                    marginBottom: 12,
                  }}
                  onPress={() => {
                    setShowListModal(false);
                    moveToCard(card);
                    // 0.5초 후 카드 정보 표시
                    setTimeout(() => {
                      setSelectedCard(card);
                      setShowCardModal(true);
                    }, 500);
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                    <View style={{
                      width: 48,
                      height: 48,
                      borderRadius: 24,
                      backgroundColor: '#7C3AED',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: 12,
                    }}>
                      <Text style={{ fontSize: 18, fontWeight: '700', color: '#FFFFFF' }}>
                        {(card.nickname || 'N').charAt(0)}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 16, fontWeight: '700', color: '#FFFFFF', marginBottom: 4 }}>
                        {card.nickname || '이름 없음'}
                      </Text>
                      <Text style={{ fontSize: 14, color: '#9CA3AF' }}>
                        {card.organization} {card.position ? `· ${card.position}` : ''}
                      </Text>
                    </View>
                  </View>
                  
                  {card.meetPlaceAddr && (
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginTop: 8 }}>
                      <Feather name="map-pin" size={14} color="#EF4444" style={{ marginRight: 6, marginTop: 2 }} />
                      <Text style={{ fontSize: 13, color: '#D1D5DB', flex: 1 }}>
                        {card.meetPlaceAddr}
                      </Text>
                    </View>
                  )}
                  
                  {card.meetAt && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                      <Feather name="clock" size={14} color="#9CA3AF" style={{ marginRight: 6 }} />
                      <Text style={{ fontSize: 12, color: '#9CA3AF' }}>
                        {new Date(card.meetAt).toLocaleString('ko-KR', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};
export default MapViewScreen;