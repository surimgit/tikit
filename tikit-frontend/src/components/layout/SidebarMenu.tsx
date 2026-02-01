import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  Modal,
  SafeAreaView,
  Platform,
  Alert,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');
const SIDEBAR_WIDTH = width * 0.8; // 화면의 80% 차지

interface SidebarMenuProps {
  visible: boolean;
  onClose: () => void;
  onScanClick: () => void;
  onAccountClick?: () => void;
  onNoticesClick?: () => void;
  onGuideClick?: () => void;
  onSettingsClick?: () => void;
  onLogout?: () => void;
  userName?: string;
  userEmail?: string;
}

export function SidebarMenu({
  visible,
  onClose,
  onScanClick,
  onAccountClick,
  onNoticesClick,
  onGuideClick,
  onSettingsClick,
  onLogout,
  userName = '홍길동',
  userEmail = 'user@email.com',
}: SidebarMenuProps) {
  const slideAnim = useRef(new Animated.Value(-SIDEBAR_WIDTH)).current; // 시작 위치 (화면 왼쪽 밖)
  const fadeAnim = useRef(new Animated.Value(0)).current; // 배경 어두워짐 효과

  // 로그아웃 확인 핸들러
  const handleLogoutPress = () => {
    Alert.alert(
      '로그아웃',
      '정말 로그아웃하시겠습니까?',
      [
        {
          text: '취소',
          style: 'cancel',
        },
        {
          text: '예',
          onPress: () => {
            onClose();
            onLogout?.();
          },
        },
      ],
      { cancelable: true }
    );
  };

  useEffect(() => {
    if (visible) {
      // 열릴 때: 슬라이드 들어오고, 배경 어두워짐
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0.5,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // 닫힐 때: 슬라이드 나가고, 배경 투명해짐
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -SIDEBAR_WIDTH,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} onRequestClose={onClose} animationType="none">
      <View style={styles.overlayContainer}>
        {/* 검은 배경 (누르면 닫힘) */}
        <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
          <TouchableOpacity style={{ flex: 1 }} onPress={onClose} activeOpacity={1} />
        </Animated.View>

        {/* 사이드바 본체 */}
        <Animated.View
          style={[
            styles.sidebar,
            { transform: [{ translateX: slideAnim }] },
          ]}
        >
          <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
              
              {/* 1. 상단 프로필 영역 */}
              <View style={styles.profileSection}>
                <View style={styles.profileRow}>
                  <View style={styles.avatarContainer}>
                    <Feather name="user" size={32} color="#fff" />
                    <View style={styles.statusDot} />
                  </View>
                  <View style={styles.userInfo}>
                    <Text style={styles.userName}>{userName}</Text>
                    <Text style={styles.userEmail}>{userEmail}</Text>
                  </View>
                  <View style={styles.topIcons}>
                     <TouchableOpacity style={styles.iconButton}>
                      <Feather name="edit-2" size={18} color="#9CA3AF" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={onClose} style={styles.iconButton}>
                      <Feather name="x" size={24} color="#fff" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {/* 2. 명함 스캔 버튼 (그라데이션) */}
              <TouchableOpacity onPress={onScanClick} activeOpacity={0.8}>
                <LinearGradient
                  colors={['#A78BFA', '#7C3AED']} // 보라색 그라데이션
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.scanButton}
                >
                  <View style={styles.scanContent}>
                    <View style={styles.scanIconBox}>
                      <Feather name="maximize" size={24} color="#fff" />
                    </View>
                    <View>
                      <Text style={styles.scanTitle}>명함 스캔</Text>
                      <Text style={styles.scanSubtitle}>AI OCR 명함 인식</Text>
                    </View>
                  </View>
                  <Feather name="chevron-right" size={20} color="#fff" />
                </LinearGradient>
              </TouchableOpacity>

              {/* 3. 메뉴 리스트 */}
              <View style={styles.menuContainer}>
                <MenuItem
                  icon="lock"
                  label="계정 관리"
                  subLabel="Account"
                  onPress={() => {
                    onClose();
                    onAccountClick?.();
                  }}
                />
                <MenuItem
                  icon="bell"
                  label="공지사항"
                  subLabel="Notices"
                  onPress={() => {
                    onClose();
                    onNoticesClick?.();
                  }}
                />
                <MenuItem
                  icon="book-open"
                  label="이용 가이드"
                  subLabel="User Guide"
                  onPress={() => {
                    onClose();
                    onGuideClick?.();
                  }}
                />
                <MenuItem
                  icon="settings"
                  label="환경설정"
                  subLabel="Settings"
                  onPress={() => {
                    onClose();
                    onSettingsClick?.();
                  }}
                />
              </View>

              {/* 4. 하단 로그아웃 */}
              <View style={styles.footer}>
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogoutPress}>
                  <Feather name="log-out" size={18} color="#9CA3AF" />
                  <Text style={styles.logoutText}>로그아웃</Text>
                </TouchableOpacity>
                <Text style={styles.versionText}>Ver 1.0.0</Text>
              </View>

            </View>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  );
}

// 메뉴 아이템 컴포넌트
const MenuItem = ({
  icon,
  label,
  subLabel,
  onPress,
}: {
  icon: any;
  label: string;
  subLabel: string;
  onPress?: () => void;
}) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress}>
    <View style={styles.menuLeft}>
      <View style={styles.menuIconBox}>
        <Feather name={icon} size={20} color="#9CA3AF" />
      </View>
      <View>
        <Text style={styles.menuLabel}>{label}</Text>
        <Text style={styles.menuSubLabel}>{subLabel}</Text>
      </View>
    </View>
    <Feather name="chevron-right" size={16} color="#4B5563" />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  overlayContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },
  sidebar: {
    width: SIDEBAR_WIDTH,
    height: '100%',
    backgroundColor: '#0F172A', // 다크 배경
    borderRightWidth: 1,
    borderRightColor: '#1F2937',
  },
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 24,
  },
  // 프로필
  profileSection: {
    marginBottom: 30,
    marginTop: Platform.OS === 'android' ? 40 : 10,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarContainer: {
    position: 'relative',
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#10B981', // 녹색 점
    borderWidth: 2,
    borderColor: '#0F172A',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  userEmail: {
    color: '#9CA3AF',
    fontSize: 13,
  },
  topIcons: {
    gap: 16,
    alignItems: 'flex-end',
  },
  iconButton: {
    padding: 4,
  },
  // 스캔 버튼
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    marginBottom: 40,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  scanContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  scanIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scanSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 11,
  },
  // 메뉴 리스트
  menuContainer: {
    gap: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  menuIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    color: '#F3F4F6',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  menuSubLabel: {
    color: '#6B7280',
    fontSize: 12,
  },
  // 하단 영역
  footer: {
    marginTop: 'auto',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    paddingTop: 24,
    alignItems: 'center',
  },
  logoutButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#1E293B',
    borderRadius: 12,
    gap: 8,
    marginBottom: 16,
  },
  logoutText: {
    color: '#D1D5DB',
    fontSize: 14,
    fontWeight: '600',
  },
  versionText: {
    color: '#4B5563',
    fontSize: 11,
  },
});