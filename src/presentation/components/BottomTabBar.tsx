import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BOTTOM_TAB_BAR_HEIGHT, type MainTabId } from '../navigation/tabTypes';

type TabItem = {
  id: MainTabId;
  label: string;
  accessibilityLabel: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconActive: keyof typeof Ionicons.glyphMap;
};

const TABS: TabItem[] = [
  { id: 'home', label: 'Inicio', accessibilityLabel: 'Inicio', icon: 'home-outline', iconActive: 'home' },
  {
    id: 'calendar',
    label: 'Calend.',
    accessibilityLabel: 'Calendario',
    icon: 'calendar-outline',
    iconActive: 'calendar',
  },
  { id: 'todo', label: 'Tareas', accessibilityLabel: 'Tareas', icon: 'list-outline', iconActive: 'list' },
  {
    id: 'location',
    label: 'Mapa',
    accessibilityLabel: 'Ubicación en tiempo real',
    icon: 'location-outline',
    iconActive: 'location',
  },
  { id: 'photos', label: 'Fotos', accessibilityLabel: 'Fotos compartidas', icon: 'images-outline', iconActive: 'images' },
  { id: 'account', label: 'Cuenta', accessibilityLabel: 'Cuenta', icon: 'person-outline', iconActive: 'person' },
];

type BottomTabBarProps = {
  active: MainTabId;
  onChange: (id: MainTabId) => void;
};

export function BottomTabBar({ active, onChange }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="border-t border-main-text/10 bg-white"
      style={{ paddingBottom: insets.bottom }}
    >
      <View
        className="flex-row items-end justify-between px-1 pt-1"
        style={{ minHeight: BOTTOM_TAB_BAR_HEIGHT }}
      >
        {TABS.map((tab) => {
          const isActive = active === tab.id;
          const name = isActive ? tab.iconActive : tab.icon;
          const color = isActive ? '#F2BED1' : '#6B5A62';
          return (
            <Pressable
              accessibilityLabel={tab.accessibilityLabel}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              className="min-w-0 flex-1 items-center justify-end py-1.5"
              key={tab.id}
              onPress={() => onChange(tab.id)}
            >
              <Ionicons name={name} size={22} color={color} />
              <Text
                className="mt-0.5 text-center text-[9px] font-bold"
                numberOfLines={1}
                style={{ color }}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
