# rules-reference Specification

## Purpose

Lets players find and read a rule of the Cosmere RPG in seconds during a game, without a connection.

## Requirements

### Requirement: Browsing by kind

The Rules tab SHALL list the entries in groups by kind, and every entry of the rules file SHALL be reachable through a group.

#### Scenario: Opening a group

- **WHEN** the user opens Conditions
- **THEN** all conditions are listed by name

#### Scenario: Talents

- **WHEN** the user opens Talents
- **THEN** they are listed under the tree each belongs to

#### Scenario: General rules

- **WHEN** the user opens All rules
- **THEN** the sections are listed by book, under the book's own headings and in its order

#### Scenario: Unknown kind

- **WHEN** the file has a kind of entry this version of the app does not know
- **THEN** it is listed under Other

### Requirement: Choosing a world

The user SHALL be able to see the entries of Stormlight, of Mistborn or of both, and the choice SHALL be remembered.

#### Scenario: One world

- **WHEN** the user picks Mistborn
- **THEN** groups and search show Mistborn entries, and entries that belong to no single world

#### Scenario: Remembered

- **WHEN** the user picked Mistborn and reopens the app
- **THEN** Mistborn is still picked

#### Scenario: Same name in both

- **WHEN** both worlds have an entry with the same name and the user sees both
- **THEN** each is listed with its world

### Requirement: Searching

The user SHALL be able to search all entries of the chosen world by words, regardless of upper case and accents.

#### Scenario: By name

- **WHEN** the user types the name of a condition
- **THEN** that condition is the first result

#### Scenario: Part of a name

- **WHEN** the user types the start of a name
- **THEN** entries whose name has it come before entries that only mention it in their text

#### Scenario: Several words

- **WHEN** the user types two words
- **THEN** only entries that have both are found

#### Scenario: Nothing found

- **WHEN** no entry matches
- **THEN** the app says so, and names the chosen world when only one is searched

### Requirement: Reading an entry

An entry SHALL show its name, kind, values and full text, with tables as tables.

#### Scenario: Weapon

- **WHEN** the user opens a weapon
- **THEN** its damage, range and traits are shown with their names, and values the book does not give are left out

#### Scenario: Wide table

- **WHEN** a table is wider than the screen
- **THEN** it scrolls sideways and no text is cut off

#### Scenario: Action symbols

- **WHEN** the text has a symbol such as the one for one action
- **THEN** it is shown in words that a screen reader can read

### Requirement: Source of an entry

Every entry SHALL name its book and the page as printed, and its era when the book gives one.

#### Scenario: Checking the book

- **WHEN** the user opens an entry
- **THEN** the book's title and the printed page are shown

### Requirement: Following names

Talents named by an entry SHALL lead to their own entries.

#### Scenario: Talent of a path

- **WHEN** the user taps a talent in the list of a path
- **THEN** that talent's entry opens, and going back returns to the path

#### Scenario: Name that is not clear

- **WHEN** a name matches no talent of that world, or more than one
- **THEN** it is shown as plain text

### Requirement: Rules stay in English

The text of the rules SHALL be shown in English in every language of the app, while the app's own words follow the chosen language.

#### Scenario: App in Bulgarian

- **WHEN** the app is in Bulgarian and the user opens Conditions
- **THEN** the name of the group is Bulgarian and the conditions are in English
