const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const { privateRules } = require('./check-private-rules');

let root;
const add = (name, content) => {
  fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
  fs.writeFileSync(path.join(root, name), content);
  execFileSync('git', ['add', '--', name], { cwd: root });
};
const rules = (over) => JSON.stringify({ format: 'sanderson-hub-rules', version: 1, ...over });

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'private-rules-'));
  execFileSync('git', ['init', '--quiet'], { cwd: root });
});
afterEach(() => fs.rmSync(root, { recursive: true }));

test('finds a rules file that is private or does not say so, whatever its name', () => {
  add('label/rules.json', rules({ private: true }));
  add('old copy.json', rules({}));
  add('half.json', rules({ private: false }).slice(0, -1));

  expect(privateRules(root).sort()).toEqual(['half.json', 'label/rules.json', 'old copy.json']);
});

test('looks at what is added, not at the file as it is now', () => {
  add('label/rules.json', rules({ private: true }));
  fs.writeFileSync(path.join(root, 'label/rules.json'), rules({ private: false }));

  expect(privateRules(root)).toEqual(['label/rules.json']);
});

test('lets rules that may be published and other files through', () => {
  add('label/rules.json', rules({ private: false }));
  add('data/books.json', '[]');

  expect(privateRules(root)).toEqual([]);
});

test('finds nothing in this repo', () => {
  expect(privateRules(path.join(__dirname, '..'))).toEqual([]);
});
