import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTabBarBottomPadding } from '../hooks/useTabBarBottomPadding';

export function CalendarScreen() {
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
        <Text className="text-2xl font-black text-main-text">Calendario</Text>
        <Text className="mt-1 text-sm font-semibold text-tandem-ink-soft">
          Citas y rutinas compartidas con tu pareja.
        </Text>

        <View className="mt-6 rounded-[28px] bg-white p-5 shadow-sm">
          <Text className="text-xs font-black uppercase tracking-[2px] text-primary">Este mes</Text>
          <Text className="mt-3 text-lg font-black text-main-text">Próximamente</Text>
          <Text className="mt-2 text-sm leading-6 text-tandem-ink-soft">
            Aquí podréis ver eventos en común, recordatorios de cuidados de Musi y fechas
            importantes para los dos.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
