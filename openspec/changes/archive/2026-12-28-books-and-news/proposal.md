# Proposal

## Why

Sanderson's fans have no single place on their phone for his news, his books, coming release dates and writing
progress. The only official Dragonsteel app found is for the Nexus 2026 convention, and the fan apps focus on reading
order and tracking. This is phase 1 of `openspec/ROADMAP.md`, the base of the hub the later phases build on.

## What Changes

- A new free, ad-free React Native app for Android and iOS with four tabs: Home, News, Books, Settings.
- **Home** shows the next release, Brandon's progress bars and the latest news.
- **News** lists new videos from Sanderson's YouTube channel, plus links added by hand. Tapping one opens the original.
- **Books** lists all of Sanderson's books, out now or coming, grouped by universe (Cosmere, Cytoverse, other books)
  and series, in reading or publication order. A book's page shows its
  release date, how certain that date is, and its editions.
- **Release alerts** by push notification, for one book or for all of them: on release day, and when a confirmed date
  changes.
- **Content** is kept in checked files in this repo. A free scheduled GitHub job checks them and copies them to
  Firebase, collects new videos and sends the alerts. The app reads only from Firebase.
- **English and Bulgarian:** the app's own text and its alerts, following the phone's language until the user picks one.
- An "unofficial fan app" notice, with links to the official sites.

Out of scope:

- The Cosmere RPG (phase 2) and the wiki (phase 3).
- Accounts, read tracking, notes, ads and purchases.
- Official cover art and logos: books get covers drawn by the app until Dragonsteel gives permission.
- Alerts for news or progress. Only release alerts were asked for.
- Translating content written by others, such as video titles and project names.
- Publishing to the app stores.

## Capabilities

### New Capabilities

- `app-shell`: the tabs, the Home screen, working offline, and the unofficial-app notice.
- `ui-language`: the languages of the app and how one is chosen.
- `book-catalog`: listing the books by universe and series, their order, release dates and editions.
- `news-feed`: the list of news links and how they open.
- `writing-progress`: Brandon's progress bars.
- `release-alerts`: choosing and receiving release notifications.
- `content-publishing`: checking the content files, publishing them, collecting videos and deciding which alerts go out.

### Modified Capabilities

None.

## Impact

- **Repo:** the Expo app under `src/`, content under `data/`, publishing code under `tools/content/`, and the first
  GitHub workflow. `pnpm check` gains type checking, linting and tests.
- **Services:** a Firebase project on the free plan, a YouTube Data API key, Open Library (used only when importing
  editions).
- **Owner setup:** create the Firebase project and the YouTube key, and add two secrets to GitHub.
- **Development:** Firebase needs a development build, so the app cannot run in Expo Go as `SpanishGameApp` does.
- **iPhone:** push alerts need a paid Apple Developer account. Everything else works without one.
