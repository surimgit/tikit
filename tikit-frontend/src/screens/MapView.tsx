import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import { BusinessCard } from '@/types/legacy';

interface MapViewScreenProps {
  cards?: BusinessCard[];
  onCardPress?: (card: BusinessCard) => void;
}

const MapViewScreen = ({ cards = [], onCardPress }: MapViewScreenProps) => {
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
          return;
        }
        let location = await Location.getCurrentPositionAsync({});
        setLocation(location);
      } catch (error) {
        console.error(error);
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

  // 카카오맵을 표시할 HTML
  const mapHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
      <style>
        body, html { margin: 0; padding: 0; width: 100%; height: 100%; }
        #map { width: 100%; height: 100%; }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script type="text/javascript" src="https://dapi.kakao.com/v2/maps/sdk.js?appkey=YOUR_KAKAO_JS_KEY"></script>
      <script>
        // 카카오맵 없이 간단한 지도 대체
        const mapDiv = document.getElementById('map');
        mapDiv.style.backgroundColor = '#E3F2FD';
        mapDiv.style.position = 'relative';
        mapDiv.style.overflow = 'hidden';
        
        // 중심 표시
        const center = document.createElement('div');
        center.innerHTML = '🗺️<br>지도 영역<br><small>실제 빌드시 카카오맵 표시</small>';
        center.style.position = 'absolute';
        center.style.top = '50%';
        center.style.left = '50%';
        center.style.transform = 'translate(-50%, -50%)';
        center.style.textAlign = 'center';
        center.style.fontSize = '18px';
        center.style.color = '#1976D2';
        center.style.padding = '20px';
        center.style.backgroundColor = 'white';
        center.style.borderRadius = '15px';
        center.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
        mapDiv.appendChild(center);
        
        // 마커 표시 (명함 위치)
        const markers = ${JSON.stringify(markers)};
        markers.forEach((marker, index) => {
          const markerDiv = document.createElement('div');
          markerDiv.innerHTML = '📇';
          markerDiv.style.position = 'absolute';
          markerDiv.style.fontSize = '32px';
          markerDiv.style.cursor = 'pointer';
          markerDiv.style.left = (20 + (index * 60)) + '%';
          markerDiv.style.top = (30 + (index % 3) * 20) + '%';
          markerDiv.onclick = () => {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'markerClick',
              cardId: marker.id
            }));
          };
          mapDiv.appendChild(markerDiv);
        });
      </script>
    </body>
    </html>
  `;

  // WebView에서 메시지 받기
  const handleWebViewMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'markerClick') {
        const card = cardsWithLocation.find(c => c.id === data.cardId);
        if (card) {
          setSelectedCard(card);
          setShowCardModal(true);
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <View style={styles.container}>
      {/* WebView 지도 */}
      <WebView
        ref={webViewRef}
        source={{ html: mapHtml }}
        style={styles.map}
        onMessage={handleWebViewMessage}
        javaScriptEnabled={true}
      />

      {/* 명함 목록 버튼 */}
      <TouchableOpacity 
        style={styles.listButton}
        onPress={() => {
          // 목록 보기
        }}
      >
        <Text style={styles.listButtonText}>📋 목록보기 ({cardsWithLocation.length})</Text>
      </TouchableOpacity>

      {/* 하단 정보 패널 */}
      <View style={styles.infoPanel}>
        <Text style={styles.infoPanelTitle}>
          📍 명함 교환 장소 {cardsWithLocation.length}곳
        </Text>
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
              <Text style={styles.miniCardName}>{card.name}</Text>
              <Text style={styles.miniCardCompany}>{card.company}</Text>
              <Text style={styles.miniCardLocation}>{card.location?.address}</Text>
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
    backgroundColor: '#f5f5f5',
  },
  map: {
    flex: 1,
  },
  listButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: 'white',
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
    color: '#333',
  },
  infoPanel: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    paddingBottom: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    maxHeight: 180,
  },
  infoPanelTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  cardScroll: {
    flexDirection: 'row',
  },
  miniCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 12,
    marginRight: 10,
    width: 140,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  miniCardName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  miniCardCompany: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  miniCardLocation: {
    fontSize: 11,
    color: '#999',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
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
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 16,
  },
  closeButtonText: {
    fontSize: 20,
    color: '#666',
  },
  cardInfo: {
    marginBottom: 20,
  },
  cardName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  cardCompany: {
    fontSize: 18,
    color: '#666',
    marginBottom: 2,
  },
  cardPosition: {
    fontSize: 16,
    color: '#888',
    marginBottom: 15,
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 15,
  },
  cardDetail: {
    fontSize: 14,
    color: '#555',
    marginBottom: 8,
    lineHeight: 20,
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  notesText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  viewDetailButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  viewDetailButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MapViewScreen;