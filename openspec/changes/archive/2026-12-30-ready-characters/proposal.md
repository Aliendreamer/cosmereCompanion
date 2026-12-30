# Proposal: ready characters

## Why

Someone who wants to play tonight needs a character, not a builder. The owner's books come with twelve ready ones. In the
app they can be read during a game, and every skill and talent leads to its rule.

This is part of phase 2 (Cosmere RPG) and builds on `rules-reference`.

## What Changes

- The private rules file also holds the twelve ready characters of the owner's books: six of level 1 and six of level 3.
- The Rules tab gets a group for them, before all others.
- A character has a page like a character sheet: the numbers first, then skills, weapons, talents, equipment, goals and
  story.
- Skills, talents, weapons, equipment, path and ancestry lead to their entries in the rules.

Out of scope:

- Making or changing a character, and keeping track of health or focus during a game.
- Pictures of the characters.
- Characters for Mistborn: the owner's books have none.
- Publishing. The characters are book text and stay in the owner's own build, as the rules do.

## Capabilities

### New Capabilities

- `ready-characters`: finding and reading the ready characters of the books.

### Modified Capabilities

None.

## Impact

- **Tools:** `tools/rules/` reads two more books of records and turns a character into a sheet.
- **Rules file:** an entry may have a line about it and a sheet. The version stays 1, as an older app still shows the
  entry with its story.
- **App:** a new group, and the page of an entry can show a sheet.
- **Dependencies:** none.
