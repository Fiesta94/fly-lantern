# Fly Lantern

A one-tap arcade game for Android and iOS. You are a firefly circling a glowing paper lantern. Tap to let go, glide in a straight line, and land on any lantern you can see. Hit the center for perfect combos, climb as high as you can, and unlock new firefly and lantern skins. The run ends when the firefly flies off the screen.

Built with Expo (React Native), TypeScript and React Native Skia. English, Spanish, Chinese, Italian, French, German, Arabic and Swahili are built in.

## Try it on your phone (Expo)

```bash
npm install
npx expo start
```

Scan the QR code with **Expo Go** (Android) or the Camera app (iPhone, opens Expo Go). The icon, splash screen and the languages shown in your phone settings only appear in a real build (see `docs/PUBLISHING.md`); everything else works in Expo Go.

If Expo Go ever reports a missing native module, make a development build instead: `npx expo install expo-dev-client` then `npx --yes eas-cli@latest build --profile development --platform android`.

Handy commands:

| Command | What it does |
| --- | --- |
| `npm run typecheck` | checks the code for mistakes |
| `npm test` | runs the game-rule tests |
| `npm run set-id -- com.yourcompany.flylantern` | puts your own app ID in `app.json` (do this first) |
| `npm run icons` | redraws the icon, splash and store graphics (needs Python + pillow + numpy) |
| `npm run build:android` / `build:ios` | store-ready builds in the cloud (EAS) |
| `npm run submit:android` / `submit:ios` | sends the build to Google Play / App Store Connect |

## Publishing

Read **`docs/PUBLISHING.md`** (step by step for both stores). Store texts, privacy answers and graphics are in `store/` and `docs/`.

## What is in this folder

| Path | What it holds |
| --- | --- |
| `app.json`, `eas.json` | App name, ID, version, icon, splash, languages and build/submit settings |
| `assets/` | Icon, adaptive icon, splash, fonts (Fredoka) and sound effects |
| `store/` | Play Store icon (512), feature graphic, App Store icon (1024), listing texts, privacy answers, screenshot guide |
| `docs/` | Publishing guide, privacy policy (Markdown and a web page you can host) |
| `src/game/engine.ts` | All game rules (no graphics or sound) |
| `src/game/art.ts`, `render.ts`, `fx.ts` | Artwork, drawing and effects |
| `src/skins/index.ts` | **Every skin lives here.** Add one by copying an entry |
| `src/i18n.ts` | All text in 8 languages |
| `src/screens/`, `src/components/` | Menus, buttons, panels and the opening animation |
| `src/services/` | Sound and vibration |
| `tests/` | Game-rule tests |
| `tools/` | Scripts that draw the icons and sounds, and set your app ID |

## Opening animation

When the app starts, the splash logo pulses and glows, fades away, and the main menu slides in (tap to skip). The timing is at the top of `src/screens/IntroScreen.tsx`; the menu entrance is in `src/screens/HomeScreen.tsx`.

## Add a skin (about one minute)

Open `src/skins/index.ts`, copy an entry in `FIREFLIES` or `LANTERNS`, change the `id`, `name` and colors, and choose when it unlocks. The Skins screen, saving and unlocking pick it up automatically.

## Credits

Fredoka font: SIL Open Font License (see `assets/fonts/Fredoka-OFL-License.txt`). Sound effects, icon, splash and all artwork are generated from code in `tools/` and `src/game/art.ts`.
