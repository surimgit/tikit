import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ViewType } from '../types';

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

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#111827',
    borderTopWidth: 1,
    borderTopColor: '#1F2937',
    paddingBottom: 20,
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: 12,
  },
  navItemActive: {
    backgroundColor: '#1F2937',
  },
  iconContainer: {
    marginBottom: 2,
  },
  icon: {
    fontSize: 20,
    opacity: 0.5,
  },
  iconActive: {
    opacity: 1,
  },
  label: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '500',
  },
  labelActive: {
    color: '#3B82F6',
    fontWeight: '600',
  },
});
