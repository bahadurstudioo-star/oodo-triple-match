# Packaging OODO Triple Match for Android (APK / AAB)

This project is pre-configured for offline PWA installation and Android packaging with **Capacitor**.

## 1. Build the Web Bundle

```bash
npm install
npm run build
```

## 2. Add Android Platform with Capacitor

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
```

## 3. Generate APK or Signed AAB

```bash
npx cap open android
```

In Android Studio:
- Debug APK: **Build > Build Bundle(s) / APK(s) > Build APK(s)**
- Play Store Release AAB: **Build > Generate Signed Bundle / APK > Android App Bundle**
