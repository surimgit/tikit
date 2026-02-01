import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
  SafeAreaView,
  Modal,
  Alert,
  StatusBar,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';

interface SettingsPageProps {
  onBack: () => void;
  theme?: 'dark' | 'light' | 'otaku';
  onThemeChange?: (theme: 'dark' | 'light' | 'otaku') => void;
}

export function SettingsPage({ onBack, theme = 'dark', onThemeChange }: SettingsPageProps) {
  const [pushEnabled, setPushEnabled] = useState(true);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showBlockList, setShowBlockList] = useState(false);

  // Mock blocked users
  const [blockedUsers, setBlockedUsers] = useState([
    {
      id: '1',
      name: '차단된 사용자 1',
      company: 'Example Corp',
      blockedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
    },
    {
      id: '2',
      name: '차단된 사용자 2',
      company: 'Test Company',
      blockedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
    },
  ]);

  const handleUnblock = (userId: string) => {
    Alert.alert(
      '차단 해제',
      '이 사용자의 차단을 해제하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '해제',
          style: 'default',
          onPress: () => {
            setBlockedUsers(blockedUsers.filter((u) => u.id !== userId));
          },
        },
      ]
    );
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // --- 차단 목록 화면 (Modal로 분리) ---
  const renderBlockList = () => (
    <Modal
      visible={showBlockList}
      animationType="slide"
      onRequestClose={() => setShowBlockList(false)}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => setShowBlockList(false)}
            style={styles.backButton}
          >
            <Feather name="chevron-left" size={24} color="#9CA3AF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>차단 목록</Text>
          <View style={{ width: 40 }} /> 
        </View>

        <View style={styles.content}>
          {blockedUsers.length === 0 ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconBox}>
                <Feather name="shield-off" size={40} color="#4B5563" />
              </View>
              <Text style={styles.emptyText}>차단한 사용자가 없습니다</Text>
            </View>
          ) : (
            <ScrollView contentContainerStyle={{ padding: 16 }}>
              {blockedUsers.map((user) => (
                <View key={user.id} style={styles.blockCard}>
                  <View style={styles.blockCardHeader}>
                    <View>
                      <Text style={styles.blockName}>{user.name}</Text>
                      <Text style={styles.blockCompany}>{user.company}</Text>
                    </View>
                  </View>
                  <View style={styles.blockCardFooter}>
                    <Text style={styles.blockDate}>
                      {formatDate(user.blockedAt)} 차단됨
                    </Text>
                    <TouchableOpacity
                      onPress={() => handleUnblock(user.id)}
                      style={styles.unblockButton}
                    >
                      <Text style={styles.unblockButtonText}>차단 해제</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );

  // --- 메인 설정 화면 ---
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#111827" />
      
      {/* 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Feather name="chevron-left" size={24} color="#9CA3AF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>환경설정</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* 알림 섹션 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>알림</Text>
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(124, 58, 237, 0.2)' }]}>
                <Feather name="bell" size={20} color="#A78BFA" />
              </View>
              <View>
                <Text style={styles.settingLabel}>푸시 알림</Text>
                <Text style={styles.settingDesc}>명함 업데이트 알림 받기</Text>
              </View>
            </View>
            <Switch
              value={pushEnabled}
              onValueChange={setPushEnabled}
              trackColor={{ false: '#374151', true: '#7C3AED' }}
              thumbColor={'#FFFFFF'}
            />
          </View>
        </View>

        {/* 명함 교환 섹션 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>명함 교환</Text>
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(34, 197, 94, 0.2)' }]}>
                <Feather name="save" size={20} color="#4ADE80" />
              </View>
              <View>
                <Text style={styles.settingLabel}>자동 저장</Text>
                <Text style={styles.settingDesc}>교환한 명함 자동으로 저장</Text>
              </View>
            </View>
            <Switch
              value={autoSaveEnabled}
              onValueChange={setAutoSaveEnabled}
              trackColor={{ false: '#374151', true: '#22C55E' }}
              thumbColor={'#FFFFFF'}
            />
          </View>
          <View style={[styles.settingItem, { marginTop: 12 }]}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(59, 130, 246, 0.2)' }]}>
                <Feather name="volume-2" size={20} color="#60A5FA" />
              </View>
              <View>
                <Text style={styles.settingLabel}>교환 효과음</Text>
                <Text style={styles.settingDesc}>명함 교환 시 소리 재생</Text>
              </View>
            </View>
            <Switch
              value={soundEnabled}
              onValueChange={setSoundEnabled}
              trackColor={{ false: '#374151', true: '#3B82F6' }}
              thumbColor={'#FFFFFF'}
            />
          </View>
        </View>

        {/* 프라이버시 섹션 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>프라이버시</Text>
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => setShowBlockList(true)}
            activeOpacity={0.7}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(220, 38, 38, 0.2)' }]}>
                <Feather name="shield-off" size={20} color="#F87171" />
              </View>
              <View>
                <Text style={styles.settingLabel}>차단 목록</Text>
                <Text style={styles.settingDesc}>{blockedUsers.length}명 차단됨</Text>
              </View>
            </View>
            <Feather name="chevron-right" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* 앱 정보 */}
        <View style={styles.footer}>
          <Text style={styles.versionText}>TIKIT v1.0.0</Text>
          <Text style={styles.copyrightText}>© 2026 TIKIT. All rights reserved.</Text>
        </View>
      </ScrollView>

      {/* 차단 목록 모달 렌더링 */}
      {renderBlockList()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827', // Gray-900
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
    backgroundColor: '#111827',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  content: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#9CA3AF',
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1F2937',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#374151',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 2,
  },
  settingDesc: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  footer: {
    padding: 24,
    alignItems: 'center',
    gap: 4,
  },
  versionText: {
    fontSize: 14,
    color: '#6B7280',
  },
  copyrightText: {
    fontSize: 12,
    color: '#4B5563',
  },

  // 차단 목록 스타일
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIconBox: {
    width: 80,
    height: 80,
    backgroundColor: '#1F2937',
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 16,
  },
  blockCard: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#374151',
  },
  blockCardHeader: {
    marginBottom: 12,
  },
  blockName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  blockCompany: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  blockCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#374151',
  },
  blockDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  unblockButton: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  unblockButtonText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '500',
  },
});