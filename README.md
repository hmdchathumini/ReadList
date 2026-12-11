# ReadList — Discovery & Personal Reading Journal

![React Native](https://img.shields.io/badge/React_Native-0.88.1-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-RTK_Query-764ABC?logo=redux&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-24_Passed_·_5_Suites-success?logo=jest&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-0_Errors-4B32C3?logo=eslint&logoColor=white)

A cross-platform React Native book discovery and personal reading journal app powered by the **Open Library API**, featuring secure authentication, a persisted reading wishlist, **personal notes & camera/gallery photo attachments**, and a persisted **dark mode** theme.

---

## Features

- **Authentication & Profile Management**
  - Login and registration backed by DummyJSON (`/auth/login` and `/users/add`) with React Hook Form + Zod validation.
  - Auth token stored securely in hardware-backed **Android Keystore / iOS Keychain** via `react-native-keychain` (never in plaintext storage).
  - Profile tab displaying reading stats (clickable Favourites, Notes, and Photos), editable user details with Zod validation, and a profile photo picker (Camera / Gallery).

- **Book Discovery (Open Library API)**
  - Browse curated categories (*Fiction, Classic, Science, Mystery, History, Philosophy, Poetry, Biography*).
  - Debounced keyword search by title, author, or subject with loading, retryable error, and empty states.
  - Automatic caching and request deduplication via RTK Query.

- **Book Details**
  - Receives only `bookId` via typed navigation params and fetches full work details from Open Library.
  - Displays cover art, publication date, subjects, description, and one-tap favourite toggle.

- **Personal Notes & Photos (Twist Feature)**
  - Attach personal reflection notes or quotes to any favourited book.
  - Capture photos with the **Camera** or choose from the **Photo Gallery** (`react-native-image-picker`) with full-screen preview.
  - Edit or remove notes and photos at any time; both persist across app restarts via `AsyncStorage`.
  - Handles runtime permissions gracefully on Android 13+ (`READ_MEDIA_IMAGES` vs `READ_EXTERNAL_STORAGE` and `CAMERA`), including clear user alerts when permissions are denied.

- **Dark Mode**
  - Light and Dark palettes toggled from the Profile tab and persisted across app restarts via `AsyncStorage`.

---

## Screenshots

| Login | Discover (Home) | Book Details |
| :---: | :---: | :---: |
| ![Login](assets/screenshots/login.png) | ![Home](assets/screenshots/home.png) | ![Book Details](assets/screenshots/details.png) |

| Wishlist (Favourites) | Personal Notes & Photo | Profile & Dark Mode |
| :---: | :---: | :---: |
| ![Favourites](assets/screenshots/favourites.png) | ![Notes and Photo](assets/screenshots/twist.png) | ![Profile](assets/screenshots/profile.png) |

---

## Architecture & Folder Structure

The codebase follows a **feature-based architecture** with clear separation between networking, state, persistence, theme tokens, and UI components:

```text
ReadList/
├── android/                         # Android native project configuration
├── ios/                             # iOS native project configuration
├── __tests__/                       # Jest unit & smoke test suites (24 tests)
│   ├── authReducer.test.ts          # Auth slice login/logout state transitions
│   ├── favouritesReducer.test.ts    # Favourites & personal notes/photos logic
│   ├── validation.test.ts           # Zod schema validation rules
│   ├── theme.test.ts                # Theme tokens & >= 48dp touch targets
│   └── App.test.tsx                 # Root component smoke test
├── src/
│   ├── api/                         # Network Layer
│   │   ├── authApi.ts               # DummyJSON authentication & registration
│   │   └── booksApi.ts              # RTK Query service for Open Library
│   ├── app/
│   │   └── store.ts                 # Redux store & typed hooks
│   ├── components/                  # Reusable UI Primitives (Feather icons, >= 48dp targets)
│   ├── features/                    # Feature Modules
│   │   ├── auth/                    # Login, Register, Profile, authSlice, Zod schemas
│   │   ├── books/                   # HomeScreen, BookDetailScreen
│   │   ├── favourites/              # FavouritesScreen, favouritesSlice
│   │   └── notes/                   # Camera & Gallery permission utilities
│   ├── navigation/                  # Typed React Navigation v7 stacks & bottom tabs
│   ├── storage/                     # Persistence Layer
│   │   ├── keychain.ts              # Secure Keystore/Keychain token & profile cache
│   │   └── favouritesStorage.ts     # AsyncStorage persistence for favourites, notes, photos
│   ├── theme/                       # Design System (colors, spacing, typography, ThemeContext)
│   └── types/                       # Shared TypeScript interfaces & route params
├── App.tsx                          # Root providers composition
├── AI_USAGE.md                      # AI usage disclosure
└── package.json
```

---

## State Management & Key Decisions

### 1. Why Redux Toolkit + RTK Query for State Management
Open Library queries (searching by keyword, filtering by category, and loading individual work details) benefit from built-in caching, request deduplication, and automated loading/error states. **RTK Query** (`booksApi.ts`) eliminates manual thunk boilerplate and race conditions with declarative hooks (`useGetBooksQuery`, `useGetBookDetailsQuery`). Client-owned state (`authSlice` and `favouritesSlice`) lives in **Redux Toolkit** slices so all transitions remain deterministic and easy to unit test.

### 2. Secure Token Storage (`react-native-keychain`) vs `AsyncStorage`
Authentication tokens are never stored in plaintext storage (`AsyncStorage` or `MMKV`). Instead, `keychain.ts` stores the auth token in hardware-backed **Android Keystore / iOS Keychain** via `react-native-keychain` and clears it on sign-out. Non-sensitive user data (favourites, personal notes, photo URIs, and dark mode preference) is persisted in `AsyncStorage`.

### 3. Feature-Based Structure & Typed Navigation
Screens, slices, and validation schemas are grouped by domain (`auth`, `books`, `favourites`, `notes`) while shared UI primitives live in `src/components/`. Navigation uses typed parameter lists (`RootStackParamList`, `MainTabParamList`, `AuthStackParamList`), and `BookDetails` receives only `bookId` so it fetches fresh details independently.

### 4. Personal Notes & Photos Persistence and Permission Handling
Notes and photo URIs are stored alongside each favourite entry in `favouritesSlice` and synced to `AsyncStorage` so everything survives app restarts. In `src/features/notes/permissionUtils.ts`, Android runtime permissions check `Platform.Version >= 33` to request `READ_MEDIA_IMAGES` on Android 13+ and `READ_EXTERNAL_STORAGE` on older versions, alongside `CAMERA`, showing clear non-crashing dialogs if the user denies access.

---

## Automated Testing & Code Quality

- **Unit & Smoke Tests (5 suites, 24 tests):**
  ```powershell
  npm test
  ```
- **Linting (0 errors):**
  ```powershell
  npm run lint
  ```
- **TypeScript Check (0 errors):**
  ```powershell
  npx tsc --noEmit
  ```

---

## Setup & Running Instructions

### Prerequisites
- Node.js >= 22.11.0
- JDK 17
- Android Studio with Android SDK & an Android Virtual Device (AVD) or physical Android device (USB debugging enabled)

### 1. Clone & Install Dependencies
```powershell
git clone https://github.com/hmdchathumini/ReadList.git
cd ReadList
npm install
```

### 2. Start Metro Bundler
```powershell
npm start
```
*(If `npm` scripts exit silently on Windows, run `node node_modules\react-native\cli.js start`.)*

### 3. Launch on Android
```powershell
npm run android
```
*(Or `node node_modules\react-native\cli.js run-android --no-packager` when Metro is already running.)*

### Demo Credentials (DummyJSON)
- **Username:** `emilys`
- **Password:** `emilyspass`
*(You can also register a simulated account from the Register screen.)*
