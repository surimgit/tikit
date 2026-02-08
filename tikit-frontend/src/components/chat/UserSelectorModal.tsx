import React, { useState, useEffect, useMemo } from 'react';
import {
    Modal,
    View,
    Text,
    TouchableOpacity,
    TextInput,
    FlatList,
    ActivityIndicator,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { userSelectorModalStyles as styles } from '@/styles/components/chat/userSelectorModal.styles';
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
            setSelectedIds(new Set()); // Reset selection when opening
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

            // WalletAPI를 통해 명함첩 목록 조회
            const response = await fetchWalletCardList(token);
            if (response.success && response.data) {
                // 내 명함은 제외하고 필터링 (혹시 포함되어 있다면)
                const filtered = response.data.cards.filter(c => c.cardId !== myCardId);
                setContacts(filtered);
            } else {
                // 실패시 빈 목록 (데이터가 없거나 에러)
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

        // 닉네임 사용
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
                style={styles.userItem}
                onPress={() => toggleSelection(item.cardId)}
            >
                <View style={styles.avatar}>
                    {item.profileImageUrl ? (
                        // 이미지 컴포넌트가 있다면 사용, 없으면 텍스트
                        <Text style={styles.avatarText}>{name.charAt(0)}</Text>
                    ) : (
                        <Text style={styles.avatarText}>{name.charAt(0)}</Text>
                    )}
                </View>
                <View style={styles.userInfo}>
                    <Text style={styles.userName}>{name}</Text>
                    {!!company && <Text style={styles.userCompany}>{company}</Text>}
                </View>
                <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                    {isSelected && <Feather name="check" size={16} color="#FFF" />}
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
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <Feather name="x" size={24} color="#FFF" />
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
