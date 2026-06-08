import { CalendarEvent } from '../../domain/entities/CalendarEvent';

export interface EventRepository {
  subscribe(coupleId: string, cb: (events: CalendarEvent[]) => void): () => void;
  add(coupleId: string, event: Omit<CalendarEvent, 'id' | 'createdAt'>): Promise<void>;
  remove(coupleId: string, id: string): Promise<void>;
}
