import { Text, View, Button, StyleSheet, Alert, ScrollView, Image } from 'react-native'
import React, { Component } from 'react'
import { login, logout } from '@react-native-kakao/user';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserProfile {
  id: string;
  nickname?: string;
  profileImage?: string;
  email?: string;
}

interface State {
  isLoading: boolean;
  isLoggedIn: boolean;
  user: UserProfile | null;
}

export default class loginKakao extends Component<{}, State> {
  state: State = {
    isLoading: false,
    isLoggedIn: false,
    user: null
  };

  componentDidMount() {
    this.checkLoginStatus();
  }

  checkLoginStatus = async () => {
    try {
      const savedUser = await AsyncStorage.getItem('kakaoUser');
      if (savedUser) {
        this.setState({ 
          isLoggedIn: true, 
          user: JSON.parse(savedUser) 
        });
      }
    } catch (error) {
      console.error('저장된 사용자 정보 조회 실패:', error);
    }
  };

  handleKakaoLogin = async () => {
    try {
      this.setState({ isLoading: true });
      const result = await login();
      
      console.log('카카오 로그인 성공:', result);
      
      // JWT 토큰 디코딩하여 사용자 정보 추출
      let userInfo = {
        id: '',
        nickname: '',
        profileImage: '',
        email: ''
      };
      
      if (result.idToken) {
        try {
          // JWT 토큰 파싱 (header.payload.signature)
          const payload = result.idToken.split('.')[1];
          const decoded = JSON.parse(atob(payload));
          console.log('디코딩된 사용자 정보:', decoded);
          
          userInfo = {
            id: decoded.sub || '',
            nickname: decoded.nickname || '이름 없음',
            profileImage: decoded.picture || '',
            email: decoded.email || ''
          };
        } catch (error) {
          console.error('토큰 디코딩 실패:', error);
        }
      }
      
      // 사용자 정보 저장
      await AsyncStorage.setItem('kakaoUser', JSON.stringify(userInfo));
      
      this.setState({ 
        isLoggedIn: true, 
        user: userInfo 
      });
      
      Alert.alert('성공', `${userInfo.nickname}님 환영합니다!`);
      
    } catch (error) {
      console.error('카카오 로그인 실패:', error);
      Alert.alert('오류', '카카오 로그인에 실패했습니다.');
    } finally {
      this.setState({ isLoading: false });
    }
  };

  handleLogout = async () => {
    try {
      await logout();
      await AsyncStorage.removeItem('kakaoUser');
      this.setState({ 
        isLoggedIn: false, 
        user: null 
      });
      Alert.alert('로그아웃', '로그아웃되었습니다.');
    } catch (error) {
      console.error('로그아웃 실패:', error);
      Alert.alert('오류', '로그아웃에 실패했습니다.');
    }
  };

  render() {
    if (this.state.isLoggedIn && this.state.user) {
      return (
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.title}>프로필</Text>
          
          {this.state.user.profileImage && (
            <Image 
              source={{ uri: this.state.user.profileImage }}
              style={styles.profileImage}
            />
          )}
          
          <View style={styles.profileBox}>
            <Text style={styles.label}>닉네임</Text>
            <Text style={styles.value}>{this.state.user.nickname}</Text>
            
            {this.state.user.email && (
              <>
                <Text style={styles.label}>이메일</Text>
                <Text style={styles.value}>{this.state.user.email}</Text>
              </>
            )}
            
            <Text style={styles.label}>사용자 ID</Text>
            <Text style={styles.value}>{this.state.user.id}</Text>
          </View>
          
          <Button 
            title="로그아웃"
            onPress={this.handleLogout}
            color="#FF6B6B"
          />
        </ScrollView>
      );
    }

    return (
      <View style={styles.container}>
        <Text style={styles.title}>카카오 로그인</Text>
        <Text style={styles.info}>
          카카오로 로그인하여{'\n'}
          프로필을 확인하세요.
        </Text>
        <Button 
          title={this.state.isLoading ? "로그인 중..." : "카카오로 로그인"}
          onPress={this.handleKakaoLogin}
          disabled={this.state.isLoading}
        />
      </View>
    )
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  info: {
    fontSize: 14,
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
    lineHeight: 20,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 20,
  },
  profileBox: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 20,
    marginBottom: 20,
    width: '100%',
  },
  label: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#999',
    marginTop: 15,
    marginBottom: 5,
  },
  value: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  }
});