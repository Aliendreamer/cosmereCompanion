# Tasks

Each task starts with a failing test where it has behaviour to test. Test data is made up, never copied from a book.

## 1. Publishing

- [x] 1.1 Mark the file of `pnpm rules:build` as private; verify its test
- [x] 1.2 Check `data/rules.json` when it exists; verify tests cover no file, a good one, a bad one and a private one
- [x] 1.3 Cut the rules into parts and publish them, the index last; verify tests cover the size of a part with letters of
      several bytes, no change, a newer file, old parts removed, and withdrawing
- [x] 1.4 Open the `rules` collection for reading in the file `firestore.rules`, without putting it in force
- [x] 1.5 Refuse a commit with a private rules file; verify tests cover a private one, an unmarked one and a public one

## 2. On the phone

- [x] 2.1 Read the published rules in the store; verify tests cover a first download, no change, a newer file, a part that
      is missing, a damaged file, one that needs a newer app, offline, and withdrawn rules
- [x] 2.2 Look for rules at the start and on return to the app; verify that the start does not wait, the Rules tab appears
      after the download, and an open entry stays open
- [x] 2.3 Take out the buttons, texts and file picker in Settings and keep the date and count; verify tests in both languages

## 3. Whole-app checks

- [x] 3.1 Describe publishing rules and the private copy of the repo in `README.md`
- [x] 3.2 Verify `pnpm check` exits 0 and that the owner's own build still has its rules
- [x] 3.3 Verify on the owner's phone that the owner's own build shows its built-in rules while nothing is published
- [x] 3.4 Update phase 2 in `openspec/ROADMAP.md`; verify it matches the specs

## Later, when a label publishes rules

The owner decided on 2026-12-28 to keep the rules in the APK for now. Until then nothing changes in the live Firebase:
`pnpm content:rules`, and the try with made-up rules on a phone, wait for the owner's word.

## Workflow follow-up

- Archive the change with its specs once the gates are green, after `rules-reference`.
