# Design

## Context

Checked on 2026-12-30:

- The Coppermind's text is CC BY-NC-ND 4.0: credited, unchanged, non-commercial. Its pictures belong to their artists.
- Its `robots.txt` asks programs to stay out of `/w/`, where the interface for raw article text is.

The roadmap had agreed on articles as text without pictures. That needs a changed copy, made through that interface. The
owner chose their real page inside the app instead.

## Goals / Non-Goals

**Goals:**

- Nothing of the wiki is copied, stored or changed by us.

**Non-Goals:**

- Making their pages look like the app. Nothing is hidden or restyled.
- Working offline.

## Decisions

### A web view, not the in-app browser of the phone

`expo-web-browser` was the alternative. It has its own bars, says nothing about where the user is, and cannot send links
to other sites outside. With `react-native-webview` our back button, the warning and the message without a connection work
as in the rest of the app.

### One address for everything

Every page opens through the wiki's own search, `/wiki/Special:Search?search=…`. It leads straight to the article of that
name, and to results when there is none. So a search, a place to start and a book need the same route, `/wiki/[words]`,
and a wrong or renamed title never ends on an error page. The route takes words and not an address, so a link from outside
cannot open another site in the app.

A few books have another name there, such as "Elantris (book)". Those names are in a small list by book.

### Leaving the wiki

Back goes one page back in the web view and leaves when there is none. Close always leaves. Only addresses of
`coppermind.net` load in the web view; other links go to the phone. Parts of a page, such as frames, are left alone.

### The warning is remembered until the app is closed

Before every page it would be tapped away unread. Remembered for good, someone who comes back after months gets none.

## Risks / Trade-offs

- [The site shows a check for robots, or blocks web views] → To be seen on a phone; the name of the site opens the browser.
- [The site changes] → Nothing depends on its layout, only on its address and search.
- [Their pages may one day hold ads] → The app itself has none; it would be a reason to talk to them.
