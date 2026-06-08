# Fluffy Roll — Plan completo

Documento maestro del proyecto. Adaptado al repo existente **tandemouse-link** (Expo + RN + TS + NativeWind + Firebase, arquitectura limpia, navegación propia, mascota por sprites).

> ⚠️ Algunas decisiones técnicas se basan en la estructura de archivos del repo, no en el código leído. Validar `package.json`, `app.json` y `src/config/firebase.js` antes de la Fase 0 y ajustar este plan si hace falta.

---

## 1. Visión
Un espacio privado para dos: cuidar juntos una mascota, saber dónde está el otro, compartir fotos al instante, organizar to-dos y calendario, y mandarse avisos (pánico / cariño). Relación **mixta** (misma ciudad y a distancia), así que conviven ubicación en tiempo real y módulo de larga distancia.

## 2. Decisiones tomadas
| Tema | Decisión |
|---|---|
| Plataformas | Android + iOS (Expo, un solo código) |
| Backend | **Firebase** (Firestore + Auth + Storage + Cloud Functions) |
| Estilos | NativeWind (ya en el repo) |
| Navegación | Propia, basada en tabs (ya en el repo) — no migrar a Expo Router |
| Animación mascota | Sprites (ya en el repo) |
| Arquitectura | Limpia por capas (ya en el repo) |
| Alcance | Todas las funciones, en orden de dependencia |
| Ubicación | Tiempo real + módulo larga distancia |
| Build | EAS development build desde el inicio |
| Quién construye | Claude Code, fase por fase |

## 3. Estado actual del repo (según estructura)
**Ya existe:**
- Mascota: entidad `Pet`, casos de uso (`feedPet`, `playWithPet`, `updatePetState`, `getPetPresentationState`, `createInitialPet`), `PetService`, `PetRepository` (interfaz) + `LocalPetRepository` (impl local), animaciones por sprite, `usePet` hook.
- Pantallas (scaffolding): Home, Calendar, Photos, Todo, Account, Location, MainTabs.
- Componentes: `PetView`, `StatBar`, `StreakCard`, `ActionButton`, `BottomTabBar`, `TandemauseSprite`, `SharedNotes`, `PhotoGallery`.
- Config: NativeWind, Firebase config, tema y constantes (`theme.ts`, `petRules.ts`, `assets.ts`).

**Falta (a grandes rasgos):**
- Auth real + emparejamiento de la pareja.
- Capa de sincronización en la nube (Firestore) para mascota, to-do, calendario, fotos, ubicación, pings.
- Notificaciones push (cliente + Cloud Function).
- Ubicación real (foreground/background) + alertas.
- Módulo larga distancia.
- Pulido (permisos, íconos, splash, batería).

## 4. Arquitectura objetivo
Se mantienen las 4 capas. Cada feature nuevo sigue el patrón ya usado en la mascota:
- `domain/entities` + `domain/useCases`: lógica pura.
- `infrastructure/repositories`: una impl Firestore por cada repositorio (ej. `FirestorePetRepository`, `FirestoreTodoRepository`...), implementando una interfaz de `application/services` o `domain`.
- `application/services`: orquesta casos de uso + repositorios + realtime.
- `presentation`: screens/components/hooks que consumen los services.

Realtime: cada repositorio Firestore expone un `subscribe(coupleId, cb)` con `onSnapshot`.

## 5. Modelo de datos (Firestore)
Estructura centrada en la pareja (`coupleId`) para que las reglas de seguridad sean simples.

```
users/{uid}
  nombre: string
  avatarUrl: string
  pushToken: string          // Expo push token
  batteryLevel: number
  timezone: string           // ej. "America/Mexico_City"
  coupleId: string | null

couples/{coupleId}
  inviteCode: string
  members: string[]          // [uidA, uidB]
  createdAt: timestamp

couples/{coupleId}/pet/state          // doc único
  nombre, hambre, felicidad, energia, ultimaActualizacion

couples/{coupleId}/locations/{uid}
  lat, lng, accuracy, updatedAt

couples/{coupleId}/photos/{photoId}
  senderId, storagePath, createdAt

couples/{coupleId}/todos/{todoId}
  texto, hecho, asignadoA, createdAt

couples/{coupleId}/events/{eventId}
  titulo, descripcion, inicio, fin

couples/{coupleId}/pings/{pingId}
  senderId, tipo: "panico"|"carino"|"pensando", createdAt

couples/{coupleId}/moods/{moodId}
  userId, emoji, fecha
```

## 6. Reglas de seguridad (Firestore) — punto de partida
```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {

    function myCoupleId() {
      return get(/databases/$(db)/documents/users/$(request.auth.uid)).data.coupleId;
    }

    match /users/{uid} {
      allow read: if request.auth != null;          // afinar a self + pareja
      allow write: if request.auth.uid == uid;
    }

    match /couples/{coupleId} {
      allow read, write: if request.auth != null &&
        request.auth.uid in resource.data.members;

      match /{sub=**} {
        allow read, write: if request.auth != null &&
          coupleId == myCoupleId();
      }
    }
  }
}
```
> Revisar y endurecer antes de producción (sobre todo la lectura de `users`).

