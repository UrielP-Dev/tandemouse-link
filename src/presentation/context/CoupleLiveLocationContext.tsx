import * as Location from 'expo-location';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { db } from '../../config/firebase';
import { formatDistance, haversineDistanceMeters } from '../../shared/utils/haversine';
import { useCoupleSpace } from './CoupleSpaceContext';

const LIVE_LOCATIONS = 'liveLocations';

/** Si el otro no actualiza en este tiempo, avisamos que puede estar desactualizado. */
const STALE_MS = 5 * 60 * 1000;

export type LatLng = { latitude: number; longitude: number };

type PartnerPin = LatLng & { updatedAt: Date };

type CoupleLiveLocationValue = {
  sharing: boolean;
  setSharing: (value: boolean) => void | Promise<void>;
  permissionDenied: boolean;
  myLocation: LatLng | null;
  partnerLocation: PartnerPin | null;
  partnerStale: boolean;
  distanceMeters: number | null;
  distanceLabel: string;
  locationError: string | null;
};

const CoupleLiveLocationContext = createContext<CoupleLiveLocationValue | null>(null);

export function CoupleLiveLocationProvider({ children }: { children: React.ReactNode }) {
  const { coupleId, deviceId, ready } = useCoupleSpace();

  const [sharing, setSharingState] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [myLocation, setMyLocation] = useState<LatLng | null>(null);
  const [partnerLocation, setPartnerLocation] = useState<PartnerPin | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  const watchRef = useRef<Location.LocationSubscription | null>(null);

  const clearWatch = useCallback(async () => {
    watchRef.current?.remove();
    watchRef.current = null;
    setMyLocation(null);
    if (deviceId) {
      try {
        await deleteDoc(doc(db, LIVE_LOCATIONS, deviceId));
      } catch {
        // doc puede no existir
      }
    }
  }, [deviceId]);

  const setSharing = useCallback(
    async (value: boolean) => {
      if (!value) {
        setSharingState(false);
        setPermissionDenied(false);
        setLocationError(null);
        await clearWatch();
        return;
      }

      setLocationError(null);
      setPermissionDenied(false);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPermissionDenied(true);
        setLocationError('Permiso de ubicación denegado. Actívalo en Ajustes del móvil.');
        return;
      }

      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        setLocationError('El GPS parece desactivado en el dispositivo.');
        return;
      }

      setSharingState(true);
    },
    [clearWatch],
  );

  // Firestore: posición de la pareja (otros deviceId del mismo coupleId)
  useEffect(() => {
    if (!ready || !coupleId || !deviceId) {
      setPartnerLocation(null);
      return;
    }

    const q = query(collection(db, LIVE_LOCATIONS), where('coupleId', '==', coupleId));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const others = snap.docs.filter((d) => d.id !== deviceId);
        if (others.length === 0) {
          setPartnerLocation(null);
          return;
        }

        let best: { lat: number; lng: number; ms: number; d: Date } | null = null;
        for (const d of others) {
          const data = d.data();
          const lat = data.latitude;
          const lng = data.longitude;
          if (typeof lat !== 'number' || typeof lng !== 'number') {
            continue;
          }
          const ts = data.updatedAt instanceof Timestamp ? data.updatedAt : null;
          const ms = ts?.toMillis() ?? 0;
          const updatedAt = ts?.toDate() ?? new Date(0);
          if (!best || ms > best.ms) {
            best = { lat, lng, ms, d: updatedAt };
          }
        }

        if (!best) {
          setPartnerLocation(null);
          return;
        }

        setPartnerLocation({
          latitude: best.lat,
          longitude: best.lng,
          updatedAt: best.d,
        });
      },
      (err) => {
        setLocationError(err.message);
      },
    );

    return unsub;
  }, [coupleId, deviceId, ready]);

  // GPS + escritura a Firestore mientras comparte
  useEffect(() => {
    if (!sharing || !ready || !coupleId || !deviceId) {
      return;
    }

    let cancelled = false;

    void (async () => {
      try {
        watchRef.current?.remove();
        watchRef.current = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            timeInterval: 8000,
            distanceInterval: 25,
          },
          async (loc) => {
            if (cancelled) {
              return;
            }
            const latitude = loc.coords.latitude;
            const longitude = loc.coords.longitude;
            setMyLocation({ latitude, longitude });

            try {
              await setDoc(
                doc(db, LIVE_LOCATIONS, deviceId),
                {
                  coupleId,
                  latitude,
                  longitude,
                  accuracy: loc.coords.accuracy ?? null,
                  updatedAt: serverTimestamp(),
                },
                { merge: true },
              );
            } catch (e) {
              setLocationError(e instanceof Error ? e.message : 'Error al guardar ubicación');
            }
          },
        );
      } catch (e) {
        if (!cancelled) {
          setLocationError(e instanceof Error ? e.message : 'No se pudo obtener la ubicación');
          setSharingState(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      watchRef.current?.remove();
      watchRef.current = null;
      setMyLocation(null);
      if (deviceId) {
        void deleteDoc(doc(db, LIVE_LOCATIONS, deviceId)).catch(() => {});
      }
    };
  }, [sharing, ready, coupleId, deviceId]);

  const partnerStale = useMemo(() => {
    if (!partnerLocation) {
      return false;
    }
    return Date.now() - partnerLocation.updatedAt.getTime() > STALE_MS;
  }, [partnerLocation]);

  const distanceMeters = useMemo(() => {
    if (!myLocation || !partnerLocation) {
      return null;
    }
    return haversineDistanceMeters(
      myLocation.latitude,
      myLocation.longitude,
      partnerLocation.latitude,
      partnerLocation.longitude,
    );
  }, [myLocation, partnerLocation]);

  const distanceLabel = useMemo(() => {
    if (distanceMeters == null) {
      return '—';
    }
    return formatDistance(distanceMeters);
  }, [distanceMeters]);

  const value = useMemo<CoupleLiveLocationValue>(
    () => ({
      sharing,
      setSharing,
      permissionDenied,
      myLocation,
      partnerLocation,
      partnerStale,
      distanceMeters,
      distanceLabel,
      locationError,
    }),
    [
      sharing,
      setSharing,
      permissionDenied,
      myLocation,
      partnerLocation,
      partnerStale,
      distanceMeters,
      distanceLabel,
      locationError,
    ],
  );

  return (
    <CoupleLiveLocationContext.Provider value={value}>{children}</CoupleLiveLocationContext.Provider>
  );
}

export function useCoupleLiveLocation(): CoupleLiveLocationValue {
  const ctx = useContext(CoupleLiveLocationContext);
  if (!ctx) {
    throw new Error('useCoupleLiveLocation debe usarse dentro de CoupleLiveLocationProvider');
  }
  return ctx;
}
