import React, { useState, useEffect } from 'react';
import { View, Text, Modal, TouchableOpacity, TextInput, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { getMyDevices } from '@/services/device';
import { issueAdminPass } from '@/services/adminpass';
import { isSuccess } from '@/utils/http';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
interface IssuePassModalProps {
    visible: boolean;
    onClose: () => void;
    targetUserName: string;
    targetUserId?: number; // 없을 수 있음 (데모용 수동 입력)
    targetCardId: number;
    accessToken: string;
}

export function IssuePassModal({ visible, onClose, targetUserName, targetUserId, targetCardId, accessToken }: IssuePassModalProps) {
    const [loading, setLoading] = useState(false);
    const [devices, setDevices] = useState<{ deviceId: number; name: string; locationName: string }[]>([]);
    const [selectedDeviceId, setSelectedDeviceId] = useState<number | null>(null);

    // Form States
    const [durationHours, setDurationHours] = useState<number>(4); // Default 4 hours
    const [reason, setReason] = useState('');

    // Fetch Mock Devices on visible
    useEffect(() => {
        if (visible && accessToken) {
            loadDevices();
            // targetUserId is provided by caller when available
        }
    }, [visible, accessToken, targetUserId]);

    const loadDevices = async () => {
        try {
            const response = await getMyDevices(accessToken);
            if (response.success && response.data) {
                const items = Array.isArray((response.data as any)) ? (response.data as any) : (response.data as any).items;
                const list = Array.isArray(items) ? items : [];
                const normalized = list.map((data: any) => ({
                    deviceId: data.deviceId,
                    name: data.name,
                    locationName: data.locationName ?? '',
                }));
                setDevices(normalized);
                if (normalized.length > 0) {
                    setSelectedDeviceId(normalized[0].deviceId);
                }
            }
        } catch (e) {
            console.error('Failed to load mock devices', e);
        }
    };

    const handleIssue = async () => {
        if (!selectedDeviceId) {
            Toast.show({
                type: 'error',
                text1: '장비 선택',
                text2: '출입 권한을 부여할 장비를 선택해주세요.',
            });
            return;
        }
        if (!targetUserId) {
            Toast.show({
                type: 'error',
                text1: 'ID 입력',
                text2: '대상 사용자 ID를 가져오지 못했습니다.',
            });
            return;
        }

        try {
            setLoading(true);
            // Calculate start/end time
            const now = new Date();
            const end = new Date(now.getTime() + durationHours * 60 * 60 * 1000);

            const payload = {
                targetUserId,
                targetCardId: targetCardId,
                deviceId: selectedDeviceId,
                startAt: now.toISOString(),
                endAt: end.toISOString(),
                reason: reason || '임시 출입 권한 부여',
            };

            const response = await issueAdminPass(accessToken, payload);
            if (isSuccess(response)) {
                const passId = response.data.passId;
                if (passId && targetCardId) {
                    await AsyncStorage.setItem(`PASS_ID_BY_CARD_${targetCardId}`, String(passId));
                }
                Toast.show({
                    type: 'success',
                    text1: '발급 성공',
                    text2: `${targetUserName}님에게 출입증이 발급되었습니다. (passId: ${response.data.passId})`,
                });
                onClose();
            } else {
                Toast.show({
                    type: 'error',
                    text1: '발급 실패',
                    text2: response.message || '발급 중 문제가 발생했습니다.',
                });
            }

        } catch (e: any) {
            console.error('Issue pass error', e);
            Toast.show({
                type: 'error',
                text1: '오류',
                text2: '발급 중 문제가 발생했습니다.',
            });
        } finally {
            setLoading(false);
        }
    };

    const renderDurationOption = (label: string, hours: number) => (
        <TouchableOpacity
            style={{
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 20,
                backgroundColor: durationHours === hours ? '#7C3AED' : '#374151',
                marginRight: 8,
                marginBottom: 8,
            }}
            onPress={() => setDurationHours(hours)}
        >
            <Text style={{ color: '#fff', fontWeight: durationHours === hours ? 'bold' : 'normal' }}>
                {label}
            </Text>
        </TouchableOpacity>
    );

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
                        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#fff' }}>임시 출입증 발급</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Feather name="x" size={24} color="#9CA3AF" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
                        {/* Target User */}
                        <View style={{ marginBottom: 20 }}>
                            <Text style={{ color: '#9CA3AF', marginBottom: 8, fontSize: 14 }}>대상 사원</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Feather name="user" size={18} color="#fff" style={{ marginRight: 8 }} />
                                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600' }}>{targetUserName}</Text>
                            </View>
                        </View>

                        {/* Target User ID */}
                        <View style={{ marginBottom: 20, padding: 12, backgroundColor: '#374151', borderRadius: 8 }}>
                            <Text style={{ color: '#9CA3AF', marginBottom: 8, fontSize: 12, fontWeight: 'bold' }}>
                                Target User ID
                            </Text>
                            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>
                                {targetUserId ?? '없음'}
                            </Text>
                            {!targetUserId && (
                                <Text style={{ color: '#FCA5A5', marginTop: 6, fontSize: 12 }}>
                                    대상 사용자 ID를 가져오지 못해 발급할 수 없습니다.
                                </Text>
                            )}
                        </View>

                        {/* Device Selection */}
                        <View style={{ marginBottom: 20 }}>
                            <Text style={{ color: '#9CA3AF', marginBottom: 8, fontSize: 14 }}>장비 선택 (내 관리 장비)</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                {devices.map(device => (
                                    <TouchableOpacity
                                        key={device.deviceId}
                                        style={{
                                            padding: 16,
                                            borderRadius: 12,
                                            backgroundColor: selectedDeviceId === device.deviceId ? '#7C3AED' : '#374151',
                                            marginRight: 10,
                                            minWidth: 120,
                                        }}
                                        onPress={() => setSelectedDeviceId(device.deviceId)}
                                    >
                                        <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16, marginBottom: 4 }}>
                                            {device.name}
                                        </Text>
                                        <Text style={{ color: '#D1D5DB', fontSize: 12 }}>
                                            {device.locationName}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>

                        {/* Duration */}
                        <View style={{ marginBottom: 20 }}>
                            <Text style={{ color: '#9CA3AF', marginBottom: 8, fontSize: 14 }}>유효 기간</Text>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                                {renderDurationOption('1시간', 1)}
                                {renderDurationOption('4시간', 4)}
                                {renderDurationOption('12시간', 12)}
                                {renderDurationOption('24시간', 24)}
                            </View>
                        </View>

                        {/* Reason */}
                        <View style={{ marginBottom: 20 }}>
                            <Text style={{ color: '#9CA3AF', marginBottom: 8, fontSize: 14 }}>발급 사유</Text>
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
                                placeholder="발급 사유를 입력하세요 (선택)"
                                placeholderTextColor="#6B7280"
                                value={reason}
                                onChangeText={setReason}
                            />
                        </View>

                        {/* Action Button */}
                        <TouchableOpacity
                            style={{
                                backgroundColor: '#7C3AED',
                                paddingVertical: 16,
                                borderRadius: 12,
                                alignItems: 'center',
                                marginTop: 10,
                                opacity: loading ? 0.7 : 1
                            }}
                            onPress={handleIssue}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={{ color: '#fff', fontSize: 18, fontWeight: 'bold' }}>출입증 발급하기</Text>
                            )}
                        </TouchableOpacity>

                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}
