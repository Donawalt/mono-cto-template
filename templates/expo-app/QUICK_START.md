# QUICK_START — expo-app

```bash
pnpm create-from-template expo-app ../my-mobile
cd ../my-mobile
cp .env.example .env   # set EXPO_PUBLIC_API_URL
pnpm install
pnpm start             # Expo Go: scan the QR code (or press w for web)
```

Verify: `pnpm test`. Web production build: `pnpm build` → `dist/`.
