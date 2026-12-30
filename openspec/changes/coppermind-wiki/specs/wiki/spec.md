# Spec Delta

## Purpose

Lets readers look things up in the Coppermind, the community's wiki, without leaving the app and without copying it.

## ADDED Requirements

### Requirement: Finding a page

The Wiki tab SHALL let the user search the Coppermind by words, and SHALL offer a few places to start.

#### Scenario: Searching

- **WHEN** the user types words and starts the search
- **THEN** the Coppermind's own page for them opens: the article of that name, or its search results

#### Scenario: Place to start

- **WHEN** the user taps Roshar
- **THEN** the Coppermind's article on Roshar opens

### Requirement: Pages as they are

The app SHALL show pages of the Coppermind from its own site, unchanged, SHALL name the site and SHALL NOT keep or publish
a copy of them.

#### Scenario: Reading an article

- **WHEN** an article is open
- **THEN** it looks as on the Coppermind, and the name of the site stands above it

#### Scenario: In the browser

- **WHEN** the user taps the name of the site
- **THEN** the page they are on opens in the phone's browser

### Requirement: Spoiler warning

The app SHALL warn of spoilers before the first page of the Coppermind each time it is started.

#### Scenario: First page

- **WHEN** the user opens a page for the first time since the app was started
- **THEN** the warning is shown and nothing is loaded until the user agrees

#### Scenario: Next page

- **WHEN** the user has agreed and opens another page
- **THEN** it opens at once

### Requirement: Moving between pages

Links between pages of the Coppermind SHALL open inside the app, and links to other sites SHALL open outside it.

#### Scenario: Going back

- **WHEN** the user followed a link in an article and goes back, also with the phone's own back button
- **THEN** the article before it is shown

#### Scenario: Closing

- **WHEN** the user closes the wiki after following several links
- **THEN** the screen they came from is shown

#### Scenario: Another site

- **WHEN** the user taps a link to another site
- **THEN** it opens outside the app, and the article stays open

### Requirement: Page that cannot be opened

The app SHALL say so when a page cannot be loaded, and SHALL offer to try again.

#### Scenario: No connection

- **WHEN** the user opens a page without a connection
- **THEN** a message explains it, and the page opens once a retry succeeds

### Requirement: From a book to its article

The page of a Cosmere book SHALL lead to the Coppermind's page about it.

#### Scenario: Cosmere book

- **WHEN** the user taps the link on the page of a Cosmere book
- **THEN** the Coppermind's page about that book opens, after the spoiler warning if it was not shown yet

#### Scenario: Other book

- **WHEN** the user opens the page of a book outside the Cosmere
- **THEN** there is no such link
