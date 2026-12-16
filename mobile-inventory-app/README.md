# Inventory Manager (mobile)

Expo app for the inventory API. Three tabs:

- **Home** lists items. Tap one to edit it, or use the trash icon to delete it.
- **Summary** shows counts, category totals, and items at quantity 0.
- **Add** creates an item.

Setup for the API and the rest of the project is in the [repository README](../README.md).

## Run

```bash
npm install
npx expo start
```

The screens call `https://inventory-system-gg85.onrender.com`. That URL is written in the screen files; the app does not read an environment variable, and it does not need a local backend.

From the Expo CLI, open a development build, an Android emulator, an iOS simulator, or Expo Go. `npm run android` and `npm run ios` start those targets. `npm run web` needs `react-native-web`, which is not installed yet.
