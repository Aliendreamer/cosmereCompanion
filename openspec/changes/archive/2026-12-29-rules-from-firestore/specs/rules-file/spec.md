# Spec Delta

## MODIFIED Requirements

### Requirement: The owner's own build

The owner SHALL be able to make an Android app with the rules inside, with a single command, for their own phone.

#### Scenario: Installing it

- **WHEN** the owner installs that app and opens it for the first time
- **THEN** the Rules tab is there and works offline, without opening a file

#### Scenario: Where it is kept

- **WHEN** the command has made the app
- **THEN** it is in a folder that Git ignores, and the normal app is unchanged

#### Scenario: Published rules

- **WHEN** rules are published and that app downloads them
- **THEN** the published rules are used

### Requirement: Book text stays private

The text of the books SHALL NOT be in the repo, in the published content or in any build of the app that others can get.
Only the owner's own build MAY hold it.

#### Scenario: Made file

- **WHEN** the rules file was made inside the repo folder
- **THEN** Git ignores it, the project checks fail if it was added anyway, and the file is marked private

#### Scenario: New installation

- **WHEN** the normal app is installed and no rules are published
- **THEN** it holds no rules and shows no Rules tab

## REMOVED Requirements

### Requirement: Opening the file on the phone

**Reason**: Users install the app and expect it to work; nobody copies files to a phone.

**Migration**: Published rules arrive by themselves. The owner's own build has the rules inside.

### Requirement: Removing the file

**Reason**: There is no file of the user's own any more.

**Migration**: Withdrawn rules are removed by the app.
