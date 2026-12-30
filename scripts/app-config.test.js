const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

// @expo/config is a dependency of expo, not of the app, so resolve it through expo.
const expoConfig = require.resolve('@expo/config', {
  paths: [require.resolve('expo/package.json')],
});

const root = path.join(__dirname, '..');
const ownLabel = require('../label/label.json');
const splashOf = ({ plugins }) => plugins.find(([name]) => name === 'expo-splash-screen')[1];

// In a process of its own, as Jest does not pass changed settings on to the loader of Expo.
function read(label, more = {}) {
  const script = `
    const { getConfig } = require(process.argv[1]);
    const { exp } = getConfig(process.argv[2], { skipSDKVersionRequirement: true });
    console.log(JSON.stringify(exp));`;
  const env = { ...process.env };
  delete env.LABEL;
  delete env.GOOGLE_SERVICES_JSON;
  delete env.GOOGLE_SERVICES_PLIST;
  const output = execFileSync('node', ['-e', script, expoConfig, root], {
    env: { ...env, ...more, ...(label && { LABEL: label }) },
    encoding: 'utf8',
  });
  return JSON.parse(output);
}

describe('app config', () => {
  test('targets Android and iOS under the same identifier', () => {
    const exp = read();

    expect(exp.platforms).toEqual(['ios', 'android']);
    expect(exp.android.package).toBe('com.aliendreamer.sandersonhub');
    expect(exp.ios.bundleIdentifier).toBe(exp.android.package);
  });

  // Another ID, link or Firebase project would make it a new app for the people who have it.
  test('is Sanderson Hub when no label is named', () => {
    const exp = read();

    expect(exp).toMatchObject({
      name: 'Sanderson Hub',
      slug: 'sanderson-hub',
      scheme: 'sandersonhub',
      icon: './label/icon.png',
      extra: { colors: ownLabel.colors },
    });
    expect(exp.android.googleServicesFile).toBe('./config/google-services.json');
    expect(exp.ios.googleServicesFile).toBe('./config/GoogleService-Info.plist');
  });

  test('takes everything from the label that is named', () => {
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'label-'));
    const colors = { ...ownLabel.colors, main: '#224488' };
    fs.writeFileSync(
      path.join(folder, 'label.json'),
      JSON.stringify({
        name: 'Story Hub',
        id: 'com.example.story',
        scheme: 'story',
        colors,
      }),
    );
    fs.writeFileSync(path.join(folder, 'icon.png'), '');

    try {
      // A cloud build has our Firebase files in these.
      const cloud = { GOOGLE_SERVICES_JSON: 'ours.json', GOOGLE_SERVICES_PLIST: 'ours.plist' };
      expect(read(undefined, cloud).android.googleServicesFile).toBe('ours.json');
      const exp = read(folder, cloud);
      const inFolder = (name) => `./${path.relative(root, path.join(folder, name))}`;

      expect(exp).toMatchObject({
        name: 'Story Hub',
        slug: 'story-hub',
        scheme: 'story',
        icon: inFolder('icon.png'),
        extra: { colors },
      });
      expect(exp.android).toMatchObject({
        package: 'com.example.story',
        googleServicesFile: inFolder('google-services.json'),
        adaptiveIcon: { foregroundImage: inFolder('icon.png'), backgroundColor: '#224488' },
      });
      expect(exp.ios).toMatchObject({
        bundleIdentifier: 'com.example.story',
        googleServicesFile: inFolder('GoogleService-Info.plist'),
      });
      expect(splashOf(exp)).toMatchObject({
        image: inFolder('icon.png'),
        backgroundColor: '#224488',
      });
      expect(JSON.stringify(exp)).not.toMatch(/sanderson/i);
    } finally {
      fs.rmSync(folder, { recursive: true });
    }
  });
});
