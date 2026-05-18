import './global.css';

import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CoupleLiveLocationProvider } from './src/presentation/context/CoupleLiveLocationContext';
import { CoupleSpaceProvider } from './src/presentation/context/CoupleSpaceContext';
import { CoupleTodosProvider } from './src/presentation/context/CoupleTodosContext';
import { MainTabsScreen } from './src/presentation/screens/MainTabsScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <CoupleSpaceProvider>
        <CoupleLiveLocationProvider>
          <CoupleTodosProvider>
            <MainTabsScreen />
            <StatusBar style="dark" />
          </CoupleTodosProvider>
        </CoupleLiveLocationProvider>
      </CoupleSpaceProvider>
    </SafeAreaProvider>
  );
}
