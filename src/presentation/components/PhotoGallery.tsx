import { Pressable, Text, View } from 'react-native';

interface PhotoSlot {
  id: string;
  caption: string;
}

const initialSlots: PhotoSlot[] = [
  { id: '1', caption: 'Hoy' },
  { id: '2', caption: 'Cita' },
  { id: '3', caption: 'Viaje' },
];

export function PhotoGallery() {
  return (
    <View className="gap-3 rounded-[28px] bg-white p-5 shadow-sm">
      <View className="flex-row items-center justify-between">
        <Text className="text-lg font-black text-tandem-ink">Álbum compartido</Text>
        <Pressable
          accessibilityRole="button"
          className="rounded-full bg-tandem-blue-deep px-3 py-1"
        >
          <Text className="text-[11px] font-black text-white">Añadir</Text>
        </Pressable>
      </View>

      <View className="flex-row gap-3">
        {initialSlots.map((slot) => (
          <View
            className="flex-1 items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-tandem-blue-deep/30 bg-tandem-sky py-6"
            key={slot.id}
          >
            <Text className="text-2xl text-tandem-blue-deep">+</Text>
            <Text className="text-[11px] font-black uppercase tracking-[1px] text-tandem-ink-soft">
              {slot.caption}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
