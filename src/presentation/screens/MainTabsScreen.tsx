import { useState } from 'react';
import { View } from 'react-native';
import { BottomTabBar } from '../components/BottomTabBar';
import type { MainTabId } from '../navigation/tabTypes';
import { AccountScreen } from './AccountScreen';
import { CalendarScreen } from './CalendarScreen';
import { HomeScreen } from './HomeScreen';
import { LocationScreen } from './LocationScreen';
import { PhotosScreen } from './PhotosScreen';
import { TodoScreen } from './TodoScreen';

export function MainTabsScreen() {
  const [active, setActive] = useState<MainTabId>('home');

  return (
    <View className="flex-1">
      <View className="flex-1">
        {active === 'home' && <HomeScreen />}
        {active === 'calendar' && <CalendarScreen />}
        {active === 'todo' && <TodoScreen />}
        {active === 'location' && <LocationScreen />}
        {active === 'photos' && <PhotosScreen />}
        {active === 'account' && <AccountScreen />}
      </View>
      <BottomTabBar active={active} onChange={setActive} />
    </View>
  );
}
