import React from 'react';
import {
    Modal,
    View,
    Text,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    Platform,
    Dimensions,
    Image
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { MyCardSummary } from '@/types/mycard';

interface CardSelectorModalProps {
    visible: boolean;
    onClose: () => void;
    myCards: MyCardSummary[];
    onSelect: (cardId: number) => void;
}

const { width } = Dimensions.get('window');

export function CardSelectorModal({ visible, onClose, myCards, onSelect }: CardSelectorModalProps) {
    const renderItem = ({ item }: { item: MyCardSummary }) => (
        <TouchableOpacity
            style={styles.cardItem}
            onPress={() => onSelect(item.cardId)}
            activeOpacity={0.7}
        >
            <View style={styles.avatar}>
                {item.profileImageUrl ? (
                    <Image
                        source={{ uri: item.profileImageUrl }}
                        style={styles.avatarImage}
                    />
                ) : (
                    <Text style={styles.avatarText}>
                        {item.nickname ? item.nickname.charAt(0) : '?'}
                    </Text>
                )}
            </View>
            <View style={styles.cardInfo}>
                <Text style={styles.cardName}>{item.nickname || '이름 없음'}</Text>
                <Text style={styles.cardSubInfo}>
                    {item.organization ? `${item.organization}` : ''} 
                    {item.organization && item.position ? ' | ' : ''}
                    {item.position ? `${item.position}` : ''}
                </Text>
            </View>
            <Feather name="chevron-right" size={20} color="#6B7280" />
        </TouchableOpacity>
    );

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={styles.backdrop}>
                <View style={styles.container}>
                    <View style={styles.header}>
                        <Text style={styles.title}>내 명함 선택</Text>
                        <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                            <Feather name="x" size={24} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.subtitle}>
                        채팅방에서 사용할 명함을 선택해주세요.
                    </Text>

                    <FlatList
                        data={myCards}
                        renderItem={renderItem}
                        keyExtractor={(item) => item.cardId.toString()}
                        contentContainerStyle={styles.listContent}
                        style={styles.list}
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <Text style={styles.emptyText}>사용 가능한 명함이 없습니다.</Text>
                            </View>
                        }
                    />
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
        backgroundColor: '#1F2937', // Dark theme background
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingTop: 20,
        paddingBottom: Platform.OS === 'ios' ? 40 : 20,
        maxHeight: '80%',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 10,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    subtitle: {
        fontSize: 14,
        color: '#9CA3AF',
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    list: {
        maxHeight: 600,
        minHeight: 400,
    },
    listContent: {
        paddingHorizontal: 20,
    },
    cardItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#374151',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#4B5563', // Gray-600
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
        overflow: 'hidden',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
    },
    avatarText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    cardInfo: {
        flex: 1,
    },
    cardName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
        marginBottom: 4,
    },
    cardSubInfo: {
        fontSize: 12,
        color: '#D1D5DB',
    },
    emptyContainer: {
        alignItems: 'center',
        padding: 20,
    },
    emptyText: {
        color: '#9CA3AF',
        fontSize: 14,
    },
});
