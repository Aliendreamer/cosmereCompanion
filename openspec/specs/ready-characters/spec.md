# ready-characters Specification

## Purpose

Gives players a character from the books that they can play at once, with every rule it uses one tap away.

## Requirements

### Requirement: Listing the characters

The Rules tab SHALL have a group of ready characters, before all other groups, while the rules on the phone hold any.

#### Scenario: Opening the group

- **WHEN** the user opens Ready characters
- **THEN** the characters are listed under the book they come from, each with its level, ancestry and path

#### Scenario: World without characters

- **WHEN** the user picked Mistborn and there are only Stormlight characters
- **THEN** the group is not shown

### Requirement: Finding a character

The search SHALL find a character by its name, level, ancestry and path.

#### Scenario: By path

- **WHEN** the user searches for the name of a path
- **THEN** the characters of that path are among the results

#### Scenario: Name of a skill

- **WHEN** the user searches for a skill that every character has
- **THEN** the characters are not among the results

### Requirement: Reading a character

The page of a character SHALL show everything its sheet in the book says, with the numbers used most during a game first,
and SHALL work offline.

#### Scenario: Numbers

- **WHEN** the user opens a character
- **THEN** health, focus, Investiture, defenses and deflect stand at the top, and attributes and skills follow

#### Scenario: Talents and weapons

- **WHEN** the user scrolls to a talent or a weapon
- **THEN** its full text is there, and for a talent also what it costs to use

#### Scenario: Story

- **WHEN** the user scrolls to the end
- **THEN** the purpose, obstacle, goals and backstory are there, and the book they come from

#### Scenario: Screen reader

- **WHEN** a screen reader reads a number of the sheet
- **THEN** it says the name and the number together

### Requirement: From a character to the rules

A name on the sheet SHALL lead to its entry in the rules when it is clear which one is meant.

#### Scenario: Skill

- **WHEN** the user taps a skill
- **THEN** the entry of that skill opens, and going back leads to the character

#### Scenario: Talent of several trees

- **WHEN** several trees have a talent of that name
- **THEN** it leads to the one in a tree of the character's paths

#### Scenario: Not in the rules

- **WHEN** no single entry fits a name
- **THEN** the name is plain text

### Requirement: Characters stay private

The characters SHALL be held only by the private rules file and the owner's own build.

#### Scenario: Normal app

- **WHEN** the normal app is installed and no rules are published
- **THEN** it holds no character of the books

#### Scenario: Record of an unknown shape

- **WHEN** a character's record has a field the command does not know
- **THEN** no file is made, and the command names the character and the field
