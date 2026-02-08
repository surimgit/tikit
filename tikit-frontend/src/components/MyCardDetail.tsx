import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, ImageBackground } from 'react-native';
import { getCardDesign } from '@/utils/cardDesign';
import { myCardDetailStyles } from '@/styles/shared/myCardDetail.styles';
import type { MyCardSummary } from '@/types/mycard';

const styles = myCardDetailStyles;

interface MyCardDetailProps {
    card: Partial<MyCardSummary> | null;
    onBack: () => void;
    onEdit: () => void;
    onDelete: () => void;
    onViewSharedWith: () => void;
    onViewTimeline: () => void;
    onSetMainCard?: () => void;
}

export function MyCardDetail({
    card,
    onBack,
    onEdit,
    onDelete,
    onViewSharedWith,
    onViewTimeline,
    onSetMainCard,
}: MyCardDetailProps) {
    if (!card) return null;

  const design = getCardDesign(card.designTemplate ?? card.cardType);
  // TODO: 서버에서 공유 횟수 API 추가 필요
  const sharedCount = 0; // 임시로 0으로 설정
  const historyCount = 0; // 임시로 0으로 설정

  const renderContent = () => (
      <>
        <View style={styles.header}>
            <TouchableOpacity onPress={onBack} style={styles.headerButton}>
                <Text style={{ color: 'white', fontSize: 24 }}>←</Text>
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity onPress={onEdit} style={styles.editButton}>
                    <Text style={styles.editButtonText}>수정</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={onDelete} style={[styles.editButton, { backgroundColor: '#EF4444' }]}>
                    <Text style={styles.editButtonText}>삭제</Text>
                </TouchableOpacity>
            </View>
        </View>

        <View style={styles.cardInfo}>
            <Text style={styles.cardName}>{card?.nickname}</Text>
            <Text style={styles.cardPosition}>{card?.position}</Text>
            <Text style={styles.cardCompany}>{card?.organization}</Text>
        </View>

        <View style={styles.statsSection}>
            <TouchableOpacity style={styles.statBox} onPress={onViewSharedWith}>
                <Text style={{ fontSize: 24, marginBottom: 4 }}>👥</Text>
                <Text style={styles.statLabel}>공유됨</Text>
                <Text style={styles.statNumber}>{sharedCount}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.statBox} onPress={onViewTimeline}>
                <Text style={{ fontSize: 24, marginBottom: 4 }}>📅</Text>
                <Text style={styles.statLabel}>변경 이력</Text>
                <Text style={styles.statNumber}>{historyCount}</Text>
            </TouchableOpacity>
        </View>

        {onSetMainCard && (
            <TouchableOpacity
                style={[styles.statBox, { marginHorizontal: 20, marginBottom: 20, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center' }]}
                onPress={onSetMainCard}
            >
                <Text style={{ fontSize: 24 }}>{card?.isMainCard ? '⭐' : '☆'}</Text>
                <Text style={styles.statLabel}>
                    {card?.isMainCard ? '메인 명함 (설정됨)' : '메인 명함으로 설정'}
                </Text>
            </TouchableOpacity>
        )}
      </>
  );

  if (card.profileImageUrl) {
      return (
        <ImageBackground
            source={{ uri: card.profileImageUrl }}
            style={styles.container}
            resizeMode="cover"
        >
            <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}>
                <ScrollView style={{ flex: 1, backgroundColor: 'transparent' }}>
                    {renderContent()}
                </ScrollView>
            </View>
        </ImageBackground>
      );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: design.bg }]}>
        {renderContent()}
    </ScrollView>
  );
}
