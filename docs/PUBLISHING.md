# Publishing Fly Lantern to Google Play and the App Store

Everything the stores need to *receive* the app is in this folder. A few things only you can do (accounts, payment, your own ID, real screenshots). This guide lists them in order.

## 0. What you need
- Node.js 20 or newer, and this folder (`npm install`).
- A free Expo account: https://expo.dev/signup
- **Google Play Console** account (one-time fee, about $25): https://play.google.com/console
- **Apple Developer Program** (about $99/year): https://developer.apple.com/programs/ , needed for the App Store. A Mac is **not** required, because EAS builds iOS apps in the cloud.
- A web page for your privacy policy (see step 5).

## 1. Make the app yours
1. Choose a unique app ID, like `com.yourname.flylantern`, and set it:
   `npm run set-id -- com.yourname.flylantern`
   (This changes the Android package and the iOS bundle identifier. It cannot be changed after you publish.)
2. In `app.json`, check `name` ("Fly Lantern"), and `version` ("1.0.0").
3. (Optional) Change colors or art, then `npm run icons` to redraw the icon, splash and store graphics.

## 2. Test first
- `npx expo start`, scan the QR code, and play through everything: menus, pause, skins, settings, every language, game over, light and night mode.
- `npm run typecheck` and `npm test` should both pass.

## 3. Set up EAS (once)
```bash
npx --yes eas-cli@latest login
npx --yes eas-cli@latest init          # links the project to your Expo account
```

## 4. Build
```bash
npm run build:android    # makes an .aab file for Google Play
npm run build:ios        # makes an .ipa file for the App Store
```
- For iOS, EAS asks you to sign in to your Apple Developer account and creates the certificates for you.
- To test on a real Android phone before publishing: `npm run build:preview` (makes an installable .apk).
- Build numbers go up automatically (`autoIncrement` in `eas.json`).

## 5. Privacy policy (both stores require a link)
1. Review `docs/PRIVACY_POLICY.md` (or `docs/privacy-policy.html`) and confirm the publisher name, contact email and date are correct.
2. Put it online at a public address. Easiest free option: a GitHub repository with **GitHub Pages** turned on, uploading `privacy-policy.html`.
3. Use that web address in both store consoles.
If you later add ads, analytics, accounts or purchases, update the policy and the store privacy answers first.

## 6. Google Play (Android)
1. Play Console, **Create app**. Name: *Fly Lantern*. Type: Game. Free.
2. Fill in the store listing using `store/listing.md`. Upload:
   - App icon: `store/play-store-icon-512.png`
   - Feature graphic: `store/play-feature-graphic-1024x500.png`
   - Phone screenshots (at least 2, see `store/screenshots.md`)
3. App content: answer the questionnaires using `store/data-safety.md` (privacy policy URL, Data safety, content rating, target audience, ads = No).
4. Upload your build: **Testing, Internal testing, Create release**, and upload the `.aab`. Or run `npm run submit:android` (needs a Google service-account key; Expo docs: https://docs.expo.dev/submit/android/).
5. **New personal accounts must run a closed test** (currently 12+ testers for 14 days) before applying for production access. Check Google's current rule in the console.
6. When ready: **Production, Create release**, then send for review.

## 7. App Store (iOS)
1. App Store Connect, **My Apps, New App**: platform iOS, name *Fly Lantern*, language, the same bundle ID, SKU any text.
2. Fill in the listing using `store/listing.md`. Upload the 1024×1024 icon (`store/app-store-icon-1024.png`) if asked, and screenshots (see `store/screenshots.md`).
3. App Privacy: choose **Data Not Collected** (see `store/data-safety.md`). Add the privacy policy URL.
4. Age rating questionnaire: answer none/no (see `store/data-safety.md`).
5. Send the build: `npm run submit:ios` (or upload with Transporter). It appears under **TestFlight**; test it there.
6. Attach the build to your version, answer export compliance (the app already says it uses no non-exempt encryption), and **Submit for Review**.

## 8. Before every update
Increase `version` in `app.json` when you change what players see; EAS raises the build numbers by itself. Run the tests, build, submit.

## Quick checklist
- [ ] Own app ID set (`npm run set-id`)
- [ ] Played on a real phone
- [ ] Privacy policy edited and online
- [ ] Real screenshots taken from the game
- [ ] Play Console and App Store Connect listings filled in
- [ ] Builds uploaded and submitted
