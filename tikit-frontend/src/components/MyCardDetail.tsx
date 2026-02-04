import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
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

    return (
        <ScrollView style={[styles.container, { backgroundColor: design.bg }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <Text style={styles.backText}>←</Text>
                </TouchableOpacity>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity onPress={onEdit} style={styles.editButton}>
                        <Text style={styles.editText}>수정</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={onDelete} style={[styles.editButton, { backgroundColor: '#EF4444' }]}>
                        <Text style={styles.editText}>삭제</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.cardSection}>
                <Text style={styles.name}>{card?.nickname}</Text>
                <Text style={styles.position}>{card?.position}</Text>
                <Text style={styles.company}>{card?.organization}</Text>
            </View>

            <View style={styles.actions}>
                <TouchableOpacity style={styles.actionButton} onPress={onViewSharedWith}>
                    <Text style={styles.actionIcon}>👥</Text>
                    <Text style={styles.actionText}>공유됨</Text>
                    <Text style={styles.actionCount}>{sharedCount}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionButton} onPress={onViewTimeline}>
                    <Text style={styles.actionIcon}>📅</Text>
                    <Text style={styles.actionText}>변경 이력</Text>
                    <Text style={styles.actionCount}>{historyCount}</Text>
                </TouchableOpacity>
            </View>

            {onSetMainCard && (
                <TouchableOpacity
                    style={[styles.actionButton, { marginHorizontal: 20, marginBottom: 20 }]}
                    onPress={onSetMainCard}
                >
                    <Text style={styles.actionIcon}>{card?.isMainCard ? '⭐' : '☆'}</Text>
                    <Text style={styles.actionText}>
                        {card?.isMainCard ? '메인 명함 (설정됨)' : '메인 명함으로 설정'}
                    </Text>
                </TouchableOpacity>
            )}
        </ScrollView>
    );
}
