import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { PingRepository } from '../../application/services/PingRepository';
import { Ping, PingType } from '../../domain/entities/Ping';

function getDb() {
  return require('../../config/firebase').db;
}

function pingsRef(coupleId: string) {
  return collection(getDb(), 'couples', coupleId, 'pings');
}

class FirestorePingRepository implements PingRepository {
  async send(coupleId: string, senderId: string, tipo: PingType): Promise<void> {
    await addDoc(pingsRef(coupleId), {
      senderId,
      tipo,
      createdAt: serverTimestamp(),
    });
  }

  subscribe(coupleId: string, cb: (pings: Ping[]) => void): () => void {
    const q = query(pingsRef(coupleId), orderBy('createdAt', 'desc'), limit(20));
    return onSnapshot(q, (snap) => {
      const pings: Ping[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          senderId: data.senderId as string,
          tipo: data.tipo as PingType,
          createdAt: (data.createdAt?.toMillis?.() ?? Date.now()) as number,
        };
      });
      cb(pings);
    });
  }
}

export const firestorePingRepository = new FirestorePingRepository();
