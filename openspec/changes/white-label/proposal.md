# Proposal: white label

## Why

The app can become somebody else's own app, but today its name, ID, colours and Firebase project are spread over the app
config, the theme, the tools and `config/`. Making a second version means changing code by hand, and it is easy to leave
something of ours in it.

This is phase 4 (White label).

## What Changes

- One folder, the **label**, holds all that makes the app someone's own: name, ID, colours, icon, the Firebase files, the
  rules to publish.
- Our own app becomes the first label, in `label/`. It looks as it does today and is installed over the version people have.
- Our app gets its own icon and start screen. Until now it has the empty default ones. The drawing is ours and uses no
  symbol of the books.
- One command builds the Android app of any label. Another label installs beside ours, not over it.
- The content tools publish to the Firebase project of the label they are run for.
- A trial label with a made-up name proves it on a phone. It is a second app in our Firebase project, shows the same books
  and news, and is not added to the repo.

Out of scope:

- Hiding the notice that the app is an unofficial fan app. It stays in every label.
- Turning parts of the app on or off by label, other fonts, and other drawings of the worlds.
- Other books or news by label. A label that wants them edits `data/` in its own copy of the repo.
- Store releases, signing keys for a store, and Firebase App Check.
- Publishing any rules, made-up ones included. Trying the rules from Firestore needs a project of its own.

## Capabilities

### New Capabilities

- `label`: what makes the app someone's own, and building the app of a label.

### Modified Capabilities

- `rules-delivery`: the rules to publish are in the folder of the label, not in `data/`.

## Impact

- **App:** `app.config.ts` and `src/theme` read the label. No screen changes its look.
- **Tools:** the content tools and `pnpm rules:apk` read the label, and a new command builds the app of a label.
- **Generated `android/` folder:** made anew for each build, as it holds the name and icon of one label.
- **Firebase:** our project gets a second Android app for the trial. Its content is not changed.
- **Dependencies:** none.
