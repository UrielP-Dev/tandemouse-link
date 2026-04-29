import './global.css';

import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MainTabsScreen } from './src/presentation/screens/MainTabsScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <MainTabsScreen />
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}
