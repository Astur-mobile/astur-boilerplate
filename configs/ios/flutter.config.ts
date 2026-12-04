import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from '@astur-mobile/test';

// Flutter validation config for the iOS simulator: runs the shared demo-app suite
// against the Flutter build of the demo app instead of
// the React Native build. iOS reads Flutter through the XCUITest accessibility
// tree, so only the built simulator app is needed — no `flutter run` / Dart VM
// service.
//
// Provide the app as assets/Runner.app, extracted from the committed
// astur.demo.ios.simulator_flutter.zip:
//   unzip assets/astur.demo.ios.simulator_flutter.zip -d assets/
// Override ASTUR_IOS_APP_PATH to point at a fresh build.
//
// Excluded specs are iOS limitations, not framework bugs:
//  - webview.test.ts: Playwright drives WebViews over CDP, which iOS WKWebView
//    does not expose (the RN iOS config excludes it for the same reason).
//  - media-upload.test.ts: matches the RN iOS config's exclusion.
//  - drag-and-drop.test.ts: on the simulator only the first synthetic XCUITest
//    drag in a sequence registers with Flutter's pan recognizer, so the demo's
//    multi-piece solve cannot complete. It passes on the Flutter Android driver.
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const appPath = process.env.ASTUR_IOS_APP_PATH ?? resolve(repoRoot, 'assets/Runner.app');
const bundleId = process.env.ASTUR_IOS_BUNDLE_ID ?? 'com.astur.demo';
const deviceId = process.env.ASTUR_IOS_DEVICE_ID;
const deviceName = process.env.ASTUR_IOS_DEVICE_NAME ?? 'iPhone 16';
const device = deviceId
  ? { kind: 'simulator' as const, id: deviceId }
  : { kind: 'simulator' as const, name: deviceName };

export default defineConfig({
  testDir: resolve(repoRoot, 'tests/demo-app'),
  // Deny-list, not an allow-list — see the RN iOS config for why.
  testIgnore: [
    // Drives the device browser against pages that only the browser config
    // serves (its webServer). It runs there; here it could only fail.
    'browser.test.ts',
    // Native photo picker: system UI outside the app, not automatable here.
    'media-upload.test.ts',
    // WKWebView DOM needs ios-webkit-debug-proxy (physical devices only).
    'webview.test.ts',
    // Flutter renders its own drag affordances; the gesture does not map onto
    // the native drag path the spec drives.
    'drag-and-drop.test.ts'
  ],
  timeout: 180_000,
  fullyParallel: false,
  workers: 1,
  outputDir: resolve(repoRoot, 'test-results/ios-flutter'),
  reporter: [['list']],
  use: {
    trace: 'off',
    video: 'off',
    astur: {
      platform: 'ios',
      timeout: 20_000,
      artifacts: {
        screenshot: 'only-on-failure',
        video: 'off'
      },
      device,
      app: { path: appPath, bundleId }
    }
  }
});
