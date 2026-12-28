import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';

import type { RulesFile } from '../../src/rules/types.ts';

// Makes the owner's own Android app, with private/rules.json inside. It is put together from a finished build of the
// normal app and stays in private/, so the text of the books never gets into a build that could be shared.
const ROOT = join(import.meta.dirname, '../..');
const ANDROID = join(ROOT, 'android');
const PRIVATE = join(ROOT, 'private');
const TARGET = join(PRIVATE, 'SandersonHub-with-rules.apk');
const work = join(PRIVATE, 'apk');

const run = (command: string, args: string[], cwd: string) =>
  execFileSync(command, args, { cwd, stdio: ['ignore', 'ignore', 'inherit'] });

try {
  if (!existsSync(ANDROID))
    throw new Error('Run `pnpm exec expo prebuild --platform android` first.');
  const sdk = process.env.ANDROID_HOME;
  if (!sdk) throw new Error('ANDROID_HOME must name the folder of the Android SDK.');
  const versions = readdirSync(join(sdk, 'build-tools')).sort((a, b) =>
    a.localeCompare(b, 'en', { numeric: true }),
  );
  const tool = (name: string) => join(sdk, 'build-tools', versions.at(-1) ?? '', name);

  console.log('Building the app. This takes a few minutes.');
  run('./gradlew', [':app:assembleRelease', '-PreactNativeArchitectures=arm64-v8a'], ANDROID);

  rmSync(work, { recursive: true, force: true });
  mkdirSync(join(work, 'assets'), { recursive: true });
  const raw = readFileSync(join(PRIVATE, 'rules.json'), 'utf8');
  const { madeOn, entries } = JSON.parse(raw) as RulesFile;
  writeFileSync(join(work, 'assets/rules.json'), raw);
  writeFileSync(
    join(work, 'assets/rules-summary.json'),
    JSON.stringify({ madeOn, count: entries.length }),
  );

  copyFileSync(
    join(ANDROID, 'app/build/outputs/apk/release/app-release.apk'),
    join(work, 'app.apk'),
  );
  run(tool('aapt'), ['add', 'app.apk', 'assets/rules.json', 'assets/rules-summary.json'], work);
  run(tool('zipalign'), ['-f', '-P', '16', '4', 'app.apk', 'aligned.apk'], work);
  // The key every Android project has for trying things out. A store does not take an app signed with it.
  const key = ['--ks', join(ANDROID, 'app/debug.keystore'), '--ks-pass', 'pass:android'];
  run(
    tool('apksigner'),
    ['sign', ...key, '--v4-signing-enabled', 'false', '--out', TARGET, 'aligned.apk'],
    work,
  );
  rmSync(work, { recursive: true });

  console.log(`Made ${TARGET}. It holds text of your books: only for your own phone.`);
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}
