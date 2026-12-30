# Proposal: the Coppermind in the app

## Why

Readers of the Cosmere look things up in the Coppermind, the wiki kept by its community. The app has the books, the news
and the rules, but leaves them to find the wiki themselves.

This is phase 3 (Cosmere wiki).

## What Changes

- A new tab, Wiki, with a search and a few places to start.
- A page of the Coppermind opens inside the app as it is on their site, pictures and credits included.
- A spoiler warning comes before the first page each time the app is started.
- The page of a Cosmere book leads to its article.
- Settings is no longer a tab. A gear on Home opens it, so the tab bar has room.

Out of scope:

- Our own copy or layout of the articles, and reading them offline. Their licence allows only unchanged copies, and their
  site asks programs not to collect the text.
- Links from the rules and the ready characters into the wiki.
- Translating articles. The wiki is in English.

## Capabilities

### New Capabilities

- `wiki`: finding and reading pages of the Coppermind inside the app.

### Modified Capabilities

- `app-shell`: the tabs change, and Settings opens from Home.

## Impact

- **App:** a new tab and page, a link on book pages, and Settings as a page.
- **Dependencies:** `react-native-webview`, in the version Expo names for this SDK. It has native code, so the app has to be
  installed again.
- **Content, tools and Firebase:** none.
