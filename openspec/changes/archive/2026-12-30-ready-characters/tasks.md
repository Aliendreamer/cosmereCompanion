# Tasks

## 1. The rules file

- [x] 1.1 Add `about` and `sheet` to an entry and check their shape; verify tests refuse a tile, value or note of the
      wrong shape
- [x] 1.2 Find an entry by kind, name and tree for more than talents; verify the tests of talent links still pass
- [x] 1.3 Turn a character's record into a sheet with links; verify tests cover the order, ranks, activations, missing
      fields, several trees and an unknown field
- [x] 1.4 Add the two books; verify `pnpm rules:build` gives twelve characters and leaves the other entries unchanged

## 2. In the app

- [x] 2.1 Add the group, its texts in both languages, its list by book and the search; verify tests
- [x] 2.2 Show the sheet on the page of an entry; verify tests cover numbers, talents, links and going back

## 3. Whole-app checks

- [x] 3.1 Update phase 2 in `openspec/ROADMAP.md` and the README; verify they match the spec
- [x] 3.2 Verify `pnpm check` exits 0, that the owner's build has the characters, and that the repo and the normal app
      have no line of them
- [x] 3.3 Verify on the owner's phone: the list, a character of each level, a link and going back

## Workflow follow-up

- Archive the change with its specs once the owner has tried it.
