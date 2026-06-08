import { Ping, PingType } from '../../domain/entities/Ping';

export interface PingRepository {
  send(coupleId: string, senderId: string, tipo: PingType): Promise<void>;
  subscribe(coupleId: string, cb: (pings: Ping[]) => void): () => void;
}
