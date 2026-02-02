import React from 'react';
import { View, Text, TouchableOpacity, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ViewType } from '@/types';
import { LinearGradient } from 'expo-linear-gradient';
import { bottomNavStyles as styles } from '@/styles/components/bottomNav.styles';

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
        colors={['#000000', '#000000']}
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