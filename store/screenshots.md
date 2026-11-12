# Screenshots

The stores need real screenshots of the game. Take them from your phone or simulator while playing, so they match what players see.

## Which screens to capture (same set for both stores, 4 to 8 images)
1. Main menu with the title and the lantern
2. Gameplay with the firefly flying toward a lantern and the dotted guide line
3. A "perfect" popup with the streak dots
4. Skins screen
5. Game over with "New record!" and confetti
6. Night and light mode, or another language

## Google Play
- At least 2 phone screenshots, PNG or JPEG, 16:9 or 9:16, each side between 320 and 3840 px. Portrait 1080×1920 or larger is ideal.
- Feature graphic (done): `store/play-feature-graphic-1024x500.png`
- Icon (done): `store/play-store-icon-512.png`

## App Store
- The app is iPhone-only (`supportsTablet: false`), so you only need iPhone screenshots.
- Required: **6.9-inch iPhone** (1320×2868 px) screenshots. 6.5-inch (1284×2778) is accepted as a fallback in App Store Connect.
- Take them in the iOS Simulator (Xcode needs a Mac) or on a recent iPhone, then upload.

## Easy way: let the tool resize them
Put your real screenshots in `store/raw/` (named 01-..., 02-... in the order you want), then run:
`python3 tools/make_store_screenshots.py`
It makes `store/screenshots/play/` (1080×2160) and `store/screenshots/appstore/` (1320×2868) with no stretching and no black bars.

Use real screenshots of the running **Fly Lantern** app. Design mockups, images that show another name, and screenshots of other games are not allowed in a store listing.

## Tips
- Turn on the guide line and play until you have a nice moment (a perfect hit, the confetti).
- On Android: power + volume down. On iPhone: side button + volume up.
