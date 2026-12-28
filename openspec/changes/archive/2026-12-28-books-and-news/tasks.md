# Tasks

Each task starts with a failing test where it has behaviour to test.

## 1. App base

- [x] 1.1 Create the Expo SDK 58 app (TypeScript, Expo Router, `src/` layout) for Android and iOS with exact pins;
      verify a test reads both platforms from the config and `pnpm install` succeeds
- [x] 1.2 Add `typecheck`, `lint`, `test`, `check:pins` and `expo:doctor` to `pnpm check`; verify it exits 0, and
      non-zero with a deliberate type error
- [x] 1.3 Add a workflow that runs `pnpm check` on every push; verify the workflow file passes a linter
- [x] 1.4 Build the four tabs with placeholder screens; verify the tab tests pass
- [x] 1.5 Add the language files, the phone-language default and the remembered choice; verify tests cover a supported
      and an unsupported language, and that a missing text fails `pnpm check`
- [x] 1.6 Update the commands in `CLAUDE.md` and `README.md`; verify each documented command runs

## 2. Look

- [x] 2.1 Make a mockup of Home, News, Books, a book page and Settings; verify the owner has approved it
- [x] 2.2 Turn it into theme colours, type, spacing and the drawn worlds for covers and book pages; verify component tests pass

## 3. Content files

- [x] 3.1 Write the checks for books, progress, news and editions; verify tests cover each mistake named in the
      content-publishing spec
- [ ] 3.2 Write `data/books.json`, `progress.json` and `news.json`, with a source for every coming date; verify
      `pnpm content:check` passes and the owner has reviewed the list and reading order
- [x] 3.3 Build `pnpm content:editions` with format and language clean-up and safe re-import; verify tests with saved
      Open Library responses pass
- [x] 3.4 Import and tidy the editions of every book that is out; verify `pnpm content:check` passes
- [x] 3.5 Describe how to update content in `README.md`; verify by following it for one progress change

## 4. Screens

- [x] 4.1 Add the date logic: out or coming, next release, and date wording; verify unit tests cover every
      certainty and the release-day change
- [x] 4.2 Build the Books list by universe and series, with the group filter, both orders and the remembered choice;
      verify its tests pass
- [x] 4.3 Build the book page with date, source, editions and language filter; verify its tests pass
- [x] 4.4 Build the progress bars, readable by screen readers; verify their tests pass
- [x] 4.5 Build the News list and link opening; verify its tests pass
- [x] 4.6 Build Home and Settings with the language choice and the unofficial-app notice; verify their tests pass

## 5. Firebase

- [x] 5.1 Owner: create the Firebase project, register both apps and add the config files locally; verify the files are
      present and ignored by Git
- [x] 5.2 Add read-only security rules; verify a public read works and a public write is refused on the live project
- [x] 5.3 Read content from Firestore with loading, offline and retry states; verify tests with a fake source pass
- [x] 5.4 Build the publisher that writes only what changed; verify tests cover invalid content, an unchanged run and a
      first publication
- [ ] 5.5 Set up Android and iOS development builds; verify the app shows live content on the owner's Android phone and
      starts in an iOS simulator

## 6. News job

- [x] 6.1 Owner: create the YouTube key and add both GitHub secrets; verify their names are listed in the repo settings
- [x] 6.2 Collect the newest 20 videos and merge them with the hand-added links; verify tests cover new, renamed and
      removed videos and a YouTube failure
- [ ] 6.3 Add the hourly content workflow, one run at a time; verify a manual run publishes and a second changes nothing
- [ ] 6.4 Describe the job and how to turn it back on in `README.md`; verify the steps against GitHub's settings page

## 7. Release alerts

- [x] 7.1 Work out which alerts a change causes; verify tests cover every scenario in the release-alerts spec
- [x] 7.2 Record alerts with the published change, then send and mark them; verify tests cover a repeat run, a failed
      send and the two-day limit
- [x] 7.3 Show the alerts a push would send in `pnpm content:check`; verify a test with a moved date names them
- [x] 7.4 Add Remind me and the all-books switch with the permission request; verify tests cover allowed, refused and
      failed
- [x] 7.5 Send alerts per language and move them when the language changes; verify tests cover both
- [x] 7.6 Open the book from an alert and show alerts while the app is open; verify tests pass
- [ ] 7.7 Verify on the owner's Android phone that a test alert arrives once and opens the right book, sent to a test
      topic only

## 8. Whole-app checks

- [ ] 8.1 Verify `pnpm check` exits 0, and that neither secret is found in the repo or the built app
- [ ] 8.2 Verify on the phone: every tab, offline use, and a content change pushed to main appearing without an update
- [x] 8.3 Update phase 1 in `openspec/ROADMAP.md` with what was built and decided; verify it matches the specs

## Workflow follow-up

- Archive the change with its specs once the gates are green.
- Before any store release: choose the name, read Dragonsteel's fan content policy, decide on the Apple account.
