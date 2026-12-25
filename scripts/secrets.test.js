const { execFileSync } = require('child_process');
const { readFileSync } = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const entries = (file) =>
  readFileSync(path.join(root, file), 'utf8')
    .split('\n')
    .filter((line) => line.trim() && !line.startsWith('#'));

test('everything in config/ is encrypted by git-crypt', () => {
  const output = execFileSync(
    'git',
    ['check-attr', 'filter', 'config/any.json', 'config/a/b.txt'],
    {
      cwd: root,
      encoding: 'utf8',
    },
  );

  expect(output.match(/filter: git-crypt/g)).toHaveLength(2);
});

test('cloud builds leave out config/ and whatever Git ignores', () => {
  const left = entries('.easignore');

  expect(left).toContain('/config/');
  expect(left).toEqual(
    expect.arrayContaining(entries('.gitignore').filter((e) => !e.startsWith('!'))),
  );
});
