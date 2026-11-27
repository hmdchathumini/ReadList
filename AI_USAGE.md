# AI Usage Disclosure (AI_USAGE.md)

**Project:** ReadList (React Native Discovery App)  
**Domain & Twist:** Books & Reading (Open Library) + Personal Notes & Photos  

---

## 1. Overview of AI Assistance
During the development of **ReadList**, AI assistance (Antigravity with Google DeepMind technology) was utilized as a pair-programming and scaffolding tool for:
1. **Scaffolding boilerplate:** Generating typed route parameters for React Navigation v7 and Redux Toolkit store setup.
2. **Design token scale:** Defining consistent light and dark theme tokens and responsive spacing scales (minimum 48dp touch targets).
3. **Drafting unit tests:** Writing initial Jest test cases for Zod schema validation rules and Redux reducers.
4. **Drafting API interfaces:** Mapping Open Library response payloads (`/search.json` and `/works/{id}.json`) to clean domain models.

---

## 2. Cases Where AI Output Was Corrected or Changed

### Case 1: Android 13+ Photo Permissions vs Legacy Storage Permissions
* **Initial AI Output:** The AI originally suggested requesting `PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE` for picking photos from the gallery across all Android versions.
* **Why it was changed:** On Android 13+ (API level 33 and above), Google deprecated `READ_EXTERNAL_STORAGE` in favor of granular media permissions (`PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES`). If requested on Android 13+, `READ_EXTERNAL_STORAGE` is immediately rejected by the system.
* **Correction applied:** Refactored `permissionUtils.ts` to inspect `Platform.Version >= 33`:
  ```typescript
  const permission =
    Platform.Version >= 33
      ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
      : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;
  ```
  This ensures compatibility across both older and modern Android devices.

---

### Case 2: Open Library Work Description Parsing
* **Initial AI Output:** The initial API parser assumed `res.description` from `https://openlibrary.org/works/{id}.json` is always a plain `string`.
* **Why it was changed:** In Open Library's REST API, the `description` field can either be a raw string or an object `{ type: '/type/text', value: '...' }`. Treating it strictly as a string caused runtime rendering errors or displayed `[object Object]` in the UI.
* **Correction applied:** Updated the `transformResponse` handler in `booksApi.ts`:
  ```typescript
  let description = 'No description available for this work.';
  if (typeof res.description === 'string') {
    description = res.description;
  } else if (res.description && typeof res.description.value === 'string') {
    description = res.description.value;
  }
  ```

---

### Case 3: Jest Redux Toolkit ESM Transformation (`immer` unexpected token)
* **Initial AI Output:** The default Jest configuration did not account for `@reduxjs/toolkit` bundling `immer` as an ES module in modern Node/npm environments. Running `npm test` threw `SyntaxError: Unexpected token 'export'`.
* **Correction applied:** Added a custom `moduleNameMapper` in `jest.config.js` to explicitly route `^immer$` to its CommonJS build:
  ```javascript
  moduleNameMapper: {
    '^immer$': '<rootDir>/node_modules/immer/dist/cjs/index.js',
  }
  ```
  This allowed all Jest tests to execute cleanly and reliably.

---

## 3. Reflection on AI Responsibility
Every generated line of code was thoroughly reviewed, verified against TypeScript types, tested via unit tests, and cross-checked against the IN3210 assignment specifications to ensure full understanding, security, and maintainability.
