import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from '@astur-mobile/test';

// Flutter validation config for Android: the same shared demo-app suite, pointed
// at the Flutter build of the demo app (assets/astur.demo.android_flutter.apk)
// instead of the React Native build.
//
// Android drives Flutter through the Dart VM service, so two extra things are
// required (unlike iOS):
//   - the Flutter version that built the APK, installed (Astur finds it on PATH
//     or in the usual install folders; ASTUR_FLUTTER_PATH picks one), and
//   - ASTUR_FLUTTER_PROJECT pointing at the Flutter app's source directory
//     (the folder with pubspec.yaml).
//
//   ASTUR_FLUTTER_PROJECT=/path/to/flutter-app npm run test:android:flutter
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

export default defineConfig({
  testDir: resolve(repoRoot, 'tests/demo-app'),
  // Deny-list, not an allow-list — a platform opts out, with a reason, so a
  // newly added spec runs here by default instead of silently never running.
  testIgnore: [
    // Drives the device browser against pages that only the browser config
    // serves (its webServer). It runs there; here it could only fail.
    'browser.test.ts',
    // A Flutter session reads its tree from the Dart VM, which only ever
    // contains the app's own widgets. The system photo picker is a different
    // app's UI, so it is structurally invisible here — the same exclusion
    // already applies on Flutter iOS.
    'media-upload.test.ts'
  ],
  timeout: 240_000,
  fullyParallel: false,
  workers: 1,
  outputDir: resolve(repoRoot, 'test-results/android-flutter'),
  reporter: [['list']],
  use: {
    trace: 'off',
    video: 'off',
    astur: {
      platform: 'android',
      timeout: 20_000,
      artifacts: {
        screenshot: 'only-on-failure',
        video: 'off'
      },
      device: {
        kind: 'emulator',
        avd: 'Pixel_9_API_35',
        autoBoot: true,
        headless: false,
        bootTimeout: 120_000
      },
      app: {
        path: resolve(repoRoot, 'assets/astur.demo.android_flutter.apk')
      },
      ...(process.env.ASTUR_ANDROID_AGENT_MODE
        ? { agent: { mode: process.env.ASTUR_ANDROID_AGENT_MODE as 'auto' | 'required' | 'off' } }
        : {})
    }
  }
});
