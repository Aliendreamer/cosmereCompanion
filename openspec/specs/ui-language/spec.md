# ui-language Specification

## Purpose

Lets people use the app in their own language, including the alerts it sends them.

## Requirements

### Requirement: Supported languages

The app SHALL be available in English and Bulgarian.

#### Scenario: Choosing a language

- **WHEN** the user opens the language choice in Settings
- **THEN** English and Bulgarian are offered, each written in its own language

### Requirement: Language of the app

The app SHALL use the phone's language when it is supported and English otherwise, until the user picks a language in Settings.

#### Scenario: Supported language

- **WHEN** the app is opened for the first time and the phone's language is supported
- **THEN** the app is shown in that language

#### Scenario: Unsupported language

- **WHEN** the phone's language is not supported
- **THEN** the app is shown in English

#### Scenario: Changing the language

- **WHEN** the user picks another language in Settings
- **THEN** the whole app changes at once and the choice is kept after a restart

### Requirement: Complete translations

Every text of the app itself SHALL exist in every supported language, and dates SHALL follow the chosen language.

#### Scenario: Missing text

- **WHEN** a text is missing in one language
- **THEN** the project checks fail and name it

#### Scenario: Dates

- **WHEN** a release date is shown
- **THEN** the month name and the order of day and month follow the chosen language

### Requirement: Text written by others

Video titles and project names SHALL be shown as they were written. A book SHALL show its title in the chosen language when the content has one, and its original title otherwise.

#### Scenario: Translated title

- **WHEN** a book has a title in the chosen language
- **THEN** that title is shown with the original title on its page

#### Scenario: No translated title

- **WHEN** a book has no title in the chosen language
- **THEN** the original title is shown

### Requirement: Alerts in the chosen language

Alerts SHALL arrive in the language chosen in the app.

#### Scenario: Receiving an alert

- **WHEN** the user has chosen a supported language and an alert is sent
- **THEN** it arrives once, in that language

#### Scenario: Language changed later

- **WHEN** the user changes the language with alerts turned on
- **THEN** later alerts arrive in the new language and the same alerts stay on
