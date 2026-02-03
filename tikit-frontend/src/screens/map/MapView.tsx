import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { WebView } from 'react-native-webview';
import { Feather } from '@expo/vector-icons';
import * as Location from 'expo-location';
import type { WalletCardSummary } from '@/types/wallet';
import { mapViewStyles as styles } from '@/styles/mapView.styles';

interface MapViewScreenProps {
  cards?: WalletCardSummary[];
  onCardPress?: (card: WalletCardSummary) => void;
  onBack?: () => void;
}

const MapViewScreen = ({ cards = [], onCardPress, onBack }: MapViewScreenProps) => {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [selectedCard, setSelectedCard] = useState<WalletCardSummary | null>(null);
  const [showCardModal, setShowCardModal] = useState(false);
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

  // 카카오맵을 표시할 HTML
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
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    function sendLog(msg) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'log', message: msg }));
      }
    }

    sendLog('HTML 로드됨');

    // 카카오 SDK 로드
    const script = document.createElement('script');
    script.src = 'https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_JS_KEY}';
    script.onload = function() {
      sendLog('카카오 SDK 스크립트 로드됨');

      try {
        if (window.kakao && window.kakao.maps) {
          sendLog('kakao.maps 객체 확인됨');

          // 카카오 맵 API가 완전히 로드될 때까지 대기
          kakao.maps.load(function() {
            sendLog('카카오 Maps API 초기화 완료');

            // 디버깅: kakao.maps 객체 확인
            sendLog('kakao.maps 타입: ' + typeof kakao.maps);
            sendLog('kakao.maps.LatLng 타입: ' + typeof kakao.maps.LatLng);
            sendLog('kakao.maps.Map 타입: ' + typeof kakao.maps.Map);

            const container = document.getElementById('map');
            sendLog('container 엘리먼트: ' + (container ? 'OK' : 'NULL'));

            const options = {
              center: new kakao.maps.LatLng(${centerLat}, ${centerLng}),
              level: 3
            };
            sendLog('옵션 생성 완료');

            const map = new kakao.maps.Map(container, options);
            sendLog('지도 생성 완료!');

            // 마커 추가
            const markers = ${JSON.stringify(markers)};
            sendLog('마커 데이터: ' + markers.length + '개');

            markers.forEach(function(markerData) {
              const position = new kakao.maps.LatLng(markerData.lat, markerData.lng);
              const marker = new kakao.maps.Marker({ position: position });
              marker.setMap(map);
            });

            sendLog('✅ 마커 ' + markers.length + '개 추가 완료!');
          });
        } else {
          sendLog('ERROR: kakao.maps 없음');
        }
      } catch (error) {
        sendLog('ERROR: ' + error.message);
      }
    };
    script.onerror = function() {
      sendLog('ERROR: 카카오 SDK 로드 실패');
    };
    document.head.appendChild(script);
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

  return (
    <View style={styles.container}>
      {/* WebView 지도 */}
      <WebView
        ref={webViewRef}
        originWhitelist={['*']}
        source={{
          html: mapHtml,
          baseUrl: 'http://localhost:8081'
        }}
        style={styles.map}
        onMessage={handleWebViewMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        onError={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          console.warn('WebView error: ', nativeEvent);
        }}
        onLoadStart={() => console.log('WebView load started')}
        onLoadEnd={() => console.log('WebView load ended')}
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
        onPress={() => {
          // 목록 보기
        }}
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
    </View>
  );
};
export default MapViewScreen;