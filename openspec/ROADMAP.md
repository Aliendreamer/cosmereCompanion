# Roadmap

A mobile hub for Brandon Sanderson's Cosmere: news, books and, later, the Cosmere RPG. It is built in phases,
one at a time.

Each phase is designed with the owner before any code, then built as one or more OpenSpec changes.
Update this file whenever a phase is agreed, changed or finished.

Status: **done**, **in progress**, **designing**, **planned**.

## Phases

| Phase | What                                              | Status            |
| ----- | ------------------------------------------------- | ----------------- |
| 0     | Repo setup: skills, OpenSpec, hooks, this roadmap | done (2026-12-25) |
| 1     | Books and news                                    | designing         |
| 2     | Cosmere RPG                                       | planned           |
| 3     | Cosmere wiki                                      | planned           |

Later phases are added here as they are agreed.

### Phase 1: books and news

Asked for by the owner:

- News about Sanderson and the Cosmere.
- All available books with their editions, and the future releases we have information on.
- Notifications for release dates.
- Sanderson's writing progress bars, as on the front page of his site.

### Phase 2: Cosmere RPG

More complex than phase 1. Discussed with the owner before it is designed.

### Phase 3: Cosmere wiki

The owner wants to show the Coppermind's content in the app, unchanged. Its licence allows that for text in a free
app, with credit and a link to the article. Images are left out. Open: how to handle spoilers, since the text cannot
be edited.

## Decisions

- **One React Native app for both Android and iOS** (2026-12-25), not one per platform. `SpanishGameApp` and `chess` are the reference setups.
- **A plain single-app repo with pnpm, as `SpanishGameApp` is** (2026-12-25). No monorepo and no Nx: one app covers
  both platforms.
- **Serena for all code search and edits** (2026-12-25).
- **Start with books and news, then grow phase by phase** (2026-12-25).
- **The app is free and is not sold** (2026-12-25).
- **News is saved as links** (2026-12-25): a scheduled GitHub job finds new videos and saves their links in Firebase.
  Tapping one opens the original. The YouTube key stays in the job, never in the app.
- **Firebase holds the app's data** (2026-12-25): books, release dates and progress are read from it, not from a file
  shipped with the app.

## Open for phase 1

- Where the content comes from. Proposed: our own checked list of books, dates and progress in Firebase, editions
  from Open Library, and news from Sanderson's YouTube channel.
- Permission from Dragonsteel for names, covers and site content.
- The app name: a fan app called "Cosmere Companion" is already in both stores.
- App stack around React Native. Proposed: Expo.
- How iOS builds are made and installed (no Mac here).

## Findings

Checked on 2026-12-25:

- brandonsanderson.com, dragonsteelbooks.com and 17thshard.com block automated requests. We do not work around that.
- Goodreads stopped issuing API keys in December 2020.
- The Coppermind's text is CC BY-NC-ND 4.0: credited, unchanged, non-commercial copies only. Images belong to their
  artists. Its policy also forbids AI training and generated content that replaces visiting the wiki. Other uses need
  permission.
- Cosmere RPG fan content must be non-commercial, free, carry a disclaimer and use no official art or logos.
- Demiplane's Cosmere RPG Nexus is the official digital tool for the RPG.

## Ideas for later

Nothing yet. Ideas that come up mid-phase go here instead of growing the phase.
