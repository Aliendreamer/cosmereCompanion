# Spec Delta

## MODIFIED Requirements

### Requirement: Tabs

The app SHALL show four tabs, Home, News, Books and Settings, on both Android and iOS, and SHALL open on Home. While there are rules on the phone, it SHALL show a fifth tab, Rules, between Books and Settings.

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
