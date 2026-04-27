import { useCallback, useMemo, useState } from 'react';
import { ImageSourcePropType, Pressable, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { PetEvolutionStage, PetMood } from '../../domain/entities/Pet';
import { usePetAnimations } from '../animations/usePetAnimations';
import { TandemauseSprite } from './TandemauseSprite';

interface PetViewProps {
  evolutionStage: PetEvolutionStage;
  mood: PetMood;
  idleSpriteSource?: ImageSourcePropType;
  idleFrames?: ImageSourcePropType[];
  screamingFrames?: ImageSourcePropType[];
}

const moodLabels: Record<PetMood, string> = {
  happy: 'Feliz',
  calm: 'Tranquilo',
  tired: 'Cansado',
  hungry: 'Hambriento',
};

const stageLabels: Record<PetEvolutionStage, string> = {
  baby: 'Bebé',
  growing: 'Creciendo',
  bonded: 'Conectado',
};

export function PetView({
  evolutionStage,
  mood,
  idleSpriteSource,
  idleFrames,
  screamingFrames,
}: PetViewProps) {
  const { animatedStyle } = usePetAnimations();
  const [isScreaming, setIsScreaming] = useState(false);
  const [screamingReplayKey, setScreamingReplayKey] = useState(0);
  const screamingTransitionFrames = useMemo(() => {
    if (!screamingFrames?.length) {
      return undefined;
    }

    const transitionIntro = idleFrames?.slice(0, 3) ?? [];
    const transitionOutro = idleFrames?.slice(0, 3) ?? [];

    return [...transitionIntro, ...screamingFrames, ...transitionOutro];
  }, [idleFrames, screamingFrames]);
  const activeFrames =
    isScreaming && screamingTransitionFrames?.length ? screamingTransitionFrames : idleFrames;

  const handlePress = useCallback(() => {
    setIsScreaming(true);
    setScreamingReplayKey((key) => key + 1);
  }, []);

  const handleScreamingEnd = useCallback(() => {
    setIsScreaming(false);
  }, []);

  return (
    <Pressable accessibilityRole="button" className="items-center" onPress={handlePress}>
      <Animated.View
        className="items-center justify-center"
        style={isScreaming ? undefined : animatedStyle}
      >
        {isScreaming && (
          <View className="absolute -top-8 z-10 rounded-3xl bg-tandem-blue-deep px-5 py-2 shadow-lg">
            <Text className="text-lg font-black text-white">¡AAAH!</Text>
          </View>
        )}
        <TandemauseSprite
          frameDuration={isScreaming ? 38 : 80}
          frames={activeFrames}
          loop={!isScreaming}
          onAnimationEnd={isScreaming ? handleScreamingEnd : undefined}
          replayKey={screamingReplayKey}
          source={idleSpriteSource}
        />
      </Animated.View>
      <View className="mt-4 flex-row gap-2">
        <View className="rounded-full bg-tandem-blue-deep px-4 py-1.5">
          <Text className="text-sm font-black text-white">{moodLabels[mood]}</Text>
        </View>
        <View className="rounded-full bg-white px-4 py-1.5">
          <Text className="text-sm font-black text-tandem-ink">{stageLabels[evolutionStage]}</Text>
        </View>
      </View>
    </Pressable>
  );
}
