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

### The encrypted `config/` folder

The Firebase files and the keys are in `config/`, encrypted with [git-crypt](https://github.com/AGWA/git-crypt). After
cloning, unlock them with `git-crypt unlock <key file>`. Never commit the key file itself.

### Publishing it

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
