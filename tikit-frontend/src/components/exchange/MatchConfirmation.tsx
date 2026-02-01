import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { BusinessCard } from '@/types';

interface MatchConfirmationProps {
  matchedCards: BusinessCard[]; // 여러 명 지원
  onConfirm: (selectedCard: BusinessCard) => void;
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
                  <Text style={styles.profileInitial}>{card.name.charAt(0)}</Text>
                </View>

                {/* 사용자 정보 */}
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{card.name}</Text>
                  <Text style={styles.userPosition}>{card.position}</Text>
                  <Text style={styles.userCompany}>{card.company}</Text>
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
              <Text style={styles.contactText}>{selectedCard.email || 'dahye@innovationlabs.com'}</Text>
            </View>
            <View style={styles.contactRow}>
              <Feather name="phone" size={16} color="#9CA3AF" />
              <Text style={styles.contactText}>{selectedCard.phone || '010-7890-1234'}</Text>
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

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheet: {
    backgroundColor: '#1F2937',
    borderRadius: 24,
    padding: 24,
    width: '90%',
    maxWidth: 400,
    maxHeight: '80%',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 20,
    textAlign: 'center',
  },
  userList: {
    maxHeight: 280,
    marginBottom: 20,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    backgroundColor: 'rgba(55, 65, 81, 0.4)',
  },
  selectedUserItem: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    borderWidth: 2,
    borderColor: '#8B5CF6',
  },
  profileCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  profileInitial: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  userPosition: {
    fontSize: 14,
    color: '#D1D5DB',
    marginBottom: 2,
  },
  userCompany: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  checkIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contactInfo: {
    backgroundColor: 'rgba(55, 65, 81, 0.4)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  contactLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  contactText: {
    fontSize: 14,
    color: '#E5E7EB',
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#374151',
    backgroundColor: 'transparent',
  },
  cancelText: {
    color: '#9CA3AF',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  gradientButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
  },
  confirmText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

