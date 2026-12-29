# Proposal

## Why

At the table, looking up a rule means paging through several PDFs. The owner's other project, `DndMcpAICsharpFun`, has
already read the Cosmere RPG books into records, so the app can show them on the phone, offline. This is the first of
three changes in phase 2 of `openspec/ROADMAP.md`.

## What Changes

- A command on the owner's computer turns the book records, with the owner's corrections, into one **rules file**.
- The user opens that file in the app from Settings. The app checks it and keeps its own copy. A newer file replaces
  it, and it can be removed.
- While a rules file is loaded, a fifth tab, **Rules**, is shown. It lists the entries by kind (conditions, actions,
  talents, weapons, opponents and more), for Stormlight, Mistborn or both.
- **Search** finds entries by name first, then by their text.
- **An entry** shows its values, text and tables with its book and page, and leads to the talents it names.
- The books' text is never in the repo, in Firebase or in the built app. Without a rules file the app is as it was.

Out of scope:

- The ready characters and the public RPG part (product guide, dice, notes): the next two changes.
- A character builder and a blank character sheet: moved to the ideas for later.
- Pictures from the books. They still have to be cut out of the PDFs.
- Adventures, so nobody reads a spoiler by accident.
- Search by meaning, and any connection to the owner's server.
- Translating the rules: they stay in English.
- How a store version would offer rules. That is decided before a store release.

## Capabilities

### New Capabilities

- `rules-file`: making the rules file, opening, replacing and removing it on the phone, and keeping it private.
- `rules-reference`: browsing, searching and reading the rules.

### Modified Capabilities

- `app-shell`: a fifth tab is shown while a rules file is loaded.

## Impact

- **Repo:** `tools/rules/` makes the file, `src/rules/` reads and searches it, plus new screens, a tab and a part of
  Settings. A git-ignored `private/` folder holds the made file.
- **Dependencies:** `expo-file-system`, in the version Expo 58 names. It has native code, so the phone needs a new
  development build.
- **Other project:** its record files are read and never changed.
- **Owner:** the other project's encrypted files must be unlocked when the rules file is made.
