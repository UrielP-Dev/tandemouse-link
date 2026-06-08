import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { AppUser } from '../../domain/entities/User';
import { registerPushToken } from '../../infrastructure/notifications/registerPushToken';
import { firestoreUserRepository } from '../../infrastructure/repositories/FirestoreUserRepository';

function getAuth() {
  return require('../../config/firebase').auth;
}

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, nombre: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const unsubUserRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(getAuth(), (firebaseUser) => {
      unsubUserRef.current?.();
      unsubUserRef.current = null;

      if (!firebaseUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      // Si el doc no existe (usuario creado desde consola Firebase), lo creamos
      firestoreUserRepository.getUser(firebaseUser.uid).then(async (existing) => {
        if (!existing) {
          await firestoreUserRepository.createUser({
            uid: firebaseUser.uid,
            nombre: firebaseUser.email?.split('@')[0] ?? 'Usuario',
            pushToken: null,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          });
        }
      }).catch((err) => {
        Alert.alert(
          'Error de base de datos',
          `Asegúrate de que Firestore esté habilitado en Firebase Console.\n\n${err?.message ?? err}`,
        );
        setLoading(false);
      });

      // Register push token in background — don't block auth flow
      registerPushToken(firebaseUser.uid).catch(() => {});

      unsubUserRef.current = firestoreUserRepository.subscribeToUser(
        firebaseUser.uid,
        (appUser) => {
          if (appUser !== null) {
            setUser(appUser);
            setLoading(false);
          }
        },
      );
    });

    return () => {
      unsubAuth();
      unsubUserRef.current?.();
    };
  }, []);

  async function signIn(email: string, password: string) {
    await signInWithEmailAndPassword(getAuth(), email, password);
  }

  async function signUp(email: string, password: string, nombre: string) {
    const cred = await createUserWithEmailAndPassword(getAuth(), email, password);
    await firestoreUserRepository.createUser({
      uid: cred.user.uid,
      nombre,
      pushToken: null,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
  }

  async function signOut() {
    await firebaseSignOut(getAuth());
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext debe usarse dentro de AuthProvider');
  return ctx;
}
