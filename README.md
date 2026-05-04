# Tandemause

Tandemause is a small **virtual pet app for couples** built with **React Native + Expo**.
The idea is simple: two people take care of the same little creature together — feed it, play with it, leave shared notes, save photos and keep a streak of days you both showed up.

The UI is in Spanish (it is a personal project), but the codebase, architecture and this guide are in English.

---

## Tech Stack

- **React Native** `0.81.5`
- **Expo** SDK `~54`
- **TypeScript** `~5.9`
- **NativeWind v4** (Tailwind CSS for React Native)
- **react-native-reanimated** `~4.1` (with `react-native-worklets`)
- **react-native-safe-area-context**

---

## Prerequisites

Before running the project, make sure you have the following installed:

| Tool | Recommended version | Notes |
|------|--------------------|-------|
| **Node.js** | `>= 20.x` LTS | Required by Expo SDK 54. |
| **npm** | `>= 10.x` | Comes with Node. You can also use `pnpm` or `yarn`. |
| **Git** | latest | To clone the repo. |
| **Expo CLI** | bundled | No global install needed — we use `npx expo`. |
| **Expo Go** app | latest | Install on your phone (Android / iOS) to scan the QR and run the app instantly. |

### Optional (only if you want to build native binaries)

- **Android Studio** + an Android emulator (for `npm run android`).
- **Xcode** + iOS Simulator (for `npm run ios`, **macOS only**).
- **Watchman** (recommended on macOS).

> On **Windows** (this project's host OS), the easiest path is `npm start` + Expo Go on your phone, or `npm run web` for the browser.

---

## Getting Started

```bash
git clone https://github.com/UrielP-Dev/tandemouse-link
cd tandemause
npm install
```

Then start the Metro bundler:

```bash
npm start
```

Expo will print a QR code in the terminal. Open **Expo Go** on your phone and scan it.

### Other run modes

```bash
npm run android   # Open in an Android emulator / connected device
npm run ios       # Open in iOS Simulator (macOS only)
npm run web       # Open as a web app in the browser
```

### Useful Expo shortcuts (while Metro is running)

- Press `r` to reload the app.
- Press `j` to open the debugger.
- Press `w` to open the web build.
- Press `?` to see all shortcuts.

---

## Project Structure

```
tandemause/
├── App.tsx                 # Root component, wraps HomeScreen with providers
├── index.ts                # Expo entry point
├── global.css              # Tailwind base directives (used by NativeWind)
├── tailwind.config.js      # Tailwind theme (custom "tandem-*" colors)
├── babel.config.js         # Babel preset for Expo + NativeWind + Reanimated
├── metro.config.js         # Metro bundler config (NativeWind integration)
├── app.json                # Expo app manifest (name, icons, splash, etc.)
├── tsconfig.json           # TypeScript config
├── nativewind-env.d.ts     # NativeWind type augmentations
│
├── assets/                 # Static assets shipped with the app
│   ├── icon.png
│   ├── adaptive-icon.png
│   ├── splash-icon.png
│   ├── favicon.png
│   ├── idle/               # Sprite frames for the pet's idle animation
│   └── screaming/          # Sprite frames for the pet's "screaming" animation
│
└── src/
    ├── domain/             # Pure business rules (no framework code)
    │   ├── entities/       #   - Pet, PetStats, PetMood, PetEvolutionStage
    │   └── useCases/       #   - createInitialPet, feedPet, playWithPet,
    │                       #     updatePetState, getPetPresentationState
    │
    ├── application/        # Orchestration layer between domain and infra
    │   └── services/       #   - PetService, PetRepository (interface)
    │
    ├── infrastructure/     # Concrete implementations / adapters
    │   └── repositories/   #   - LocalPetRepository (local persistence)
    │
    ├── presentation/       # Everything React / React Native
    │   ├── screens/        #   - HomeScreen
    │   ├── components/     #   - PetView, TandemauseSprite, StatBar,
    │   │                   #     ActionButton, StreakCard, SharedNotes,
    │   │                   #     PhotoGallery
    │   ├── hooks/          #   - usePet (binds UI to PetService)
    │   └── animations/     #   - usePetAnimations (Reanimated logic)
    │
    └── shared/             # Cross-cutting helpers
        ├── constants/      #   - assets, theme, petRules
        └── utils/          #   - clamp, etc.
```

---

## Architecture

The project follows a lightweight **Clean Architecture** layout, with strict dependency rules pointing inward:

```
presentation  ──►  application  ──►  domain  ◄──  infrastructure
```

### 1. `domain/` — the core

- Plain TypeScript. **No React, no Expo, no I/O.**
- Defines the `Pet` entity and its value types (`PetMood`, `PetEvolutionStage`, `PetStats`).
- Use cases are small pure functions that take a `Pet` and return a new `Pet`:
  - `createInitialPet` — factory for a new pet.
  - `feedPet` — reduces hunger, tweaks happiness/energy.
  - `playWithPet` — increases happiness, costs energy.
  - `updatePetState` — applies time-based decay.
  - `getPetPresentationState` — derives `mood` and `evolutionStage` for the UI.
- Stat clamping and balance numbers live in `shared/constants/petRules.ts`.

### 2. `application/` — orchestration

- `PetRepository` is an **interface** (port) that the domain layer can rely on.
- `PetService` composes use cases and a repository to expose high-level operations to the UI (`feed`, `play`, `tick`, `load`, `save`).
- This layer knows about the domain but not about React or storage details.

### 3. `infrastructure/` — adapters

- `LocalPetRepository` is the concrete implementation of `PetRepository` that handles local persistence on the device.
- Swapping it for a cloud-backed repo (e.g. Firebase, Supabase) would not require any change in `domain/` or `application/`.

### 4. `presentation/` — UI

- **Screens** compose components and connect to state via hooks.
- **`usePet`** is the single bridge between the UI and `PetService`: it exposes `pet`, derived `mood` / `evolutionStage`, and the `actions` object (`feed`, `play`, …).
- **Components** are dumb and styled with NativeWind (`className="bg-tandem-sky"` etc.). The custom palette lives in `tailwind.config.js`.
- **Animations** (Reanimated worklets) are isolated in `presentation/animations/` so components stay declarative.

### 5. `shared/` — utilities

- `constants/theme.ts` — design tokens.
- `constants/petRules.ts` — gameplay tuning numbers (decay rates, min/max stats…).
- `constants/assets.ts` — typed references to sprite frames in `/assets`.
- `utils/clamp.ts` — generic helpers reused across layers.

### Why this layout?

- **Testability**: every use case is a pure function; the service can be unit-tested with a fake repository.
- **Replaceability**: storage and UI are plug-ins around the domain.
- **Readability**: when something breaks, the layer tells you what kind of bug it is (UI? state logic? persistence?).

---

## Scripts Reference

| Script | What it does |
|--------|--------------|
| `npm start` | Starts the Expo dev server with Metro. |
| `npm run android` | Launches the app on an Android emulator or device. |
| `npm run ios` | Launches the app on the iOS Simulator (macOS only). |
| `npm run web` | Runs the app as a web build in the browser. |

---

## Troubleshooting

- **Metro cache weirdness**: `npx expo start -c` to clear the cache.
- **NativeWind classes not applying**: make sure `global.css` is imported at the top of `App.tsx` and that `metro.config.js` wraps the config with NativeWind.
- **Reanimated errors**: the Reanimated/Worklets Babel plugin is required. It is already wired via `babel-preset-expo`; if you fork the project, keep `babel.config.js` as is.
- **Expo Go version mismatch**: update the Expo Go app on your phone to match SDK 54.

---

Te amo musi <3
