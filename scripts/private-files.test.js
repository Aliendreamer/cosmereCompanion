const { execFileSync } = require('child_process');
const path = require('path');

const root = path.join(__dirname, '..');
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();

// private/ holds the rules file, made from the owner's books. This repo is public.
test('Git ignores private/', () => {
  expect(git('check-ignore', '--no-index', 'private/rules.json')).toBe('private/rules.json');
});

test('nothing in private/ was added to Git', () => {
  expect(git('ls-files', '--', 'private')).toBe('');
});
