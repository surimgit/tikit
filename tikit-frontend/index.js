import { registerRootComponent } from 'expo';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import { getKeyHashAndroid } from '@react-native-kakao/core';
import App from './src/App';

// 앱 시작 시 Key Hash 출력 (Kakao 로그인 디버깅용)
getKeyHashAndroid().then(hash => {
  console.log('[앱시작] Kakao Key Hash:', hash);
}).catch(err => {
  console.log('[앱시작] Key Hash 조회 실패:', err);
});

function AppEntry() {
  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <NavigationContainer>
          <App />
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

registerRootComponent(AppEntry);
