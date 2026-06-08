import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { tandemauseIdleFrames, tandemauseScreamingFrames } from '../../shared/constants/assets';
import { PingType } from '../../domain/entities/Ping';
import { ActionButton } from '../components/ActionButton';
import { PetView } from '../components/PetView';
import { StatBar } from '../components/StatBar';
import { StreakCard } from '../components/StreakCard';
import { useAuthContext } from '../context/AuthContext';
import { usePet } from '../hooks/usePet';
import { usePings } from '../hooks/usePings';
import { useTabBarBottomPadding } from '../hooks/useTabBarBottomPadding';

const PING_CONFIG: { tipo: PingType; emoji: string; label: string; bg: string }[] = [
  { tipo: 'panico', emoji: '🚨', label: 'Pánico', bg: 'bg-red-400' },
  { tipo: 'carino', emoji: '💗', label: 'Te quiero', bg: 'bg-primary' },
  { tipo: 'pensando', emoji: '💭', label: 'Te pienso', bg: 'bg-secondary' },
];

const MS_PER_DAY = 86_400_000;

export function HomeScreen() {
  const { user } = useAuthContext();
  const { pet, ready, evolutionStage, mood, actions } = usePet(user?.coupleId);
  const { send: sendPing, lastPingAt } = usePings(user?.coupleId, user?.uid);
  const [isMusicOn, setIsMusicOn] = useState(false);
  const insets = useSafeAreaInsets();
  const tabBottomPad = useTabBarBottomPadding();

  // Flash animation for incoming ping
  const flashAnim = useRef(new Animated.Value(0)).current;
  const prevPingRef = useRef<number | null>(null);
  useEffect(() => {
    if (lastPingAt && lastPingAt !== prevPingRef.current) {
      prevPingRef.current = lastPingAt;
      Animated.sequence([
        Animated.timing(flashAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(flashAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
        Animated.timing(flashAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(flashAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
      ]).start();
    }
  }, [lastPingAt, flashAnim]);

  const totalDays = ready ? Math.max(1, Math.floor((Date.now() - pet.startedAt) / MS_PER_DAY) + 1) : 1;
  const dayLabel = totalDays === 1 ? 'Día 1' : `Día ${totalDays}`;

  if (!ready) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color="#F2BED1" size="large" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: tabBottomPad,
          paddingHorizontal: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="rounded-[28px] border border-secondary/35 bg-white px-5 py-4 shadow-sm">
          <View className="flex-row items-center justify-between">
            <Text className="text-[11px] font-black uppercase tracking-[2px] text-main-text">
              Tandemause
            </Text>
            <View className="rounded-full bg-secondary px-3 py-1">
              <Text className="text-[10px] font-black uppercase tracking-[1px] text-tandem-ink">
                {dayLabel}
              </Text>
            </View>
          </View>
          <Text className="mt-2 text-3xl font-black text-tandem-ink">Cuídenlo juntos</Text>
        </View>

        <View className="mt-6 items-center">
          <PetView
            evolutionStage={evolutionStage}
            idleFrames={tandemauseIdleFrames}
            mood={mood}
            screamingFrames={tandemauseScreamingFrames}
          />
        </View>

        <View className="mt-6 gap-3 rounded-[28px] bg-surface p-5 shadow-sm">
          <Text className="text-lg font-black text-tandem-ink">Estado vital</Text>
          <StatBar label="Hambre" value={pet.hunger} />
          <StatBar label="Felicidad" value={pet.happiness} fillClassName="bg-secondary" />
          <StatBar label="Energía" value={pet.energy} />
        </View>

        <View className="mt-4 flex-row gap-3">
          <ActionButton className="bg-primary" label="Alimentar" onPress={actions.feed} />
          <ActionButton
            className="bg-secondary"
            label="Jugar"
            onPress={actions.play}
            textClassName="text-main-text"
          />
        </View>

        <View className="mt-6">
          <StreakCard streakDays={totalDays} totalDays={totalDays} />
        </View>

        {/* Ping section */}
        <Animated.View
          className="mt-6 rounded-[28px] bg-white p-5 shadow-sm"
          style={{ opacity: flashAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0.3] }) }}
        >
          <Text className="mb-3 text-lg font-black text-tandem-ink">Avisar a tu pareja</Text>
          <View className="flex-row gap-3">
            {PING_CONFIG.map(({ tipo, emoji, label, bg }) => (
              <Pressable
                className={`flex-1 items-center rounded-2xl py-4 ${bg}`}
                key={tipo}
                onPress={() => sendPing(tipo)}
                style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1 })}
              >
                <Text className="text-2xl">{emoji}</Text>
                <Text className="mt-1 text-[10px] font-black uppercase tracking-[1px] text-white">
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>

        <Pressable
          accessibilityRole="switch"
          className="mt-6 flex-row items-center justify-between rounded-[24px] bg-white px-5 py-4 shadow-sm"
          onPress={() => setIsMusicOn((value) => !value)}
        >
          <Text className="text-sm font-black text-tandem-ink">Música ambiente</Text>
          <View
            className={`flex-row items-center gap-2 rounded-full px-4 py-2 ${isMusicOn ? 'bg-primary' : 'bg-surface'}`}
          >
            <Text className={`text-base ${isMusicOn ? 'text-main-text' : 'text-tandem-ink'}`}>♪</Text>
            <Text className={`text-xs font-black uppercase tracking-[1.5px] ${isMusicOn ? 'text-main-text' : 'text-tandem-ink'}`}>
              {isMusicOn ? 'Sonando' : 'Encender'}
            </Text>
          </View>
        </Pressable>

        <View className="mt-8 items-center">
          <View className="flex-row items-center gap-1">
            <Text className="text-[11px] font-black italic text-tandem-ink">Te amo, Musi</Text>
            <Text className="text-[11px] text-secondary">♥</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
