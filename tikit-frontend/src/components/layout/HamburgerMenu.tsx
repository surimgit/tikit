import React from 'react';
// Force HMR update 2
import { View, TouchableOpacity, Text, ScrollView, Dimensions, Image } from 'react-native';
import { appStyles } from '@/styles/components/app.styles';
import { UserInfo } from '@/hooks/legacy/useAuth';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  isLoggedIn: boolean;
  userInfo?: UserInfo | null;
  unreadCount: number;
  isOpen: boolean;
  onClose: () => void;
  onOpenNotifications: () => void;
  onOpenMyInfo: () => void;
  onOpenMyCards: () => void;
  onOpenScanner: () => void;
  onOpenUserGuide: () => void;
  onOpenSettings: () => void;
  onOpenAccount: () => void;
  onOpenNotices: () => void;
  onLogout: () => Promise<void> | void;
}

const styles = appStyles;

export default function HamburgerMenu({
  isLoggedIn,
  userInfo,
  unreadCount,
  isOpen,
  onClose,
  onOpenNotifications,
  onOpenMyInfo,
  onOpenMyCards,
  onOpenScanner,
  onOpenUserGuide,
  onOpenSettings,
  onOpenAccount,
  onOpenNotices,
  onLogout,
}: Props): React.JSX.Element | null {

  if (!isOpen) return null;

  return (
    <>
      {/* 뒷 배경 어둡게 처리 */}
      <TouchableOpacity
        style={styles.menuOverlay}
        activeOpacity={1}
        onPress={onClose}
      />

      <View style={styles.hamburgerMenuFinal}>
        {/* 상단 프로필 영역 (고정) */}
        <View style={styles.profileSection}>
          <View style={styles.profileLeft}>
            <View style={styles.avatarContainer}>
              {userInfo?.profileImageUrl ? (
                <Image source={{ uri: userInfo.profileImageUrl }} style={{ width: 64, height: 64, borderRadius: 32 }} />
              ) : (
                <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: '#374151', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="person" size={32} color="#FFFFFF" />
                </View>
              )}
              <View style={styles.onlineIndicator} />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{userInfo?.nickname || userInfo?.name || '홍길동'}</Text>
              <Text style={styles.profileEmail}>{userInfo?.email || 'user@email.com'}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.editButton}
            onPress={onClose}
          >
            <Ionicons name="close" size={24} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* 중간 메뉴 리스트 (스크롤 가능, 남은 공간 차지) */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 20 }}
          showsVerticalScrollIndicator={false}
        >
          {/* 명함 스캔 - 강조 */}
          <TouchableOpacity
            style={styles.scanMenuItem}
            onPress={onOpenScanner}
          >
            <View style={styles.scanIconWrapper}>
              <Ionicons name="scan" size={24} color="#FFFFFF" />
            </View>
            <View style={styles.scanTextWrapper}>
              <Text style={styles.scanTitle}>명함 스캔</Text>
              <Text style={styles.scanSubtitle}>AI OCR 명함 인식</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
          </TouchableOpacity>

          {/* 계정 관리 */}
          <TouchableOpacity
            style={styles.normalMenuItem}
            onPress={onOpenAccount}
          >
            <View style={styles.menuIconWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color="#9CA3AF" />
            </View>
            <View style={styles.menuTextWrapper}>
              <Text style={styles.menuTitle}>계정 관리</Text>
              <Text style={styles.menuSubtitle}>Account</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#4B5563" />
          </TouchableOpacity>

          {/* 공지사항 */}
          <TouchableOpacity
            style={styles.normalMenuItem}
            onPress={onOpenNotices}
          >
            <View style={styles.menuIconWrapper}>
              <Ionicons name="notifications-outline" size={20} color="#9CA3AF" />
            </View>
            <View style={styles.menuTextWrapper}>
              <Text style={styles.menuTitle}>공지사항</Text>
              <Text style={styles.menuSubtitle}>Notices</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#4B5563" />
          </TouchableOpacity>

          {/* 이용 가이드 */}
          <TouchableOpacity
            style={styles.normalMenuItem}
            onPress={onOpenUserGuide}
          >
            <View style={styles.menuIconWrapper}>
              <Ionicons name="book-outline" size={20} color="#9CA3AF" />
            </View>
            <View style={styles.menuTextWrapper}>
              <Text style={styles.menuTitle}>이용 가이드</Text>
              <Text style={styles.menuSubtitle}>User Guide</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#4B5563" />
          </TouchableOpacity>

          {/* 환경설정 */}
          <TouchableOpacity
            style={styles.normalMenuItem}
            onPress={onOpenSettings}
          >
            <View style={styles.menuIconWrapper}>
              <Ionicons name="settings-outline" size={20} color="#9CA3AF" />
            </View>
            <View style={styles.menuTextWrapper}>
              <Text style={styles.menuTitle}>환경설정</Text>
              <Text style={styles.menuSubtitle}>Settings</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#4B5563" />
          </TouchableOpacity>
        </ScrollView>

        {/* 하단 로그아웃 (고정) */}
        <View style={{ padding: 20, paddingBottom: 30, borderTopWidth: 1, borderTopColor: '#1F2937' }}>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={onLogout}
          >
            <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
            <Text style={styles.logoutText}>로그아웃</Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
}
