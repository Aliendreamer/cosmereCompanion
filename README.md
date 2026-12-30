# Cosmere Companion

A mobile companion app for Brandon Sanderson's Cosmere, for Android and iOS. It is built in phases; see
[the roadmap](openspec/ROADMAP.md).

## Setup

Needs Node 24 or later and pnpm (the version is pinned in `package.json`).

```bash
pnpm install   # also activates the commit hooks
pnpm check     # every quality gate
pnpm start     # serve the app to a development build on a phone
```

## Updating the content

What the app shows is in `data/`. Change a file and run `pnpm content:check`. It finds
mistakes and shows which alerts people would get. Then commit and push.

- **Progress** (`progress.json`): copy the bars from [Brandon's site](https://www.brandonsanderson.com) and set
  `checkedOn` to today.
- **Books** (`books.json`): a `release` is one of three:
  - `confirmed` with a full day. A coming book also needs a `source` link.
  - `expected` with a year, a month or a day, and a `source` link.
  - `unknown`, without a date.
- **News** (`news.json`): Brandon's 20 newest videos are added by themselves. Add anything else by hand, as a link with
  its title and date and `blog` as the source.
- **Editions** (`editions/<book>.json`): add the book's Open Library work to
  `tools/content/open-library-works.json`, then run `pnpm content:editions <book>`. Corrections made by hand are kept
  when it is run again. Bulgarian editions are added by hand, because Open Library has none.

A book's `world` picks the drawing on its cover. The worlds are in `src/worlds/scene.ts`; use `plain` when none fits.

## Labels: the app as someone's own

A **label** is a folder with everything that makes the app someone's own. Ours, Sanderson Hub, is `label/`. A label holds:

- `label.json`: the name, the ID, the link scheme (one word in small letters) and the colours. `main` and `accent` are the
  same in light and dark; `onMain` and `onAccent` are for what stands on them.
- `icon.png`: 1024 by 1024, without transparent parts, on the `main` colour. Android cuts off the edges, so keep the
  drawing within the middle 600.
- `rules.json`: the rules to publish, if any; see [Publishing rules](#publishing-rules).
- the files of its own Firebase project: `google-services.json` (Android), `GoogleService-Info.plist` (iOS) and
  `service-account.json` (the admin key), and a YouTube key in `youtube-key.txt`. Ours are in `config/`
  instead, which is encrypted.

To make another one, copy `label/label.json` to a new folder and change everything in it. This repo is public,
so keep the folder in `private/labels/`, which Git ignores, or in a private copy of the repo. Then name it with `LABEL`:

```bash
LABEL=private/labels/story-hub pnpm app:apk           # its Android app, in private/
LABEL=private/labels/story-hub pnpm content:rules     # once: lets its app read the content
LABEL=private/labels/story-hub pnpm content:publish   # the books, news and rules, to its own Firebase project
```

`pnpm app:apk` without `LABEL` makes ours. It needs `ANDROID_HOME`, makes the `android/` folder anew and takes five to
ten minutes. If something is missing, it stops and says what. The app is for installing by hand, not for a store.

`android/` then belongs to the label that was built last. Before `pnpm android`, make it ours again with
`pnpm exec expo prebuild --clean --platform android`.

## The wiki

The Wiki tab shows the [Coppermind](https://coppermind.net)'s own pages; nothing of them is kept here. A Cosmere book leads
to the article of the same name. If the wiki calls it something else, add that name to `NAMES` in `src/wiki/pages.ts`.

## The RPG rules

The Rules tab shows while there are rules on the phone. This repo and the normal app have none.

### Publishing rules

Only for whoever holds the rights to the text: everyone can read what is published, also without the app.

1. Use a label with its own Firebase project, in a **private** copy of this repo or in `private/labels/`.
2. Put the rules in `rules.json` in its folder. Its shape is `RulesFile` in `src/rules/types.ts`. It has to say
   `"private": false`; without that, the commit and the job refuse it.
3. Run `pnpm content:rules` once, so the app may read them.
4. Run `pnpm content:check`, then `pnpm content:publish`, both with `LABEL`. Every phone downloads the rules by itself. In a
   private copy with its own `label/` and secrets, a push does the same.

To withdraw the rules, remove the file and publish again. The phones remove them too.

### Your own Android app with the rules inside

`pnpm rules:apk` makes `private/SandersonHub-with-rules.apk`. Install it and the Rules tab is there. It needs:

- the book records in `DndMcpAICsharpFun`, unlocked and beside this folder
- `ANDROID_HOME`, the folder of the Android SDK

The ready characters of the books are in it too, as the first group of the Rules tab.

`pnpm rules:build` makes only the rules, `private/rules.json`, and names each book with its number of entries. If the
records are elsewhere, add their folder: `pnpm rules:build <folder>`.

Both files hold the text of the books, so keep them to yourself. Git ignores `private/`. The rules file is marked private,
so a copy of it anywhere else in the repo is refused by the commit hook and by the job.

## The encrypted `config/` folder

The Firebase files and the keys are in `config/`, encrypted with [git-crypt](https://github.com/AGWA/git-crypt). After
cloning, unlock them with `git-crypt unlock <key file>`. Never commit the key file itself.

## Publishing the content

The app reads the content from Firebase. The [Content](.github/workflows/content.yml) job on GitHub publishes it every
hour, and whenever `data/` changes on `main`. It uses two repo secrets, `FIREBASE_SERVICE_ACCOUNT` and
`YOUTUBE_API_KEY`: the contents of `config/service-account.json` and `config/youtube-key.txt`.

- **It stopped:** GitHub turns off scheduled jobs in a public repo after 60 days without activity. Open **Actions**,
  pick **Content** and click **Enable workflow**.
- **It failed:** GitHub emails you. When only YouTube failed, the rest was still published and the old videos stay.
- **Run it now:** `gh workflow run content.yml`.

These commands do the same from your computer. They need `config/` to be unlocked. The admin key in it can
change everything in the Firebase project, so never share it.

```bash
pnpm content:publish   # check the files and publish what changed
pnpm content:rules     # put firestore.rules in force
```

The app itself needs `config/google-services.json` (Android) and `config/GoogleService-Info.plist` (iOS) from the
Firebase project settings.
