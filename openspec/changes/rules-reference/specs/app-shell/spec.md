# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Four tabs`
- TO: `### Requirement: Tabs`

## MODIFIED Requirements

### Requirement: Tabs

The app SHALL show four tabs, Home, News, Books and Settings, on both Android and iOS, and SHALL open on Home. While a rules file is loaded, it SHALL show a fifth tab, Rules, between Books and Settings.

#### Scenario: Opening the app

- **WHEN** the user opens the app
- **THEN** Home is shown and marked as the selected tab

#### Scenario: Switching tabs

- **WHEN** the user taps Books
- **THEN** the book list is shown and Books is the selected tab

#### Scenario: Rules file loaded

- **WHEN** a rules file is loaded
- **THEN** the Rules tab is shown, also after a restart

#### Scenario: No rules file

- **WHEN** no rules file is loaded
- **THEN** there are four tabs and no Rules tab
