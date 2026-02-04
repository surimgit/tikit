import React from 'react';
import { View, TouchableOpacity, Text, ScrollView } from 'react-native';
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
          
          <View style={styles.hamburgerMenuNew}>
            <ScrollView showsVerticalScrollIndicator={false}>
            {/* 프로필 영역 */}
            <View style={styles.profileSection}>
              <View style={styles.profileLeft}>
                <View style={styles.avatarContainer}>
                  <Ionicons name="person" size={32} color="#FFFFFF" />
                  <View style={styles.onlineIndicator} />
                </View>
                <View style={styles.profileInfo}>
                  <Text style={styles.profileName}>{userInfo?.nickname || userInfo?.name || '홍길동'}</Text>
                  <Text style={styles.profileEmail}>{userInfo?.email || 'user@email.com'}</Text>
                </View>
              </View>
              <TouchableOpacity 
                style={styles.editButton}
                onPress={onOpenMyInfo}
              >
                <Ionicons name="create-outline" size={20} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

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

            {/* 로그아웃 버튼 */}
            <TouchableOpacity
              style={styles.logoutButton}
              onPress={onLogout}
            >
              <Ionicons name="log-out-outline" size={20} color="#9CA3AF" />
              <Text style={styles.logoutText}>로그아웃</Text>
            </TouchableOpacity>

            <Text style={styles.versionText}>Ver 1.0.0</Text>
          </ScrollView>
        </View>
    </>
  );
}
