# Proposal: rules from Firestore

## Why

People install the app from a store and expect it to work. Nobody will copy a file to their phone. For a white label,
whoever holds the rights to the rules has to be able to publish them once, and every phone has to get them by itself.

This is part of phase 2 (Cosmere RPG) and builds on `rules-reference`, which has to be archived first.

## What Changes

- Whoever runs the app can put a rules file in `data/rules.json`. The content job checks it and publishes it to Firestore with
  the rest.
- The app downloads published rules by itself, keeps them for offline use and replaces them when newer ones are
  published.
- When published rules are withdrawn, the app removes them too.
- **BREAKING:** the buttons to open and remove a rules file in Settings are gone. Settings only shows the date and the
  number of entries.
- The rules file made from the owner's books is marked private. The commit and the job accept only a file that says it is
  not private.

Out of scope:

- Publishing any text of the Cosmere books. That needs the permission of the rights holder.
- The name, colours and Firebase project of a label. That is a change of its own.
- Accounts, payment and protection against copying by users of the app.

## Capabilities

### New Capabilities

- `rules-delivery`: publishing rules to Firestore and getting them to every phone.

### Modified Capabilities

- `rules-file`: a rules file is marked private, and is no longer opened or removed by hand.
- `app-shell`: the Rules tab shows while there are rules on the phone, wherever they came from.

## Impact

- **Tools:** `tools/content/` publishes the rules; `tools/rules/` marks its file private.
- **App:** `src/rules/store.ts` and its provider download rules; the rules part of Settings gets smaller.
- **Firestore:** a new `rules` collection that everyone may read, one document at a time. Until someone puts a file in
  `data/rules.json`, it is empty and the app has no Rules tab.
- **Owner's own build:** works as before, with the rules inside.
- **Dependencies:** none.
