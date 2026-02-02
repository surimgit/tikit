import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, StyleSheet } from 'react-native';
import { fetchMyCardDetail, updateMyCard, deleteMyCard } from '@/services/mycard';
import type { MyCardDetailResponse, MyCardPatchRequest } from '@/types/mycard';
import { isSuccess } from '@/utils/http';

interface CardDetailPageProps {
  accessToken: string | null;
  cardId: number;
  onBack: () => void;
  onDeleted?: () => void;
  onUpdated?: () => void;
}

export function CardDetailPage({ accessToken, cardId, onBack, onDeleted, onUpdated }: CardDetailPageProps) {
  const [card, setCard] = useState<MyCardDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<MyCardPatchRequest>({});

  useEffect(() => {
    loadCardDetail();
  }, [cardId]);

  const loadCardDetail = async () => {
    if (!accessToken) {
      console.warn('CardDetailPage: accessToken 없음');
      setLoading(false);
      return;
    }

    try {
      console.log(`명함 상세 조회 시작: ${cardId}`);
      const result = await fetchMyCardDetail(accessToken, cardId);
      
      if (isSuccess(result)) {
        setCard(result.data);
        setEditForm({
          nickname: result.data.nickname,
          cardEmail: result.data.cardEmail,
          personPhone: result.data.personPhone,
          companyPhone: result.data.companyPhone,
          faxNum: result.data.faxNum,
          position: result.data.position,
          organization: result.data.organization,
          address: result.data.address,
          webUrl: result.data.webUrl,
          introduction: result.data.introduction,
          designTemplate: result.data.designTemplate,
          isPublic: result.data.isPublic,
        });
        console.log('명함 상세 조회 완료');
      } else {
        console.warn('명함 상세 조회 실패:', result.message);
      }
    } catch (error) {
      console.error('명함 상세 조회 오류:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!accessToken || !card) {
      console.warn('accessToken 또는 card 없음');
      return;
    }

    try {
      console.log(`명함 수정 시작: ${cardId}`);
      const result = await updateMyCard(accessToken, cardId, editForm);
      
      if (result.success) {
        console.log('명함 수정 완료');
        setEditing(false);
        loadCardDetail();
        onUpdated?.();
      } else {
        console.warn('명함 수정 실패:', result.message);
      }
    } catch (error) {
      console.error('명함 수정 오류:', error);
    }
  };

  const handleDelete = async () => {
    if (!accessToken) {
      console.warn('accessToken 없음');
      return;
    }

    try {
      console.log(`명함 삭제 시작: ${cardId}`);
      const result = await deleteMyCard(accessToken, cardId);
      
      if (result.success) {
        console.log('명함 삭제 완료');
        onDeleted?.();
        onBack();
      } else {
        console.warn('명함 삭제 실패:', result.message);
      }
    } catch (error) {
      console.error('명함 삭제 오류:', error);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: '#111827', justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={{ color: '#9CA3AF', marginTop: 12 }}>명함 불러오는 중...</Text>
      </View>
    );
  }

  if (!card) {
    return (
      <View style={[styles.container, { backgroundColor: '#111827', justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: '#9CA3AF' }}>명함을 찾을 수 없습니다</Text>
        <TouchableOpacity onPress={onBack} style={{ marginTop: 16, padding: 12, backgroundColor: '#3B82F6', borderRadius: 8 }}>
          <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>← 뒤로</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: '#111827' }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>← 뒤로</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: '#FFFFFF' }]}>명함 상세</Text>
        <TouchableOpacity onPress={() => setEditing(!editing)} style={styles.backButton}>
          <Text style={[styles.backText, { color: editing ? '#10B981' : '#3B82F6' }]}>
            {editing ? '취소' : '수정'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <View style={[styles.card, { backgroundColor: '#1F2937' }]}>
          {editing ? (
            <>
              <Text style={styles.label}>이름</Text>
              <TextInput
                style={styles.input}
                value={editForm.nickname}
                onChangeText={(text) => setEditForm({ ...editForm, nickname: text })}
                placeholder="이름"
                placeholderTextColor="#6B7280"
              />

              <Text style={styles.label}>이메일</Text>
              <TextInput
                style={styles.input}
                value={editForm.cardEmail}
                onChangeText={(text) => setEditForm({ ...editForm, cardEmail: text })}
                placeholder="이메일"
                placeholderTextColor="#6B7280"
                keyboardType="email-address"
              />

              <Text style={styles.label}>개인 전화</Text>
              <TextInput
                style={styles.input}
                value={editForm.personPhone}
                onChangeText={(text) => setEditForm({ ...editForm, personPhone: text })}
                placeholder="개인 전화"
                placeholderTextColor="#6B7280"
                keyboardType="phone-pad"
              />

              <Text style={styles.label}>회사 전화</Text>
              <TextInput
                style={styles.input}
                value={editForm.companyPhone}
                onChangeText={(text) => setEditForm({ ...editForm, companyPhone: text })}
                placeholder="회사 전화"
                placeholderTextColor="#6B7280"
                keyboardType="phone-pad"
              />

              <Text style={styles.label}>팩스</Text>
              <TextInput
                style={styles.input}
                value={editForm.faxNum}
                onChangeText={(text) => setEditForm({ ...editForm, faxNum: text })}
                placeholder="팩스"
                placeholderTextColor="#6B7280"
              />

              <Text style={styles.label}>직위</Text>
              <TextInput
                style={styles.input}
                value={editForm.position}
                onChangeText={(text) => setEditForm({ ...editForm, position: text })}
                placeholder="직위"
                placeholderTextColor="#6B7280"
              />

              <Text style={styles.label}>조직/부서</Text>
              <TextInput
                style={styles.input}
                value={editForm.organization}
                onChangeText={(text) => setEditForm({ ...editForm, organization: text })}
                placeholder="조직/부서"
                placeholderTextColor="#6B7280"
              />

              <Text style={styles.label}>주소</Text>
              <TextInput
                style={styles.input}
                value={editForm.address}
                onChangeText={(text) => setEditForm({ ...editForm, address: text })}
                placeholder="주소"
                placeholderTextColor="#6B7280"
              />

              <Text style={styles.label}>웹사이트</Text>
              <TextInput
                style={styles.input}
                value={editForm.webUrl}
                onChangeText={(text) => setEditForm({ ...editForm, webUrl: text })}
                placeholder="웹사이트"
                placeholderTextColor="#6B7280"
                keyboardType="url"
              />

              <Text style={styles.label}>소개</Text>
              <TextInput
                style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
                value={editForm.introduction}
                onChangeText={(text) => setEditForm({ ...editForm, introduction: text })}
                placeholder="소개"
                placeholderTextColor="#6B7280"
                multiline
              />

              <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
                <TouchableOpacity
                  style={{ flex: 1, padding: 16, backgroundColor: '#10B981', borderRadius: 8, alignItems: 'center' }}
                  onPress={handleSave}
                >
                  <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600' }}>💾 저장</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{ flex: 1, padding: 16, backgroundColor: '#6B7280', borderRadius: 8, alignItems: 'center' }}
                  onPress={() => setEditing(false)}
                >
                  <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600' }}>취소</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                <Text style={[styles.name, { color: '#FFFFFF' }]}>{card.nickname || '이름 없음'}</Text>
                {card.isMainCard && (
                  <View style={{ marginLeft: 12, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: '#3B82F6', borderRadius: 6 }}>
                    <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: 'bold' }}>⭐ 대표</Text>
                  </View>
                )}
                {card.isPublic && (
                  <View style={{ marginLeft: 8, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: '#10B981', borderRadius: 6 }}>
                    <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: 'bold' }}>공개</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.position, { color: '#D1D5DB' }]}>{card.position || '-'}</Text>
              <Text style={[styles.company, { color: '#9CA3AF' }]}>{card.organization || '-'}</Text>
              
              {card.cardEmail && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoIcon}>📧</Text>
                  <Text style={[styles.infoText, { color: '#D1D5DB' }]}>{card.cardEmail}</Text>
                </View>
              )}
              
              {card.personPhone && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoIcon}>📱</Text>
                  <Text style={[styles.infoText, { color: '#D1D5DB' }]}>{card.personPhone}</Text>
                </View>
              )}

              {card.companyPhone && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoIcon}>☎️</Text>
                  <Text style={[styles.infoText, { color: '#D1D5DB' }]}>{card.companyPhone}</Text>
                </View>
              )}

              {card.faxNum && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoIcon}>📠</Text>
                  <Text style={[styles.infoText, { color: '#D1D5DB' }]}>{card.faxNum}</Text>
                </View>
              )}
              
              {card.address && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoIcon}>📍</Text>
                  <Text style={[styles.infoText, { color: '#D1D5DB' }]}>{card.address}</Text>
                </View>
              )}

              {card.webUrl && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoIcon}>🌐</Text>
                  <Text style={[styles.infoText, { color: '#3B82F6' }]}>{card.webUrl}</Text>
                </View>
              )}

              {card.introduction && (
                <View style={[styles.infoRow, { flexDirection: 'column', alignItems: 'flex-start' }]}>
                  <Text style={[styles.infoIcon, { marginBottom: 8 }]}>📝 소개</Text>
                  <Text style={[styles.infoText, { color: '#D1D5DB' }]}>{card.introduction}</Text>
                </View>
              )}

              <View style={{ marginTop: 24, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#374151' }}>
                <TouchableOpacity
                  style={{ padding: 16, backgroundColor: '#EF4444', borderRadius: 8, alignItems: 'center' }}
                  onPress={handleDelete}
                >
                  <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600' }}>🗑️ 명함 삭제</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
  },
  backButton: { padding: 8 },
  backText: { color: '#3B82F6', fontSize: 16, fontWeight: '600' },
  title: { fontSize: 18, fontWeight: 'bold' },
  content: { flex: 1, padding: 20 },
  card: { borderRadius: 16, padding: 24, gap: 12 },
  name: { fontSize: 28, fontWeight: 'bold' },
  position: { fontSize: 18, marginTop: 4 },
  company: { fontSize: 16 },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#374151',
  },
  infoIcon: { fontSize: 20 },
  infoText: { fontSize: 16, flex: 1 },
  label: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#111827',
    color: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#374151',
    fontSize: 16,
  },
});
