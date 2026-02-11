import React, { useEffect, useRef, useState } from 'react';
// Force HMR update
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  Animated,
  Modal,
  SafeAreaView,
  Platform,
  Alert,
  Image,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { sidebarMenuStyles as styles, SIDEBAR_WIDTH } from '@/styles/layouts/sidebarMenu.styles';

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
  profileImageUrl?: string;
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
  userName = '사용자',
  userEmail = '',
  profileImageUrl,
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
                    {profileImageUrl ? (
                        <Image source={{ uri: profileImageUrl }} style={{ width: 64, height: 64, borderRadius: 32 }} />
                    ) : (
                        <Feather name="user" size={32} color="#fff" />
                    )}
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