import { useCallback, useEffect, useState } from 'react';
import { Todo } from '../../domain/entities/Todo';
import { firestoreTodoRepository } from '../../infrastructure/repositories/FirestoreTodoRepository';

export function useTodos(coupleId: string | null | undefined, uid: string | undefined) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!coupleId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = firestoreTodoRepository.subscribe(coupleId, (list) => {
      setTodos(list);
      setLoading(false);
    });
    return unsub;
  }, [coupleId]);

  const add = useCallback(
    (text: string) => {
      if (!coupleId || !uid) return;
      firestoreTodoRepository.add(coupleId, text, uid).catch(() => {});
    },
    [coupleId, uid],
  );

  const toggle = useCallback(
    (id: string, done: boolean) => {
      if (!coupleId) return;
      firestoreTodoRepository.toggle(coupleId, id, done).catch(() => {});
    },
    [coupleId],
  );

  const remove = useCallback(
    (id: string) => {
      if (!coupleId) return;
      firestoreTodoRepository.remove(coupleId, id).catch(() => {});
    },
    [coupleId],
  );

  return { todos, loading, add, toggle, remove };
}
