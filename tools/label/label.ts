import { existsSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

import { z } from 'zod';

import type { LabelColors } from '../../src/theme/label.ts';
import { readJson } from '../json.ts';

// Everything that makes the app someone's own is in one folder: the label. This one is Sanderson Hub.
const OWN = 'label';

const color = z.string().regex(/^#[0-9a-f]{6}$/i, 'must be a colour such as #0f4c52');
const palette = z.strictObject({
  background: color,
  card: color,
  line: color,
  text: color,
  soft: color,
  link: color,
});
const colors = z.strictObject({
  main: color,
  onMain: color,
  accent: color,
  onAccent: color,
  light: palette,
  dark: palette,
}) satisfies z.ZodType<LabelColors>;

const schema = z.strictObject({
  name: z.string().trim().min(1),
  id: z
    .string()
    .regex(/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)+$/, 'must be an ID such as com.example.app'),
  scheme: z.string().regex(/^[a-z][a-z0-9]*$/, 'must be one word in small letters'),
  colors,
});

// Folders are given from the root of the repo. The Firebase files and the keys are in `firebase`.
export type Label = z.infer<typeof schema> & { folder: string; firebase: string; own: boolean };

// Reads the label in a folder, or our own when none is named. Throws and names whatever is wrong: a label never gets
// something of ours in place of what it lacks.
export function readLabel(root: string, named = process.env.LABEL): Label {
  const folder = relative(root, resolve(root, named || OWN));
  const own = folder === OWN;
  const label = readLabelFile(root, folder);
  if (!own) {
    // On a phone it would take the place of our app, or open its links.
    const ours = readLabelFile(root, OWN);
    for (const part of ['name', 'id', 'scheme'] as const) {
      if (label[part] === ours[part]) {
        throw new Error(`${folder}/label.json: ${part}: is that of ${ours.name}`);
      }
    }
  }
  const icon = join(folder, 'icon.png');
  if (!existsSync(join(root, icon))) throw new Error(`${icon} is missing`);
  // Ours are in the folder that git-crypt encrypts.
  return { ...label, folder, own, firebase: own ? 'config' : folder };
}

function readLabelFile(root: string, folder: string) {
  const path = join(folder, 'label.json');
  const result = schema.safeParse(readJson(join(root, path)));
  if (result.success) return result.data;
  throw new Error(
    result.error.issues
      .map((issue) => `${path}: ${issue.path.join('.')}: ${issue.message}`)
      .join('\n'),
  );
}

// An app whose ID is not in its Firebase file could not reach its content.
export function checkFirebaseId(root: string, { firebase, id }: Label): void {
  const path = join(firebase, 'google-services.json');
  const { client } = readJson(join(root, path)) as GoogleServices;
  if (!client.some(({ client_info: info }) => info.android_client_info?.package_name === id)) {
    throw new Error(`${path} has no Android app with the ID ${id}`);
  }
}

type GoogleServices = {
  client: { client_info: { android_client_info?: { package_name: string } } }[];
};

// The private rules hold the text of the owner's books.
export function checkOwn({ name, own }: Label): void {
  if (!own) throw new Error(`${name} cannot have the private rules: they are for our own app only`);
}

export function fileNameOf(name: string): string {
  return name.replace(/[^\p{L}\p{N}]/gu, '');
}
