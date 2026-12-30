# Design

## Context

Read in the code on 2026-12-30:

- Name, ID and link scheme are in `app.config.ts`; colours are in `src/theme/index.ts`.
- The Firebase files and the admin key are in `config/`, encrypted. The tools open that folder by a fixed path.
- The rules to publish are read from `data/rules.json`. The repo has none.
- No icon or start screen is set, so the app has Expo's default ones.
- `pnpm rules:apk` uses the `android/` folder as it finds it. That folder holds one name, ID and icon.

## Goals / Non-Goals

**Goals:**

- A new label is a new folder and no change of code.
- A label can stay outside this public repo.
- A mistake in a label stops the build. It never ends in an app that talks to our Firebase project.

**Non-Goals:**

- A tool or screen for making labels.
- Proof on an iPhone. The settings cover iOS, but the owner cannot test it.

## Approaches

1. **A folder named by a setting (chosen).** `LABEL=<folder>` picks the label, and `label/` is used without it. Several
   labels can be built from one copy of the code, also from a folder that Git ignores.
2. **Only `label/`, which each owner edits in a copy of the repo.** A little less code. But trying a second label would
   mean overwriting our own files, with a risk of committing them. A copy of the repo still works with the first way.
3. **One app that loads its look from Firebase.** The name, icon and ID of an app cannot change after the build, so this
   would not give anyone their own app.

## Decisions

### What is in the folder

`label.json` (name, ID, link scheme, colours), `icon.png`, and when used `rules.json`. The Firebase files, the
admin key and the YouTube key are in the same folder too, except for our own label: its files stay in `config/`, which is
encrypted, and the GitHub job is not changed.

Another label may not have the name, ID or link scheme of ours, as it would take the place of our app on a phone.

A missing file is an error. There is no falling back to `config/`, because that would connect a label to our project.

### How the app gets it

`app.config.ts` reads the folder, checks it and passes the colours on in `extra`. The app reads them through
`expo-constants`, which it already has. The keys and other files are not passed on. The colours `teal` and `coral` get
names by their use, main and accent, as another label has others.

### Building

A new command makes `android/` anew for the label, builds it, and puts the app in `private/` under the name of the label.
`pnpm rules:apk` uses the same steps and then adds the private rules, for our own label only.

### The icon

Drawn for this app: an open book in our own teal and coral. No glyph, logo or art of the books, as the fan content policy
does not allow them. The start screen shows the same drawing.

### The trial

A label with a made-up name in `private/`, which Git ignores. The owner did not want a second Firebase project for it, so it
is a second app in ours and reads the same books and news. Its folder has no admin key, so nothing can be published for it.

Made-up rules are not published: our own app reads the same project and would show them in place of its own rules.

## Risks / Trade-offs

- [Making `android/` anew changes the key the app is signed with, so it no longer installs over the old one] → Compare the
  signature with the app the owner has before handing it over.
- [Each build takes longer] → A few minutes, only when an app file is made.
- [An ID that does not match the Firebase file] → The Android build stops by itself; the check names it first.
- [`LABEL` is forgotten when publishing] → The tools print the label before they write, and on a computer also the Firebase project.

## Migration Plan

Our label keeps name, ID, link scheme and Firebase project, so an update keeps all choices on the phone.
