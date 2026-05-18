import { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { CoupleTodo } from '../../domain/entities/coupleContent';
import { useCoupleTodos } from '../context/CoupleTodosContext';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function subtitleForHome(todo: CoupleTodo): string | null {
  const parts: string[] = [];
  if (todo.dueAt) {
    const d = todo.dueAt.toDate();
    parts.push(`${pad2(d.getDate())}/${pad2(d.getMonth() + 1)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`);
  }
  if (todo.place) {
    parts.push(todo.place);
  }
  return parts.length > 0 ? parts.join(' · ') : null;
}

/**
 * Vista compacta en inicio: tareas pendientes con check para marcar hecho (misma lógica que en Tareas).
 */
export function HomeUpcomingTodos() {
  const { todos, loading, error, toggleTodo } = useCoupleTodos();

  const pendingPreview = useMemo(
    () => todos.filter((t) => !t.done).slice(0, 6),
    [todos],
  );

  if (loading || pendingPreview.length === 0) {
    return null;
  }

  return (
    <View className="mt-6 rounded-[28px] border border-primary/25 bg-white p-5 shadow-sm">
      <View className="flex-row items-center justify-between">
        <Text className="text-lg font-black text-tandem-ink">Por hacer</Text>
        <Text className="text-[10px] font-black uppercase tracking-[1.5px] text-tandem-ink-soft">
          En vivo
        </Text>
      </View>
      <Text className="mt-1 text-xs font-semibold text-tandem-ink-soft">
        Marca el check cuando lo terminéis. Para editar fecha o lugar, id a Tareas y tocá el nombre.
      </Text>

      {error ? (
        <Text className="mt-2 text-xs font-semibold text-red-500">{error}</Text>
      ) : null}

      <View className="mt-4 gap-2">
        {pendingPreview.map((todo) => {
          const sub = subtitleForHome(todo);
          return (
            <View
              className="flex-row items-center gap-3 rounded-2xl bg-surface px-3 py-2.5"
              key={todo.id}
            >
              <Pressable
                accessibilityLabel={`Marcar como hecha: ${todo.title}`}
                accessibilityRole="checkbox"
                className="h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 border-tandem-ink"
                hitSlop={10}
                onPress={() => toggleTodo(todo)}
              >
                <View className="h-full w-full" />
              </Pressable>
              <View className="min-w-0 flex-1">
                <Text className="text-sm font-black text-tandem-ink">{todo.title}</Text>
                {sub ? (
                  <Text className="mt-0.5 text-[11px] font-semibold text-tandem-ink-soft">
                    {sub}
                  </Text>
                ) : null}
              </View>
            </View>
          );
        })}
      </View>

      <Text className="mt-4 text-[11px] font-black uppercase tracking-[1px] text-primary">
        Gestionar en Tareas
      </Text>
    </View>
  );
}
