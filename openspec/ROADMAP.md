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

Later phases are added here as they are agreed.

### Phase 1: books and news

Asked for by the owner:

- News about Sanderson and the Cosmere.
- All available books with their editions, and the future releases we have information on.
- Notifications for release dates.
- Sanderson's writing progress bars, as on the front page of his site.

### Phase 2: Cosmere RPG

The owner describes it when phase 1 is done.

## Decisions

- **One React Native app for both Android and iOS** (2026-12-25), not one per platform. `SpanishGameApp` and `chess` are the reference setups.
- **A plain single-app repo with pnpm, as `SpanishGameApp` is** (2026-12-25). No monorepo and no Nx: one app covers
  both platforms.
- **Serena for all code search and edits** (2026-12-25).
- **Start with books and news, then grow phase by phase** (2026-12-25).

## Open for phase 1

- Where the content comes from. Proposed: our own checked list of books, dates and progress, editions from Open
  Library, and news from Sanderson's YouTube channel.
- Permission from Dragonsteel for names, covers and site content.
- The app name: a fan app called "Cosmere Companion" is already in both stores.
- App stack around React Native. Proposed: Expo.
- How iOS builds are made and installed (no Mac here).

## Findings

Checked on 2026-12-25:

- brandonsanderson.com, dragonsteelbooks.com and 17thshard.com block automated requests. We do not work around that.
- Goodreads stopped issuing API keys in December 2020.
- The Coppermind's licence bars derivative and commercial use, and it has a no-AI policy: link to it only.
- Cosmere RPG fan content must be non-commercial, free, carry a disclaimer and use no official art or logos.
- Demiplane's Cosmere RPG Nexus is the official digital tool for the RPG.

## Ideas for later

Nothing yet. Ideas that come up mid-phase go here instead of growing the phase.
