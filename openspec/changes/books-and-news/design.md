# Design

## Context

The repo has tooling but no app code. `SpanishGameApp` is the reference for the app setup: Expo SDK 58, Expo Router,
TypeScript, Jest and exact version pins. Native folders are generated, never committed. The repo is public, there is no
Mac here, and dependencies under 7 days old are refused. See proposal.md for motivation and scope.

## Goals / Non-Goals

**Goals:**

- Run at no cost: free Firebase plan, free GitHub jobs, no server of our own.
- Make a wrong or repeated alert hard to send.
- Let phases 2 and 3 add their own tabs and data without reworking phase 1.

**Non-Goals:**

- An admin screen, user accounts, or running the app in Expo Go.
- Exact-minute alerts.

## Decisions

### Content is edited in the repo and published by a job

Chosen by the owner over editing in the Firebase console, where a mistyped date alerts everyone, and over an admin
screen, which needs a login and more work. Files in the repo give history, undo and a check first.

```text
data/books.json ─┐
data/progress.json ─┤ pnpm content:check ─ push ─> GitHub job ─> Firestore ─> app
data/news.json ─┤                                  ▲      └────> push alerts ─> phones
data/editions/<book>.json ─┘                    YouTube
```

- `books.json`: id, title, translated title and series, universe, series and position, reading order, and
  `release: { status: confirmed | expected | unknown, date?, source? }`. A date is a year, a month or a full day;
  confirmed needs a full day.
- `progress.json`: the date it was checked, and a list of names and percentages.
- `news.json`: links added by hand.
- `tools/content/` holds the code, run directly by Node. Files are checked with zod.

### One job does everything

`.github/workflows/content.yml` runs hourly and when `data/` changes on main, one run at a time. Each run checks the
files, publishes what changed, refreshes the news, then sends pending alerts. Running it twice is harmless. A second
workflow runs `pnpm check` on every push. Firebase's own scheduled functions were rejected because they appear to
need the pay-as-you-go plan.

### Few, larger documents in Firestore

`content/books`, `content/progress` and `content/news` are one document each, and editions are one document per book,
read when its page opens. Opening the app costs about three reads, so the free 50,000 reads a day allow roughly 16,000
openings. One document per book was rejected: it costs a read per book each time. Security rules allow anyone to read
these and nobody to write. The job uses an admin key, which rules do not apply to.

The app uses React Native Firebase, whose Firestore keeps an offline copy on the phone. The plain Firebase web library
cannot receive push messages in a native app.

### Alerts are sent by the job, by topic

Phones subscribe to `releases-<language>` (all books) or `book-<id>-<language>`. For each language the job sends one
message to "either topic", so a phone with both gets it once. Changing the language moves the subscriptions. No device
list or account is stored.

- **Not reminders scheduled on the phone:** if a date moved and the app was not opened, the old reminder would still
  fire. That is the false alarm to avoid.
- **Outbox:** publishing a changed date and recording its alert happen in one write. The job claims each
  waiting alert before sending it, so a run that dies in between loses it rather than sends it twice. An alert that is
  no longer true, because the date changed again, is dropped. An alert's id is book, kind, date and language, so it is
  never recorded twice.
- **Testing:** a build with a topic prefix (`EXPO_PUBLIC_TOPIC_PREFIX`) only gets alerts sent with the same prefix.
- **Permission:** Firebase does not ask for it on Android 13 and later, so the app asks Android itself.
- **Release day:** recorded by the first run from 14:00 UTC on the date.
- **Preview:** `pnpm content:check` compares the files with the published content and prints the alerts a push would send.
  It needs the admin key; without it, only the files are checked.

### News from the YouTube Data API

The job reads the channel's uploads list, which costs 1 of 10,000 daily units per call, and replaces the saved videos
each run. That also meets YouTube's rule to refresh saved details within 30 days. The channel's public feed needs no
key, but it answered with errors when tested. Brandon's and Dragonsteel's sites block automated reading, so posts there
are added by hand in `news.json`.

### Editions from Open Library, reviewed by hand

`pnpm content:editions <book>` fetches a book's editions, tidies formats and languages, and merges them into its file by
Open Library id. Fields the owner changed are kept. Calls stay under one per second, and phones never call Open Library.
Goodreads was rejected: it stopped giving out keys in 2020.

### Languages

The app's texts live in one typed file per language, so a missing text fails type checking. The job uses the same alert
texts. The phone could translate alerts itself, but that needs the texts built into the native projects as well.
Adding a language means one new file and an entry in the list.

### App structure

As in `SpanishGameApp`: `src/app` holds only routes, beside `components`, `screens`, `hooks` and `utils`. Firestore and
messaging sit behind two small modules, so screens are tested with fakes. The order choice and alert choices are kept on
the phone.

The approved look is `docs/design/mockup.html`: teal and coral, light and dark, with Literata and Commissioner, which
both cover Bulgarian. Covers are SVG scenes, one per world: a sky, a sun or moon that fills up through the series, the
ground and the weather. Content names a book's world, and an unknown name falls back to the plain one, so older apps
cope with newer content.

### Builds

- The Firebase packages are pinned to one version, and the rules live in `firestore.rules`.
- Expo development builds. Expo Go is a ready-made app with a fixed set of native code, and Firebase's is not in it.
  Android first, on the owner's phone.
- React Native Firebase 27 needs dynamic frameworks and Xcode 26.2 or later on iOS. iOS is checked in a cloud
  simulator, or on a Mac as `chess` does it.
- The Firebase app config files and the keys are in `config/`, encrypted with git-crypt. Cloud builds get the app config
  files as files, and the GitHub job gets the keys as secrets.

## Risks / Trade-offs

- [GitHub turns off scheduled jobs in public repos after 60 days without activity] → Regular progress updates count as
  activity. The README says how to turn the job back on. A failed run emails the owner.
- [Scheduled jobs can start late] → Alerts promise a day, not an hour, and are retried for two days.
- [A valid but wrong date still alerts people] → The preview before pushing, and a required source link.
- [Progress goes stale if nobody updates it] → The app shows when it was checked and links to the live page.
- [Free read limit is reached] → Few documents and the offline copy. The app then shows saved content.
- [iPhone alerts need a paid Apple account] → Everything else works without it, and the app says when alerts cannot be
  set up.
- [Dragonsteel objects to the app] → No official art, a clear notice, no money made. The owner reads their fan content
  policy before any public release.

## Migration Plan

1. The owner creates the Firebase project and YouTube key, and adds the two GitHub secrets.
2. Publish the security rules, then the content. The first publication sends no alerts.
3. Install the Android development build and check it on the phone.

To undo a content mistake, revert the commit and push. To stop everything, turn off the workflow.

## Open Questions

- The store name. "Cosmere Companion" is taken, and the app covers more than the Cosmere, so the owner chose "Sanderson Hub". It can change until the first
  store release.
- Whether to pay for an Apple Developer account, which only iPhone alerts and proper iPhone installs depend on.
