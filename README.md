# Shiva Internet Mobile App (Android)

Native Android app built with **Expo (SDK 58)**, **React Native**, and **TypeScript** for [Shiva Internet](https://www.shivainternet.com).

- **App Name:** Shiva Internet
- **Package Name:** `com.shivainternet.app`
- **Backend API:** `https://www.shivainternet.com/api/*` (canonical `www.` host avoids HTTP 308 redirects on Android `POST` uploads)

## Features (v1)

1. **Services (Home Tab)** — Fetches active services from `GET /api/services` with AsyncStorage caching (instant load, pull-to-refresh, offline fallback), search, category filters, and a detail sheet showing fees, processing times, required documents, and Call / WhatsApp links.
2. **Quick Print Tab** — Select up to 5 PDF/image files (max 15 MB each) using `expo-document-picker`, gallery picker, or camera scan (`expo-image-picker`), choose copies / B&W or Color / single or double-sided / notes, and upload with progress to `POST /api/print-drop`. Displays returned job codes on success.
3. **Track Order Tab** — Enter Order ID + 4-digit security PIN to call `POST /api/applications/track`, view step progress, staff remarks, submitted documents, recent lookups, and open completed PDF downloads securely.
4. **Android Share Intent** — Configured via `expo-share-intent` (`SEND` & `SEND_MULTIPLE` for `image/*` and `application/pdf`) so PDFs and images shared from WhatsApp, Gmail, or File Manager open straight into the Quick Print tab.
5. **Bilingual Tamil + English UI** — Header toggle cycles between `த + EN`, `தமிழ்`, and `EN` (persisted locally).

## Development & Verification

```bash
# Type-check TypeScript
npm run typecheck

# Start Metro dev server (note: Share Intent requires a dev build, not Expo Go)
npm start

# Build & run Android development client locally
npx expo prebuild --platform android
npx expo run:android
```

## Production Build (Google Play Store `.aab`)

`eas.json` is configured with:
- `development` — internal dev client APK (for testing Android share intents)
- `preview` — internal standalone APK
- `production` — Play Store **Android App Bundle (`.aab`)** with `autoIncrement: true`

```bash
# Install EAS CLI if needed
npm install -g eas-cli

# Login and link project
eas login
eas build:configure

# Build Play Store .aab
eas build --platform android --profile production
```
