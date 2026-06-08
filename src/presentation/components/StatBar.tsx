import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

interface StatBarProps {
  label: string;
  value: number;
  fillClassName?: string;
}

export function StatBar({ label, value, fillClassName = 'bg-primary' }: StatBarProps) {
  const clamped = Math.min(Math.max(Math.round(value), 0), 100);
  const width = useSharedValue(clamped);

  useEffect(() => {
    width.value = withTiming(clamped, { duration: 500 });
  }, [clamped, width]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`,
  }));

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Text className="text-sm font-black text-tandem-ink">{label}</Text>
        <Text className="text-sm font-black text-tandem-ink">{clamped}%</Text>
      </View>
      <View className="h-3 overflow-hidden rounded-full bg-white">
        <Animated.View className={`h-full rounded-full ${fillClassName}`} style={animatedStyle} />
      </View>
    </View>
  );
}
