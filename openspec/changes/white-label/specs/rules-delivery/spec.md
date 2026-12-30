# Spec Delta

## MODIFIED Requirements

### Requirement: Publishing rules

Whoever runs the app SHALL be able to publish a rules file together with the books and news.

#### Scenario: Publishing

- **WHEN** `rules.json` in the folder of the label holds a good rules file and the content job runs
- **THEN** the rules are published, and a phone never finds only a part of them

#### Scenario: Nothing changed

- **WHEN** the job runs again with the same file
- **THEN** no rules are written

#### Scenario: Bad file

- **WHEN** `rules.json` in the folder of the label is not a good rules file
- **THEN** the project checks and the job fail, and what was published stays

#### Scenario: Withdrawing

- **WHEN** `rules.json` is removed from the folder of the label and the job runs
- **THEN** the rules are no longer published

### Requirement: Private rules are not published

A rules file SHALL be published, and accepted into the repo, only when it says that it is not private.

#### Scenario: File made from the owner's books

- **WHEN** a file made by `pnpm rules:build` is put in the folder of the label as `rules.json`
- **THEN** the project checks and the job refuse it and say why

#### Scenario: File that says nothing

- **WHEN** a rules file does not say whether it is private
- **THEN** it is treated as private

#### Scenario: Commit

- **WHEN** a private rules file is added to Git under any name that ends in `.json`
- **THEN** the commit is refused
