const path = require('path');

// @expo/config is a dependency of expo, not of the app, so resolve it through expo.
const { getConfig } = require(
  require.resolve('@expo/config', { paths: [require.resolve('expo/package.json')] }),
);

const root = path.join(__dirname, '..');

describe('app config', () => {
  const { exp } = getConfig(root, { skipSDKVersionRequirement: true });

  test('targets Android and iOS under the same identifier', () => {
    expect(exp.platforms).toEqual(['ios', 'android']);
    expect(exp.android.package).toBe('com.aliendreamer.sandersonhub');
    expect(exp.ios.bundleIdentifier).toBe(exp.android.package);
  });
});
