# Design

## Context

`DndMcpAICsharpFun` keeps one `<book>.records.json` per Cosmere book in `books/canonical/cosmere/`, and the owner's
corrections beside it in `<book>.overrides.json`. Both are encrypted in its repo and plain on the owner's computer. The
nine books that are no adventures hold 7,982 records, 7,079 of them more than an index line, in about 4.5 MB. This repo
and the content in Firebase are public, and Dragonsteel's fan content policy does not allow copying book text or art.

## Goals / Non-Goals

**Goals:**

- Answer "how does this work?" within seconds, offline.
- Make it hard to publish book text by accident.
- Give the ready characters of the next change entries to link to.

**Non-Goals:**

- Reading PDFs in this repo. The other project does that.
- A general import format. The rules file is made by our command only.

## Decisions

### One file, opened by hand

Chosen by the owner over asking the server. That would add search by meaning and page pictures, but the server runs on
`localhost` only and would have to be reachable and switched on during a game. Firebase behind a login was
ruled out: it puts the books' text in the cloud and adds accounts.

```text
<book>.records.json ─┐
<book>.overrides.json ┴ pnpm rules:build ─> private/rules.json ─ by hand ─> phone ─> app's own copy
```

### Making the file

- `tools/rules/` holds the code, run directly by Node and checked with zod, as `tools/content/` is.
- The books are listed in code: id, title, world, and pages to leave out. An adventure is simply not listed, and pages
  18 to 21 of the second Chasmfiend magazine are left out, as in the other project. A new book is one more line.
- Corrections are laid over the records as `RecordOverlay` does it: `name`, `text` or `fields.<key>`. One whose record is
  gone is named and skipped.
- The printed page is the record's page minus the book's `pageOffset`.
- The folder of the records can be given as an argument. By default it is the other project's, beside this one.
- The result is written to a temporary name and then renamed, so a failed run leaves the old file.

### The file

JSON: a format name, a version number, the date it was made, the books, and the entries (id, kind, name, book, headings,
page, era, tree, text, values, flavour, asides). The app refuses a version newer than it knows. The command checks
everything; the phone checks the format, the version and the shape of the lists.

The values are written as they are shown: a label and its words, with the id of a talent behind its name. How the other
project keeps its records is known to the command only, so a change there needs a new file and not a new app.

### In memory, no database

The app reads the whole file when Rules is first opened and searches it in memory. A few megabytes and 7,000 entries
need no index. SQLite with full-text search was rejected for now: one more native package and a second format to keep.
Searchable text (lower case, no accents) is prepared once, after loading. At start the app only checks whether the file
exists, which decides the tab, so opening the app stays as fast as it is.

### Groups

| Group             | Kinds                                                         |
| ----------------- | ------------------------------------------------------------- |
| Conditions        | condition, injury, damage-type                                |
| Actions           | action                                                        |
| Skills            | attribute, skill, expertise                                   |
| Paths and origins | path, specialty, ancestry, culture, singer-form, starting-kit |
| Talents           | talent                                                        |
| Radiants          | order, surge                                                  |
| Weapons and armor | weapon, armor, trait                                          |
| Equipment         | equipment, fabrial, vehicle, lodging, reward                  |
| Opponents         | stat-block                                                    |
| Tables            | table, level-table, chart-entry                               |
| Glossary          | term                                                          |
| All rules         | rule                                                          |

General rules are listed one book at a time, by chapter, and each names the headings below its chapter. A section per
heading would have made 1,123 of them. Any other kind goes under Other. A group without entries in the chosen world is hidden.

### Showing an entry

- Names of values come from their keys ("purchasePrice" becomes "Purchase price"), so they are English like the rules.
- Rows in a text are written with `|` in 369 records, and are shown as tables.
- Symbols are already words in brackets, such as `[1 action]`. They get a small badge, not the books' icons.
- A name is a link when exactly one talent of the same world has it. Of several, it is the one in the tree the entry
  speaks of. The key talents are recorded with a note, as in "Opportunist (Agent Key)", and are named without it, so a
  name also matches without that note. This way all 1,024 names in the real records lead to their talent.
- What the text of an entry says already, such as the values of an opponent, is not shown a second time above it.

### On the phone

`expo-file-system` picks the file and keeps the copy in the app's own folder; it has a picker of its own, so
`expo-document-picker` is not needed. The new file is checked before it replaces the old one. The picked file is never
deleted: on Android it is the user's own file and not a copy. The date and the count are kept in a small file beside the
rules, so the start of the app and Settings need not read them all. The store sits behind one small module, so screens
are tested with a fake, like `content/source.ts`. The chosen world is kept in `storage/prefs.ts`.

### The owner's own build

The owner did not want to copy a second file, so `pnpm rules:apk` makes one app with the rules inside. It takes a finished
build of the normal app, adds the rules as Android assets, and aligns and signs it again. The normal build never
holds them, not even when the command is stopped halfway. The result stays in `private/` and is signed with the debug
key, which no store accepts. A file opened by hand goes before the built-in rules.

### Keeping it private

`private/` is git-ignored, and a test in `pnpm check` fails when Git tracks anything in it. Tests use made-up entries,
never lines from a book. The command prints counts and names of books, no text.

## Risks / Trade-offs

- [Book text is committed by accident] → Ignored folder, the test, and made-up test data.
- [Reading the file is slow on an older phone] → Measured on the owner's phone. If it takes over two seconds, the
  searchable text is prepared by the command instead.
- [The other project changes its records] → The command checks their shape and fails, naming the book.
- [The rules are out of date after a correction] → Settings shows when the file was made.
- [The phone's own backup may include the file] → It goes to the owner's private backup only. Accepted.
- [The file is a copy of the books] → It is for the owner's own phone. The README says not to pass it on.

## Migration Plan

1. Install a new development build, because of the new native package.
2. Run `pnpm rules:build` and bring the file to the phone, by cable or the owner's own cloud storage.
3. Open it in Settings.

To undo, remove the rules in Settings.
