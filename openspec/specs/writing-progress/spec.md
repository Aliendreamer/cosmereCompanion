# writing-progress Specification

## Purpose

Shows how far along Brandon's current projects are, as he reports it on the front page of his site.

## Requirements

### Requirement: Progress bars

The app SHALL show each current project with its name and a percentage from 0 to 100, in the order given by the content.

#### Scenario: Showing progress

- **WHEN** "Riftwake 3" is published at 40 percent
- **THEN** its name, a bar filled to 40 percent and the text "40%" are shown

#### Scenario: Read aloud

- **WHEN** a screen reader reaches a progress bar
- **THEN** it reads the project name and its percentage

### Requirement: Date and source of progress

The app SHALL show when the progress was last checked and SHALL link to Sanderson's site for the live numbers.

#### Scenario: Seeing how fresh it is

- **WHEN** the progress was last checked on 25 December 2026
- **THEN** that date is shown beside the bars

#### Scenario: Opening the live page

- **WHEN** the user taps the link
- **THEN** brandonsanderson.com opens in the browser
