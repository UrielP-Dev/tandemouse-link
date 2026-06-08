import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { useTodos } from '../hooks/useTodos';

interface Props {
  coupleId: string | null | undefined;
  uid: string | undefined;
}

export function SharedNotes({ coupleId, uid }: Props) {
  const { todos, loading, add, toggle, remove } = useTodos(coupleId, uid);
  const [draft, setDraft] = useState('');

  const handleAdd = useCallback(() => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    add(trimmed);
    setDraft('');
  }, [draft, add]);

  if (loading) {
    return (
      <View className="items-center justify-center rounded-[28px] bg-white p-8 shadow-sm">
        <ActivityIndicator color="#F2BED1" />
      </View>
    );
  }

  return (
    <View className="gap-3 rounded-[28px] bg-white p-5 shadow-sm">
      <View className="flex-row items-center justify-between">
        <Text className="text-lg font-black text-tandem-ink">Notas para los dos</Text>
        <Text className="text-[10px] font-black uppercase tracking-[1.5px] text-primary">
          {todos.filter((t) => !t.done).length} pendientes
        </Text>
      </View>

      <View className="flex-row items-center gap-2 rounded-2xl bg-background px-3 py-2">
        <TextInput
          className="flex-1 text-sm font-semibold text-tandem-ink"
          onChangeText={setDraft}
          onSubmitEditing={handleAdd}
          placeholder="Escribe un recordatorio..."
          placeholderTextColor="#6B5A6299"
          returnKeyType="done"
          value={draft}
        />
        <Pressable
          accessibilityRole="button"
          className="rounded-full bg-primary px-4 py-2"
          onPress={handleAdd}
        >
          <Text className="text-xs font-black text-main-text">Añadir</Text>
        </Pressable>
      </View>

      <View className="gap-2">
        {todos.map((todo) => (
          <View
            className="flex-row items-center gap-3 rounded-2xl bg-surface px-3 py-3"
            key={todo.id}
          >
            <Pressable
              accessibilityRole="checkbox"
              className={`h-6 w-6 items-center justify-center rounded-md border-2 ${
                todo.done ? 'border-primary bg-primary' : 'border-tandem-ink'
              }`}
              onPress={() => toggle(todo.id, !todo.done)}
            >
              {todo.done && <Text className="text-xs font-black text-main-text">✓</Text>}
            </Pressable>
            <Text
              className={`flex-1 text-sm font-bold ${
                todo.done ? 'text-tandem-ink-soft line-through' : 'text-tandem-ink'
              }`}
            >
              {todo.text}
            </Text>
            <Pressable accessibilityRole="button" onPress={() => remove(todo.id)}>
              <Text className="text-base font-black text-tandem-ink-soft">×</Text>
            </Pressable>
          </View>
        ))}
        {todos.length === 0 && (
          <Text className="text-center text-xs font-semibold text-tandem-ink-soft">
            Aún no hay notas. Escriban la primera arriba.
          </Text>
        )}
      </View>
    </View>
  );
}
