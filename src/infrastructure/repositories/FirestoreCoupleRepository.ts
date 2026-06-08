import {
  addDoc,
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { CoupleRepository } from '../../application/services/CoupleRepository';
import { Couple } from '../../domain/entities/Couple';

function getDb() {
  return require('../../config/firebase').db;
}

function generateInviteCode(): string {
  // Chars without ambiguous lookalikes (0/O, 1/I/l)
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function toCouple(id: string, data: Record<string, unknown>): Couple {
  return {
    id,
    inviteCode: data.inviteCode as string,
    members: data.members as string[],
    createdAt: (data.createdAt as { toMillis?: () => number } | null)?.toMillis?.() ?? Date.now(),
  };
}

class FirestoreCoupleRepository implements CoupleRepository {
  async createCouple(uid: string): Promise<{ coupleId: string; inviteCode: string }> {
    const db = getDb();
    const inviteCode = generateInviteCode();
    const coupleRef = await addDoc(collection(db, 'couples'), {
      inviteCode,
      members: [uid],
      createdAt: serverTimestamp(),
    });
    await runTransaction(db, async (tx) => {
      tx.update(doc(db, 'users', uid), { coupleId: coupleRef.id });
    });
    return { coupleId: coupleRef.id, inviteCode };
  }

  async joinCouple(inviteCode: string, uid: string): Promise<string> {
    const db = getDb();
    const q = query(
      collection(db, 'couples'),
      where('inviteCode', '==', inviteCode.toUpperCase().trim()),
    );
    const snap = await getDocs(q);
    if (snap.empty) throw new Error('Código inválido. Verifica con tu pareja.');
    const coupleDoc = snap.docs[0];
    const data = coupleDoc.data() as { members: string[] };
    if (data.members.length >= 2) throw new Error('Este código ya fue usado.');
    if (data.members.includes(uid)) throw new Error('Ya estás en esta pareja.');
    await runTransaction(db, async (tx) => {
      tx.update(coupleDoc.ref, { members: [...data.members, uid] });
      tx.update(doc(db, 'users', uid), { coupleId: coupleDoc.id });
    });
    return coupleDoc.id;
  }

  subscribeToCouple(coupleId: string, cb: (couple: Couple | null) => void): () => void {
    return onSnapshot(doc(getDb(), 'couples', coupleId), (snap) => {
      cb(snap.exists() ? toCouple(coupleId, snap.data() as Record<string, unknown>) : null);
    });
  }
}

export const firestoreCoupleRepository = new FirestoreCoupleRepository();
