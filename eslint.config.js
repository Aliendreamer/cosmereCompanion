// Formatting is checked by `pnpm format:check`; eslint-config-prettier only turns off the rules that would conflict.
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const eslintConfigPrettier = require('eslint-config-prettier/flat');
const globals = require('globals');

module.exports = defineConfig([
  expoConfig,
  eslintConfigPrettier,
  { ignores: ['dist/*', '.expo/*', '.claude/*', '.agents/*', 'openspec/*', 'coverage/*'] },
  // Repo scripts run in Node (CommonJS), not in the app.
  { files: ['scripts/**/*.js'], languageOptions: { globals: globals.node } },
  {
    files: ['scripts/**/*.test.js', 'jest.setup.js'],
    languageOptions: { globals: { ...globals.node, ...globals.jest } },
  },
]);
