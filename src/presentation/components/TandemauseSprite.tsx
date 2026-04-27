import { useEffect, useState } from 'react';
import { Image, ImageSourcePropType, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

interface TandemauseSpriteProps {
  source?: ImageSourcePropType;
  frames?: ImageSourcePropType[];
  frameDuration?: number;
  frameSize?: number;
  frameCount?: number;
  displaySize?: number;
  loop?: boolean;
  onAnimationEnd?: () => void;
  replayKey?: number;
}

export function TandemauseSprite({
  source,
  frames,
  frameDuration = 80,
  frameSize = 384,
  frameCount = 16,
  displaySize = 240,
  loop = true,
  onAnimationEnd,
  replayKey = 0,
}: TandemauseSpriteProps) {
  const [currentFrame, setCurrentFrame] = useState(0);
  const progress = useSharedValue(0);
  const scale = displaySize / frameSize;

  useEffect(() => {
    progress.value = withRepeat(
      withTiming(frameCount, {
        duration: 1300,
        easing: Easing.linear,
      }),
      -1,
      false,
    );
  }, [frameCount, progress]);

  const spriteStyle = useAnimatedStyle(() => {
    const frame = Math.min(Math.floor(progress.value), frameCount - 1);

    return {
      transform: [{ translateX: -frame * frameSize * scale }],
    };
  });

  useEffect(() => {
    setCurrentFrame(0);
  }, [frames, replayKey]);

  useEffect(() => {
    if (!frames?.length) {
      return;
    }

    if (!loop && currentFrame === frames.length - 1) {
      const timeoutId = setTimeout(() => {
        onAnimationEnd?.();
      }, frameDuration);

      return () => clearTimeout(timeoutId);
    }

    const timeoutId = setTimeout(() => {
      setCurrentFrame((frame) => {
        const nextFrame = frame + 1;

        return loop ? nextFrame % frames.length : Math.min(nextFrame, frames.length - 1);
      });
    }, frameDuration);

    return () => clearTimeout(timeoutId);
  }, [currentFrame, frameDuration, frames, loop, onAnimationEnd]);

  if (frames?.length) {
    const safeFrame = Math.min(currentFrame, frames.length - 1);

    return (
      <View
        className="items-center justify-center overflow-hidden"
        style={{ height: displaySize, width: displaySize }}
      >
        <Image
          resizeMode="contain"
          source={frames[safeFrame]}
          style={{ height: displaySize, width: displaySize }}
        />
      </View>
    );
  }

  if (!source) {
    return (
      <View className="h-60 w-60 items-center justify-center rounded-[64px] border-4 border-white bg-pet-baby shadow-xl">
        <View className="absolute -top-4 h-10 w-16 rounded-t-3xl bg-white/40" />
        <View className="flex-row gap-10">
          <View className="h-10 w-8 rounded-full bg-plum" />
          <View className="h-10 w-8 rounded-full bg-plum" />
        </View>
        <View className="mt-8 h-5 w-16 rounded-b-full border-b-4 border-plum" />
        <Text className="mt-5 text-xs font-black uppercase tracking-[2px] text-plum">
          tandemause
        </Text>
      </View>
    );
  }

  return (
    <View
      className="overflow-hidden rounded-[48px]"
      style={{ height: displaySize, width: displaySize }}
    >
      <Animated.Image
        resizeMode="contain"
        source={source}
        style={[
          {
            height: displaySize,
            width: displaySize * frameCount,
          },
          spriteStyle,
        ]}
      />
    </View>
  );
}
