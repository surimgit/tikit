import React, { useState, useEffect, useMemo } from 'react';
import {
    Modal,
    View,
    Text,
    TouchableOpacity,
    TextInput,
    FlatList,
    ActivityIndicator,
    Image,
    StyleSheet,
    Platform
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { fetchWalletCardList } from '@/services/wallet';
import { getAccessToken } from '@/auth/tokenStorage';
import { WalletCardSummary } from '@/types/wallet';
import Toast from 'react-native-toast-message';

interface UserSelectorModalProps {
    visible: boolean;
    onClose: () => void;
    onCreate: (selectedCardIds: number[], names: string[]) => void;
    myCardId: number;
}

export function UserSelectorModal({ visible, onClose, onCreate, myCardId }: UserSelectorModalProps) {
    const [loading, setLoading] = useState(true);
    const [contacts, setContacts] = useState<WalletCardSummary[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

    useEffect(() => {
        if (visible) {
            loadContacts();
            setSelectedIds(new Set()); 
            setSearchQuery('');
        }
    }, [visible]);

    const loadContacts = async () => {
        try {
            setLoading(true);
            const token = await getAccessToken();
            if (!token) {
                Toast.show({
                    type: 'error',
                    text1: '오류',
                    text2: '로그인이 필요합니다.',
                });
                onClose();
                return;
            }

            const response = await fetchWalletCardList(token);
            if (response.success && response.data) {
                const filtered = response.data.cards.filter(c => c.cardId !== myCardId);
                setContacts(filtered);
            } else {
                setContacts([]);
            }
        } catch (error) {
            console.error('연락처 로드 실패:', error);
            Toast.show({
                type: 'error',
                text1: '오류',
                text2: '연락처를 불러오는데 실패했습니다.',
            });
        } finally {
            setLoading(false);
        }
    };

    const toggleSelection = (cardId: number) => {
        const newSelection = new Set(selectedIds);
        if (newSelection.has(cardId)) {
            newSelection.delete(cardId);
        } else {
            newSelection.add(cardId);
        }
        setSelectedIds(newSelection);
    };

    const handleCreate = () => {
        if (selectedIds.size === 0) return;

        const selectedCards = contacts.filter(c => selectedIds.has(c.cardId));
        const ids = selectedCards.map(c => c.cardId);
        const names = selectedCards.map(c => c.nickname || '알 수 없음');

        onCreate(ids, names);
    };

    const filteredContacts = useMemo(() => {
        if (!searchQuery) return contacts;
        return contacts.filter(c => {
            const name = c.nickname || '';
            return name.toLowerCase().includes(searchQuery.toLowerCase());
        });
    }, [contacts, searchQuery]);

    const renderItem = ({ item }: { item: WalletCardSummary }) => {
        const isSelected = selectedIds.has(item.cardId);
        const name = item.nickname || '이름 없음';
        const company = item.organization || '';

        return (
            <TouchableOpacity
                style={[styles.userItem, isSelected && styles.userItemSelected]}
                onPress={() => toggleSelection(item.cardId)}
                activeOpacity={0.7}
            >
                <View style={styles.avatar}>
                    {item.profileImageUrl ? (
                        <Image
                            source={{ uri: item.profileImageUrl }}
                            style={styles.avatarImage}
                        />
                    ) : (
                        <Text style={styles.avatarText}>{name.charAt(0)}</Text>
                    )}
                </View>
                <View style={styles.userInfo}>
                    <Text style={styles.userName}>{name}</Text>
                    <Text style={styles.userSubInfo}>
                        {company} 
                        {company && item.position ? ' | ' : ''}
                        {item.position ? `${item.position}` : ''}
                    </Text>
                </View>
                
                <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                    {isSelected && <Feather name="check" size={14} color="#FFF" />}
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.backdrop}>
                <View style={styles.container}>
                    <View style={styles.header}>
                        <Text style={styles.title}>대화 상대 선택</Text>
                        <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                            <Feather name="x" size={24} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.searchContainer}>
                        <Feather name="search" size={18} color="#9CA3AF" style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="이름으로 검색..."
                            placeholderTextColor="#9CA3AF"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>

                    {loading ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color="#7C3AED" />
                        </View>
                    ) : (
                        <FlatList
                            data={filteredContacts}
                            renderItem={renderItem}
                            keyExtractor={item => item.cardId.toString()}
                            style={styles.list}
                            contentContainerStyle={styles.listContent}
                            ListEmptyComponent={
                                <View style={styles.emptyContainer}>
                                    <Feather name="users" size={48} color="#4B5563" />
                                    <Text style={styles.emptyText}>교환한 명함이 없습니다.</Text>
                                </View>
                            }
                        />
                    )}

                    <View style={styles.footer}>
                        <TouchableOpacity
                            style={[styles.createButton, selectedIds.size === 0 && styles.createButtonDisabled]}
                            onPress={handleCreate}
                            disabled={selectedIds.size === 0}
                        >
                            <Text style={styles.createButtonText}>
                                {selectedIds.size > 0 ? `${selectedIds.size}명과 채팅방 만들기` : '대화 상대 선택'}
                            </Text>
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
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    container: {
        backgroundColor: '#1F2937', 
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingTop: 20,
        paddingBottom: Platform.OS === 'ios' ? 40 : 20,
        maxHeight: '90%',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 15,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#374151',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 48,
        marginHorizontal: 20,
        marginBottom: 15,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        color: '#FFFFFF',
        fontSize: 16,
    },
    loadingContainer: {
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
    },
    list: {
        maxHeight: 600,
        minHeight: 400,
    },
    listContent: {
        paddingHorizontal: 20,
    },
    userItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#374151',
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    userItemSelected: {
        borderColor: '#7C3AED', 
        backgroundColor: '#2E2D4D', 
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#4B5563',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        overflow: 'hidden',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
    },
    avatarText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    userInfo: {
        flex: 1,
        justifyContent: 'center',
    },
    userName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
        marginBottom: 2,
    },
    userSubInfo: {
        fontSize: 12,
        color: '#D1D5DB',
    },
    userCompany: { // Legacy style support if needed
        fontSize: 12,
        color: '#D1D5DB',
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#6B7280',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
        backgroundColor: 'transparent',
    },
    checkboxSelected: {
        backgroundColor: '#7C3AED',
        borderColor: '#7C3AED',
    },
    emptyContainer: {
        alignItems: 'center',
        padding: 40,
    },
    emptyText: {
        color: '#9CA3AF',
        fontSize: 14,
        marginTop: 10,
    },
    footer: {
        paddingHorizontal: 20,
        paddingTop: 10,
    },
    createButton: {
        backgroundColor: '#7C3AED',
        borderRadius: 12,
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
    },
    createButtonDisabled: {
        backgroundColor: '#4B5563',
        opacity: 0.5,
    },
    createButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    closeButton: {
        // Legacy style
    }
});
