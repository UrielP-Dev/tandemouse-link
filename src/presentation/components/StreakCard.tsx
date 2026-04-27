import { Text, View } from 'react-native';

interface StreakCardProps {
  streakDays: number;
  totalDays: number;
}

export function StreakCard({ streakDays, totalDays }: StreakCardProps) {
  return (
    <View className="flex-row gap-3">
      <View className="flex-1 rounded-3xl bg-tandem-blue-deep px-4 py-4">
        <Text className="text-[10px] font-black uppercase tracking-[1.5px] text-tandem-sky">
          Racha
        </Text>
        <Text className="mt-1 text-3xl font-black text-white">{streakDays}</Text>
        <Text className="text-xs font-semibold text-white/80">días seguidos</Text>
      </View>
      <View className="flex-1 rounded-3xl bg-white px-4 py-4">
        <Text className="text-[10px] font-black uppercase tracking-[1.5px] text-tandem-blue-deep">
          Juntos
        </Text>
        <Text className="mt-1 text-3xl font-black text-tandem-ink">{totalDays}</Text>
        <Text className="text-xs font-semibold text-tandem-ink-soft">días con Musi</Text>
      </View>
    </View>
  );
}
