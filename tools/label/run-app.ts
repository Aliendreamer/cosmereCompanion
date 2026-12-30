import { apkPath, buildAndroidApp } from './android.ts';

// Makes the Android app of a label, to be installed by hand.
try {
  buildAndroidApp(apkPath());
  console.log(`Made ${apkPath()}.`);
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}
