import React, { useEffect, useState } from 'react';
import { View, Text, Modal, TouchableOpacity, TextInput, ScrollView, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { revokeAdminPass } from '@/services/adminpass';
import { isSuccess } from '@/utils/http';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface RevokePassModalProps {
    visible: boolean;
    onClose: () => void;
    targetUserName: string;
    accessToken: string;
    targetCardId?: number;
}

export function RevokePassModal({ visible, onClose, targetUserName, accessToken, targetCardId }: RevokePassModalProps) {
    const [loading, setLoading] = useState(false);
    const [passId, setPassId] = useState('');
    const [reason, setReason] = useState('');

    useEffect(() => {
        const loadStoredPassId = async () => {
            if (!visible || !targetCardId) return;
            try {
                const stored = await AsyncStorage.getItem(`PASS_ID_BY_CARD_${targetCardId}`);
                if (stored) {
                    setPassId(stored);
                }
            } catch (e) {
                console.warn('[RevokePassModal] Failed to load stored passId', e);
            }
        };
        loadStoredPassId();
    }, [visible, targetCardId]);

    const handleRevoke = async () => {
        if (!passId) {
            Toast.show({
                type: 'error',
                text1: 'passId 입력',
                text2: '회수할 출입증 ID를 입력해주세요.',
            });
            return;
        }

        try {
            setLoading(true);
            const response = await revokeAdminPass(accessToken, Number(passId), { reason: reason || '관리자 회수' });
            if (isSuccess(response)) {
                Toast.show({
                    type: 'success',
                    text1: '회수 완료',
                    text2: `${targetUserName}님의 출입증이 회수되었습니다.`,
                });
                if (targetCardId) {
                    await AsyncStorage.removeItem(`PASS_ID_BY_CARD_${targetCardId}`);
                }
                onClose();
            } else {
                Toast.show({
                    type: 'error',
                    text1: '회수 실패',
                    text2: response.message || '회수 중 문제가 발생했습니다.',
                });
            }
        } catch (e: any) {
            console.error('Revoke pass error', e);
            Toast.show({
                type: 'error',
                text1: '오류',
                text2: '회수 중 문제가 발생했습니다.',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal visible={visible} transparent animationType="slide">
            <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }}>
                <View style={{
                    backgroundColor: '#1F2937',
                    borderTopLeftRadius: 20,
                    borderTopRightRadius: 20,
                    padding: 24,
                    maxHeight: '85%'
                }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#fff' }}>출입증 회수</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Feather name="x" size={24} color="#9CA3AF" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
                        <View style={{ marginBottom: 20 }}>
                            <Text style={{ color: '#9CA3AF', marginBottom: 8, fontSize: 14 }}>대상 사용자</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Feather name="user" size={18} color="#fff" style={{ marginRight: 8 }} />
                                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600' }}>{targetUserName}</Text>
                            </View>
                        </View>

                        <View style={{ marginBottom: 20 }}>
                            <Text style={{ color: '#9CA3AF', marginBottom: 8, fontSize: 14 }}>출입증 ID</Text>
                            <TextInput
                                style={{
                                    backgroundColor: '#111827',
                                    color: '#fff',
                                    padding: 12,
                                    borderRadius: 8,
                                    fontSize: 16
                                }}
                                keyboardType="numeric"
                                placeholder="passId 입력"
                                placeholderTextColor="#6B7280"
                                value={passId}
                                onChangeText={setPassId}
                            />
                        </View>

                        <View style={{ marginBottom: 20 }}>
                            <Text style={{ color: '#9CA3AF', marginBottom: 8, fontSize: 14 }}>회수 사유</Text>
                            <TextInput
                                style={{
                                    backgroundColor: '#374151',
                                    color: '#fff',
                                    padding: 12,
                                    borderRadius: 8,
                                    height: 80,
                                    textAlignVertical: 'top'
                                }}
                                multiline
                                placeholder="회수 사유를 입력해주세요 (선택)"
                                placeholderTextColor="#6B7280"
                                value={reason}
                                onChangeText={setReason}
                            />
                        </View>

                        <TouchableOpacity
                            style={{
                                backgroundColor: '#EF4444',
                                paddingVertical: 16,
                                borderRadius: 12,
                                alignItems: 'center',
                                marginTop: 10,
                                opacity: loading ? 0.7 : 1
                            }}
                            onPress={handleRevoke}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={{ color: '#fff', fontSize: 18, fontWeight: 'bold' }}>출입증 회수</Text>
                            )}
                        </TouchableOpacity>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}
