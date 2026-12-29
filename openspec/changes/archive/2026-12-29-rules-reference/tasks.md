# Tasks

Each task starts with a failing test where it has behaviour to test. Test data is made up, never copied from a book.

## 1. Making the rules file

- [x] 1.1 Ignore `private/` in Git and add a check that nothing in it is tracked; verify the test fails with a file
      added by force and passes without
- [x] 1.2 Read records and lay the corrections over them; verify tests cover a corrected name, text and field, a
      correction whose record is gone, and missing, encrypted and wrongly shaped files
- [x] 1.3 Leave out index lines, the magazine's adventure pages and Starter Rules entries the Handbook has; verify a test
      for each
- [x] 1.4 List the nine books with title and world, checked against the other project's Library; verify the owner agrees
      with the world of both magazines
- [x] 1.5 Add `pnpm rules:build`, which writes `private/rules.json` and prints the count per book; verify a run on the real
      records succeeds, and that a failing run keeps the old file
- [x] 1.6 Describe making the file and bringing it to the phone in `README.md`; verify by following it

- [x] 1.7 Add `pnpm rules:apk`, which makes the owner's own app with the rules inside; verify tests for the built-in rules, and
      that the normal app holds none

## 2. The file on the phone

- [x] 2.1 Add `expo-file-system` with an exact pin; verify `pnpm check` passes
- [x] 2.2 Build the store that checks, keeps, replaces and removes the file; verify tests cover a good file, a wrong one, a
      damaged one, a newer version, and that the old rules stay after a failure
- [x] 2.3 Add the rules part to Settings with its texts in both languages; verify tests cover opening, closing the picker,
      each message, the date and count, and removing with a confirmation
- [x] 2.4 Show the Rules tab only while a file is loaded; verify tests for four tabs, five tabs, a restart and removing

## 3. Browsing and searching

- [x] 3.1 Put the kinds into groups; verify tests cover every kind in the design, an unknown one and an empty group
- [x] 3.2 Build the Rules screen with the groups and the remembered world; verify its tests pass
- [x] 3.3 Build the lists: by name, talents by tree, all rules by book and heading; verify tests for each, and that entries
      with the same name show their world
- [x] 3.4 Build the search; verify tests cover name before text, the start of a name, several words, accents, the chosen
      world and no result

## 4. Reading an entry

- [x] 4.1 Show name, kind, values, text, book, printed page and era; verify tests cover a weapon, an opponent and missing
      values
- [x] 4.2 Show tables and rows inside a text as tables that scroll sideways, and symbols as badges; verify tests, including
      what a screen reader reads
- [x] 4.3 Find out why about half of the named talents match no entry, and fix what is only written differently; verify the
      count of links on the real records and note it in the design
- [x] 4.4 Link named talents to their entries; verify tests cover one match, none and several, and going back

## 5. Whole-app checks

- [x] 5.1 Verify `pnpm check` exits 0, and that no line of the rules file is found in the repo or the built app
- [x] 5.2 Verify on the owner's phone, offline: opening the file, the time until the rules show, search, a wide table and a
      restart. The owner tried the build with the rules inside on 2026-12-29 and said it works; no file is opened any more
- [x] 5.3 Update phase 2 in `openspec/ROADMAP.md` with what was built and decided; verify it matches the specs

## Workflow follow-up

- Archive the change with its specs once the gates are green.
