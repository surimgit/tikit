import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator, SafeAreaView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { chatApi } from '@/api/chatApi';
import Toast from 'react-native-toast-message';

interface InviteUserScreenProps {
    roomId: number;
    myCardId: number;
    onBack: () => void;
}

interface Candidate {
    cardId: number;
    nickname: string;
    name?: string; // Fallback
    userName?: string; // Fallback
    profileImage: string | null;
    organization: string | null;
    position: string | null;
}

export function InviteUserScreen({ roomId, myCardId, onBack }: InviteUserScreenProps) {
    const [candidates, setCandidates] = useState<Candidate[]>([]);
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadCandidates();
    }, [roomId, myCardId]);

    const loadCandidates = async () => {
        try {
            setLoading(true);
            const data = await chatApi.getInviteCandidates(roomId, myCardId);
            console.log('초대 가능 목록 데이터:', JSON.stringify(data, null, 2));
            if (Array.isArray(data)) {
                setCandidates(data);
            } else {
                setCandidates([]);
            }
        } catch (error) {
            console.error('초대 가능 목록 조회 실패:', error);
            Toast.show({
                type: 'error',
                text1: '초대 가능한 명함 목록을 불러오지 못했습니다.',
            });
        } finally {
            setLoading(false);
        }
    };

    const toggleSelection = (id: number) => {
        const newSet = new Set(selectedIds);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setSelectedIds(newSet);
    };

    const handleInvite = async () => {
        if (selectedIds.size === 0) return;

        try {
            await chatApi.inviteUsers(roomId, myCardId, Array.from(selectedIds));
            onBack();
        } catch (error) {
            console.error('초대 실패:', error);
            Toast.show({
                type: 'error',
                text1: '사용자를 초대하지 못했습니다.',
            });
        }
    };

    const renderItem = ({ item }: { item: Candidate }) => {
        const isSelected = selectedIds.has(item.cardId);
        const displayName = item.nickname || item.name || item.userName || '이름 없음';

        return (
            <TouchableOpacity 
                style={[styles.itemContainer, isSelected && styles.itemSelected]} 
                onPress={() => toggleSelection(item.cardId)}
            >
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{displayName.charAt(0)}</Text>
                </View>
                <View style={styles.infoContainer}>
                    <Text style={styles.name}>{displayName}</Text>
                    <Text style={styles.subInfo}>
                        {item.organization} {item.position && `| ${item.position}`}
                    </Text>
                </View>
                <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                    {isSelected && <Feather name="check" size={16} color="#fff" />}
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Feather name="arrow-left" size={24} color="#ffffff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>대화상대 초대</Text>
                <TouchableOpacity 
                    onPress={handleInvite} 
                    disabled={selectedIds.size === 0}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <Text style={[styles.confirmButtonText, selectedIds.size === 0 && styles.disabledText]}>
                        확인
                    </Text>
                </TouchableOpacity>
            </View>

            {/* List */}
            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color="#8b5cf6" />
                </View>
            ) : (
                <FlatList
                    data={candidates}
                    keyExtractor={(item) => String(item.cardId)}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.center}>
                            <Text style={styles.emptyText}>초대 가능한 친구가 없습니다.</Text>
                        </View>
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0b0e14', // Dark Background
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#1f2937', // Dark Border
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#ffffff', // White Text
    },
    confirmButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#8b5cf6', // Brand Purple
    },
    disabledText: {
        color: '#4b5563', // Darker Gray
    },
    listContent: {
        padding: 20,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 50,
    },
    emptyText: {
        color: '#9CA3AF',
        fontSize: 16,
    },
    itemContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        marginBottom: 10,
        backgroundColor: '#1f2937', // Darker Card Background
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#374151',
    },
    itemSelected: {
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)', // Light Purple Tint
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#374151',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    avatarText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#ffffff',
    },
    infoContainer: {
        flex: 1,
    },
    name: {
        fontSize: 16,
        fontWeight: '600',
        color: '#ffffff',
    },
    subInfo: {
        fontSize: 13,
        color: '#9ca3af',
        marginTop: 2,
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#4b5563',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 10,
    },
    checkboxSelected: {
        backgroundColor: '#8b5cf6',
        borderColor: '#8b5cf6',
    },
});
