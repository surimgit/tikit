import React from 'react';
import { BaseToast, ErrorToast, ToastConfig } from 'react-native-toast-message';
import { LinearGradient } from 'expo-linear-gradient';
import { View, Text } from 'react-native';

const GradientToast = ({ text1, text2 }: { text1?: string; text2?: string }) => (
  <LinearGradient
    colors={['#8B5CF6', '#7C3AED']}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 0 }}
    style={{
      height: 60,
      width: '90%',
      borderRadius: 12,
      marginTop: 40,
      justifyContent: 'center',
      paddingHorizontal: 15,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 8,
    }}
  >
    <View>
      {text1 ? (
        <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#FFFFFF' }}>
          {text1}
        </Text>
      ) : null}
      {text2 ? (
        <Text style={{ fontSize: 13, color: '#E0E7FF' }}>
          {text2}
        </Text>
      ) : null}
    </View>
  </LinearGradient>
);

export const toastConfig: ToastConfig = {
  success: (props) => <GradientToast text1={props.text1} text2={props.text2} />,
  error: (props) => <GradientToast text1={props.text1} text2={props.text2} />,
};
