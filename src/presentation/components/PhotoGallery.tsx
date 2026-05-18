import * as ImagePicker from 'expo-image-picker';
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  type DocumentData,
} from 'firebase/firestore';
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { db, storage } from '../../config/firebase';
import type { CouplePhoto, PhotoModeId } from '../../domain/entities/coupleContent';
import { PHOTO_MODES } from '../../domain/entities/coupleContent';
import { useCoupleSpace } from '../context/CoupleSpaceContext';

const PHOTOS = 'photos';

function mapPhoto(id: string, data: DocumentData): CouplePhoto {
  return {
    id,
    coupleId: String(data.coupleId ?? ''),
    mode: (data.mode === 'today' || data.mode === 'date' || data.mode === 'trip'
      ? data.mode
      : 'today') as PhotoModeId,
    downloadUrl: String(data.downloadUrl ?? ''),
    storagePath: String(data.storagePath ?? ''),
    caption: data.caption == null || data.caption === '' ? null : String(data.caption),
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt : null,
    createdBy: String(data.createdBy ?? ''),
  };
}

export function PhotoGallery() {
  const { coupleId, deviceId, ready } = useCoupleSpace();
  const [photos, setPhotos] = useState<CouplePhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [filterMode, setFilterMode] = useState<PhotoModeId | 'all'>('all');

  useEffect(() => {
    if (!ready || !coupleId) {
      setPhotos([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const q = query(collection(db, PHOTOS), where('coupleId', '==', coupleId));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const next = snap.docs
          .map((d) => mapPhoto(d.id, d.data()))
          .sort((a, b) => {
            const ta = a.createdAt?.toMillis() ?? 0;
            const tb = b.createdAt?.toMillis() ?? 0;
            return tb - ta;
          });
        setPhotos(next);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return unsub;
  }, [coupleId, ready]);

  const visible = photos.filter((p) => filterMode === 'all' || p.mode === filterMode);

  const pickAndUpload = useCallback(
    async (mode: PhotoModeId) => {
      if (!coupleId || !deviceId) {
        return;
      }

      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        setError('Necesitamos acceso a la galería para subir fotos.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.85,
      });

      if (result.canceled || !result.assets[0]) {
        return;
      }

      const asset = result.assets[0];
      setUploading(true);
      setError(null);

      try {
        const photoRef = doc(collection(db, PHOTOS));
        const photoId = photoRef.id;
        const path = `couple-photos/${coupleId}/${photoId}.jpg`;
        const refStorage = storageRef(storage, path);

        const response = await fetch(asset.uri);
        const blob = await response.blob();

        await uploadBytes(refStorage, blob);
        const downloadUrl = await getDownloadURL(refStorage);

        await setDoc(photoRef, {
          coupleId,
          mode,
          downloadUrl,
          storagePath: path,
          caption: null,
          createdBy: deviceId,
          createdAt: serverTimestamp(),
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : 'No se pudo subir la foto.');
      } finally {
        setUploading(false);
      }
    },
    [coupleId, deviceId],
  );

  if (!ready) {
    return (
      <View className="rounded-[28px] bg-white p-5 shadow-sm">
        <Text className="text-sm font-semibold text-tandem-ink-soft">Cargando…</Text>
      </View>
    );
  }

  return (
    <View className="gap-3 rounded-[28px] bg-white p-5 shadow-sm">
      <View className="flex-row items-center justify-between">
        <Text className="text-lg font-black text-tandem-ink">Álbum compartido</Text>
        {uploading ? <ActivityIndicator color="#EC4899" /> : null}
      </View>

      <Text className="text-xs font-semibold text-tandem-ink-soft">
        Tres modos para ordenar vuestros momentos. Cada tarjeta sube en ese modo y se guarda en Firebase.
      </Text>

      {error ? (
        <Text className="text-xs font-semibold text-red-500">
          {error}
          {'\n'}
          Revisa Storage y reglas de Firestore en la consola de Firebase.
        </Text>
      ) : null}

      <View className="flex-row flex-wrap gap-2">
        <Pressable
          accessibilityRole="button"
          className={`rounded-full px-3 py-1.5 ${filterMode === 'all' ? 'bg-primary' : 'bg-surface'}`}
          onPress={() => setFilterMode('all')}
        >
          <Text
            className={`text-[10px] font-black uppercase tracking-[1px] ${
              filterMode === 'all' ? 'text-main-text' : 'text-tandem-ink'
            }`}
          >
            Todas
          </Text>
        </Pressable>
        {PHOTO_MODES.map((m) => (
          <Pressable
            accessibilityRole="button"
            className={`rounded-full px-3 py-1.5 ${
              filterMode === m.id ? 'bg-primary' : 'bg-surface'
            }`}
            key={m.id}
            onPress={() => setFilterMode(m.id)}
          >
            <Text
              className={`text-[10px] font-black uppercase tracking-[1px] ${
                filterMode === m.id ? 'text-main-text' : 'text-tandem-ink'
              }`}
            >
              {m.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View className="flex-row gap-3">
        {PHOTO_MODES.map((slot, index) => (
          <Pressable
            accessibilityRole="button"
            className={`flex-1 items-center justify-center gap-1 rounded-2xl border-2 border-dashed bg-background py-5 ${
              index === 0 ? 'border-secondary/45' : 'border-primary/30'
            }`}
            disabled={uploading}
            key={slot.id}
            onPress={() => pickAndUpload(slot.id)}
          >
            <Text className={`text-2xl ${index === 0 ? 'text-secondary' : 'text-primary'}`}>+</Text>
            <Text className="text-[11px] font-black uppercase tracking-[1px] text-tandem-ink-soft">
              Subir · {slot.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {loading ? (
        <Text className="text-center text-xs font-semibold text-tandem-ink-soft">Sincronizando álbum…</Text>
      ) : null}

      <ScrollView className="max-h-80" nestedScrollEnabled showsVerticalScrollIndicator={false}>
        <View className="flex-row flex-wrap gap-2">
          {visible.map((p) => (
            <View className="w-[31%] overflow-hidden rounded-2xl bg-surface" key={p.id}>
              <Image
                accessibilityLabel="Foto compartida"
                className="aspect-square w-full bg-background"
                source={{ uri: p.downloadUrl }}
              />
              <Text className="px-1 py-1 text-[9px] font-black uppercase text-tandem-ink-soft">
                {PHOTO_MODES.find((m) => m.id === p.mode)?.label ?? p.mode}
              </Text>
            </View>
          ))}
        </View>
        {visible.length === 0 && !loading ? (
          <Text className="py-6 text-center text-xs font-semibold text-tandem-ink-soft">
            Todavía no hay fotos en este filtro.
          </Text>
        ) : null}
      </ScrollView>
    </View>
  );
}
