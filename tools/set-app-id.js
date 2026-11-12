// Sets your own app ID in app.json (Android package + iOS bundle identifier).
//   npm run set-id -- com.yourcompany.flylantern
const fs = require('fs');
const id = process.argv[2];
if (!id || !/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/i.test(id)) {
  console.error('Usage: npm run set-id -- com.yourcompany.flylantern   (letters, numbers, dots; at least two parts)');
  process.exit(1);
}
const file = __dirname + '/../app.json';
const j = JSON.parse(fs.readFileSync(file, 'utf8'));
j.expo.ios.bundleIdentifier = id;
j.expo.android.package = id;
fs.writeFileSync(file, JSON.stringify(j, null, 2) + '\n');
console.log('App ID set to', id);
