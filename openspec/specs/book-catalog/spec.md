# book-catalog Specification

## Purpose

Lets fans see all of Sanderson's books, grouped by universe and in a useful order, with honest release dates and the editions each book has.

## Requirements

### Requirement: Out now and coming

The book list SHALL separate books that are out from books that are coming. A book is out when its confirmed release date is today or earlier on the device.

#### Scenario: Book already released

- **WHEN** a book has a confirmed date in the past
- **THEN** it is listed under Out now

#### Scenario: Release day arrives

- **WHEN** the confirmed date of a coming book becomes today
- **THEN** it is listed under Out now without an app update

#### Scenario: Expected date passes

- **WHEN** a book has only an expected date and that date has passed
- **THEN** it stays under Coming

### Requirement: Books grouped by universe

The book list SHALL include all of Sanderson's books, grouped as Cosmere, Cytoverse and other books, in that order, and
SHALL let the user show one group only.

#### Scenario: All groups

- **WHEN** the user opens Books
- **THEN** each book appears once, under its universe and its series
- **AND** a book outside any series is listed under standalone books

#### Scenario: Translated books

- **WHEN** the app is in Bulgarian and a book was published in Bulgarian
- **THEN** its Bulgarian title is shown, with the original title on its page
- **AND** a series with a Bulgarian name is shown under that name

#### Scenario: One group

- **WHEN** the user picks Cytoverse
- **THEN** only Cytoverse books are shown

### Requirement: Book order

Books that are out SHALL be shown in reading order or in publication order. Reading order SHALL be the default, and the choice SHALL be remembered.

#### Scenario: Reading order

- **WHEN** the user has not chosen an order
- **THEN** the books of each series are shown in reading order

#### Scenario: Publication order

- **WHEN** the user chooses publication order
- **THEN** the books of each universe are listed from the oldest release to the newest

#### Scenario: Choice remembered

- **WHEN** the user chose publication order and reopens the app
- **THEN** publication order is still used

### Requirement: Certainty of release dates

Every release date SHALL be shown as confirmed, expected or unknown, and an expected date SHALL NOT be shown as more precise than what is known.

#### Scenario: Confirmed

- **WHEN** a book has a confirmed date of 1 December 2028
- **THEN** the date is shown in full and marked as confirmed

#### Scenario: Expected month

- **WHEN** a book is expected in December 2028
- **THEN** "Expected December 2028" is shown, without a day

#### Scenario: Unknown

- **WHEN** a book is announced without a date
- **THEN** "No date yet" is shown

### Requirement: Source of a coming date

A coming book's page SHALL link to the source of its release date.

#### Scenario: Checking the source

- **WHEN** the user taps the source on the page of a coming book with a date
- **THEN** the source opens in the browser

### Requirement: Editions

A book's page SHALL list its editions with format, publisher, year and language, and SHALL let the user filter them by language.

#### Scenario: Listing editions

- **WHEN** the user opens a book with known editions
- **THEN** each edition shows the details known for it, and unknown details are left out

#### Scenario: Filtering

- **WHEN** the user picks Spanish
- **THEN** only Spanish editions are shown

#### Scenario: No editions

- **WHEN** a book has no known editions
- **THEN** the page says so instead of showing an empty list

### Requirement: Each saga has its own world

A book's cover and page SHALL be drawn in the world of its saga, such as falling ash and a red sun for Mistborn. A book
set on a world of its own SHALL have its own drawing. The rest of the app SHALL keep one common look.

#### Scenario: Books of one saga

- **WHEN** two Mistborn books are shown
- **THEN** both covers show the same ash world
- **AND** the sun is fuller on the later book

#### Scenario: Side story

- **WHEN** a book belongs to a series but is not one of its numbered books
- **THEN** its sun is as full as on the numbered book before it in the reading order

#### Scenario: Book page

- **WHEN** the user opens a Stormlight book
- **THEN** the top of its page uses the colours and weather of the Stormlight cover

#### Scenario: A saga without a drawing

- **WHEN** a book belongs to a saga that has no world drawn yet
- **THEN** a plain cover is shown

### Requirement: Covers without official art

The app SHALL show a cover of its own design for each book and SHALL NOT show official cover art.

#### Scenario: Viewing a book

- **WHEN** a book is shown in a list or on its page
- **THEN** its cover is drawn by the app from the title and the saga's world
