# Fly Lantern

A one-tap arcade game for Android and iOS. You are a firefly circling a glowing paper lantern. Tap to let go, glide in a straight line, and land on any lantern you can see. Hit the center for perfect combos, climb as high as you can, and unlock new firefly and lantern skins. The run ends when the firefly flies off the screen.

Built with Expo (React Native), TypeScript and React Native Skia. English, Spanish, Chinese, Italian, French, German, Arabic and Swahili are built in.

## Try it on your phone (development build)

Fly Lantern uses native code (ads, Firebase accounts and leaderboards, Skia graphics), so it runs in your own **development build** instead of Expo Go. You build it once, then it works like Expo Go but with everything included.

```bash
npm install
npm run setup:native      # once: installs the native libraries and updates app.json
git add -A && git commit -m "native setup"   # EAS only sends committed files (incl. google-services.json)
npm run build:dev         # builds an installable Android .apk in the cloud (~15 minutes)
```

Open the link EAS prints on your phone to install the app. After that, for everyday coding:

```bash
npm start                 # opens the Metro server; open the installed Fly Lantern app and connect
```

You only rebuild (`npm run build:dev`) when native things change: new native libraries, app ID, ad IDs, `google-services.json`. Normal code and art changes need no rebuild. `npm run start:go` still starts plain Expo Go, but ads and Firebase will not work there.

Handy commands:

| Command | What it does |
| --- | --- |
| `npm run typecheck` | checks the code for mistakes |
| `npm test` | runs the game-rule tests |
| `npm run set-id -- com.yourcompany.flylantern` | puts your own app ID in `app.json` (do this first) |
| `npm run icons` | redraws the icon, splash and store graphics (needs Python + pillow + numpy) |
| `npm run setup:native` | one-time: installs the native libraries (Firebase, Google sign-in, dev client) |
| `npm run build:dev` | builds the development app you install on your phone |
| `npm run build:android` / `build:ios` | store-ready builds in the cloud (EAS) |
| `npm run submit:android` / `submit:ios` | sends the build to Google Play / App Store Connect |

## Publishing

Read **`docs/PUBLISHING.md`** (step by step for both stores). Store texts, privacy answers and graphics are in `store/` and `docs/`.

## What is in this folder

| Path | What it holds |
| --- | --- |
| `app.json`, `eas.json` | App name, IDs, icon, splash, ad SDK test app IDs and build/submit settings |
| `assets/` | Icon, adaptive icon, splash, fonts (Fredoka) and sound effects |
| `store/` | Play Store icon (512), feature graphic, App Store icon (1024), listing texts, privacy answers, screenshot guide |
| `docs/` | Publishing guide, privacy policy (Markdown and a web page you can host) |
| `src/game/engine.ts` | All game rules (no graphics or sound) |
| `src/game/art.ts`, `render.ts`, `fx.ts` | Artwork, drawing and effects |
| `src/skins/index.ts` | **Every skin lives here.** Add one by copying an entry |
| `src/i18n.ts` | All text in 8 languages |
| `src/screens/`, `src/components/` | Menus, buttons, panels and the opening animation |
| `src/services/` | Sound, vibration and consent-managed rewarded ads (**paste your AdMob IDs in `adsConfig.ts`**) |
| `tests/` | Game-rule tests |
| `tools/` | Scripts that draw the icons and sounds, make the background music (`make_music.py`), and set your app ID |

## Opening animation

When the app starts, the splash logo pulses and glows, fades away, and the main menu slides in (tap to skip). The timing is at the top of `src/screens/IntroScreen.tsx`; the menu entrance is in `src/screens/HomeScreen.tsx`.

## Add a skin (about one minute)

Open `src/skins/index.ts`, copy an entry in `FIREFLIES` or `LANTERNS`, change the `id`, `name` and colors, and choose when it unlocks. The Skins screen, saving and unlocking pick it up automatically.

## Credits

Fredoka font: SIL Open Font License (see `assets/fonts/Fredoka-OFL-License.txt`). Sound effects, icon, splash and all artwork are generated from code in `tools/` and `src/game/art.ts`.


## Accounts and leaderboards
See `docs/FIREBASE.md` for the one-time Firebase console steps (sign-in methods, database, security rules in `firebase/firestore.rules`).

## Before you publish
See `docs/LAUNCH_CHECKLIST.md` for everything that needs your own accounts (Firebase rules, AdMob ids, Google Play products, RevenueCat key, privacy and deletion pages).
# fly-lantern
# fly-lantern
