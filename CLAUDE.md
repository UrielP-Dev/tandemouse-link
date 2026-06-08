# CLAUDE.md — Fluffy Roll (repo: tandemouse-link)

> Este archivo lo lee Claude Code automáticamente. Es el contrato de trabajo.
> El plan detallado vive en `claude/PLAN.md`. El método de trabajo en `claude/WORKFLOW.md`.
> El estado (qué está hecho y qué no) se lleva en `claude/PROGRESS.md` **y** en la página de Notion del proyecto.

## Qué es el proyecto
App móvil **para 2 personas (una pareja)** hecha con **Expo + React Native**, para Android e iOS.
Combina: mascota virtual tipo Tamagotchi, ubicación en tiempo real con alertas de cerca/lejos,
fotos compartidas (con guardado en galería del otro), to-do compartido, calendario compartido,
botón de pánico / pings de cariño, y un módulo de larga distancia (la relación es **mixta**:
a veces misma ciudad, a veces a distancia).

Nombre de producto: **Fluffy Roll**. Nombre interno del repo: **tandemouse-link**. La mascota se llama "Tandemouse"/"Fluffy" (confirmar).

## Stack real (detectado en el repo)
- Expo + React Native + **TypeScript**
- **NativeWind** (Tailwind) para estilos — `global.css`, `tailwind.config.js`
- **Firebase** como backend — `src/config/firebase.js` (Firestore + Auth + Storage)
- Navegación **propia** (no Expo Router): `MainTabsScreen` + `BottomTabBar` + `tabTypes`. **Respetar esto.**
- Animación de la mascota por **sprites** (`TandemauseSprite`, frames en `assets/idle` y `assets/screaming`). No Rive/Lottie.
- Arquitectura limpia por capas: `domain/` → `application/` → `infrastructure/` → `presentation/`. **Mantener esta separación en todo lo nuevo.**

> ⚠️ Pendiente de validar contra el código real (aún no se ha leído `package.json`, `app.json`, `firebase.js`).
> Antes de empezar la Fase 0, confirma versiones exactas y cómo está inicializado Firebase.

## Reglas de arquitectura (respetar SIEMPRE)
- **Lógica de negocio** → `domain/` (entidades y casos de uso puros, sin dependencias de React ni Firebase).
- **Orquestación / servicios** → `application/services`.
- **Acceso a datos** (Firebase, almacenamiento local) → `infrastructure/repositories`. Las capas superiores dependen de **interfaces**, no de Firebase directo. Ya existe el patrón con `PetRepository` (interfaz) y `LocalPetRepository` (impl). Para sincronizar en la nube se crea `FirestorePetRepository` que implemente la misma interfaz.
- **UI** → `presentation/` (screens, components, hooks). Nada de lógica de negocio aquí.
- TypeScript estricto. Nombres y comentarios pueden ir en español (es el idioma del equipo).

## Reglas de trabajo (CRÍTICAS)
1. **Una fase a la vez.** No se empieza una fase nueva hasta que la actual cumpla TODOS sus criterios de aceptación (ver `claude/PLAN.md`).
2. **Definition of Done por fase:** funcionalidad implementada + probada en **dos dispositivos físicos reales** + commit hecho + checkbox marcado en `claude/PROGRESS.md` y en la página de Notion.
3. **Development build siempre.** Ubicación en segundo plano, push y guardado en galería **NO funcionan en Expo Go**. Usar `eas build --profile development`.
4. **Permisos:** declarar permisos y textos de justificación en `app.json` (ubicación "siempre", cámara, fotos, notificaciones) o iOS rechaza el build.
5. **Nunca commitear secretos.** Claves de Firebase de servidor, service accounts, etc. van en variables de entorno / EAS secrets, nunca en git.
6. **Commits pequeños y descriptivos**, uno por tarea o sub-tarea, NO OLVIDES COMMITEAR.
7. Al terminar cada fase, **dejar una nota corta** de lo que se hizo y lo que quedó pendiente al final del archivo de esa fase / en PROGRESS.md.

## Backend (Firebase)
- **Firestore** para datos en tiempo real (onSnapshot): pareja, mascota, to-do, calendario, ubicación, pings, mood.
- **Firebase Auth** para login.
- **Firebase Storage** para las fotos.
- **Push:** `expo-notifications` (token de Expo) para el cliente + **Cloud Function** que se dispara al crear un `ping` y llama a la Expo Push API. (Confirmar al ver `firebase.js` si conviene FCM directo vs Expo Push Service.)
- Reglas de seguridad de Firestore: solo los miembros de la pareja pueden leer/escribir los datos de su `coupleId`. Ver `claude/PLAN.md`.

## Dónde está todo
- `claude/PLAN.md` — plan completo: producto, decisiones, arquitectura objetivo, modelo de datos Firestore, reglas de seguridad y las 9 fases con tareas y criterios de aceptación.
- `claude/WORKFLOW.md` — cómo trabajar fase por fase con Claude Code.
- `claude/PROGRESS.md` — checklist maestro (espejo del tracker de Notion).
