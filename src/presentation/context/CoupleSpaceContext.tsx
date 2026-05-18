import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const COUPLE_KEY = 'tandemouse.coupleSpaceId';
const DEVICE_KEY = 'tandemouse.deviceId';

function generateDeviceId(): string {
  return `dev_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
}

function generateCoupleCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 8; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)]!;
  }
  return out;
}

type CoupleSpaceValue = {
  coupleId: string | null;
  deviceId: string | null;
  ready: boolean;
  joinCoupleSpace: (code: string) => Promise<void>;
};

const CoupleSpaceContext = createContext<CoupleSpaceValue | null>(null);

export function CoupleSpaceProvider({ children }: { children: React.ReactNode }) {
  const [coupleId, setCoupleIdState] = useState<string | null>(null);
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      let nextDevice: string | null = null;
      let nextCouple: string | null = null;

      try {
        nextDevice = await AsyncStorage.getItem(DEVICE_KEY);
        if (!nextDevice) {
          nextDevice = generateDeviceId();
          await AsyncStorage.setItem(DEVICE_KEY, nextDevice);
        }

        nextCouple = await AsyncStorage.getItem(COUPLE_KEY);
        if (!nextCouple) {
          nextCouple = generateCoupleCode();
          await AsyncStorage.setItem(COUPLE_KEY, nextCouple);
        }
      } catch (e) {
        // AsyncStorage puede fallar (permisos, almacenamiento lleno, entorno raro).
        // Seguimos con IDs en memoria para no bloquear la UI.
        console.warn('[CoupleSpace] AsyncStorage no disponible, usando sesión solo en memoria:', e);
        nextDevice = nextDevice ?? generateDeviceId();
        nextCouple = nextCouple ?? generateCoupleCode();
      }

      if (!cancelled) {
        setDeviceId(nextDevice);
        setCoupleIdState(nextCouple);
        setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const joinCoupleSpace = useCallback(async (code: string) => {
    const normalized = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (normalized.length < 4) {
      throw new Error('El código debe tener al menos 4 caracteres.');
    }
    try {
      await AsyncStorage.setItem(COUPLE_KEY, normalized);
    } catch (e) {
      console.warn('[CoupleSpace] No se pudo guardar el código en AsyncStorage:', e);
    }
    setCoupleIdState(normalized);
  }, []);

  const value = useMemo<CoupleSpaceValue>(
    () => ({
      coupleId,
      deviceId,
      ready,
      joinCoupleSpace,
    }),
    [coupleId, deviceId, joinCoupleSpace, ready],
  );

  return <CoupleSpaceContext.Provider value={value}>{children}</CoupleSpaceContext.Provider>;
}

export function useCoupleSpace(): CoupleSpaceValue {
  const ctx = useContext(CoupleSpaceContext);
  if (!ctx) {
    throw new Error('useCoupleSpace debe usarse dentro de CoupleSpaceProvider');
  }
  return ctx;
}
