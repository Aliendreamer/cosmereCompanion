// Refuses a rules file that was added to Git, unless it says that it is not private: it may hold the text of the owner's
// books, and this repo is public. The commit hook runs this, as after a push it would be too late.
const { execFileSync } = require('child_process');
const path = require('path');

const FORMAT = 'sanderson-hub-rules';

// The rules files in the index of Git that do not say `"private": false`.
function privateRules(root) {
  const git = (...args) =>
    execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  return git('ls-files', '-z', '--cached', '--', '*.json')
    .split('\0')
    .filter(Boolean)
    .filter((name) => {
      const text = git('show', `:${name}`);
      return text.includes(FORMAT) && !mayBePublished(text);
    });
}

function mayBePublished(text) {
  try {
    return JSON.parse(text).private === false;
  } catch {
    return false;
  }
}

module.exports = { privateRules };

if (require.main === module) {
  const found = privateRules(path.join(__dirname, '..'));
  if (found.length > 0) {
    console.error(
      `These rules files may be private, so they must not get into Git:\n${found.join('\n')}`,
    );
    process.exit(1);
  }
}
