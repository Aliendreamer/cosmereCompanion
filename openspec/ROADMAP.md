# Roadmap

Sanderson Hub, a mobile hub for all of Brandon Sanderson's work: news, books and, later, the Cosmere RPG. It is built in phases,
one at a time.

Each phase is designed with the owner before any code, then built as one or more OpenSpec changes.
Update this file whenever a phase is agreed, changed or finished.

Status: **done**, **in progress**, **designing**, **planned**.

## Phases

| Phase | What                                              | Status            |
| ----- | ------------------------------------------------- | ----------------- |
| 0     | Repo setup: skills, OpenSpec, hooks, this roadmap | done (2026-12-25) |
| 1     | Books and news                                    | done (2026-12-28) |
| 2     | Cosmere RPG                                       | done (2026-12-30) |
| 3     | Cosmere wiki                                      | in progress       |
| 4     | White label                                       | in progress       |

Later phases are added here as they are agreed.

### Phase 1: books and news

OpenSpec change: `books-and-news`, archived on 2026-12-28 after the owner tried the app and said it works. Not in the
stores yet.

Built: the Home, News, Books and Settings tabs, a page per book with its editions, release alerts, and an hourly GitHub
job that publishes the content and collects the newest videos. The look draws each saga in its own world.

Asked for by the owner:

- News about Sanderson and the Cosmere.
- All of Sanderson's books with their editions, and the future releases we have information on, structured by universe:
  Cosmere, Cytoverse and other books.
- The app in more than one language (English and Bulgarian), without accounts.
- Notifications for release dates.
- Sanderson's writing progress bars, as on the front page of his site.

### Phase 2: Cosmere RPG

Agreed with the owner on 2026-12-28, as OpenSpec changes in this order:

1. **Rules reference** (`rules-reference`, done on 2026-12-29): browse and search the rules offline, from a private file made from the
   owner's own books. `pnpm rules:apk` makes the owner's own app with that file inside. The Rules tab shows only while
   there are rules. The owner tried it on a phone and said it works.
2. **Rules from Firestore** (`rules-from-firestore`, done on 2026-12-29): published rules reach every phone by themselves, for a
   white label whose owner holds the rights. Nobody opens a file. Not in use yet: for now the rules stay in the owner's
   APK, and nothing is published. To be tried with made-up rules when a label needs it.
3. **Ready characters** (`ready-characters`, done on 2026-12-30): the twelve of the books, all for Stormlight, in the same private file.
   Each has a page like a character sheet, with links into the rules. Reading only. The owner tried it on a phone
   and said it works.

The phase is the rules and the ready characters, nothing more. The owner does not want a product guide, a dice roller,
notes or campaign tools (2026-12-30).

Book text and art are never in the repo, in our Firebase or in an app that others can get. The owner's own build has the
rules inside; in a label's app they come from whoever holds the rights.

### Phase 3: Cosmere wiki

OpenSpec change: `coppermind-wiki`, built and still to be tried on the owner's phone.

A Wiki tab with a search and a few places to start, and a link on the page of each Cosmere book. The Coppermind's own
pages open inside the app, unchanged and with their pictures and credits, after a spoiler warning. Agreed on 2026-12-30
instead of articles as plain text: that would be a changed copy, and the site asks programs not to collect its text.
No ads or paid extras in the app, and nothing works offline. Settings moved from the tab bar to a gear on Home.

### Phase 4: white label

OpenSpec change: `white-label`.

One folder holds all that makes the app someone's own: name, ID, colours, icon, Firebase project and rules. Sanderson Hub
becomes the first one. A trial with a made-up name proves it. Built and still to
be tried on the owner's phone. The rules from Firestore are still untried: they need a project of their own.

## Decisions

- **One React Native app for both Android and iOS** (2026-12-25), not one per platform. `SpanishGameApp` and `chess` are the reference setups.
- **A plain single-app repo with pnpm, as `SpanishGameApp` is** (2026-12-25). No monorepo and no Nx: one app covers
  both platforms.
- **Serena for all code search and edits** (2026-12-25).
- **Start with books and news, then grow phase by phase** (2026-12-25).
- **The app is called Sanderson Hub** (2026-12-25), because it covers all his books, not only the Cosmere. Its ID is
  `com.aliendreamer.sandersonhub`.
- **The app is free and is not sold** (2026-12-25).
- **News is saved as links** (2026-12-25): a scheduled GitHub job finds new videos and saves their links in Firebase.
  Tapping one opens the original. The YouTube key stays in the job, never in the app.
- **Firebase holds the app's data** (2026-12-25): books, release dates and progress are read from it, not from a file
  shipped with the app.
- **Content is edited in checked files in this repo** (2026-12-25). A GitHub job publishes them to Firebase. Editions
  come from Open Library and videos from Sanderson's YouTube channel; other news links are added by hand.
- **Expo with development builds** (2026-12-25). Firebase does not run in Expo Go.
- **Alerts are sent by the GitHub job, by topic** (2026-12-25), so no account or list of phones is kept.

## Open before a store release

- Ask Dragonsteel (`legal@dragonsteel.com`) about the app. Their policy does not mention apps; see Findings.
- How a store version offers the RPG part. The private file and the owner's own build are for the owner only. The idea is
  a white label: the app ships without book content, and whoever holds the rights supplies it, through Firestore. A
  label still needs its own name, colours and Firebase project.
- Whether published rules need Firebase App Check, so only the app can read them, and what their downloads cost.
- Confirm the name Sanderson Hub. It can change until the first store release.
- Whether to pay for an Apple Developer account, which iPhone alerts and proper iPhone installs need.
- Try the app on an iPhone. The owner has no Mac, so iOS is untested, and changes are not held up for it.

## Findings

Checked on 2026-12-25:

- brandonsanderson.com, dragonsteelbooks.com and 17thshard.com block automated requests. We do not work around that.
- Dragonsteel's [fan content policy](https://www.brandonsanderson.com/pages/fan-art-policy), updated 2026-08-20 and read
  on 2026-12-28: non-commercial fan art and fiction are allowed. Copying covers, interior art, symbols, maps or book
  text is not, except short excerpts with allowed fan art. Fan work must be recognisable as unofficial. Digital game
  licences are turned down. Apps are not mentioned, and what is unclear counts as not permitted.
- Goodreads stopped issuing API keys in December 2020.
- The Coppermind's text is CC BY-NC-ND 4.0: credited, unchanged, non-commercial copies only. Images belong to their
  artists. Its policy also forbids AI training and generated content that replaces visiting the wiki. Other uses need
  permission.
- Cosmere RPG fan content must be non-commercial, free, carry a disclaimer and use no official art or logos.
- Demiplane's Cosmere RPG Nexus is the official digital tool for the RPG.

## Ideas for later

Ideas that come up mid-phase go here instead of growing the phase.

- A character builder and a blank character sheet for the RPG.
- Pictures from the books in the private rules file.
