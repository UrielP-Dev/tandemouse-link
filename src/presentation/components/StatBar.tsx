import { Text, View } from 'react-native';

interface StatBarProps {
  label: string;
  value: number;
  fillClassName?: string;
}

export function StatBar({ label, value, fillClassName = 'bg-tandem-blue-deep' }: StatBarProps) {
  const roundedValue = Math.min(Math.max(Math.round(value), 0), 100);

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Text className="text-sm font-black text-tandem-ink">{label}</Text>
        <Text className="text-sm font-black text-tandem-ink">{roundedValue}%</Text>
      </View>
      <View className="h-3 overflow-hidden rounded-full bg-white">
        <View
          className={`h-full rounded-full ${fillClassName}`}
          style={{ width: `${roundedValue}%` }}
        />
      </View>
    </View>
  );
}
