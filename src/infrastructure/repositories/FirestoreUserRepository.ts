import { doc, getDoc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { UserRepository } from '../../application/services/UserRepository';
import { AppUser } from '../../domain/entities/User';

// Lazy import to avoid circular init issues at module load time
function getDb() {
  return require('../../config/firebase').db;
}

function toUser(uid: string, data: Record<string, unknown>): AppUser {
  return {
    uid,
    nombre: (data.nombre as string) ?? '',
    pushToken: (data.pushToken as string | null) ?? null,
    timezone: (data.timezone as string) ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
    coupleId: (data.coupleId as string | null) ?? null,
  };
}

class FirestoreUserRepository implements UserRepository {
  async getUser(uid: string): Promise<AppUser | null> {
    const snap = await getDoc(doc(getDb(), 'users', uid));
    if (!snap.exists()) return null;
    return toUser(uid, snap.data() as Record<string, unknown>);
  }

  async createUser(user: Omit<AppUser, 'coupleId'>): Promise<void> {
    await setDoc(doc(getDb(), 'users', user.uid), {
      nombre: user.nombre,
      pushToken: user.pushToken,
      timezone: user.timezone,
      coupleId: null,
    });
  }

  async updateUser(uid: string, data: Partial<AppUser>): Promise<void> {
    await updateDoc(doc(getDb(), 'users', uid), data as Record<string, unknown>);
  }

  subscribeToUser(uid: string, cb: (user: AppUser | null) => void): () => void {
    return onSnapshot(doc(getDb(), 'users', uid), (snap) => {
      cb(snap.exists() ? toUser(uid, snap.data() as Record<string, unknown>) : null);
    });
  }
}

export const firestoreUserRepository = new FirestoreUserRepository();
