import { AppUser } from '../../domain/entities/User';

export interface UserRepository {
  getUser(uid: string): Promise<AppUser | null>;
  createUser(user: Omit<AppUser, 'coupleId'>): Promise<void>;
  updateUser(uid: string, data: Partial<AppUser>): Promise<void>;
  subscribeToUser(uid: string, cb: (user: AppUser | null) => void): () => void;
}
