import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '../components/ActionButton';
import { PetView } from '../components/PetView';
import { PhotoGallery } from '../components/PhotoGallery';
import { SharedNotes } from '../components/SharedNotes';
import { StatBar } from '../components/StatBar';
import { StreakCard } from '../components/StreakCard';
import { usePet } from '../hooks/usePet';
import { tandemauseIdleFrames, tandemauseScreamingFrames } from '../../shared/constants/assets';

export function HomeScreen() {
  const { pet, evolutionStage, mood, actions } = usePet();
  const [isMusicOn, setIsMusicOn] = useState(false);
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-tandem-sky">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 32,
          paddingHorizontal: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="rounded-[28px] bg-white px-5 py-4 shadow-sm">
          <View className="flex-row items-center justify-between">
            <Text className="text-[11px] font-black uppercase tracking-[2px] text-tandem-blue-deep">
              Tandemause
            </Text>
            <View className="rounded-full bg-tandem-pink px-3 py-1">
              <Text className="text-[10px] font-black uppercase tracking-[1px] text-tandem-ink">
                Día 1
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

        <View className="mt-6 gap-3 rounded-[28px] bg-tandem-lavender p-5 shadow-sm">
          <Text className="text-lg font-black text-tandem-ink">Estado vital</Text>
          <StatBar label="Hambre" value={pet.hunger} />
          <StatBar label="Felicidad" value={pet.happiness} />
          <StatBar label="Energía" value={pet.energy} />
        </View>

        <View className="mt-4 flex-row gap-3">
          <ActionButton
            className="bg-tandem-blue-deep"
            label="Alimentar"
            onPress={actions.feed}
          />
          <ActionButton className="bg-tandem-blue" label="Jugar" onPress={actions.play} />
        </View>

        <View className="mt-6">
          <StreakCard streakDays={3} totalDays={12} />
        </View>

        <View className="mt-6">
          <SharedNotes />
        </View>

        <View className="mt-6">
          <PhotoGallery />
        </View>

        <Pressable
          accessibilityRole="switch"
          className="mt-6 flex-row items-center justify-between rounded-[24px] bg-white px-5 py-4 shadow-sm"
          onPress={() => setIsMusicOn((value) => !value)}
        >
          <Text className="text-sm font-black text-tandem-ink">Música ambiente</Text>
          <View
            className={`flex-row items-center gap-2 rounded-full px-4 py-2 ${
              isMusicOn ? 'bg-tandem-blue-deep' : 'bg-tandem-lavender'
            }`}
          >
            <Text className={isMusicOn ? 'text-base text-white' : 'text-base text-tandem-ink'}>
              ♪
            </Text>
            <Text
              className={`text-xs font-black uppercase tracking-[1.5px] ${
                isMusicOn ? 'text-white' : 'text-tandem-ink'
              }`}
            >
              {isMusicOn ? 'Sonando' : 'Encender'}
            </Text>
          </View>
        </Pressable>

        <View className="mt-8 items-center">
          <View className="flex-row items-center gap-1">
            <Text className="text-[11px] font-black italic text-tandem-ink">Te amo, Musi</Text>
            <Text className="text-[11px] text-tandem-blue-deep">♥</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
