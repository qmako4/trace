# Camera test for the ingredients scanner

A separate app, "Trace Camera Test", that installs beside Trace. It finds out
whether an iPhone can read the ingredients on real packs quickly and
correctly before the full scanner is built. It is not meant to be merged.

## Put it on your iPhone

You need a free Expo account, your paid Apple Developer account and Node.js.
The build runs in Expo's cloud, so a Windows laptop is fine.

In PowerShell:

```
git clone -b claude/camera-test https://github.com/qmako4/trace trace-camera-test
cd trace-camera-test
npm ci
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest device:create
npx eas-cli@latest build -p ios --profile camera-test
```

- `device:create` gives you a link. Open it on your iPhone to register it.
- `build` asks you to sign in to Apple. Say yes when it offers to create the
  certificate and profile.
- When it finishes, open the link it prints on your iPhone and install. If
  iOS asks, turn on Developer Mode in Settings, Privacy & Security.

Nothing is submitted to the App Store.

## Run the test

1. Gather about 20 packs: boxes, film, cans and bottles.
2. Pick the pack type and fit the ingredients inside the white frame. Try 2x
   first and change the zoom if the picture is blurry.
3. Tap **Read this pack** and hold still until the results appear.
4. Delete a pack and repeat it only if you aimed wrongly. Keep bad readings,
   because they are what we need to know about.
5. Tap **Share the results file** and add it to the project thread.

Turn on flight mode for a few packs to confirm that it works offline.

## What it measures

- **Live:** the time from tapping the button until Google ML Kit's list stops
  changing, up to 6 seconds.
- **Photo:** one photo, cropped to the frame, read by Google ML Kit and by
  Apple's accurate and fast readers. Times include opening the photo. Each
  reader runs once untimed first, so loading it doesn't count.

"Names found" is a count, not a mark. Accuracy is checked afterwards against
the photos in the results file.
