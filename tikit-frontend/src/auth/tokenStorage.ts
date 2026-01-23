import AsyncStorage from '@react-native-async-storage/async-storage';

export async function saveTokens(
  accessToken: string,
  refreshToken: string
) {
  await AsyncStorage.setItem('ACCESS_TOKEN', accessToken);
  await AsyncStorage.setItem('REFRESH_TOKEN', refreshToken);
}

export async function getAccessToken() {
  return AsyncStorage.getItem('ACCESS_TOKEN');
}

export async function clearTokens() {
  await AsyncStorage.removeItem('ACCESS_TOKEN');
  await AsyncStorage.removeItem('REFRESH_TOKEN');
}
