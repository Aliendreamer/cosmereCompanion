# Tasks

## 1. The label

- [x] 1.1 Read and check a label folder; verify tests cover our label, a folder named by `LABEL`, each missing part, and an
      ID that is not in the Firebase file
- [x] 1.2 Take name, ID, link scheme, Firebase files and colours from the label, with `label/` as Sanderson Hub; verify
      tests show the same config and colours as before, and other ones for another label
- [x] 1.3 Draw the icon and start screen of Sanderson Hub; verify the pictures by eye, small and large, on light and dark

## 2. The tools

- [x] 2.1 Read the keys and `rules.json` from the label and print the label and Firebase project before writing; verify
      tests, and that `pnpm content:check` passes as before
- [x] 2.2 Build the Android app of a label with one command, and refuse private rules for another label; verify tests of
      the refusal, and that both apps are made with the right name, ID and icon
- [ ] 2.3 Describe making a label in the README; verify its commands run as written

## 3. The trial

- [x] 3.1 Make a trial label in `private/`; verify that Git does not see it and that its app is built
- [x] 3.2 Add the trial as a second app to our Firebase project and build it with that; verify its Firebase file has its ID,
      and that nothing was published

## 4. Whole-app checks

- [x] 4.1 Update phase 4 in `openspec/ROADMAP.md`; verify it matches the spec
- [x] 4.2 Verify `pnpm check` exits 0, and that the owner's own app has the same ID and signature as the one before
- [ ] 4.3 Verify on the owner's phone: our app updates and keeps its choices, and the trial app is beside it with its own
      look and the same books and news

## Workflow follow-up

- Archive the change with its specs once the owner has tried it.
