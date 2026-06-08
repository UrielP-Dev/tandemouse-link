export interface AppUser {
  uid: string;
  nombre: string;
  pushToken: string | null;
  timezone: string;
  coupleId: string | null;
}
