# Design

## Context

`DndMcpAICsharpFun` has read the PDFs of the ready characters already: `bridge-nine-heroes` and `speak-the-words-heroes`,
six records of the kind `hero` each. Every record has the numbers, skills, talents with their full text, weapons,
equipment and goals as fields, and the backstory as text. The rules file of `rules-reference` has only flat values, so a
character would be one long block of text there.

## Goals / Non-Goals

**Goals:**

- What a player asks for most during a game stands at the top.
- One private file and one APK, as before.

**Non-Goals:**

- Working out numbers. The page shows what the book prints.
- A general model of a character. The builder is an idea for later.

## Decisions

### A character is an entry with a sheet

Groups, search, links and the page of an entry then work for characters as they are. A list of characters of its own in
the file was the alternative; it would have needed its own checks, routes and search for twelve entries.

```ts
type SheetSection = {
  title?: string;
  tiles?: SheetTile[];
  values?: RuleValue[];
  notes?: SheetNote[];
};
```

- Tiles are short numbers side by side, such as health or a skill with its ranks.
- Values are the rows an entry has already.
- Notes have a name, and mostly an activation and a text, such as a talent.

The command decides what goes where, in English like the rules. The app only draws the sections, so characters of another
world need a new file and not a new app. `about` is one line, such as the level, ancestry and path, for lists and the
heading.

### Order of the page

Health, focus, Investiture, defenses and deflect; path, ancestry, movement, senses, recovery die and lifting; attributes;
skills; weapons; talents; expertises; equipment and marks; purpose, obstacle, goals and connections; backstory and how to
play the character.

### Links

A name leads to an entry when exactly one of the same world fits, as for talents now. Of several talents of one name, it
is the one in a tree of the character's paths. A name that is no talent may be an action or a surge, as in "Breathe
Stormlight". A name with a note, as in "First Ideal (Windrunner)", is also tried without it.

### Finding them

Characters are listed under the book they come from, which also keeps the two levels apart. The search looks only at the
name and the line about them. With the whole sheet, the name of any skill would bring up all twelve.

## Risks / Trade-offs

- [The other project changes the shape of its records] → The command checks every field of a character and fails, naming it.
- [A sheet names something that is not in the rules] → It is plain text. Talents and weapons have their full text on the
  sheet.
