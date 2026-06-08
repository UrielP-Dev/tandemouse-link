# PROGRESS — Checklist Fluffy Roll

Espejo local del tracker de Notion. Marcar `[x]` al completar. No empezar una fase hasta cerrar la anterior.

## Fase 0 — Baseline + Firebase wiring
- [x] Validar `package.json`, `app.json`, `src/config/firebase.js`
- [x] Firebase config corregido (eliminado getAnalytics web-only, exporta app/db/auth)
- [x] AsyncStorage instalado y configurado para persistencia de Auth
- [x] eas.json creado (development build profile listo)
- [ ] **PENDIENTE USUARIO:** Habilitar Firestore, Auth y Storage en consola Firebase (proyecto fluffy-roll)
- [ ] **PENDIENTE USUARIO:** `eas build --profile development --platform android` en un teléfono real

## Fase 1 — Auth + emparejamiento
- [x] Firebase Auth email/password — `AuthScreen` + `AuthContext`
- [x] Crear `users/{uid}` al primer login — `FirestoreUserRepository.createUser`
- [x] Pantalla generar/ingresar `inviteCode` — `PairingScreen`
- [x] Crear `couples/{coupleId}` con ambos `members` — `FirestoreCoupleRepository`
- [x] Guardar `coupleId` en cada user vía transaction
- [x] Gate de navegación: no-auth → AuthScreen, sin pareja → PairingScreen, con pareja → MainTabs
- [ ] **PENDIENTE:** Registrar `pushToken` (se completa en Fase 4)
- [ ] **PENDIENTE USUARIO:** Probar en dos dispositivos físicos reales
- [ ] DoD: dos cuentas en la misma pareja, se ven entre sí

## Fase 2 — Mascota en la nube (sync)
- [x] `FirestorePetRepository` implementando `PetRepository`
- [x] Estado de mascota en `couples/{coupleId}/pet/state`
- [x] `subscribe` con onSnapshot — primera carga aplica decaimiento y guarda
- [x] Actualizaciones en vivo de la pareja sin re-escribir (evita ping-pong)
- [x] `usePet` acepta `coupleId` — usa Firestore o local según disponibilidad
- [x] `HomeScreen` obtiene `coupleId` de `AuthContext`
- [ ] DoD: probar en dos dispositivos — acción de uno visible en el otro <1s

## Fase 3 — To-do + Calendario
- [x] Entidades `Todo` y `CalendarEvent` en domain
- [x] Interfaces `TodoRepository` y `EventRepository` en application
- [x] `FirestoreTodoRepository` — CRUD + onSnapshot ordenado por createdAt
- [x] `FirestoreEventRepository` — CRUD + onSnapshot ordenado por date
- [x] Hooks `useTodos` y `useEvents` en presentation
- [x] `SharedNotes` migrado de AsyncStorage a Firestore en tiempo real
- [x] `CalendarScreen` — vista mensual, marcar días con eventos, modal añadir evento
- [x] `TodoScreen` pasa coupleId/uid al componente
- [ ] DoD: probar en dos dispositivos — cambios en vivo <1s

## Fase 4 — Push + Pings
- [x] Registrar `expo-notifications` + permiso (`registerPushToken.ts`)
- [x] Guardar pushToken en `users/{uid}` al login
- [x] Cloud Function de envío (`functions/src/index.ts` — `onPingCreated`)
- [x] Botón de pánico (alta prioridad, rojo, `🚨`)
- [x] Ping de cariño (`💗`) y "pensando en ti" (`💭`)
- [x] Entidad `Ping`, `PingRepository`, `FirestorePingRepository`, `usePings`
- [x] Sección "Avisar a tu pareja" en HomeScreen con animación flash al recibir ping
- [x] `app.json` — plugin expo-notifications + permisos Android
- [x] `firebase.json` + `.firebaserc` para deploy de funciones
- [ ] **PENDIENTE USUARIO:** `firebase deploy --only functions` (requiere billing habilitado en proyecto)
- [ ] DoD: push llega con app cerrada (requiere rebuild EAS + deploy función)

## Fase 5 — Fotos compartidas
- [ ] `expo-image-picker` (tomar/elegir)
- [ ] Subir a Firebase Storage + doc en `photos`
- [ ] onSnapshot avisa de foto nueva
- [ ] Descargar (`expo-file-system`) + guardar en galería (`expo-media-library`)
- [ ] Conectar `PhotosScreen` / `PhotoGallery`
- [ ] DoD: foto aparece en galería del otro al abrir desde notificación

## Fase 6 — Ubicación + alertas
- [ ] Permisos ubicación ("siempre") en `app.json`
- [ ] Foreground `watchPositionAsync`
- [ ] Background `startLocationUpdatesAsync` + `expo-task-manager`
- [ ] Escribir en `locations/{uid}`
- [ ] Mapa con ambos (`react-native-maps`)
- [ ] Distancia Haversine + alerta cerca (<X m)
- [ ] Alerta lejos (>Y km)
- [ ] Conectar `LocationScreen`
- [ ] DoD: se ve al otro y llegan ambas alertas (plan B: react-native-background-geolocation)

## Fase 7 — Módulo larga distancia
- [ ] Hora local del otro (timezone)
- [ ] Botón buenos días / buenas noches (push)
- [ ] Cuenta regresiva a próxima cita / aniversario
- [ ] DoD: hora del otro + countdown funcionando

## Fase 8 — Extras + pulido
- [ ] Estado de ánimo del día (`moods`)
- [ ] Nivel de batería (`users.batteryLevel`)
- [ ] Línea de tiempo de recuerdos
- [ ] Íconos + splash
- [ ] Optimizar frecuencia de ubicación / batería
- [ ] Revisar permisos + reglas de seguridad de Firestore
- [ ] DoD: usable a diario, sin crashes ni fuga de batería evidente
