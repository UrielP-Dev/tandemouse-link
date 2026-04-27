import { useCallback, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

interface SharedNote {
  id: string;
  text: string;
  done: boolean;
}

const initialNotes: SharedNote[] = [
  { id: '1', text: 'Darle de comer en la noche', done: false },
  { id: '2', text: 'Llamarnos antes de dormir', done: true },
];

export function SharedNotes() {
  const [notes, setNotes] = useState<SharedNote[]>(initialNotes);
  const [draft, setDraft] = useState('');

  const handleAdd = useCallback(() => {
    const trimmed = draft.trim();
    if (!trimmed) {
      return;
    }
    setNotes((current) => [
      ...current,
      { id: Date.now().toString(), text: trimmed, done: false },
    ]);
    setDraft('');
  }, [draft]);

  const toggleNote = useCallback((id: string) => {
    setNotes((current) =>
      current.map((note) => (note.id === id ? { ...note, done: !note.done } : note)),
    );
  }, []);

  const removeNote = useCallback((id: string) => {
    setNotes((current) => current.filter((note) => note.id !== id));
  }, []);

  return (
    <View className="gap-3 rounded-[28px] bg-white p-5 shadow-sm">
      <View className="flex-row items-center justify-between">
        <Text className="text-lg font-black text-tandem-ink">Notas para los dos</Text>
        <Text className="text-[10px] font-black uppercase tracking-[1.5px] text-tandem-blue-deep">
          {notes.filter((note) => !note.done).length} pendientes
        </Text>
      </View>

      <View className="flex-row items-center gap-2 rounded-2xl bg-tandem-sky px-3 py-2">
        <TextInput
          className="flex-1 text-sm font-semibold text-tandem-ink"
          onChangeText={setDraft}
          onSubmitEditing={handleAdd}
          placeholder="Escribe un recordatorio..."
          placeholderTextColor="#34495a99"
          returnKeyType="done"
          value={draft}
        />
        <Pressable
          accessibilityRole="button"
          className="rounded-full bg-tandem-blue-deep px-4 py-2"
          onPress={handleAdd}
        >
          <Text className="text-xs font-black text-white">Añadir</Text>
        </Pressable>
      </View>

      <View className="gap-2">
        {notes.map((note) => (
          <View
            className="flex-row items-center gap-3 rounded-2xl bg-tandem-lavender px-3 py-3"
            key={note.id}
          >
            <Pressable
              accessibilityRole="checkbox"
              className={`h-6 w-6 items-center justify-center rounded-md border-2 ${
                note.done ? 'border-tandem-blue-deep bg-tandem-blue-deep' : 'border-tandem-ink'
              }`}
              onPress={() => toggleNote(note.id)}
            >
              {note.done && <Text className="text-xs font-black text-white">✓</Text>}
            </Pressable>
            <Text
              className={`flex-1 text-sm font-bold ${
                note.done ? 'text-tandem-ink-soft line-through' : 'text-tandem-ink'
              }`}
            >
              {note.text}
            </Text>
            <Pressable accessibilityRole="button" onPress={() => removeNote(note.id)}>
              <Text className="text-base font-black text-tandem-ink-soft">×</Text>
            </Pressable>
          </View>
        ))}
        {notes.length === 0 && (
          <Text className="text-center text-xs font-semibold text-tandem-ink-soft">
            Aún no hay notas. Escriban la primera arriba.
          </Text>
        )}
      </View>
    </View>
  );
}
