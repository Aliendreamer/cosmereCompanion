# release-alerts Specification

## Purpose

Tells fans when a book comes out or its date changes, for the books they choose, without false alarms.

## Requirements

### Requirement: Choosing alerts

The user SHALL be able to turn alerts on or off for one coming book on its page, and for all books in Settings. Both SHALL be off at first.

#### Scenario: One book

- **WHEN** the user turns on Remind me for a coming book
- **THEN** they receive alerts for that book and no other

#### Scenario: All books

- **WHEN** the user turns on alerts for all books
- **THEN** they receive alerts for every book, including books added later

#### Scenario: Both choices

- **WHEN** the user has both choices on
- **THEN** they receive each alert once

#### Scenario: Released book

- **WHEN** a book is already out
- **THEN** its page has no Remind me choice

### Requirement: Asking for permission

The app SHALL ask for permission to send notifications only when the user first turns on an alert.

#### Scenario: Permission given

- **WHEN** the user turns on an alert and allows notifications
- **THEN** the alert is on

#### Scenario: Permission refused

- **WHEN** the user refuses
- **THEN** the alert stays off and the app explains how to allow notifications in the system settings

#### Scenario: Alerts cannot be set up

- **WHEN** setting up the alert fails
- **THEN** the alert stays off and the app says so

### Requirement: Release day alert

An alert SHALL be sent on the confirmed release date of a book, from 14:00 UTC.

#### Scenario: Release day

- **WHEN** the confirmed release date of a book is today and it is 14:00 UTC or later
- **THEN** an alert says that the book is out

#### Scenario: Expected date only

- **WHEN** a book has only an expected date and that date arrives
- **THEN** no alert is sent

### Requirement: Date change alert

An alert SHALL be sent when a coming book gets a confirmed date, when that date changes, and when it is no longer confirmed.

#### Scenario: Date confirmed

- **WHEN** a book goes from expected to confirmed
- **THEN** an alert gives the date

#### Scenario: Date moved

- **WHEN** a confirmed date moves to another day
- **THEN** an alert gives the new date and no alert is sent on the old day

#### Scenario: Other changes

- **WHEN** only the title, the editions or an expected date change
- **THEN** no alert is sent

### Requirement: No repeated alerts

The same alert SHALL NOT be sent twice.

#### Scenario: Job runs again

- **WHEN** the job runs again after an alert went out
- **THEN** that alert is not sent again

#### Scenario: Sending fails

- **WHEN** an alert could not be sent
- **THEN** it is tried again on the next run, up to two days after the date it is about

### Requirement: Opening an alert

Tapping an alert SHALL open that book's page. An alert that arrives while the app is open SHALL be shown inside the app.

#### Scenario: App closed

- **WHEN** the user taps an alert while the app is closed
- **THEN** the app opens on that book's page

#### Scenario: App open

- **WHEN** an alert arrives while the app is open
- **THEN** it is shown at the top of the screen and can be tapped

### Requirement: No personal data

The app SHALL NOT need an account for alerts, and the choices SHALL NOT be stored with a name, email address or other personal details.

#### Scenario: Turning on an alert

- **WHEN** the user turns on an alert
- **THEN** no sign-in or personal details are asked for
