# app-shell Specification

## Purpose

Gives the app its frame: navigation between its sections, a Home screen that sums them up, and sensible behaviour
without a connection.

## Requirements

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

### Requirement: Home summary

Home SHALL show the next release, Brandon's progress and the three latest news items, each leading to its full view.

#### Scenario: Next release with a confirmed date

- **WHEN** at least one coming book has a confirmed date
- **THEN** Home shows the one with the earliest date

#### Scenario: Next release without a confirmed date

- **WHEN** no coming book has a confirmed date
- **THEN** Home shows the one with the earliest expected date, labelled as expected

#### Scenario: Opening from Home

- **WHEN** the user taps the next release
- **THEN** that book's page opens

### Requirement: Content stays available offline

The app SHALL show the last content it loaded when there is no connection.

#### Scenario: Opened before, now offline

- **WHEN** the user opens the app offline after having used it online
- **THEN** the last loaded content is shown, with a note that it may be out of date

#### Scenario: First opening while offline

- **WHEN** the user opens the app for the first time without a connection
- **THEN** a message explains that a connection is needed and offers to retry
- **AND** the content appears without restarting once a retry succeeds

### Requirement: Unofficial app notice

Settings SHALL state that the app is an unofficial fan app, not affiliated with or reviewed by Dragonsteel, and SHALL link to the official sites.

#### Scenario: Reading the notice

- **WHEN** the user opens Settings
- **THEN** the notice and the links to brandonsanderson.com and dragonsteelbooks.com are shown

### Requirement: Free of ads and purchases

The app SHALL NOT show ads or offer anything for sale.

#### Scenario: Using any screen

- **WHEN** the user visits every screen
- **THEN** no ad, purchase or subscription is shown
