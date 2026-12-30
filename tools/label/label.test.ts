import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { checkFirebaseId, checkOwn, fileNameOf, readLabel } from './label.ts';

const palette = {
  background: '#ffffff',
  card: '#eeeeee',
  line: '#dddddd',
  text: '#111111',
  soft: '#555555',
  link: '#224488',
};
const good = {
  name: 'Story Hub',
  id: 'com.example.storyhub',
  scheme: 'storyhub',
  colors: {
    main: '#224488',
    onMain: '#ffffff',
    accent: '#ffcc00',
    onAccent: '#221100',
    light: palette,
    dark: palette,
  },
};

const ours = { ...good, name: 'Our Hub', id: 'com.example.ours', scheme: 'ours' };

let root: string;
beforeEach(() => {
  delete process.env.LABEL;
  root = mkdtempSync(join(tmpdir(), 'label-'));
  make('label', ours);
});
afterEach(() => rmSync(root, { recursive: true }));

function make(folder: string, label: unknown, icon = true) {
  mkdirSync(join(root, folder), { recursive: true });
  writeFileSync(join(root, folder, 'label.json'), JSON.stringify(label));
  if (icon) writeFileSync(join(root, folder, 'icon.png'), '');
}

describe('readLabel', () => {
  test('reads our own label when none is named', () => {
    expect(readLabel(root, undefined)).toEqual({
      ...ours,
      folder: 'label',
      firebase: 'config',
      own: true,
    });
    expect(readLabel(root, '')).toMatchObject({ folder: 'label' });
  });

  test('reads the folder that is named, with its Firebase files in it', () => {
    make('private/labels/story', good);

    const expected = {
      name: 'Story Hub',
      folder: 'private/labels/story',
      firebase: 'private/labels/story',
      own: false,
    };
    expect(readLabel(root, 'private/labels/story')).toMatchObject(expected);
    expect(readLabel(root, './private/labels/story/')).toMatchObject(expected);
    expect(readLabel(root, join(root, 'private/labels/story'))).toMatchObject(expected);
  });

  test('knows our own label when it is named', () => {
    expect(readLabel(root, './label/')).toMatchObject({ own: true });
  });

  test.each(['name', 'id', 'scheme', 'colors'])('names a missing %s', (part) => {
    make('story', { ...good, [part]: undefined });

    expect(() => readLabel(root, 'story')).toThrow(new RegExp(`story/label.json: ${part}:`));
  });

  test('names a colour that is missing or is none', () => {
    const { link: _, ...dark } = palette;
    make('story', { ...good, colors: { ...good.colors, main: 'blue', dark } });

    expect(() => readLabel(root, 'story')).toThrow(/colors\.main: .*\n.*colors\.dark\.link: /);
  });

  // It would take the place of our app on a phone, or open its links.
  test.each(['name', 'id', 'scheme'] as const)('refuses a %s left over from ours', (part) => {
    make('story', { ...good, [part]: ours[part] });

    expect(() => readLabel(root, 'story')).toThrow(`story/label.json: ${part}: is that of `);
  });

  test('names a file that is not JSON', () => {
    make('story', good);
    writeFileSync(join(root, 'story/label.json'), '{');

    expect(() => readLabel(root, 'story')).toThrow('story/label.json cannot be read: ');
  });

  test('names a mistyped part', () => {
    make('story', { ...good, colour: {} });

    expect(() => readLabel(root, 'story')).toThrow(/colour/);
  });

  test('refuses an ID that no phone takes', () => {
    make('story', { ...good, id: 'Story Hub' });

    expect(() => readLabel(root, 'story')).toThrow(/id: /);
  });

  test('names a missing icon or label', () => {
    make('story', good, false);

    expect(() => readLabel(root, 'story')).toThrow('story/icon.png is missing');
    expect(() => readLabel(root, 'nowhere')).toThrow('nowhere/label.json is missing');
  });
});

describe('checkFirebaseId', () => {
  const firebase = (...ids: string[]) =>
    writeFileSync(
      join(root, 'story/google-services.json'),
      JSON.stringify({
        client: ids.map((id) => ({
          client_info: { android_client_info: { package_name: id } },
        })),
      }),
    );
  const check = () => checkFirebaseId(root, readLabel(root, 'story'));

  test('accepts a file that has the app, also among others', () => {
    make('story', good);
    firebase('com.example.other', good.id);

    expect(check).not.toThrow();
  });

  test('refuses a file of another app', () => {
    make('story', good);
    firebase('com.example.other');

    expect(check).toThrow(/story\/google-services\.json .*com\.example\.storyhub/);
  });

  test('names a missing file', () => {
    make('story', good);

    expect(check).toThrow('story/google-services.json is missing');
  });
});

test('checkOwn lets the text of the books only into our own app', () => {
  make('story', good);

  expect(() => checkOwn(readLabel(root, undefined))).not.toThrow();
  expect(() => checkOwn(readLabel(root, 'story'))).toThrow(/Story Hub .*private rules/);
});

test('fileNameOf leaves out what a file name should not have', () => {
  expect(fileNameOf('Sanderson Hub')).toBe('SandersonHub');
  expect(fileNameOf('../Tom’s: Hub')).toBe('TomsHub');
});
