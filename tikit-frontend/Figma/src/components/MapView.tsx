import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { BusinessCard } from '../types';

// react-native-maps fallback
let RNMapView: any = null;
let Marker: any = null;
try {
  const mapsModule = require('react-native-maps');
  RNMapView = mapsModule.default;
  Marker = mapsModule.Marker;
} catch (e) {
  // react-native-maps not available
}

interface MapViewComponentProps {
  cards: BusinessCard[];
  onSelectCard: (card: BusinessCard) => void;
  onBack: () => void;
  theme?: 'dark' | 'light' | 'otaku';
}

export function MapView({ cards, onSelectCard, onBack, theme = 'dark' }: MapViewComponentProps) {
  const cardsWithLocation = cards.filter(
    card => card.location && (card.location.lat || card.location.latitude)
  );

  const initialRegion = cardsWithLocation.length > 0
    ? {
        latitude: cardsWithLocation[0].location?.lat || cardsWithLocation[0].location?.latitude || 37.5665,
        longitude: cardsWithLocation[0].location?.lng || cardsWithLocation[0].location?.longitude || 126.9780,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }
    : {
        latitude: 37.5665,
        longitude: 126.9780,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>← 뒤로</Text>
        </TouchableOpacity>
        <Text style={styles.title}>명함 교환 위치</Text>
        <View style={{ width: 60 }} />
      </View>

      {RNMapView ? (
        <RNMapView style={styles.map} initialRegion={initialRegion}>
          {cardsWithLocation.map((card) => {
            const lat = card.location?.lat || card.location?.latitude;
            const lng = card.location?.lng || card.location?.longitude;

            if (!lat || !lng) return null;

            return (
              <Marker
                key={card.id}
                coordinate={{ latitude: lat, longitude: lng }}
                title={card.name}
                description={card.company}
                onPress={() => onSelectCard(card)}
              />
            );
          })}
        </RNMapView>
      ) : (
        <View style={[styles.map, { backgroundColor: '#1F2937', justifyContent: 'center', alignItems: 'center' }]}>
          <Text style={{ color: '#9CA3AF', fontSize: 16 }}>
            지도를 사용할 수 없습니다{'\n'}
            react-native-maps 설치 필요
          </Text>
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.infoText}>
          📍 {cardsWithLocation.length}개의 명함 위치
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111827' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#111827',
  },
  backButton: { padding: 8 },
  backText: { color: '#3B82F6', fontSize: 16, fontWeight: '600' },
  title: { fontSize: 18, fontWeight: 'bold', color: '#FFFFFF' },
  map: { flex: 1 },
  info: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  infoText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
