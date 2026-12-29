# Design

## Context

`rules-reference` reads the rules from one JSON file, about 6 MB for nine books. Books and news already come from
Firestore: `tools/content` checks the files in `data/` and publishes what changed, and `src/content/source.ts` reads it.
A Firestore document holds at most 1 MB. This repo and its Firestore can be read by anyone.

## Goals / Non-Goals

**Goals:**

- Install the app, open it, and the rules are there soon after.
- One place to publish, the same as for books and news.
- Make it hard to publish the owner's book text by accident.

**Non-Goals:**

- Hiding the rules from people who have the app. The app has to read them, so a determined person can too. Scrambling
  them would only look like protection.
- Loading single entries from Firestore. Search needs all of them, and it must work offline.

## Decisions

### Documents

```text
data/rules.json ─ content job ─> rules/index        { id, madeOn, count, parts }
                                 rules/<id>-0 … n   { text }
```

- The file is published as text, cut into parts of at most 900 KB. `id` is a hash of the text.
- The parts are written first and `rules/index` last, so a phone never finds half a file. Parts of older files are deleted
  after that.
- Without `data/rules.json`, the job deletes `rules/index` and the parts.
- Firebase Storage would hold the file in one piece, but it is one more native package and one more service for a label to
  set up.

### Getting them on the phone

- At the start and when the app comes back to the front, it reads `rules/index` from the server, in the background. That
  is one read. The start of the app does not wait for it.
- When `id` differs from the saved one, it reads the parts, joins them and checks them with `parseRules`. They are saved as
  `rules-<id>.json`, and then the small summary is replaced, which names the file in use. Until that moment the old rules
  count, so nothing has to be rolled back. The old file is deleted last.
- Anything that goes wrong leaves the rules as they are. A lost connection is tried again at the next look. Rules that
  cannot be read or saved are tried again at the next start, so a full phone does not download 6 MB over and over.
- Only an answer from the server that there is no `rules/index` removes the downloaded rules. Being offline does not.
- A file that needs a newer app is skipped, and the old rules stay.
- In the owner's own build, the built-in rules are used while nothing is published.

### The private mark

- A file is published only when it says `"private": false`. `pnpm rules:build` writes `true`, and a file made before there
  was a mark has none, so neither is published by accident.
- The commit hook refuses any JSON file in Git that is a rules file and does not say `false`, whatever its name. The check on
  GitHub would be too late: the repo is public, so the text would be out with the push.
- The test that keeps `private/` out of Git stays.

### The job

The rules are published last, after the books, the news and the alerts, so a failure there holds up none of them.

### Settings

The buttons go, with their texts and the file picker. The date and count stay while there are rules.

## Risks / Trade-offs

- [Book text is published by accident] → The private mark, checked at the commit and in the job.
- [`data/` is in a public repo] → A label with its own rules needs a private copy of this repo. Written in the README.
- [Everyone downloads about 6 MB for each new version] → Only when the rules change. Firestore charges for traffic beyond its
  free share; look at the prices before a release with many users.
- [Anyone can read the published rules without the app] → Accepted for now. Firebase App Check can limit that later.
- [Both the app and Firestore's own cache keep a copy] → About 12 MB on the phone. Accepted.

## Migration Plan

Not now: the owner keeps the rules in the APK for the time being. When a label is ready to publish:

1. Put the new Firestore rules in force with `pnpm content:rules`.
2. Publish a small set of made-up rules, try it on the phone with the normal app, then withdraw it.

To undo, remove `data/rules.json`; the job withdraws the rules.
