import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTabBarBottomPadding } from '../hooks/useTabBarBottomPadding';

function Row({
  icon,
  label,
  hint,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  hint?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      className="flex-row items-center gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-sm"
    >
      <View className="h-10 w-10 items-center justify-center rounded-full bg-subtle">
        <Ionicons color="#2A1A22" name={icon} size={20} />
      </View>
      <View className="flex-1">
        <Text className="text-sm font-black text-main-text">{label}</Text>
        {hint ? <Text className="mt-0.5 text-xs text-tandem-ink-soft">{hint}</Text> : null}
      </View>
      <Ionicons color="#6B5A62" name="chevron-forward" size={18} />
    </Pressable>
  );
}

export function AccountScreen() {
  const insets = useSafeAreaInsets();
  const bottomPad = useTabBarBottomPadding();

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: bottomPad,
          paddingHorizontal: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center gap-4">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-secondary">
            <Ionicons color="#2A1A22" name="heart" size={28} />
          </View>
          <View>
            <Text className="text-xl font-black text-main-text">Pareja Tandemause</Text>
            <Text className="mt-0.5 text-sm text-tandem-ink-soft">Cuenta compartida</Text>
          </View>
        </View>

        <Text className="mb-3 mt-8 text-xs font-black uppercase tracking-[2px] text-tandem-ink-soft">
          Ajustes
        </Text>
        <View className="gap-2">
          <Row hint="Notificaciones y sonidos" icon="notifications-outline" label="Notificaciones" />
          <Row hint="Privacidad y datos" icon="lock-closed-outline" label="Privacidad" />
          <Row hint="Ayuda y contacto" icon="help-circle-outline" label="Ayuda" />
        </View>
      </ScrollView>
    </View>
  );
}
