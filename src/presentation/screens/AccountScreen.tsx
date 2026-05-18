import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCoupleSpace } from '../context/CoupleSpaceContext';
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
  const { coupleId, ready, joinCoupleSpace } = useCoupleSpace();
  const [joinDraft, setJoinDraft] = useState('');
  const [joinBusy, setJoinBusy] = useState(false);

  const copyCode = useCallback(async () => {
    if (coupleId) {
      await Clipboard.setStringAsync(coupleId);
    }
    Alert.alert('Copiado', 'Envía este código a tu pareja para que lo pegue en «Unirse».');
  }, [coupleId]);

  const join = useCallback(async () => {
    setJoinBusy(true);
    try {
      await joinCoupleSpace(joinDraft);
      setJoinDraft('');
      Alert.alert('Listo', 'Ahora los dos usáis el mismo espacio en la nube.');
    } catch (e) {
      Alert.alert('No se pudo unir', e instanceof Error ? e.message : 'Revisa el código.');
    } finally {
      setJoinBusy(false);
    }
  }, [joinCoupleSpace, joinDraft]);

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
          Vuestro espacio
        </Text>
        <View className="gap-3 rounded-[28px] bg-white p-5 shadow-sm">
          <Text className="text-sm font-semibold text-tandem-ink-soft">
            Misma lista de tareas y mismo álbum. Una persona comparte el código; la otra se une.
          </Text>
          <View className="rounded-2xl bg-background px-4 py-3">
            <Text className="text-[10px] font-black uppercase tracking-[1.5px] text-tandem-ink-soft">
              Código actual
            </Text>
            <Text className="mt-1 text-2xl font-black tracking-[3px] text-tandem-ink">
              {ready ? coupleId : '…'}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            className="items-center rounded-full bg-primary py-3"
            onPress={copyCode}
          >
            <Text className="text-sm font-black text-main-text">Copiar código</Text>
          </Pressable>
          <Text className="text-[10px] font-black uppercase tracking-[1.5px] text-tandem-ink-soft">
            Unirse al código de tu pareja
          </Text>
          <TextInput
            autoCapitalize="characters"
            className="rounded-2xl bg-background px-4 py-3 text-base font-black tracking-[2px] text-tandem-ink"
            editable={!joinBusy}
            onChangeText={setJoinDraft}
            placeholder="Pegar código"
            placeholderTextColor="#6B5A6299"
            value={joinDraft}
          />
          <Pressable
            accessibilityRole="button"
            className={`items-center rounded-full py-3 ${joinBusy ? 'bg-surface' : 'bg-secondary'}`}
            disabled={joinBusy}
            onPress={join}
          >
            <Text className="text-sm font-black text-main-text">Unirse a este espacio</Text>
          </Pressable>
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
