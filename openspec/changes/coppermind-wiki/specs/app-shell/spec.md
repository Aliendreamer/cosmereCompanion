# Spec Delta

## MODIFIED Requirements

### Requirement: Tabs

The app SHALL show four tabs, Home, News, Books and Wiki, on both Android and iOS, and SHALL open on Home. While there are rules on the phone, it SHALL show a fifth tab, Rules, after them.

#### Scenario: Opening the app

- **WHEN** the user opens the app
- **THEN** Home is shown and marked as the selected tab

#### Scenario: Switching tabs

- **WHEN** the user taps Books
- **THEN** the book list is shown and Books is the selected tab

#### Scenario: Rules on the phone

- **WHEN** there are rules on the phone
- **THEN** the Rules tab is shown, also after a restart

#### Scenario: No rules

- **WHEN** there are no rules on the phone
- **THEN** there are four tabs and no Rules tab

## ADDED Requirements

### Requirement: Opening Settings

Home SHALL have a button that opens Settings, also while there is no content to show.

#### Scenario: From Home

- **WHEN** the user taps the gear on Home
- **THEN** Settings opens, and going back leads to Home

#### Scenario: First opening while offline

- **WHEN** Home only says that a connection is needed
- **THEN** the button is there, so the language can be changed
