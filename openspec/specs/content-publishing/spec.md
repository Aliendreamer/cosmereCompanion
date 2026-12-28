# content-publishing Specification

## Purpose

Gets correct content to every phone: the owner edits files, the files are checked, and a scheduled job publishes them.

## Requirements

### Requirement: Content is checked before publishing

Content files SHALL be checked before they are published, and SHALL NOT be published when any of them has a mistake.

#### Scenario: Invalid content

- **WHEN** a file has an impossible date, a percentage above 100, a repeated book identifier or a missing field
- **THEN** the check fails, naming the file and the mistake
- **AND** the published content stays as it was

#### Scenario: Confirmed date without a day or source

- **WHEN** a coming book is marked as confirmed without a full date or a source link
- **THEN** the check fails

### Requirement: Preview of alerts

The owner SHALL be able to see, before pushing, which alerts a change would send.

#### Scenario: Changing a confirmed date

- **WHEN** the owner changes a confirmed date and runs the check
- **THEN** it names the book, the old date, the new date and the alert that would be sent

### Requirement: Publishing from the repo

Content on the main branch SHALL reach the app without an app update.

#### Scenario: Pushing a change

- **WHEN** a valid content change is pushed to main
- **THEN** it is published and phones show it the next time they load content

#### Scenario: First publication

- **WHEN** content is published for the first time
- **THEN** no alerts are sent

### Requirement: Collecting videos

New videos from Sanderson's YouTube channel SHALL be added to the news about once an hour, keeping the newest 20.

#### Scenario: New video

- **WHEN** a video is published on the channel
- **THEN** its title, date, picture address and link appear in the news after the next run

#### Scenario: Refreshing saved details

- **WHEN** a video in the list was renamed or removed
- **THEN** the next run updates or removes it

#### Scenario: YouTube is unavailable

- **WHEN** YouTube cannot be reached
- **THEN** the saved news stays as it was, the rest of the run continues and the run is marked as failed

### Requirement: Importing editions

The owner SHALL be able to import the editions of a book from Open Library into a content file, to review before publishing.

#### Scenario: First import

- **WHEN** the owner imports editions for a book
- **THEN** the file lists each edition with a cleaned-up format, year and language

#### Scenario: Importing again

- **WHEN** the owner corrected an edition by hand and imports again
- **THEN** the correction is kept and only new editions are added

### Requirement: Published content is read-only

Published content SHALL be readable by the app and SHALL be changed only by the publishing job.

#### Scenario: Outside write

- **WHEN** anyone other than the job tries to change published content
- **THEN** the change is refused

### Requirement: Keys stay out of the app

The YouTube key and the key that can change content SHALL NOT be in the app or in the repo.

#### Scenario: Inspecting the app

- **WHEN** the built app and the repo are searched for either key
- **THEN** neither is found
