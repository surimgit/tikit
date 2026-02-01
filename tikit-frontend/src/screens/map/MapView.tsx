import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { WebView } from 'react-native-webview';
import { Feather } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { BusinessCard } from '@/types';

interface MapViewScreenProps {
  cards?: BusinessCard[];
  onCardPress?: (card: BusinessCard) => void;
  onBack?: () => void;
}

const MapViewScreen = ({ cards = [], onCardPress, onBack }: MapViewScreenProps) => {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [selectedCard, setSelectedCard] = useState<BusinessCard | null>(null);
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
    card.location && (card.location.lat || card.location.latitude)
  );

  // 지도에 표시할 마커 데이터 생성
  const markers = cardsWithLocation.map(card => ({
    id: card.id,
    lat: card.location?.lat || card.location?.latitude || 37.5665,
    lng: card.location?.lng || card.location?.longitude || 126.9780,
    name: card.name,
    company: card.company,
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
        const card = cardsWithLocation.find(c => c.id === data.cardId);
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
              key={card.id}
              style={styles.miniCard}
              onPress={() => {
                setSelectedCard(card);
                setShowCardModal(true);
              }}
            >
              <View style={styles.miniAvatar}>
                <Text style={styles.miniAvatarText}>{card.name.charAt(0)}</Text>
              </View>
              <View style={styles.miniCardInfo}>
                <Text style={styles.miniCardName}>{card.name}</Text>
                <Text style={styles.miniCardCompany}>{card.company}</Text>
                <View style={styles.miniCardLocationRow}>
                  <Feather name="map-pin" size={10} color="#9CA3AF" />
                  <Text style={styles.miniCardLocation}>{card.location?.address || '위치 정보 없음'}</Text>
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
                  <Text style={styles.cardName}>{selectedCard.name}</Text>
                  <Text style={styles.cardCompany}>{selectedCard.company}</Text>
                  <Text style={styles.cardPosition}>{selectedCard.position}</Text>
                  
                  <View style={styles.divider} />
                  
                  {selectedCard.email && (
                    <Text style={styles.cardDetail}>📧 {selectedCard.email}</Text>
                  )}
                  {selectedCard.phone && (
                    <Text style={styles.cardDetail}>📱 {selectedCard.phone}</Text>
                  )}
                  {selectedCard.location?.address && (
                    <Text style={styles.cardDetail}>
                      📍 {selectedCard.location.address}
                    </Text>
                  )}
                  {selectedCard.exchangedAt && (
                    <Text style={styles.cardDetail}>
                      🕐 교환일: {new Date(selectedCard.exchangedAt).toLocaleString('ko-KR')}
                    </Text>
                  )}
                  
                  {selectedCard.notes && (
                    <>
                      <View style={styles.divider} />
                      <Text style={styles.notesLabel}>메모</Text>
                      <Text style={styles.notesText}>{selectedCard.notes}</Text>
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

const styles = StyleSheet.create({
  container: { 
    flex: 1,
    backgroundColor: '#000000',
  },
  map: {
    flex: 1,
  },
  backButton: {
    position: 'absolute',
    top: 60,
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  listButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  listButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F1B24',
  },
  infoPanel: {
    position: 'absolute',
    bottom: 70,
    left: 0,
    right: 0,
    backgroundColor: '#2D2833',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    maxHeight: 200,
  },
  infoPanelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  infoPanelTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cardScroll: {
    flexDirection: 'row',
  },
  miniCard: {
    flexDirection: 'row',
    backgroundColor: '#3B3547',
    borderRadius: 12,
    padding: 12,
    marginRight: 12,
    width: 200,
  },
  miniAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  miniAvatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  miniCardInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  miniCardName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  miniCardCompany: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  miniCardLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  miniCardLocation: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#2D2833',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  closeButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#3B3547',
    borderRadius: 18,
  },
  closeButtonText: {
    fontSize: 20,
    color: '#FFFFFF',
  },
  cardInfo: {
    marginBottom: 20,
  },
  cardName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  cardCompany: {
    fontSize: 18,
    color: '#9CA3AF',
    marginBottom: 2,
  },
  cardPosition: {
    fontSize: 16,
    color: '#9CA3AF',
    marginBottom: 15,
  },
  divider: {
    height: 1,
    backgroundColor: '#3B3547',
    marginVertical: 15,
  },
  cardDetail: {
    fontSize: 14,
    color: '#D1D5DB',
    marginBottom: 8,
    lineHeight: 20,
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  notesText: {
    fontSize: 14,
    color: '#9CA3AF',
    lineHeight: 20,
  },
  viewDetailButton: {
    backgroundColor: '#7C3AED',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  viewDetailButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MapViewScreen;