import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, Dimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ViewType } from '@/types';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

interface BottomNavProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

export function BottomNav({ currentView, onViewChange }: BottomNavProps) {
  const navItems = [
    { id: 'exchange', icon: 'zap', label: '교환' },
    { id: 'mycards', icon: 'credit-card', label: '내명함' },
    { id: 'contacts', icon: 'users', label: '보관함' },
    { id: 'chat', icon: 'message-circle', label: '채팅' }
  ];

  return (
    <View style={styles.container}>
      {/* 배경에 그라데이션을 살짝 주어 깊이감 추가 */}
      <LinearGradient
        colors={['rgba(17, 24, 39, 0.95)', 'rgba(17, 24, 39, 1)']}
        style={styles.background}
      />
      
      <View style={styles.contentContainer}>
        {navItems.map((item) => {
          const isActive = currentView === item.id;
          // Lucide icon names need to be cast correctly or used as strings if using Feather
          const iconName = item.icon as any; 

          return (
            <TouchableOpacity
              key={item.id}
              onPress={() => onViewChange(item.id as ViewType)}
              style={styles.tabItem}
              activeOpacity={0.7}
            >
              <View style={[styles.iconWrapper, isActive && styles.activeIconWrapper]}>
                <Feather
                  name={iconName}
                  size={24}
                  color={isActive ? '#A78BFA' : '#6B7280'} // Active: Violet-400, Inactive: Gray-500
                  style={isActive ? styles.glowEffect : undefined}
                />
              </View>
              
              <Text style={[
                styles.label, 
                { color: isActive ? '#A78BFA' : '#4B5563' }
              ]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: Platform.OS === 'ios' ? 90 : 70, // 아이폰 하단 바 고려
    borderTopWidth: 1,
    borderTopColor: '#1F2937', // 아주 희미한 경계선
    elevation: 20, // 안드로이드 그림자
    shadowColor: '#000', // iOS 그림자
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    zIndex: 100,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
  },
  contentContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 10,
    paddingHorizontal: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    padding: 8,
    borderRadius: 16,
    marginBottom: 2,
  },
  activeIconWrapper: {
    backgroundColor: 'rgba(139, 92, 246, 0.1)', // 선택됐을 때 은은한 배경광
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  glowEffect: {
    // 텍스트/아이콘 발광 효과 (선택 사항)
    textShadowColor: 'rgba(167, 139, 250, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  }
});