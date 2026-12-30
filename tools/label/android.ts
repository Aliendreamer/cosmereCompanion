import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

import { label, ROOT } from './current.ts';
import { checkFirebaseId, fileNameOf } from './label.ts';

export const ANDROID = join(ROOT, 'android');
export const PRIVATE = join(ROOT, 'private');

export function run(command: string, args: string[], cwd: string, env = process.env): void {
  execFileSync(command, args, { cwd, stdio: ['ignore', 'ignore', 'inherit'], env });
}

export function androidSdk(): string {
  const sdk = process.env.ANDROID_HOME;
  if (!sdk) throw new Error('ANDROID_HOME must name the folder of the Android SDK.');
  return sdk;
}

// Where the finished app of the label goes. Git ignores the folder.
export function apkPath(suffix = ''): string {
  return join(PRIVATE, `${fileNameOf(label.name)}${suffix}.apk`);
}

// Builds the Android app of the label into a file. android/ holds the name, ID and icon of one label, so it is made anew.
export function buildAndroidApp(target: string): void {
  androidSdk();
  checkFirebaseId(ROOT, label);

  console.log(`Building ${label.name}. This takes a few minutes.`);
  run(
    'pnpm',
    ['exec', 'expo', 'prebuild', '--clean', '--no-install', '--platform', 'android'],
    ROOT,
    // It asks nothing then.
    { ...process.env, CI: '1' },
  );
  run('./gradlew', [':app:assembleRelease', '-PreactNativeArchitectures=arm64-v8a'], ANDROID);
  mkdirSync(PRIVATE, { recursive: true });
  copyFileSync(join(ANDROID, 'app/build/outputs/apk/release/app-release.apk'), target);
}
