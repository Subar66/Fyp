# Entity relationship diagram

This diagram shows the main tables of the real database (`server/src/db/migrations/`). It replaces Figure 4 of
the proposal, which was an early version.

![RallyRank ERD](erd.png)

**How to read it:** two short lines mean "one", and the three-way fork means "many". For example, one user
makes many bookings. PK is the primary key and FK is a foreign key, which points to another table.

## What was corrected since the proposal

| Proposal, Figure 4            | Now                                                    | Why                                                        |
| ----------------------------- | ------------------------------------------------------ | ---------------------------------------------------------- |
| Ranking uses Venue            | A ranking belongs to a user and a category             | Points do not depend on where the match was played         |
| Booking books Community       | A booking belongs to a user and a court slot           | People book a court at a time, not a community             |
| Product places Order          | A user places an order, and its items link to products | One order can have many products                           |
| Dispute has no link           | A dispute belongs to a match and to its reporter       | The administrator must see which match and who reported it |
| User is linked only to Match  | User is linked to every module                         | One account is used in the whole app                       |
| Format is text inside a match | Categories are a table                                 | The proposal asks for configurable future categories       |

## Tables not in the picture

| Module   | Tables                                          |
| -------- | ----------------------------------------------- |
| Accounts | `revoked_tokens` (logout), `notifications`      |
| Rank     | `ranking_events` (every change of points)       |
| Play     | `challenges`, `open_games`, `open_game_players` |
| Talk     | `comments`, `reactions`, `reports`              |

Some second links are also left out of the picture, for example who cancelled a booking or resolved a dispute.