## 7. Notificaciones push
- Cliente: `expo-notifications` → registrar permiso y guardar `pushToken` (Expo) en `users/{uid}`.
- Servidor: **Cloud Function** `onCreate` sobre `couples/{coupleId}/pings/{pingId}` → busca el `pushToken` del otro miembro → POST a `https://exp.host/--/api/v2/push/send` con título según `tipo` (pánico = alta prioridad + sonido).
- Android requiere credenciales **FCM v1** (las da Firebase) configuradas en EAS; iOS requiere **APNs**.
- (Opcional) misma idea para avisar de foto nueva.

---

## 8. Fases (orden de ejecución)
Cada fase tiene **Objetivo**, **Tareas** y **Criterio de aceptación (DoD)**. No se pasa a la siguiente sin cumplir el DoD. El detalle operativo está también en `WORKFLOW.md` y el checklist en `PROGRESS.md`.

### Fase 0 — Baseline + Firebase wiring
**Objetivo:** dejar el repo corriendo en dispositivo físico con Firebase conectado.
**Tareas:** validar `package.json`/`app.json`/`firebase.js`; configurar variables de entorno; instalar/EAS dev build; verificar Firestore/Auth/Storage habilitados en consola Firebase; correr la app en un teléfono real.
**DoD:** la app abre en dispositivo físico vía development build y se conecta a Firebase sin errores.

### Fase 1 — Auth + emparejamiento
**Objetivo:** dos cuentas vinculadas como pareja.
**Tareas:** Firebase Auth (email/magic link); crear `users/{uid}` al primer login; pantalla para generar/ingresar `inviteCode`; crear `couples/{coupleId}` con ambos `members`; guardar `coupleId` en cada user; registrar `pushToken`.
**DoD:** dos cuentas distintas quedan en la misma pareja y cada una ve al otro.

### Fase 2 — Mascota en la nube (sync)
**Objetivo:** la mascota existente se comparte y sincroniza entre los dos (aprovecha lo ya hecho).
**Tareas:** crear `FirestorePetRepository` que implemente la interfaz de `PetRepository`; mover el estado de `LocalPetRepository` a `couples/{coupleId}/pet/state`; `subscribe` con onSnapshot; mantener el decaimiento por `ultimaActualizacion` al abrir; ambas cuentas pueden alimentar/jugar.
**DoD:** una acción de uno se refleja en el otro en <1s; los stats decaen con el tiempo real.

### Fase 3 — To-do + Calendario (Firestore realtime)
**Objetivo:** listas y eventos compartidos en vivo (las pantallas ya existen).
**Tareas:** repos Firestore para `todos` y `events`; CRUD + onSnapshot; conectar `TodoScreen` y `CalendarScreen` (UI con react-native-calendars si hace falta).
**DoD:** un cambio en un teléfono aparece en el otro en <1s.

### Fase 4 — Push + Pings (pánico / cariño / pensando)
**Objetivo:** avisos que llegan con la app cerrada.
**Tareas:** registrar `expo-notifications`; guardar pushToken; Cloud Function de envío; UI del botón de pánico (alta prioridad), cariño y "pensando en ti" (un tap).
**DoD:** al pulsar pánico, al otro le llega el push con app cerrada (sonido/vibración).

### Fase 5 — Fotos compartidas
**Objetivo:** mandar foto y que aparezca en la galería del otro.
**Tareas:** `expo-image-picker` → subir a Storage → doc en `photos` → onSnapshot avisa → descargar con `expo-file-system` y guardar con `expo-media-library` (API nueva SDK 56); conectar `PhotosScreen`/`PhotoGallery`.
**DoD:** la foto enviada aparece en la galería del otro al abrir desde la notificación.

### Fase 6 — Ubicación en tiempo real + alertas
**Objetivo:** ver al otro en el mapa y alertar cerca/lejos. (La parte más difícil.)
**Tareas:** `expo-location` foreground (`watchPositionAsync`) + background (`startLocationUpdatesAsync` + `expo-task-manager`); escribir en `locations/{uid}`; `react-native-maps` con ambos; distancia Haversine; alerta cerca (<X m) y lejos (>Y km); conectar `LocationScreen`.
**DoD:** se ve la ubicación del otro y llegan las dos alertas. Si el background en Android falla, escalar a `react-native-background-geolocation` (documentar la decisión).

### Fase 7 — Módulo larga distancia
**Objetivo:** funciones para cuando están lejos.
**Tareas:** hora local del otro (usando su `timezone`); botón "buenos días"/"buenas noches" (push); cuenta regresiva a la próxima cita/aniversario.
**DoD:** se ve la hora del otro y un countdown funcional.

### Fase 8 — Extras + pulido
**Objetivo:** dejarla lista para uso diario.
**Tareas:** estado de ánimo del día (`moods`), nivel de batería (`users.batteryLevel`), línea de tiempo de recuerdos; íconos/splash; optimizar frecuencia de ubicación y consumo; revisar permisos y reglas de seguridad.
**DoD:** la app es usable a diario sin crashes ni fugas de batería evidentes.

---

## 9. Riesgos conocidos
- **Ubicación en background (Fase 6)** es el punto de mayor fricción, sobre todo en Android. Plan B: `react-native-background-geolocation`.
- **Guardado automático en galería** funciona de forma fiable cuando la app está abierta / se abre desde la notificación; el guardado en background puro es limitado por el SO.
- **Push** depende de credenciales FCM v1 + APNs bien configuradas en EAS.
- "Todas las funciones de una" es ambicioso: el orden por fases protege el proyecto (lo simple primero, una base probada antes de lo complejo).
