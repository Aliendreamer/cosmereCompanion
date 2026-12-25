# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A mobile companion app for Brandon Sanderson's Cosmere. It is built in phases, one at a time, starting
with the books and news. What is built, next and agreed lives in `openspec/ROADMAP.md`: read it first,
and update it whenever a phase is agreed, changed or finished.

It is an Nx + pnpm monorepo. One React Native app ships on both Android and iOS. Nothing is built yet: the
owner describes it first. Record what is agreed here and in `openspec/config.yaml`. The owner's `chess` (the monorepo,
`apps/mobile`) and `SpanishGameApp` are the reference setups.

## Workspace

- `apps/` holds what ships, `libs/` the code apps share. Both are pnpm workspace packages and Nx projects.
- `pnpm check` runs every gate: Prettier, markdownlint, then `lint`, `typecheck`, `test` and `build` of
  every project. `pnpm exec nx affected -t lint typecheck test build` runs only what a change touches.
- `pnpm format` and `pnpm lint:md:fix` fix formatting.
- Nx caches those four targets, so a project only has to define them (`package.json` scripts or
  `project.json`).
- Exact version pins only. pnpm settings live in `pnpm-workspace.yaml`: versions under 7 days old are
  refused, and a dependency's install script runs only if it is listed in `allowBuilds`.
- Native `android/` and `ios/` folders are generated and never committed.

## Code tools

Use Serena for all code search, reading and edits (`get_symbols_overview`, `find_symbol`,
`find_referencing_symbols`, `replace_symbol_body`, …). Text search and plain edits are for what is not
code: Markdown, JSON, YAML, logs. Its project config is `.serena/project.yml`; add a language there when
the repo gains one.

## OpenSpec

Changes are planned with OpenSpec (`openspec/`, schema `spec-driven`). Specs live in
`openspec/specs/`, in-flight changes in `openspec/changes/`, finished ones in
`openspec/changes/archive/`. Drive it with `/openspec-propose`, `/openspec-apply-change`, `/openspec-sync-specs`, and
`/openspec-archive-change`. Project context and artifact rules live in `openspec/config.yaml`.

## How developer-flow runs in this repo

Superpowers does the thinking, OpenSpec holds the specs, and the user owns every push. These
rules override the superpowers skills' defaults where they conflict:

1. **Think — `superpowers:brainstorming`.** Discuss until the design is agreed, then stop. Do
   **not** write `docs/superpowers/specs/*`, do not commit, and do not invoke
   `superpowers:writing-plans`. The agreed design goes straight into step 2.
2. **Spec — `/openspec-propose <change-name>`.** The proposal, design, specs, and `tasks.md` under
   `openspec/changes/<name>/` are the only spec and plan. Never create `docs/superpowers/plans/*`.
   Get the user's OK on the proposal before implementing.
3. **Build — `/openspec-apply-change <change-name>` with `superpowers:test-driven-development`.** Work
   through `tasks.md` test-first, checking tasks off as they go green. Do not use
   `superpowers:executing-plans` or `superpowers:subagent-driven-development` unless the user asks;
   if they do, skip every commit step those skills prescribe.
4. **Simplify, review, gates, report** — as in `developer-flow`.
5. **Commit freely; push only on approval.** Once every task is done and the gates are green, run
   `/openspec-archive-change` (with spec sync) and make one Conventional Commit for the whole change
   (archived OpenSpec folder included) without asking. Never ask the user to approve a commit or its
   message. `git push` and branch-finishing skills wait until the user has manually verified the
   change and said to push.

## Commits

Every commit follows Conventional Commits (use the `conventional-commits` skill) with a lower-case
subject and a **required scope**: `mobile`, `libs`, `repo`, `deps`, `ci` or `release`. Add a scope to
`commitlint.config.js` when the workspace gains a project. Husky enforces it: `commit-msg` runs commitlint,
and `pre-commit` formats staged JSON, Markdown and YAML. Never bypass the hooks with `--no-verify`. Nx
Release derives each project's version and changelog from the commits.

<!-- setup-flow:start -->

## MANDATORY workflow

**For ANY feature, change, or bugfix you MUST follow the `developer-flow` skill.** Invoke it at the
start of implementation work; do not skip or reorder its steps: brainstorm → plan/proposal →
implement (TDD) → simplify → code review → run the repo's quality gates → report → user approval and
manual verification before archive/commit. If a change adds or modifies a web endpoint, create or
update its `.http` file as part of the same change.

**Prefer semantic code tools for code search and edits** — e.g. Serena MCP or your editor's LSP
(`find_symbol`, `replace_symbol_body`, `find_referencing_symbols`) — over raw text/grep where a
semantic tool applies.

**After finishing a task, optimize skills when there's concrete feedback for it.** If the session
surfaced specific learnings about how a skill performed — an activation gap, a regression, missing or
misleading guidance, or a confirmed improvement — refine that skill (use a skill-optimizing skill if
one is available) before moving on. Only when the feedback is specific; skip it otherwise.
<!-- setup-flow:end -->
