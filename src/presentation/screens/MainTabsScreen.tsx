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

const TABS: { id: MainTabId; Screen: React.ComponentType }[] = [
  { id: 'home', Screen: HomeScreen },
  { id: 'calendar', Screen: CalendarScreen },
  { id: 'todo', Screen: TodoScreen },
  { id: 'location', Screen: LocationScreen },
  { id: 'photos', Screen: PhotosScreen },
  { id: 'account', Screen: AccountScreen },
];

export function MainTabsScreen() {
  const [active, setActive] = useState<MainTabId>('home');

  return (
    <View className="flex-1">
      <View className="flex-1">
        {TABS.map(({ id, Screen }) => (
          <View key={id} style={{ flex: 1, display: active === id ? 'flex' : 'none' }}>
            <Screen />
          </View>
        ))}
      </View>
      <BottomTabBar active={active} onChange={setActive} />
    </View>
  );
}
