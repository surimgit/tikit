import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { UserInfo } from '@/hooks/legacy/useAuth';
import { getStyles } from '@/styles/screens/profile/myInfoScreen.styles';

interface MyInfoScreenProps {
  userInfo: UserInfo | null;
  onClose?: () => void;
  onRefresh?: () => Promise<void>;
  isRefreshing?: boolean;
  onLogout?: () => Promise<void>; // 추가된 부분
}

export function MyInfoScreen({ userInfo, onClose, onRefresh, isRefreshing, onLogout }: MyInfoScreenProps) {
  const styles = getStyles();

  const renderItem = (label: string, value?: string | number | boolean | null) => {
    const display = value === undefined || value === null ? '-' : String(value);
    return (
      <View style={styles.row}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{display}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeButtonText}>닫기</Text>
        </TouchableOpacity>
        <Text style={styles.title}>내 정보</Text>
        {onRefresh && (
          <TouchableOpacity onPress={onRefresh} style={styles.refreshButton} disabled={isRefreshing}>
            {isRefreshing ? <ActivityIndicator color={styles.refreshText.color} /> : <Text style={styles.refreshText}>새로고침</Text>}
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {!userInfo && (
          <Text style={styles.helper}>로그인 정보를 불러오지 못했습니다. 새로고침을 눌러주세요.</Text>
        )}

        {userInfo && (
          <View style={styles.card}>
            {renderItem('사용자 ID', userInfo.userId || userInfo.id)}
            {renderItem('로그인 ID', userInfo.loginId)}
            {renderItem('이름', userInfo.name || userInfo.nickname)}
            {renderItem('이메일', userInfo.email)}
            {renderItem('전화번호', userInfo.phoneNumber)}
            {renderItem('제공자', userInfo.provider)}
            {renderItem('디바이스 UUID', userInfo.deviceUuid)}
            {renderItem('관리자 여부', userInfo.isAdmin)}
            {renderItem('발급 시각', userInfo.occurredAt)}
          </View>
        )}
      </ScrollView>
    </View>
  );
}


