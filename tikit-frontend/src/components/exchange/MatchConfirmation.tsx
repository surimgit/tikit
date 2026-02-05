import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import type { MyCardSummary } from '@/types/mycard';
import { matchConfirmationStyles as styles } from '@/styles/components/exchange/matchConfirmation.styles';

interface MatchConfirmationProps {
  matchedCards: MyCardSummary[]; // 여러 명 지원
  onConfirm: (selectedCard: MyCardSummary) => void;
  onReject: () => void;
}

export function MatchConfirmation({ matchedCards, onConfirm, onReject }: MatchConfirmationProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (!matchedCards || matchedCards.length === 0) return null;

  const selectedCard = matchedCards[selectedIndex];

  return (
    <Modal visible={true} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          {/* 헤더 */}
          <Text style={styles.title}>주변에서 {matchedCards.length}명 발견!</Text>
          <Text style={styles.subtitle}>교환할 분을 선택해주세요</Text>

          {/* 사용자 목록 */}
          <ScrollView style={styles.userList} showsVerticalScrollIndicator={false}>
            {matchedCards.map((card, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.userItem,
                  selectedIndex === index && styles.selectedUserItem,
                ]}
                onPress={() => setSelectedIndex(index)}
              >
                {/* 프로필 원형 */}
                <View style={styles.profileCircle}>
                  <Text style={styles.profileInitial}>{(card.nickname || 'N').charAt(0)}</Text>
                </View>

                {/* 사용자 정보 */}
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{card.nickname || '이름 없음'}</Text>
                  <Text style={styles.userPosition}>{card.position}</Text>
                  <Text style={styles.userCompany}>{card.organization}</Text>
                </View>

                {/* 체크 아이콘 */}
                {selectedIndex === index && (
                  <View style={styles.checkIcon}>
                    <Feather name="check" size={20} color="#8B5CF6" />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* 연락처 정보 */}
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>선택된 명함 정보</Text>
            <View style={styles.contactRow}>
              <Feather name="mail" size={16} color="#9CA3AF" />
              <Text style={styles.contactText}>{selectedCard.cardEmail || 'dahye@innovationlabs.com'}</Text>
            </View>
            <View style={styles.contactRow}>
              <Feather name="phone" size={16} color="#9CA3AF" />
              <Text style={styles.contactText}>{selectedCard.personPhone || '010-7890-1234'}</Text>
            </View>
          </View>

          {/* 버튼 */}
          <View style={styles.buttons}>
            <TouchableOpacity style={styles.cancelButton} onPress={onReject}>
              <Feather name="x" size={18} color="#9CA3AF" />
              <Text style={styles.cancelText}>취소</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.confirmButton} onPress={() => onConfirm(selectedCard)}>
              <LinearGradient
                colors={['#8B5CF6', '#A855F7']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradientButton}
              >
                <Feather name="check" size={20} color="white" />
                <Text style={styles.confirmText}>교환하기</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

