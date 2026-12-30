# Spec Delta

## Purpose

Lets the same app be released as someone's own, with their name, look and Firebase project, without changing code.

## ADDED Requirements

### Requirement: One folder for a label

Everything that makes the app someone's own SHALL be in one folder: its name, ID, colours, icon, Firebase files, and the
rules to publish. Without another choice, the app SHALL be Sanderson Hub.

#### Scenario: No choice

- **WHEN** the app is built without naming a label
- **THEN** it is Sanderson Hub, with the ID and colours it had before

#### Scenario: Another label

- **WHEN** the app is built for another label
- **THEN** its name, icon, start screen and colours are those of that label, in light and dark

#### Scenario: Something is missing

- **WHEN** a label has no name, ID, colour, icon or Firebase file that it needs
- **THEN** the build stops and names what is missing
- **AND** nothing of Sanderson Hub is used in its place

### Requirement: Labels are kept apart

The app and the content tools of a label SHALL use only the Firebase project of that label.

#### Scenario: Two labels on one phone

- **WHEN** the apps of two labels are installed on the same phone
- **THEN** both are there, each with its own content, choices and alerts

#### Scenario: Publishing for a label

- **WHEN** the content tools are run for a label
- **THEN** they write only to the Firebase project of that label

### Requirement: Building the app of a label

One command SHALL build the Android app of a label. The text of the owner's books SHALL NOT get into the app of another
label.

#### Scenario: Building

- **WHEN** the command is run for a label
- **THEN** an app file with the name of that label is made

#### Scenario: Private rules for another label

- **WHEN** `pnpm rules:apk` is run for a label other than Sanderson Hub
- **THEN** it refuses and says why
