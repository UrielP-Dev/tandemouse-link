# WORKFLOW — Cómo trabajar Fluffy Roll fase por fase

Método de trabajo para Claude Code. La regla de oro: **una fase a la vez, terminada de verdad, antes de empezar la siguiente.**

## Ciclo por fase
1. **Leer** la fase en `claude/PLAN.md` (Objetivo, Tareas, DoD) y la sección correspondiente de `claude/PROGRESS.md`.
2. **Plan corto:** antes de tocar código, escribir en el chat el plan de la fase (archivos a crear/editar, repos, pantallas). Confirmar con el usuario si hay dudas.
3. **Implementar** respetando las capas (`domain` → `application` → `infrastructure` → `presentation`) y los patrones existentes (interfaz de repositorio + impl).
4. **Probar en dos dispositivos físicos reales** (no solo simulador) — sobre todo para push, ubicación y galería, que no van en Expo Go.
5. **Commit** pequeño y descriptivo por tarea.
6. **Marcar los checkboxes** completados en `claude/PROGRESS.md` y avisar al usuario para que actualice la página de Notion (o actualizarla si hay acceso).
7. **Nota de cierre:** al final de la fase, dejar 2-3 líneas de qué quedó hecho y qué se pospuso.
8. **Solo entonces** comenzar la siguiente fase.

## Definition of Done (aplica a TODAS las fases)
- [ ] Funcionalidad implementada según las Tareas.
- [ ] Cumple el Criterio de aceptación (DoD) de la fase.
- [ ] Probada en 2 dispositivos reales.
- [ ] Sin romper fases anteriores (regresión rápida de lo ya hecho).
- [ ] Commit hecho.
- [ ] Checkboxes marcados en PROGRESS.md + Notion.

## Reglas técnicas que no se negocian
- **Development build** (`eas build --profile development`), nunca Expo Go para ubicación/push/galería.
- Permisos y textos de justificación en `app.json` antes de pedir cada permiso.
- Secretos en variables de entorno / EAS secrets, jamás en git.
- Lógica de negocio fuera de la UI; acceso a datos solo en `infrastructure`.

## Si algo se traba
- **Ubicación en background falla (Android):** documentarlo y migrar esa fase a `react-native-background-geolocation`.
- **Push no llega:** verificar credenciales FCM v1 (Android) / APNs (iOS) en `eas credentials` y probar primero con la Expo Push Notifications Tool.
- **Duda de alcance:** preferir terminar bien una función a dejar varias a medias.

## Orden de fases (resumen)
0. Baseline + Firebase wiring
1. Auth + emparejamiento
2. Mascota en la nube (sync) ← aprovecha lo ya hecho
3. To-do + Calendario
4. Push + Pings
5. Fotos
6. Ubicación + alertas ← la más difícil
7. Módulo larga distancia
8. Extras + pulido

## Antes de empezar (una sola vez)
Leer y validar el código real del repo: `package.json`, `app.json`, `src/config/firebase.js`, `domain/entities/Pet.ts`, `PetRepository`/`LocalPetRepository`, y la navegación. Ajustar `PLAN.md` si algo no coincide con lo asumido.
