import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { firestoreCoupleRepository } from '../../infrastructure/repositories/FirestoreCoupleRepository';
import { useAuthContext } from '../context/AuthContext';

export function PairingScreen() {
  const { user, signOut } = useAuthContext();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<'create' | 'join'>('create');
  const [generatedCode, setGeneratedCode] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (!user) return;
    setError('');
    setLoading(true);
    try {
      const { inviteCode } = await firestoreCoupleRepository.createCouple(user.uid);
      setGeneratedCode(inviteCode);
    } catch (e: unknown) {
      const msg = (e as Error).message ?? String(e);
      setError(`Error: ${msg}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleJoin() {
    if (!user || !joinCode.trim()) {
      setError('Ingresa el código de tu pareja');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await firestoreCoupleRepository.joinCouple(joinCode.trim(), user.uid);
    } catch (e: unknown) {
      const msg = (e as Error).message ?? String(e);
      setError(`Error: ${msg}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      <View className="flex-1 justify-center px-6">
        {/* Header */}
        <View className="mb-10 items-center">
          <Text className="text-5xl">💑</Text>
          <Text className="mt-3 text-2xl font-black text-main-text">Conecta tu pareja</Text>
          <Text className="mt-1 text-sm font-semibold text-tandem-ink-soft">
            Hola, {user?.nombre}. Elige cómo vincularte.
          </Text>
        </View>

        {/* Toggle */}
        <View className="mb-6 flex-row rounded-2xl bg-surface p-1">
          <Pressable
            className={`flex-1 items-center rounded-xl py-2.5 ${tab === 'create' ? 'bg-primary' : 'bg-transparent'}`}
            onPress={() => { setTab('create'); setError(''); }}
          >
            <Text className={`text-sm font-black ${tab === 'create' ? 'text-main-text' : 'text-tandem-ink-soft'}`}>
              Crear pareja
            </Text>
          </Pressable>
          <Pressable
            className={`flex-1 items-center rounded-xl py-2.5 ${tab === 'join' ? 'bg-primary' : 'bg-transparent'}`}
            onPress={() => { setTab('join'); setError(''); }}
          >
            <Text className={`text-sm font-black ${tab === 'join' ? 'text-main-text' : 'text-tandem-ink-soft'}`}>
              Unirme
            </Text>
          </Pressable>
        </View>

        {/* Crear pareja */}
        {tab === 'create' && (
          <View className="rounded-3xl bg-white p-6 shadow-sm">
            {generatedCode ? (
              <View className="items-center gap-4">
                <Text className="text-center text-sm font-semibold text-tandem-ink-soft">
                  Comparte este código con tu pareja
                </Text>
                <View className="rounded-2xl bg-surface px-8 py-5">
                  <Text className="text-4xl font-black tracking-[10px] text-main-text">
                    {generatedCode}
                  </Text>
                </View>
                <Text className="text-center text-xs text-tandem-ink-soft">
                  El código expira cuando tu pareja lo use
                </Text>
              </View>
            ) : (
              <View className="items-center gap-4">
                <Text className="text-center text-sm font-semibold text-tandem-ink-soft">
                  Genera un código para que tu pareja se una
                </Text>
                <Pressable
                  className="items-center rounded-3xl bg-primary px-10 py-4 shadow-sm"
                  onPress={handleCreate}
                  style={({ pressed }) => ({ opacity: pressed ? 0.82 : 1 })}
                >
                  {loading ? (
                    <ActivityIndicator color="#2A1A22" />
                  ) : (
                    <Text className="text-base font-black text-main-text">Generar código</Text>
                  )}
                </Pressable>
              </View>
            )}
          </View>
        )}

        {/* Unirse */}
        {tab === 'join' && (
          <View className="gap-4">
            <View className="rounded-3xl bg-white p-5 shadow-sm">
              <Text className="mb-3 text-sm font-semibold text-tandem-ink-soft">
                Ingresa el código que te pasó tu pareja
              </Text>
              <TextInput
                autoCapitalize="characters"
                className="rounded-2xl bg-surface px-4 py-4 text-center text-2xl font-black tracking-[6px] text-tandem-ink"
                maxLength={6}
                onChangeText={(v) => setJoinCode(v.toUpperCase())}
                onSubmitEditing={handleJoin}
                placeholder="------"
                placeholderTextColor="#6B5A6260"
                returnKeyType="done"
                value={joinCode}
              />
            </View>
            <Pressable
              className="items-center rounded-3xl bg-primary py-4 shadow-sm"
              onPress={handleJoin}
              style={({ pressed }) => ({ opacity: pressed ? 0.82 : 1 })}
            >
              {loading ? (
                <ActivityIndicator color="#2A1A22" />
              ) : (
                <Text className="text-base font-black text-main-text">Unirme a la pareja</Text>
              )}
            </Pressable>
          </View>
        )}

        {error ? (
          <View className="mt-4 rounded-2xl bg-red-50 px-4 py-3">
            <Text className="text-center text-sm font-semibold text-red-500">{error}</Text>
          </View>
        ) : null}
      </View>

      {/* Cambiar cuenta */}
      <Pressable
        className="mb-2 items-center py-3"
        onPress={signOut}
      >
        <Text className="text-xs font-semibold text-tandem-ink-soft">Cambiar de cuenta</Text>
      </Pressable>
    </View>
  );
}
