import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PhotoGallery } from '../components/PhotoGallery';
import { useTabBarBottomPadding } from '../hooks/useTabBarBottomPadding';

export function PhotosScreen() {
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
        <Text className="text-2xl font-black text-main-text">Fotos compartidas</Text>
        <Text className="mt-1 text-sm font-semibold text-tandem-ink-soft">
          Momentos del mismo álbum para los dos.
        </Text>

        <View className="mt-6">
          <PhotoGallery />
        </View>
      </ScrollView>
    </View>
  );
}
