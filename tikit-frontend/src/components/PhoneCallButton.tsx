import React from 'react';
import { Text, TouchableOpacity, Linking, Platform, StyleProp, ViewStyle, TextStyle } from 'react-native';
import Toast from 'react-native-toast-message';
interface PhoneCallButtonProps {
  phoneNumber: string;
  containerStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

const PhoneCallButton: React.FC<PhoneCallButtonProps> = ({ phoneNumber, containerStyle, textStyle }) => {

  const handlePress = () => {
    // 1. 전화번호에서 숫자만 남기고 나머지(하이픈, 공백 등) 제거
    // 예: "010-1234-5678" -> "01012345678"
    const number = phoneNumber.replace(/[^0-9]/g, '');

    // 2. 운영체제에 따라 스키마 선택
    let numberUrl = '';
    if (Platform.OS === 'ios') {
      // iOS는 'telprompt:'를 쓰면 "전화를 거시겠습니까?" 알림창이 뜹니다. (권장)
      // 그냥 'tel:'을 써도 되지만 바로 넘어갑니다.
      numberUrl = `telprompt:${number}`;
    } else {
      // 안드로이드는 'tel:'을 사용합니다.
      numberUrl = `tel:${number}`;
    }

    // 3. 전화 앱 열기
    Linking.openURL(numberUrl).catch(err => {
      Toast.show({
        type: 'error',
        text1: '오류',
        text2: '전화 앱을 열 수 없습니다.',
      });
      console.error('An error occurred', err);
    });
  };

  return (
    <TouchableOpacity 
      onPress={handlePress} 
      style={containerStyle}
    >
      <Text style={[{ fontSize: 13, color: '#FFFFFF' }, textStyle]}>
        {phoneNumber}
      </Text>
    </TouchableOpacity>
  );
};

export default PhoneCallButton;
