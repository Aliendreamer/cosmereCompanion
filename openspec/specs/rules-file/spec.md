# rules-file Specification

## Purpose

Brings the rules of the owner's own books to the phone in one private file, without publishing any of their text.

## Requirements

### Requirement: Making the rules file

The owner SHALL be able to make one rules file from the book records with a single command.

#### Scenario: Making it

- **WHEN** the owner runs the command
- **THEN** one file is written, and the command names each book with its number of entries

#### Scenario: Corrected entries

- **WHEN** the owner corrected an entry in the other project
- **THEN** the file has the corrected value

#### Scenario: Records that cannot be read

- **WHEN** a book's records are missing, still encrypted or have an unknown shape
- **THEN** the command fails, naming the book, and a file made earlier stays as it was

### Requirement: What the file leaves out

The rules file SHALL hold only entries that are useful to look up and that spoil no adventure.

#### Scenario: Adventures

- **WHEN** a book is an adventure, or some pages of a magazine are
- **THEN** none of their entries are in the file

#### Scenario: Index lines

- **WHEN** a record only says on which pages to look
- **THEN** it is not in the file

#### Scenario: Printed twice

- **WHEN** the Starter Rules and the Stormlight Handbook have an entry of the same kind and name
- **THEN** only the Handbook's is in the file

### Requirement: Opening the file on the phone

The user SHALL be able to open a rules file from Settings, and the app SHALL keep its own copy.

#### Scenario: Opening it

- **WHEN** the user picks a rules file
- **THEN** the rules can be used at once, and Settings shows when the file was made and how many entries it has

#### Scenario: Restarting offline

- **WHEN** the user restarts the app without a connection
- **THEN** the rules are still there, even if the picked file was deleted

#### Scenario: Newer file

- **WHEN** the user opens another rules file
- **THEN** it replaces the one before

#### Scenario: Wrong file

- **WHEN** the picked file is not a rules file, is damaged or needs a newer app
- **THEN** the app says which, and the rules loaded before stay

#### Scenario: Picking nothing

- **WHEN** the user closes the file picker without a choice
- **THEN** nothing changes and no message is shown

### Requirement: The owner's own build

The owner SHALL be able to make an Android app with the rules inside, with a single command, for their own phone.

#### Scenario: Installing it

- **WHEN** the owner installs that app and opens it for the first time
- **THEN** the Rules tab is there and works offline, without opening a file

#### Scenario: Where it is kept

- **WHEN** the command has made the app
- **THEN** it is in a folder that Git ignores, and the normal app is unchanged

#### Scenario: Opening a file in it

- **WHEN** the user opens a rules file in that app
- **THEN** that file is used, and removing it brings the built-in rules back

### Requirement: Removing the file

The user SHALL be able to remove the rules from the app.

#### Scenario: Removing

- **WHEN** the user removes the rules and confirms
- **THEN** the app deletes its copy and the Rules tab is gone

### Requirement: Book text stays private

The text of the books SHALL NOT be in the repo, in the published content or in any build of the app that others can get.
Only the owner's own build MAY hold it.

#### Scenario: Made file

- **WHEN** the rules file was made inside the repo folder
- **THEN** Git ignores it, and the project checks fail if it was added anyway

#### Scenario: New installation

- **WHEN** the normal app is installed and no rules file was opened
- **THEN** it holds no rules and shows no Rules tab
