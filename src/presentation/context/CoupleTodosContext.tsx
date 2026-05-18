import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  type DocumentData,
} from 'firebase/firestore';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Alert } from 'react-native';
import { db } from '../../config/firebase';
import type { CoupleTodo } from '../../domain/entities/coupleContent';
import { useCoupleSpace } from './CoupleSpaceContext';

const TODOS = 'todos';

function mapTodo(id: string, data: DocumentData): CoupleTodo {
  return {
    id,
    coupleId: String(data.coupleId ?? ''),
    title: String(data.title ?? ''),
    done: Boolean(data.done),
    dueAt: data.dueAt instanceof Timestamp ? data.dueAt : null,
    place: data.place == null || data.place === '' ? null : String(data.place),
    reminderEnabled: Boolean(data.reminderEnabled),
    reminderOffsetMinutes:
      typeof data.reminderOffsetMinutes === 'number' ? data.reminderOffsetMinutes : null,
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt : null,
    createdBy: String(data.createdBy ?? ''),
    updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt : null,
  };
}

function useCoupleTodosValue(coupleId: string | null, deviceId: string | null) {
  const [todos, setTodos] = useState<CoupleTodo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const initialSyncRef = useRef(true);
  const deviceRef = useRef(deviceId);

  useEffect(() => {
    deviceRef.current = deviceId;
  }, [deviceId]);

  useEffect(() => {
    if (!coupleId) {
      setTodos([]);
      setLoading(false);
      return;
    }

    initialSyncRef.current = true;
    setLoading(true);
    setError(null);

    const q = query(collection(db, TODOS), where('coupleId', '==', coupleId));

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const next: CoupleTodo[] = snapshot.docs
          .map((d) => mapTodo(d.id, d.data()))
          .sort((a, b) => {
            const ta = a.createdAt?.toMillis() ?? 0;
            const tb = b.createdAt?.toMillis() ?? 0;
            return tb - ta;
          });

        if (!initialSyncRef.current) {
          for (const change of snapshot.docChanges()) {
            if (change.type !== 'added') {
              continue;
            }
            const data = change.doc.data();
            const createdBy = String(data.createdBy ?? '');
            const fromPartner =
              createdBy && deviceRef.current && createdBy !== deviceRef.current;
            const notLocalPending = !change.doc.metadata.hasPendingWrites;
            if (fromPartner && notLocalPending) {
              const title = String(data.title ?? 'Nueva tarea');
              Alert.alert('Nueva tarea en pareja', title);
            }
          }
        }

        initialSyncRef.current = false;
        setTodos(next);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return unsub;
  }, [coupleId]);

  const addTodo = useCallback(
    async (input: {
      title: string;
      dueAt: Date | null;
      place: string | null;
      reminderEnabled: boolean;
      reminderOffsetMinutes: number | null;
    }) => {
      if (!coupleId || !deviceId) {
        return;
      }
      const trimmed = input.title.trim();
      if (!trimmed) {
        return;
      }

      const payload = {
        coupleId,
        title: trimmed,
        done: false,
        dueAt: input.dueAt ? Timestamp.fromDate(input.dueAt) : null,
        place: input.place?.trim() || null,
        reminderEnabled: input.reminderEnabled,
        reminderOffsetMinutes: input.reminderEnabled ? input.reminderOffsetMinutes : null,
        createdBy: deviceId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await addDoc(collection(db, TODOS), payload);
    },
    [coupleId, deviceId],
  );

  const updateTodo = useCallback(
    async (
      todoId: string,
      input: {
        title: string;
        dueAt: Date | null;
        place: string | null;
        reminderEnabled: boolean;
        reminderOffsetMinutes: number | null;
      },
    ) => {
      const trimmed = input.title.trim();
      if (!trimmed) {
        return;
      }

      await updateDoc(doc(db, TODOS, todoId), {
        title: trimmed,
        dueAt: input.dueAt ? Timestamp.fromDate(input.dueAt) : null,
        place: input.place?.trim() || null,
        reminderEnabled: input.reminderEnabled,
        reminderOffsetMinutes: input.reminderEnabled ? input.reminderOffsetMinutes : null,
        updatedAt: serverTimestamp(),
      });
    },
    [],
  );

  const toggleTodo = useCallback(async (todo: CoupleTodo) => {
    await updateDoc(doc(db, TODOS, todo.id), {
      done: !todo.done,
      updatedAt: serverTimestamp(),
    });
  }, []);

  const deleteTodo = useCallback(async (todoId: string) => {
    await deleteDoc(doc(db, TODOS, todoId));
  }, []);

  return {
    todos,
    loading,
    error,
    addTodo,
    updateTodo,
    toggleTodo,
    deleteTodo,
  };
}

export type CoupleTodosContextValue = ReturnType<typeof useCoupleTodosValue>;

const CoupleTodosContext = createContext<CoupleTodosContextValue | null>(null);

export function CoupleTodosProvider({ children }: { children: React.ReactNode }) {
  const { coupleId, deviceId, ready } = useCoupleSpace();
  const value = useCoupleTodosValue(ready ? coupleId : null, ready ? deviceId : null);

  return <CoupleTodosContext.Provider value={value}>{children}</CoupleTodosContext.Provider>;
}

export function useCoupleTodos(): CoupleTodosContextValue {
  const ctx = useContext(CoupleTodosContext);
  if (!ctx) {
    throw new Error('useCoupleTodos debe usarse dentro de CoupleTodosProvider');
  }
  return ctx;
}
