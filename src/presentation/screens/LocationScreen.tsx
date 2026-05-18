import { useEffect, useMemo, useRef } from 'react';
import { Platform, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCoupleLiveLocation } from '../context/CoupleLiveLocationContext';
import { useCoupleSpace } from '../context/CoupleSpaceContext';
import { useTabBarBottomPadding } from '../hooks/useTabBarBottomPadding';

function formatAgo(d: Date): string {
  const s = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
  if (s < 60) {
    return `hace ${s}s`;
  }
  if (s < 3600) {
    return `hace ${Math.floor(s / 60)} min`;
  }
  return `hace ${Math.floor(s / 3600)} h`;
}

export function LocationScreen() {
  const insets = useSafeAreaInsets();
  const bottomPad = useTabBarBottomPadding();
  const { ready } = useCoupleSpace();
  const mapRef = useRef<MapView>(null);

  const {
    sharing,
    setSharing,
    permissionDenied,
    myLocation,
    partnerLocation,
    partnerStale,
    distanceLabel,
    locationError,
  } = useCoupleLiveLocation();

  const initialRegion = useMemo(() => {
    const lat = myLocation?.latitude ?? partnerLocation?.latitude ?? 40.4168;
    const lng = myLocation?.longitude ?? partnerLocation?.longitude ?? -3.7038;
    return {
      latitude: lat,
      longitude: lng,
      latitudeDelta: 0.06,
      longitudeDelta: 0.06,
    };
  }, [myLocation, partnerLocation]);

  useEffect(() => {
    const pts: { latitude: number; longitude: number }[] = [];
    if (myLocation) {
      pts.push(myLocation);
    }
    if (partnerLocation) {
      pts.push(partnerLocation);
    }
    if (pts.length === 0 || !mapRef.current) {
      return;
    }
    const t = setTimeout(() => {
      mapRef.current?.fitToCoordinates(pts, {
        edgePadding: { top: 70, right: 50, bottom: 50, left: 50 },
        animated: true,
      });
    }, 400);
    return () => clearTimeout(t);
  }, [myLocation, partnerLocation]);

  const canMap = Platform.OS !== 'web';

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: bottomPad,
          paddingHorizontal: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-2xl font-black text-main-text">Ubicación en vivo</Text>
        <Text className="mt-1 text-sm font-semibold text-tandem-ink-soft">
          Compartí solo cuando queráis. La pareja tiene que usar el mismo código en Cuenta y activar el envío
          aquí. Distancia estimada en línea recta.
        </Text>

        {!ready ? (
          <Text className="mt-4 text-sm text-tandem-ink-soft">Cargando espacio de pareja…</Text>
        ) : null}

        <View className="mt-5 flex-row items-center justify-between rounded-[24px] bg-white px-4 py-3 shadow-sm">
          <View className="flex-1 pr-3">
            <Text className="text-sm font-black text-tandem-ink">Compartir mi ubicación</Text>
            <Text className="mt-0.5 text-xs text-tandem-ink-soft">
              GPS aprox. cada ~8 s o al movernos unos metros. Se borra al apagar.
            </Text>
          </View>
          <Switch
            accessibilityRole="switch"
            disabled={!ready}
            trackColor={{ false: '#E8DDD8', true: '#EC4899AA' }}
            value={sharing}
            onValueChange={(v) => void setSharing(v)}
          />
        </View>

        {permissionDenied ? (
          <Text className="mt-3 text-center text-xs font-semibold text-red-500">
            Sin permiso de ubicación. Actívalo en Ajustes del móvil para esta app.
          </Text>
        ) : null}

        {locationError ? (
          <Text className="mt-2 text-center text-xs font-semibold text-red-500">{locationError}</Text>
        ) : null}

        <View
          className="mt-4 overflow-hidden rounded-[28px] border border-secondary/40 bg-white shadow-sm"
          style={styles.mapShell}
        >
          {canMap ? (
            <MapView
              provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
              initialRegion={initialRegion}
              loadingEnabled
              loadingIndicatorColor="#F2BED1"
              ref={mapRef}
              showsMyLocationButton={false}
              showsUserLocation={false}
              style={styles.map}
            >
              {myLocation ? (
                <Marker coordinate={myLocation} pinColor="#F2BED1" title="Yo" />
              ) : null}
              {partnerLocation ? (
                <Marker
                  coordinate={partnerLocation}
                  pinColor="#BFECFF"
                  title="Pareja"
                />
              ) : null}
            </MapView>
          ) : (
            <View className="h-72 w-full items-center justify-center bg-surface px-6">
              <Text className="text-center text-sm font-semibold text-tandem-ink-soft">
                Mapa disponible en la app para iOS y Android (no en web).
              </Text>
            </View>
          )}
        </View>

        <View className="mt-4 rounded-[24px] bg-white p-4 shadow-sm">
          <Text className="text-xs font-black uppercase tracking-[1.5px] text-primary">
            Distancia
          </Text>
          <Text className="mt-2 text-2xl font-black text-tandem-ink">{distanceLabel}</Text>
          <Text className="mt-1 text-xs text-tandem-ink-soft">
            Entre tu posición y la de tu pareja (si ambos comparten). No es ruta en coche.
          </Text>
        </View>

        <View className="mt-3 rounded-[24px] bg-surface/80 p-4">
          <Text className="text-xs font-black uppercase tracking-[1.5px] text-tandem-ink-soft">
            Pareja
          </Text>
          {partnerLocation ? (
            <>
              <Text className="mt-2 text-sm font-bold text-tandem-ink">Última posición recibida</Text>
              <Text className="mt-1 text-xs text-tandem-ink-soft">
                Actualizado {formatAgo(partnerLocation.updatedAt)}
                {partnerStale ? ' · puede estar desactualizado' : ''}
              </Text>
            </>
          ) : (
            <Text className="mt-2 text-sm text-tandem-ink-soft">
              Aún no hay datos del otro móvil. Que active “Compartir mi ubicación” con el mismo código de
              pareja.
            </Text>
          )}
        </View>

        {Platform.OS === 'android' ? (
          <View className="mt-4 rounded-2xl bg-secondary/30 px-3 py-3">
            <Text className="text-center text-xs font-semibold text-tandem-ink">
              Si el mapa sale gris o vacío: en Google Cloud activa «Maps SDK for Android», crea una clave y
              sustituye la de `app.json` → android.config.googleMaps.apiKey. Luego `npx expo prebuild --clean`
              o un build nuevo (Expo Go puede seguir en blanco hasta tener clave válida en el binario).
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

/** MapView no hereda bien altura desde NativeWind; sin esto el mapa queda colapsado (invisible). */
const MAP_HEIGHT = 320;

const styles = StyleSheet.create({
  mapShell: {
    height: MAP_HEIGHT,
    width: '100%',
    backgroundColor: '#F8E8EE',
  },
  map: {
    width: '100%',
    height: MAP_HEIGHT,
  },
});
