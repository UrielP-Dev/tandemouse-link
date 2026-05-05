import { User } from "firebase/auth";

export interface AuthRepository {
  login(email: string, password: string): Promise<User>;
  register(email: string, password: string): Promise<User>;
  logout(): Promise<void>;
}