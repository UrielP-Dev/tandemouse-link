import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import { EventRepository } from '../../application/services/EventRepository';
import { CalendarEvent } from '../../domain/entities/CalendarEvent';

function getDb() {
  return require('../../config/firebase').db;
}

function eventsCol(coupleId: string) {
  return collection(getDb(), 'couples', coupleId, 'events');
}

function fromDoc(id: string, data: Record<string, unknown>): CalendarEvent {
  return {
    id,
    title: (data.title as string) ?? '',
    date: (data.date as string) ?? '',
    description: (data.description as string) ?? '',
    createdBy: (data.createdBy as string) ?? '',
    createdAt: (data.createdAt as number) ?? Date.now(),
  };
}

class FirestoreEventRepository implements EventRepository {
  subscribe(coupleId: string, cb: (events: CalendarEvent[]) => void): () => void {
    const q = query(eventsCol(coupleId), orderBy('date', 'asc'));
    return onSnapshot(q, (snap) => {
      cb(snap.docs.map((d) => fromDoc(d.id, d.data() as Record<string, unknown>)));
    });
  }

  async add(
    coupleId: string,
    event: Omit<CalendarEvent, 'id' | 'createdAt'>,
  ): Promise<void> {
    await addDoc(eventsCol(coupleId), { ...event, createdAt: Date.now() });
  }

  async remove(coupleId: string, id: string): Promise<void> {
    await deleteDoc(doc(getDb(), 'couples', coupleId, 'events', id));
  }
}

export const firestoreEventRepository = new FirestoreEventRepository();
