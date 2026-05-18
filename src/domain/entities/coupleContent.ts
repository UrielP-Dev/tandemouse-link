import type { Timestamp } from 'firebase/firestore';

export type PhotoModeId = 'today' | 'date' | 'trip';

export interface CoupleTodo {
  id: string;
  coupleId: string;
  title: string;
  done: boolean;
  dueAt: Timestamp | null;
  place: string | null;
  reminderEnabled: boolean;
  reminderOffsetMinutes: number | null;
  createdAt: Timestamp | null;
  createdBy: string;
  updatedAt: Timestamp | null;
}

export interface CouplePhoto {
  id: string;
  coupleId: string;
  mode: PhotoModeId;
  downloadUrl: string;
  storagePath: string;
  caption: string | null;
  createdAt: Timestamp | null;
  createdBy: string;
}

export const PHOTO_MODES: readonly { id: PhotoModeId; label: string }[] = [
  { id: 'today', label: 'Hoy' },
  { id: 'date', label: 'Cita' },
  { id: 'trip', label: 'Viaje' },
] as const;

export const REMINDER_OPTIONS: readonly { label: string; minutes: number }[] = [
  { label: '15 min antes', minutes: 15 },
  { label: '1 hora antes', minutes: 60 },
  { label: '1 día antes', minutes: 1440 },
] as const;
