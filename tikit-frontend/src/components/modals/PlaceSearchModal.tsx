import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { KAKAO_CONFIG } from '@/config/kakao';

interface PlaceResult {
    id: string;
    place_name: string;
    road_address_name: string;
    address_name: string;
    x: string; // longitude
    y: string; // latitude
}

interface PlaceSearchModalProps {
    visible: boolean;
    onClose: () => void;
    onSelect: (place: { name: string; address: string; lat: number; lng: number }) => void;
}

export function PlaceSearchModal({ visible, onClose, onSelect }: PlaceSearchModalProps) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<PlaceResult[]>([]);
    const [loading, setLoading] = useState(false);

    const searchPlaces = async () => {
        if (!query.trim()) return;

        setLoading(true);
        try {
            const response = await fetch(
                `https://dapi.kakao.com/v2/local/search/keyword.json?query=${encodeURIComponent(query)}`,
                {
                    headers: {
                        Authorization: `KakaoAK ${KAKAO_CONFIG.REST_KEY}`,
                    },
                }
            );
            const data = await response.json();
            if (data.documents) {
                setResults(data.documents);
            }
        } catch (error) {
            console.error('Place search failed:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={styles.overlay}>
                <View style={styles.container}>
                    <View style={styles.header}>
                        <Text style={styles.title}>장소 검색</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Feather name="x" size={24} color="#1F1B24" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.searchBox}>
                        <TextInput
                            style={styles.input}
                            placeholder="장소명 검색 (예: 강남역, 스타벅스)"
                            value={query}
                            onChangeText={setQuery}
                            onSubmitEditing={searchPlaces}
                            returnKeyType="search"
                        />
                        <TouchableOpacity style={styles.searchButton} onPress={searchPlaces}>
                            <Feather name="search" size={20} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>

                    {loading ? (
                        <ActivityIndicator size="large" color="#7C3AED" style={{ marginTop: 20 }} />
                    ) : (
                        <FlatList
                            data={results}
                            keyExtractor={(item) => item.id}
                            contentContainerStyle={{ paddingBottom: 20 }}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.item}
                                    onPress={() => {
                                        onSelect({
                                            name: item.place_name,
                                            address: item.road_address_name || item.address_name,
                                            lat: parseFloat(item.y),
                                            lng: parseFloat(item.x),
                                        });
                                        onClose();
                                    }}
                                >
                                    <Text style={styles.placeName}>{item.place_name}</Text>
                                    <Text style={styles.address}>
                                        {item.road_address_name || item.address_name}
                                    </Text>
                                </TouchableOpacity>
                            )}
                            ListEmptyComponent={
                                <Text style={styles.emptyText}>검색 결과가 없습니다.</Text>
                            }
                        />
                    )}
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    container: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        height: '80%',
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1F1B24',
    },
    searchBox: {
        flexDirection: 'row',
        marginBottom: 10,
    },
    input: {
        flex: 1,
        height: 50,
        backgroundColor: '#F3F4F6',
        borderRadius: 8,
        paddingHorizontal: 15,
        marginRight: 10,
        fontSize: 16,
    },
    searchButton: {
        width: 50,
        height: 50,
        backgroundColor: '#7C3AED',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    item: {
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    placeName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1F1B24',
        marginBottom: 4,
    },
    address: {
        fontSize: 14,
        color: '#6B7280',
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 50,
        color: '#9CA3AF',
    },
});
