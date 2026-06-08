import { Couple } from '../../domain/entities/Couple';

export interface CoupleRepository {
  createCouple(uid: string): Promise<{ coupleId: string; inviteCode: string }>;
  joinCouple(inviteCode: string, uid: string): Promise<string>;
  subscribeToCouple(coupleId: string, cb: (couple: Couple | null) => void): () => void;
}
