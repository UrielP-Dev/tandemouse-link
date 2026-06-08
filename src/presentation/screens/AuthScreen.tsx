import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthContext } from '../context/AuthContext';

function parseFirebaseError(code: string): string {
  switch (code) {
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Email o contraseña incorrectos';
    case 'auth/email-already-in-use':
      return 'Ya existe una cuenta con ese email';
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres';
    case 'auth/invalid-email':
      return 'El formato del email no es válido';
    case 'auth/operation-not-allowed':
      return 'Login con email no está activado en Firebase Console';
    case 'auth/network-request-failed':
      return 'Sin conexión. Verifica tu internet';
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Espera un momento';
    default:
      return 'Error';
  }
}

export function AuthScreen() {
  const { signIn, signUp } = useAuthContext();
  const insets = useSafeAreaInsets();
  const [isLogin, setIsLogin] = useState(true);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setError('');
    if (!email.trim() || !password) {
      setError('Completa todos los campos');
      return;
    }
    if (!isLogin && !nombre.trim()) {
      setError('Ingresa tu nombre');
      return;
    }
    setLoading(true);
    try {
      if (isLogin) {
        await signIn(email.trim(), password);
      } else {
        await signUp(email.trim(), password, nombre.trim());
      }
    } catch (e: unknown) {
      const code = (e as { code?: string }).code ?? '';
      const msg = (e as { message?: string }).message ?? '';
      setError(parseFirebaseError(code) + (code ? ` (${code})` : ` — ${msg}`));
    } finally {
      setLoading(false);
    }
  }

  function switchMode() {
    setIsLogin((v) => !v);
    setError('');
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-background"
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          paddingHorizontal: 24,
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 16,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <View className="mb-10 items-center">
          <Text className="text-5xl">🐭</Text>
          <Text className="mt-3 text-3xl font-black text-main-text">Fluffy Roll</Text>
          <Text className="mt-1 text-sm font-semibold text-tandem-ink-soft">
            Tu espacio privado de pareja
          </Text>
        </View>

        {/* Toggle login / registro */}
        <View className="mb-6 flex-row rounded-2xl bg-surface p-1">
          <Pressable
            className={`flex-1 items-center rounded-xl py-2.5 ${isLogin ? 'bg-primary' : 'bg-transparent'}`}
            onPress={switchMode}
          >
            <Text className={`text-sm font-black ${isLogin ? 'text-main-text' : 'text-tandem-ink-soft'}`}>
              Entrar
            </Text>
          </Pressable>
          <Pressable
            className={`flex-1 items-center rounded-xl py-2.5 ${!isLogin ? 'bg-primary' : 'bg-transparent'}`}
            onPress={switchMode}
          >
            <Text className={`text-sm font-black ${!isLogin ? 'text-main-text' : 'text-tandem-ink-soft'}`}>
              Registrarse
            </Text>
          </Pressable>
        </View>

        {/* Campos */}
        <View className="gap-3">
          {!isLogin && (
            <TextInput
              autoCapitalize="words"
              className="rounded-2xl bg-white px-4 py-3.5 text-sm font-semibold text-tandem-ink shadow-sm"
              onChangeText={setNombre}
              placeholder="Tu nombre"
              placeholderTextColor="#6B5A6280"
              returnKeyType="next"
              value={nombre}
            />
          )}
          <TextInput
            autoCapitalize="none"
            autoComplete="email"
            className="rounded-2xl bg-white px-4 py-3.5 text-sm font-semibold text-tandem-ink shadow-sm"
            keyboardType="email-address"
            onChangeText={setEmail}
            placeholder="Correo electrónico"
            placeholderTextColor="#6B5A6280"
            returnKeyType="next"
            value={email}
          />
          <TextInput
            autoComplete="password"
            className="rounded-2xl bg-white px-4 py-3.5 text-sm font-semibold text-tandem-ink shadow-sm"
            onChangeText={setPassword}
            onSubmitEditing={handleSubmit}
            placeholder="Contraseña"
            placeholderTextColor="#6B5A6280"
            returnKeyType="done"
            secureTextEntry
            value={password}
          />
        </View>

        {error ? (
          <View className="mt-3 rounded-2xl bg-red-50 px-4 py-3">
            <Text className="text-center text-sm font-semibold text-red-500">{error}</Text>
          </View>
        ) : null}

        <Pressable
          className="mt-5 items-center rounded-3xl bg-primary py-4 shadow-sm"
          onPress={handleSubmit}
          style={({ pressed }) => ({ opacity: pressed ? 0.82 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] })}
        >
          {loading ? (
            <ActivityIndicator color="#2A1A22" />
          ) : (
            <Text className="text-base font-black text-main-text">
              {isLogin ? 'Iniciar sesión' : 'Crear cuenta'}
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
