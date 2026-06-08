import './global.css';

import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';

// Show notification banner while app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuthContext } from './src/presentation/context/AuthContext';
import { AuthScreen } from './src/presentation/screens/AuthScreen';
import { MainTabsScreen } from './src/presentation/screens/MainTabsScreen';
import { PairingScreen } from './src/presentation/screens/PairingScreen';

function RootNavigator() {
  const { user, loading } = useAuthContext();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color="#F2BED1" size="large" />
      </View>
    );
  }

  if (!user) return <AuthScreen />;
  if (!user.coupleId) return <PairingScreen />;
  return <MainTabsScreen />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}
