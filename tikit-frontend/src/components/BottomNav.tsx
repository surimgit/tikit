import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { bottomNavStyles as styles } from '@/styles/layouts/bottomNav.styles';

export type ViewType = 'exchange' | 'contacts' | 'chat' | 'biometric' | 'mycards' | 'map' | 'notifications' | 'nfc_exchange';

interface BottomNavProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

export function BottomNav({ currentView, onViewChange }: BottomNavProps) {
  const navItems = [
    { id: 'exchange' as ViewType, icon: '⚡', label: '교환' },
    // { id: 'mycards' as ViewType, icon: '💼', label: '내명함' },
    { id: 'contacts' as ViewType, icon: '👥', label: '보관함' },
    { id: 'chat' as ViewType, icon: '💬', label: '채팅' },
    { id: 'biometric' as ViewType, icon: '🔐', label: '생체인증' }
  ];

  return (
    <View style={styles.container}>
      {navItems.map((item) => {
        const isActive = currentView === item.id;

        return (
          <TouchableOpacity
            key={item.id}
            onPress={() => onViewChange(item.id)}
            style={[styles.navItem, isActive && styles.navItemActive]}
          >
            <View style={styles.iconContainer}>
              <Text style={[styles.icon, isActive && styles.iconActive]}>
                {item.icon}
              </Text>
            </View>
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}