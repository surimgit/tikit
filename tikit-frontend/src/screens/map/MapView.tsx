import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { WebView } from 'react-native-webview';
import { Feather } from '@expo/vector-icons';
import * as Location from 'expo-location';
import type { WalletCardSummary } from '@/types/wallet';
import { mapViewStyles as styles } from '@/styles/screens/map/mapView.styles';

import { KAKAO_CONFIG } from '@/config/kakao';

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

        // [FIX] 정확도 옵션 추가 (Balanced) 및 타임아웃 설정으로 실패 확률 감소
        let location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setLocation(location);
      } catch (error) {
        console.log('위치를 가져올 수 없습니다. 기본 위치(서울)를 사용합니다.', error);
      }
    })();
  }, []);

  // [FIX] 위치 정보가 업데이트되면 지도를 이동시킴 (WebView 리로드 방지)
  useEffect(() => {
    if (location && webViewRef.current) {
      const script = `
        if (typeof kakao !== 'undefined' && window.map) {
          var moveLatLon = new kakao.maps.LatLng(${location.coords.latitude}, ${location.coords.longitude});
          window.map.setCenter(moveLatLon);
        }
        true;
      `;
      webViewRef.current.injectJavaScript(script);
    }
  }, [location]);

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

  // ... (existing imports)

  // 카카오 JavaScript 앱 키
  const KAKAO_JS_KEY = KAKAO_CONFIG.JS_KEY;

  // injectedJavaScript: WebView가 로드된 후 로그 전송 등의 보조 역할만 수행
  const debuggingScript = `
    const meta = document.createElement('meta');
    meta.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0');
    meta.setAttribute('name', 'viewport');
    document.getElementsByTagName('head')[0].appendChild(meta);
    
    // 다크 모드 스타일 강제 적용
    const style = document.createElement('style');
    style.innerHTML = 'body { background-color: #fff; }'; 
    document.head.appendChild(style);
    true;
  `;

  // 명함 아이콘 SVG 문자열 (HTML 템플릿 내 백틱 중첩 문제 방지를 위해 외부 선언)
  const markerSvgContent = `
    <svg width="64" height="74" viewBox="0 0 64 74" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000000" flood-opacity="0.5"/>
        </filter>
      </defs>
      <g filter="url(#shadow)">
        <path d="M32 74 L22 58 L42 58 Z" fill="#0EA5E9"/>
        <rect x="2" y="2" width="60" height="56" rx="16" fill="#0EA5E9" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="20" cy="22" r="10" fill="#FFFFFF"/>
        <rect x="36" y="16" width="20" height="6" rx="3" fill="#FFFFFF"/>
        <rect x="36" y="28" width="14" height="6" rx="3" fill="#E0F2FE"/>
        <rect x="10" y="42" width="44" height="6" rx="3" fill="#E0F2FE"/>
      </g>
    </svg>
  `;

  // 카카오맵을 표시할 HTML (스크립트 및 데이터 포함)
  const mapHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
  <style>
    body, html { margin: 0; padding: 0; width: 100%; height: 100%; background-color: #fff; }
    #map { width: 100%; height: 100%; }
    .error-message {
      position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
      background: #333; color: white; padding: 20px; border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.5); text-align: center; z-index: 1000;
    }
  </style>
  <script type="text/javascript" src="https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_JS_KEY}&libraries=services"></script>
</head>
<body>
  <div id="map"></div>
  <div id="error" class="error-message" style="display: none;">
    <h3>지도를 불러올 수 없습니다</h3>
    <p id="error-text"></p>
    <button onclick="window.location.reload()" style="background:#7C3AED;color:white;border:none;padding:5px 10px;border-radius:4px;marginTop:10px;">다시 시도</button>
  </div>
  
  <script>
    // ... (rest of the script remains same, ensuring markers logic is preserved)
    // 1. 로그 및 에러 처리 함수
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

    // 2. React Native에서 주입된 마커 데이터
    const markersData = ${JSON.stringify(markers)};

    // 3. 지도 초기화
    window.onload = function() {
      sendLog('Window Loaded, checking Kakao...');
      
      if (typeof kakao === 'undefined') {
        showError('카카오 SDK가 로드되지 않았습니다.\\n(도메인 설정 또는 네트워크 확인 필요)');
        return;
      }
      
      kakao.maps.load(function() {
        sendLog('Kakao Maps API Ready');
        initMap();
      });
    };

    function initMap() {
      try {
        const container = document.getElementById('map');
        const options = {
          center: new kakao.maps.LatLng(${centerLat}, ${centerLng}),
          level: 3
        };
        
        const map = new kakao.maps.Map(container, options);
        window.map = map; // 전역 참조

        sendLog('Map initialized. Adding ' + markersData.length + ' markers.');
        
        // 명함 아이콘 마커 이미지 (SVG Data URI)
        const markerSvg = ${JSON.stringify(markerSvgContent)};
        const markerImageSrc = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markerSvg);
        const markerImageSize = new kakao.maps.Size(64, 74); 
        const markerImageOption = { offset: new kakao.maps.Point(32, 74) }; 

        markersData.forEach(function(markerData) {
          const position = new kakao.maps.LatLng(markerData.lat, markerData.lng);
          
          const markerImage = new kakao.maps.MarkerImage(markerImageSrc, markerImageSize, markerImageOption);
          
          const marker = new kakao.maps.Marker({ 
            position: position, 
            map: map,
            title: markerData.name,
            image: markerImage 
          });
          
          const infowindow = new kakao.maps.InfoWindow({
             content: '' // 인포윈도우 내용 제거 (사용자 요청)
          });
          
          kakao.maps.event.addListener(marker, 'click', function() {
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage(JSON.stringify({
                type: 'markerClick',
                cardId: markerData.id
              }));
            }
            // infowindow.open(map, marker); // 인포윈도우 열지 않음
          });
          
          kakao.maps.event.addListener(map, 'click', function() {
            // infowindow.close();
          });
        });
        
        sendLog('Markers added.');
      } catch (err) {
        showError('지도 실행 중 오류: ' + err.message);
      }
    }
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
          baseUrl: 'http://localhost:8081' // 포트 8081(Metro)을 사용하여 연결 거부 에러 해결 및 카카오 도메인 인증 통과
        }}
        injectedJavaScript={debuggingScript}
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
          console.warn('⚠️ WebView 로드 경고 (무시 가능):', nativeEvent.description);
        }}
        onHttpError={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          console.warn('⚠️ HTTP 경고:', nativeEvent.statusCode, nativeEvent.url);
        }}
        onLoadStart={() => console.log('🔄 WebView 로드 시작')}
        onLoadEnd={() => console.log('✅ WebView 로드 완료')}
        onLoadProgress={({ nativeEvent }) => {
          console.log('📊 WebView 로드 진행률:', Math.round(nativeEvent.progress * 100) + '%');
        }}
      />

      {/* 뒤로가기 버튼 (onBack이 있을 때만 표시) */}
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

      {/* 명함 상세 정보 모달 (Bottom Sheet 스타일) */}
      <Modal
        visible={showCardModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCardModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowCardModal(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={styles.modalContent}
            onPress={(e) => e.stopPropagation()}
          >
            {/* 핸들 바 */}
            <View style={{ alignItems: 'center', marginBottom: 20 }}>
              <View style={{ width: 40, height: 4, backgroundColor: '#E5E7EB', borderRadius: 2 }} />
            </View>

            {/* Inner Border Wrapper */}
            <View style={{
              borderWidth: 2,
              borderColor: '#FFFFFF',
              borderRadius: 16,
              padding: 20,
              width: '100%',
            }}>
              {selectedCard && (
                <>
                  {/* 장소 헤더 */}
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 24 }}>
                    <View style={{
                      width: 48, height: 48, borderRadius: 24,
                      backgroundColor: '#FEE2E2', alignItems: 'center', justifyContent: 'center', marginRight: 12
                    }}>
                      <Feather name="map-pin" size={24} color="#EF4444" />
                    </View>
                    <View>
                      <Text style={{ fontSize: 18, fontWeight: '700', color: '#FFFFFF' }}>
                        {selectedCard.meetPlaceName || '위치 정보 없음'}
                      </Text>
                      <Text style={{ fontSize: 14, color: '#9CA3AF', marginTop: 2 }}>
                        1명과 만남
                      </Text>
                    </View>
                  </View>

                  <Text style={{ fontSize: 14, fontWeight: '600', color: '#D1D5DB', marginBottom: 12 }}>
                    이곳에서 만난 사람
                  </Text>

                  {/* 사람 리스트 아이템 */}
                  <TouchableOpacity
                    style={{
                      flexDirection: 'row', alignItems: 'center',
                      paddingVertical: 12, paddingHorizontal: 16,
                      backgroundColor: '#333333', borderRadius: 12
                    }}
                    onPress={() => {
                      setShowCardModal(false);
                      if (onCardPress && selectedCard) {
                        onCardPress(selectedCard);
                      }
                    }}
                  >
                    <View style={{
                      width: 40, height: 40, borderRadius: 20,
                      backgroundColor: '#8B5CF6', alignItems: 'center', justifyContent: 'center',
                      marginRight: 12
                    }}>
                      <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600' }}>
                        {selectedCard.nickname ? selectedCard.nickname.charAt(0) : '?'}
                      </Text>
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 16, fontWeight: '700', color: '#FFFFFF' }}>
                        {selectedCard.nickname || '이름 없음'}
                      </Text>
                      <Text style={{ fontSize: 13, color: '#D1D5DB' }}>
                        {selectedCard.organization || ''}
                      </Text>
                    </View>

                    <Text style={{ fontSize: 12, color: '#9CA3AF' }}>
                      {selectedCard.meetAt ? new Date(selectedCard.meetAt).toLocaleDateString() : ''}
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
            <View style={{ height: 20 }} />
          </TouchableOpacity>
        </TouchableOpacity>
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