export type PingType = 'panico' | 'carino' | 'pensando';

export interface Ping {
  id: string;
  senderId: string;
  tipo: PingType;
  createdAt: number;
}
