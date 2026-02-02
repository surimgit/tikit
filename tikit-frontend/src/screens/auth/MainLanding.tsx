import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons } from '@expo/vector-icons';
import { mainLandingStyles as styles } from '@/styles/auth/mainLanding.styles';

interface MainLandingProps {
  onStart: () => void;
  onLogin: () => Promise<boolean>;
  onNormalLogin: (e: string, p: string) => Promise<void>;
  onSimpleLogin: () => Promise<boolean>;
  onPasswordReset: () => void;
  onFindId: () => void;
  onSignup: () => void;
}

export function MainLanding({ onNormalLogin, onSimpleLogin, onFindId, onSignup }: MainLandingProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const handleLoginPress = () => {
    if (!email || !password) {
      Alert.alert('알림', '아이디와 비밀번호를 입력해주세요.');
      return;
    }
    onNormalLogin(email, password);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <Image
            source={require('@/assets/logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
          <Text style={styles.logoText}>TIKIT</Text>
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.welcomeText}>스치면 인연 탭하면 내 사람</Text>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>아이디</Text>
          <View style={[styles.inputWrapper, emailFocused && styles.inputWrapperFocused]}>
            <Feather name="mail" size={20} color="#8B5CF6" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="아이디를 입력하세요"
              placeholderTextColor="#6B7280"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              onFocus={() => setEmailFocused(true)}
              onBlur={() => setEmailFocused(false)}
            />
          </View>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>비밀번호</Text>
          <View style={[styles.inputWrapper, passwordFocused && styles.inputWrapperFocused]}>
            <Feather name="lock" size={20} color="#8B5CF6" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="비밀번호를 입력하세요"
              placeholderTextColor="#6B7280"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              onFocus={() => setPasswordFocused(true)}
              onBlur={() => setPasswordFocused(false)}
            />
          </View>
        </View>

        <TouchableOpacity 
          onPress={handleLoginPress} 
          activeOpacity={0.8}
          style={styles.loginButton}
        >
          <LinearGradient
            colors={['#8B5CF6', '#A855F7', '#C084FC']}
            start={{ x: 0, y: 0 }} 
            end={{ x: 1, y: 0 }}
            style={styles.gradient}
          >
            <Text style={styles.loginButtonText}>로그인</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>또는</Text>
          <View style={styles.dividerLine} />
        </View>

        <Text style={styles.snsText}>SNS계정으로 간편로그인하세요</Text>
        <View style={styles.socialContainer}>
          <TouchableOpacity
            style={[styles.socialButton, styles.kakaoButton]}
            onPress={onSimpleLogin}
            activeOpacity={0.8}
          >
            <Ionicons name="chatbubble" size={28} color="#3C1E1E" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.socialButton, styles.googleButton]}
            activeOpacity={0.8}
          >
            <Ionicons name="logo-google" size={28} color="#4285F4" />
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity onPress={onFindId}>
            <Text style={styles.footerLink}>아이디/비밀번호 찾기</Text>
          </TouchableOpacity>
          <Text style={styles.footerDivider}>|</Text>
          <TouchableOpacity onPress={onSignup}>
            <Text style={styles.footerLink}>회원가입</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

