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

## The RPG rules file

The rules of the Cosmere RPG are not in this repo and not in the app. The owner makes them into one private file from
the book records in `DndMcpAICsharpFun`, which has to be unlocked and beside this folder.

**For your own Android phone:** run `pnpm rules:apk`. It makes `private/SandersonHub-with-rules.apk`, one app with the rules
inside. Install it and the Rules tab is there. It needs the `android/` folder
(`pnpm exec expo prebuild --platform android`) and `ANDROID_HOME`.

**For the normal app**, open the rules as a file:

1. Run `pnpm rules:build`. It writes `private/rules.json` and names each book with its number of entries. If the
   records are elsewhere, add their folder: `pnpm rules:build <folder>`.
2. Bring the file to the phone, by cable or through your own cloud storage.
3. In the app, open **Settings**, tap **Open a rules file** and pick it. The Rules tab appears, and works offline.

After a correction in the records, do the same again; the new file replaces the old one.

Git ignores `private/`, and `pnpm check` fails if something in it is added anyway. The file holds the text of the books,
so keep it to yourself: do not commit it, publish it or pass it on.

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
