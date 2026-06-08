import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SharedNotes } from '../components/SharedNotes';
import { useAuthContext } from '../context/AuthContext';
import { useTabBarBottomPadding } from '../hooks/useTabBarBottomPadding';

export function TodoScreen() {
  const { user } = useAuthContext();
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
        <Text className="text-2xl font-black text-main-text">Tareas</Text>
        <Text className="mt-1 text-sm font-semibold text-tandem-ink-soft">
          Lista compartida para lo que tenéis pendiente los dos.
        </Text>

        <View className="mt-6">
          <SharedNotes coupleId={user?.coupleId} uid={user?.uid} />
        </View>
      </ScrollView>
    </View>
  );
}
