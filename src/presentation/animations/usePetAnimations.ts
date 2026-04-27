import { useEffect } from 'react';
import {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

export function usePetAnimations() {
  const idleScale = useSharedValue(1);
  const tapScale = useSharedValue(1);

  useEffect(() => {
    idleScale.value = withRepeat(
      withSequence(
        withTiming(1.04, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, [idleScale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: idleScale.value * tapScale.value }],
  }));

  function bounce() {
    tapScale.value = withSequence(
      withTiming(1.12, { duration: 90 }),
      withSpring(1, { damping: 8, stiffness: 180 }),
    );
  }

  return {
    animatedStyle,
    bounce,
  };
}
