import { useCallback, useEffect, useState } from 'react';
import { CalendarEvent } from '../../domain/entities/CalendarEvent';
import { firestoreEventRepository } from '../../infrastructure/repositories/FirestoreEventRepository';

export function useEvents(coupleId: string | null | undefined, uid: string | undefined) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!coupleId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = firestoreEventRepository.subscribe(coupleId, (list) => {
      setEvents(list);
      setLoading(false);
    });
    return unsub;
  }, [coupleId]);

  const add = useCallback(
    (title: string, date: string, description = '') => {
      if (!coupleId || !uid) return;
      firestoreEventRepository
        .add(coupleId, { title, date, description, createdBy: uid })
        .catch(() => {});
    },
    [coupleId, uid],
  );

  const remove = useCallback(
    (id: string) => {
      if (!coupleId) return;
      firestoreEventRepository.remove(coupleId, id).catch(() => {});
    },
    [coupleId],
  );

  return { events, loading, add, remove };
}
