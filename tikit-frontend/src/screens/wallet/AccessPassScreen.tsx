import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.85;
const CARD_HEIGHT = CARD_WIDTH * 1.58;

interface AccessPassScreenProps {
  name: string;
  company?: string;
  position?: string;
}

export function AccessPassScreen({ name, company = '회사 없음', position = '직책 없음' }: AccessPassScreenProps) {
  return (
    <View style={styles.container}>
      {/* 상단 안내 문구 */}
      <View style={styles.guideContainer}>
        <View style={styles.guideLine} />
        <Text style={styles.guideText}>위로 올려서 태그하기</Text>
      </View>

      {/* 출입증 카드 */}
      <View style={styles.cardWrapper}>
        <LinearGradient
          colors={['#E5E7EB', '#D1D5DB', '#9CA3AF']} // 은색 그라데이션
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.cardGradient}
        >
          {/* 상단: 프로필 & 로고 */}
          <View style={styles.header}>
            <View style={styles.profileCircle}>
              <Feather name="user" size={48} color="#374151" />
            </View>
            <View style={styles.logoBox}>
              <Text style={styles.logoTitle}>TIKIT</Text>
              <Text style={styles.logoSub}>Access Pass</Text>
            </View>
          </View>

          {/* 중단: 이름 & 출입증 */}
          <View style={styles.body}>
            <Text style={styles.nameText}>{name}</Text>
            <Text style={styles.subtitle}>출입증</Text>
          </View>

          {/* 하단: 회사 정보 */}
          <View style={styles.footer}>
            <View style={styles.companyRow}>
              <Feather name="briefcase" size={20} color="#374151" />
              <Text style={styles.companyText}>{company}</Text>
            </View>
            <Text style={styles.positionText}>{position}</Text>
          </View>

          {/* 디자인 데코레이션 바 */}
          <View style={styles.decoBar} />
        </LinearGradient>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  guideContainer: {
    alignItems: 'center',
    marginBottom: 20,
    gap: 6,
  },
  guideLine: {
    width: 2,
    height: 16,
    backgroundColor: '#9CA3AF',
    borderRadius: 1,
  },
  guideText: {
    color: '#E5E7EB',
    fontSize: 14,
    fontWeight: '500',
  },
  cardWrapper: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    // 그림자 효과 (은색 톤)
    shadowColor: '#9CA3AF',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 12,
  },
  cardGradient: {
    flex: 1,
    borderRadius: 32, // 더 둥글게
    padding: 28,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  profileCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: 'rgba(55, 65, 81, 0.3)', // 반투명 테두리
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBox: {
    alignItems: 'flex-end',
  },
  logoTitle: {
    color: '#1F2937',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 1,
  },
  logoSub: {
    color: '#6B7280',
    fontSize: 11,
  },
  body: {
    marginTop: 20,
  },
  nameText: {
    fontSize: 42, // 이름 엄청 크게!
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 18,
    color: '#4B5563',
  },
  footer: {
    marginBottom: 30,
  },
  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  companyText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  positionText: {
    fontSize: 17,
    color: '#4B5563',
    paddingLeft: 30, // 아이콘 너비만큼 들여쓰기
  },
  decoBar: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    width: 50,
    height: 4,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 2,
  },
});