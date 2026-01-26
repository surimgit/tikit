import React, { useState } from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { appStyles } from '@/styles/app.styles';
import { UserInfo } from '@/hooks/useKakaoAuth';

interface Props {
  isLoggedIn: boolean;
  userInfo?: UserInfo | null;
  unreadCount: number;
  onOpenNotifications: () => void;
  onOpenMyInfo: () => void;
  onOpenMyCards: () => void;
  onLogin: () => void;
  onLogout: () => Promise<void> | void;
}

const styles = appStyles;

export default function HamburgerMenu({
  isLoggedIn,
  userInfo,
  unreadCount,
  onOpenNotifications,
  onOpenMyInfo,
  onOpenMyCards,
  onLogin,
  onLogout,
}: Props): React.JSX.Element {
  const [open, setOpen] = useState(false);

  return (
    <>
      <TouchableOpacity onPress={() => setOpen(!open)} style={styles.hamburgerButton}>
        <View style={styles.hamburgerIcon}>
          <View style={styles.hamburgerLine} />
          <View style={styles.hamburgerLine} />
          <View style={styles.hamburgerLine} />
        </View>
      </TouchableOpacity>

      {open && (
        <View style={styles.hamburgerMenu}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              setOpen(false);
              onOpenNotifications();
            }}
          >
            <Text style={styles.menuItemIcon}>🔔</Text>
            <Text style={styles.menuItemText}>알림</Text>
            {unreadCount > 0 && (
              <View style={styles.menuBadge}>
                <Text style={styles.menuBadgeText}>{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          {isLoggedIn && (
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setOpen(false);
                onOpenMyInfo();
              }}
            >
              <Text style={styles.menuItemIcon}>👤</Text>
              <Text style={styles.menuItemText}>{userInfo?.nickname || userInfo?.name || '내 정보'}</Text>
            </TouchableOpacity>
          )}

          {isLoggedIn && <View style={styles.menuDivider} />}

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              setOpen(false);
              onOpenMyCards();
            }}
          >
            <Text style={styles.menuItemIcon}>💳</Text>
            <Text style={styles.menuItemText}>내 명함</Text>
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          {isLoggedIn ? (
            <TouchableOpacity
              style={styles.menuItem}
              onPress={async () => {
                setOpen(false);
                await onLogout();
              }}
            >
              <Text style={styles.menuItemIcon}>🚪</Text>
              <Text style={styles.menuItemText}>로그아웃</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setOpen(false);
                onLogin();
              }}
            >
              <Text style={styles.menuItemIcon}>🔑</Text>
              <Text style={styles.menuItemText}>로그인</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </>
  );
}
