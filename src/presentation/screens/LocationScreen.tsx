import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTabBarBottomPadding } from '../hooks/useTabBarBottomPadding';

export function LocationScreen() {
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
        <Text className="text-2xl font-black text-main-text">Ubicación en vivo</Text>
        <Text className="mt-1 text-sm font-semibold text-tandem-ink-soft">
          Compartir posición solo cuando ambos lo permitan.
        </Text>

        <View className="mt-6 overflow-hidden rounded-[28px] border border-secondary/40 bg-secondary/25">
          <View className="aspect-[4/3] w-full items-center justify-center bg-surface">
            <Text className="text-4xl">📍</Text>
            <Text className="mt-2 text-center text-sm font-bold text-main-text">
              Mapa en tiempo real
            </Text>
            <Text className="mt-1 px-6 text-center text-xs text-tandem-ink-soft">
              Conecta permisos de ubicación para veros en el mapa cuando queráis.
            </Text>
          </View>
        </View>

        <View className="mt-4 rounded-[24px] bg-white p-4 shadow-sm">
          <Text className="text-xs font-black uppercase tracking-[1.5px] text-primary">
            Estado
          </Text>
          <Text className="mt-2 text-sm text-tandem-ink-soft">
            La ubicación en directo se activará cuando integremos el servicio.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
