import './src/polyfills/textEncoding'; // Must be first
import { registerRootComponent } from 'expo';



import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LogBox, StyleSheet } from 'react-native';
import App from './src/App';

// RN warns on every console.warn, which clutters the in-app overlay, so we silence them globally.
LogBox.ignoreAllLogs(true);
console.warn = () => {};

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
