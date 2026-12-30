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

## The wiki

The Wiki tab shows the [Coppermind](https://coppermind.net)'s own pages; nothing of them is kept here. A Cosmere book leads
to the article of the same name. If the wiki calls it something else, add that name to `NAMES` in `src/wiki/pages.ts`.

## The RPG rules

The Rules tab shows while there are rules on the phone. This repo and the normal app have none.

### Publishing rules

Only for whoever holds the rights to the text: everyone can read what is published, also without the app.

1. Work in a **private** copy of this repo with its own Firebase project. This one is public.
2. Put the rules in `data/rules.json`. Its shape is `RulesFile` in `src/rules/types.ts`. It has to say
   `"private": false`; without that, the commit and the job refuse it.
3. Run `pnpm content:rules` once, so the app may read them.
4. Run `pnpm content:check`, then commit and push. The job publishes the rules, and every phone downloads them by itself.

To withdraw the rules, remove the file and push. The phones remove them too.

### Your own Android app with the rules inside

`pnpm rules:apk` makes `private/SandersonHub-with-rules.apk`. Install it and the Rules tab is there. It needs:

- the book records in `DndMcpAICsharpFun`, unlocked and beside this folder
- the `android/` folder (`pnpm exec expo prebuild --platform android`) and `ANDROID_HOME`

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
