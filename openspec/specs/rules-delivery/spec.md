# rules-delivery Specification

## Purpose

Brings published rules to every phone by itself, so users only install the app.

## Requirements

### Requirement: Publishing rules

Whoever runs the app SHALL be able to publish a rules file together with the books and news.

#### Scenario: Publishing

- **WHEN** `data/rules.json` holds a good rules file and the content job runs
- **THEN** the rules are published, and a phone never finds only a part of them

#### Scenario: Nothing changed

- **WHEN** the job runs again with the same file
- **THEN** no rules are written

#### Scenario: Bad file

- **WHEN** `data/rules.json` is not a good rules file
- **THEN** the project checks and the job fail, and what was published stays

#### Scenario: Withdrawing

- **WHEN** `data/rules.json` is removed and the job runs
- **THEN** the rules are no longer published

### Requirement: Private rules are not published

A rules file SHALL be published, and accepted into the repo, only when it says that it is not private.

#### Scenario: File made from the owner's books

- **WHEN** a file made by `pnpm rules:build` is put in `data/rules.json`
- **THEN** the project checks and the job refuse it and say why

#### Scenario: File that says nothing

- **WHEN** a rules file does not say whether it is private
- **THEN** it is treated as private

#### Scenario: Commit

- **WHEN** a private rules file is added to Git under any name that ends in `.json`
- **THEN** the commit is refused

### Requirement: Rules arrive by themselves

The app SHALL download published rules without any action of the user, and SHALL keep them for use offline.

#### Scenario: First opening

- **WHEN** a new user opens the app with a connection and rules are published
- **THEN** the Rules tab appears once they are downloaded, and the rest of the app can be used meanwhile

#### Scenario: Offline

- **WHEN** the rules were downloaded and the app is opened without a connection
- **THEN** the rules can be read

#### Scenario: Newer rules

- **WHEN** newer rules are published and the user opens the app
- **THEN** they replace the old ones

#### Scenario: Download fails

- **WHEN** the connection drops during the download, or the rules need a newer app
- **THEN** the rules on the phone stay as they were, and a later opening tries again

#### Scenario: Nothing published

- **WHEN** no rules are published
- **THEN** there is no Rules tab, and rules downloaded before are removed

#### Scenario: Date and count

- **WHEN** there are rules on the phone
- **THEN** Settings shows when they were made and how many entries they have
