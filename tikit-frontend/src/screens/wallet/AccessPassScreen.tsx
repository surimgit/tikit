import React from 'react';
import { View, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { accessPassScreenStyles as styles, CARD_WIDTH, CARD_HEIGHT } from '@/styles/screens/access/accessPassScreen.styles';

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

