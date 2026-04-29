import { Text, View } from 'react-native';

interface StreakCardProps {
  streakDays: number;
  totalDays: number;
}

export function StreakCard({ streakDays, totalDays }: StreakCardProps) {
  return (
    <View className="flex-row gap-3">
      <View className="flex-1 rounded-3xl bg-primary px-4 py-4">
        <Text className="text-[10px] font-black uppercase tracking-[1.5px] text-main-text/90">
          Racha
        </Text>
        <Text className="mt-1 text-3xl font-black text-main-text">{streakDays}</Text>
        <Text className="text-xs font-semibold text-main-text/80">días seguidos</Text>
      </View>
      <View className="flex-1 rounded-3xl bg-white px-4 py-4">
        <Text className="text-[10px] font-black uppercase tracking-[1.5px] text-primary">
          Juntos
        </Text>
        <Text className="mt-1 text-3xl font-black text-tandem-ink">{totalDays}</Text>
        <Text className="text-xs font-semibold text-tandem-ink-soft">días con Musi</Text>
      </View>
    </View>
  );
}
