import React from 'react';
import { View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { globalHeaderStyles as styles } from '@/styles/layouts/globalHeader.styles';
import { getCardDesign } from '@/utils/cardDesign';

const VIEW_TITLES: Record<string, string> = {
  mycards: '내 명함',
  contacts: '명함 보관함',
  chat: '채팅',
  mycard_detail: '명함 상세',
  chat_detail: '채팅',
  notifications: '알림',
  account: '계정 관리',
  notices: '공지사항',
  guide: '이용 가이드',
  settings: '환경설정',
  map: '지도',
  nfc_exchange: 'NFC 교환',
};

interface GlobalHeaderProps {
  currentView: string;
  onHamburgerPress: () => void;
  onNotificationPress: () => void;
  unreadCount: number;
  activeTab?: 'card' | 'pass';
  onTabChange?: (tab: 'card' | 'pass') => void;
  currentCardType?: string | number;
}

export function GlobalHeader({
  currentView,
  onHamburgerPress,
  onNotificationPress,
  unreadCount,
  activeTab = 'card',
  onTabChange,
  currentCardType,
}: GlobalHeaderProps) {
  const isExchange = currentView === 'exchange';
  const title = VIEW_TITLES[currentView] || 'TiKit';

  const design = getCardDesign(currentCardType);
  const activeColor = design.gradient?.[0] || design.bg;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerLeft} onPress={onHamburgerPress}>
          <Feather name="menu" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          {isExchange ? (
            <View style={styles.toggleContainer}>
              <TouchableOpacity
                style={[
                    styles.toggleButton, 
                    activeTab === 'card' && styles.activeToggleCard,
                    activeTab === 'card' && { 
                      backgroundColor: activeColor, 
                      borderColor: activeColor, // Ensure border matches background
                      shadowColor: activeColor 
                    }
                ]}
                onPress={() => onTabChange?.('card')}
              >
                <Text style={[styles.toggleText, activeTab === 'card' && styles.activeToggleText]}>명함</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleButton, activeTab === 'pass' && styles.activeTogglePass]}
                onPress={() => onTabChange?.('pass')}
              >
                <Text style={[styles.toggleText, activeTab === 'pass' && styles.activeToggleTextPass]}>출입증</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={styles.headerTitle}>{title}</Text>
          )}
        </View>

        <TouchableOpacity style={styles.headerRight} onPress={onNotificationPress}>
          <Feather name="bell" size={24} color="#FFFFFF" />
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {unreadCount > 99 ? '99+' : unreadCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
