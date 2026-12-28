# news-feed Specification

## Purpose

Keeps fans up to date with Sanderson's news by listing links to the original videos and posts.

## Requirements

### Requirement: News list

The News tab SHALL list news items from newest to oldest, each with its title, date and source, and a picture when there is one.

#### Scenario: Mixed sources

- **WHEN** there are YouTube videos and links added by hand
- **THEN** they appear in one list ordered by date

#### Scenario: Refreshing

- **WHEN** the user pulls the list down
- **THEN** the latest items are loaded

### Requirement: Items open the original

Tapping a news item SHALL open the original page or video. The app SHALL NOT copy the content of a post or play a video itself.

#### Scenario: Opening a video

- **WHEN** the user taps a YouTube item
- **THEN** the video opens in the YouTube app, or in the browser when that app is missing

#### Scenario: Opening a post

- **WHEN** the user taps a link to a post
- **THEN** the post opens in the browser
