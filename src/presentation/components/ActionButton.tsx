import { Pressable, Text } from 'react-native';

interface ActionButtonProps {
  label: string;
  onPress: () => void;
  className?: string;
  textClassName?: string;
}

export function ActionButton({
  label,
  onPress,
  className = 'bg-primary',
  textClassName = 'text-main-text',
}: ActionButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      className={`flex-1 items-center rounded-3xl px-5 py-4 shadow-sm ${className}`}
      onPress={onPress}
      style={({ pressed }) => ({
        opacity: pressed ? 0.82 : 1,
        transform: [{ scale: pressed ? 0.98 : 1 }],
      })}
    >
      <Text className={`text-base font-black ${textClassName}`}>{label}</Text>
    </Pressable>
  );
}
