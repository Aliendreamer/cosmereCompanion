# Cosmere Companion

A mobile companion app for Brandon Sanderson's Cosmere, for Android and iOS. It is built in phases; see
[the roadmap](openspec/ROADMAP.md).

## Setup

Needs Node 24 or later and pnpm (the version is pinned in `package.json`).

```bash
pnpm install   # also activates the commit hooks
pnpm check     # every quality gate
```

`apps/` holds the apps, `libs/` the code they share.
