# Roadmap

Mobile companion app for Brandon Sanderson's Cosmere, built in phases, one at a time.

Each phase is designed with the owner before any code, then built as one or more OpenSpec changes.
Update this file whenever a phase is agreed, changed or finished.

Status: **done**, **in progress**, **designing**, **planned**.

## Phases

| Phase | What                                                                  | Status            |
| ----- | --------------------------------------------------------------------- | ----------------- |
| 0     | Repo setup: skills, OpenSpec, hooks, this roadmap, the empty monorepo | done (2026-12-25) |
| 1     | Books and news                                                        | designing         |

Later phases are added here as they are agreed.

## Decisions

- **One React Native app for both Android and iOS** (2026-12-25), not one per platform. `SpanishGameApp` and `chess` are the reference setups.
- **Monorepo** (2026-12-25): Nx + pnpm, as `chess` is, with `apps/` and `libs/`.
- **Serena for all code search and edits** (2026-12-25).
- **Start with books and news, then grow phase by phase** (2026-12-25).

## Open for phase 1

- The apps and what they do: the owner has a clear vision and describes it next.
- App stack around React Native. Proposed: Expo, in `apps/mobile`.
- How iOS builds are made and installed (no Mac here).

## Ideas for later

Nothing yet. Ideas that come up mid-phase go here instead of growing the phase.
