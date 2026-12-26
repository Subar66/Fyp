# User stories and acceptance criteria (Task R1)

**Status:** approved. Covers the 4 roles and 6 modules in the submitted proposal.

- **Priority:** Must / Should / Could. Every story needed for one of the 10 MVP acceptance criteria
  (Proposal Appendix B) is a **Must**.
- **Task:** the Backlog ID that builds it. **MVP:** the Appendix B criterion it supports.
- A story is done when all its acceptance criteria can be shown in the running app.

## Accounts (all roles)

| ID   | Story                                                                              | Acceptance criteria                                                                                                                       | Priority | Task    | MVP  |
| ---- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------- | ---- |
| US01 | As a visitor, I want to register so that I can use RallyRank.                      | Name, email and password are required. A used email is rejected. The password is stored only as a hash. New accounts get the player role. | Must     | A4      | 1    |
| US02 | As a user, I want to log in so that I can reach my account.                        | Correct details open the app. Wrong details show one general message that does not say which field was wrong. The session expires.        | Must     | A4      | 1    |
| US03 | As a user, I want to log out so that nobody else can use my session.               | After logout, the old token is refused by both Node and PHP.                                                                              | Must     | A4      | 1, 9 |
| US04 | As a user, I want to see only what my role allows so that the system stays secure. | Each role sees its own menu. A request the role may not make returns 403. A request without login returns 401.                            | Must     | A4, TS3 | 9    |
| US05 | As a player, I want to create and edit my profile so that others know who I am.    | I can save name, location, gender and bio. Only I can edit my profile. Gender is needed only for men's, women's and mixed doubles.        | Must     | RP1     | 1    |
| US06 | As a user, I want notifications so that I know when I need to act.                 | I am notified about a match to confirm, a match result and a booking change. Unread ones are counted and can be marked as read.           | Should   | RP3, B4 |      |

## Rank

| ID   | Story                                                                                   | Acceptance criteria                                                                                                                                      | Priority | Task     | MVP |
| ---- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | -------- | --- |
| US07 | As a player, I want to submit a match result so that it can count towards my ranking.   | I choose the category, players and score. Invalid scores, wrong team sizes and players who do not fit the category are rejected. It is saved as pending. | Must     | RP2      | 2   |
| US08 | As an opponent, I want to confirm a result so that only true results count.             | Only the other team can confirm. In doubles, both opponents must confirm. Points are applied once, after the last confirmation.                          | Must     | RP3      | 2   |
| US09 | As an opponent, I want to dispute a wrong result so that it does not affect my ranking. | I must give a reason. The match is frozen, gives no points and appears in the admin's list.                                                              | Must     | RP3      | 2   |
| US10 | As a player, I want points calculated by fixed rules so that the ranking is fair.       | The result matches every worked example in `ranking-rules.md`. The same input always gives the same output.                                              | Must     | RP4, TS1 | 3   |
| US11 | As a player, I want my match history so that I can see why my points changed.           | Each confirmed match shows the score, date, points change and points after it.                                                                           | Must     | RP5      | 3   |
| US12 | As a visitor, I want a leaderboard for each category so that I can compare players.     | There is one leaderboard for each active category, in the order set by the ranking rules. It updates after a confirmed match.                            | Must     | RP5      | 3   |
| US13 | As an administrator, I want repeated matches flagged so that points cannot be farmed.   | A match over the repeat limit gives no points until I approve it.                                                                                        | Must     | RP4, TS1 | 3   |

## Play

| ID   | Story                                                                                   | Acceptance criteria                                                                                                            | Priority | Task | MVP |
| ---- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------- | ---- | --- |
| US14 | As a player, I want to search for players so that I can find opponents and partners.    | I can search by name and filter by location and category. Email addresses are never shown. No results gives a helpful message. | Must     | RP6  | 4   |
| US15 | As a player, I want to create an open game so that others can join me.                  | I set the category, time, venue (optional) and number of places. A time in the past is rejected. I can cancel it.              | Must     | RP8  | 4   |
| US16 | As a player, I want to join or leave an open game so that I can play without messaging. | A full or cancelled game cannot be joined. I cannot join twice. Places left are always correct.                                | Must     | RP8  | 4   |
| US17 | As a player, I want to challenge another player so that we can arrange a match.         | They can accept or decline, and I can cancel before they answer. I cannot challenge myself.                                    | Could    | RP7  |     |

## Book

| ID   | Story                                                                                        | Acceptance criteria                                                                                                   | Priority | Task | MVP |
| ---- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | -------- | ---- | --- |
| US18 | As a venue manager, I want to manage my venue and court slots so that players can book them. | I can create, edit and remove slots for my own venues only. Slots on the same court cannot overlap.                   | Must     | B1   | 5   |
| US19 | As a player, I want to book a free slot so that I have a court.                              | Only free, future slots can be booked. If two players try at once, only one succeeds.                                 | Must     | B2   | 5   |
| US20 | As a player, I want to cancel my booking so that the slot becomes free again.                | I can cancel only my own booking, before it starts. The slot can then be booked again.                                | Must     | B2   | 5   |
| US21 | As a player, I want venues on a map so that I can find one near me.                          | Venues appear in a list and on an OpenStreetMap map.                                                                  | Should   | B3   |     |
| US22 | As a player or venue manager, I want booking history so that I can check past bookings.      | Players see their own bookings. Managers see bookings for their venues and can cancel one, which notifies the player. | Should   | B4   |     |

## Shop

| ID   | Story                                                                                       | Acceptance criteria                                                                                                                                                                         | Priority | Task | MVP |
| ---- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ---- | --- |
| US23 | As a seller, I want to manage my products so that players can buy them.                     | I can add, edit and hide my own products, with category, price and stock. Negative prices or stock are rejected.                                                                            | Must     | SH1  | 6   |
| US24 | As a player, I want to browse, search and filter products so that I can find gear.          | I can search by name and filter by category. Hidden products do not appear.                                                                                                                 | Must     | SH2  | 6   |
| US25 | As a player, I want a cart and simulated checkout so that I can place an order.             | Totals are calculated on the server. An order above the stock level is rejected. Stock goes down once. The page says no real payment is taken. Products from two sellers become two orders. | Must     | SH3  | 6   |
| US26 | As a player, I want my order history so that I can see what I ordered.                      | I see only my own orders, with items, prices at the time and status.                                                                                                                        | Must     | SH4  | 6   |
| US27 | As a seller, I want to see and update orders so that buyers know their status.              | I see only orders that contain my products, and I can update their status.                                                                                                                  | Should   | SH4  |     |
| US37 | As a seller, I want to see the commission and my payout so that I know what I will receive. | Each order shows the total, RallyRank's commission and my payout, and the two parts add up to the total. The payout is marked as paid when the order is delivered. All of it is simulated.  | Should   | SH4  |     |

## Talk

| ID   | Story                                                                                | Acceptance criteria                                                                                       | Priority | Task | MVP |
| ---- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- | -------- | ---- | --- |
| US28 | As a player, I want to create and join communities so that I can meet other players. | Community names are unique. I can join and leave. I cannot join twice.                                    | Must     | T1   | 7   |
| US29 | As a member, I want to post, comment and react so that I can take part.              | Only members can post. I have one reaction per post. Any HTML or script in a post is shown as plain text. | Must     | T2   | 7   |
| US30 | As a member, I want to report content so that abuse can be removed.                  | I must give a reason. The report appears in the admin's list.                                             | Must     | T3   | 7   |
| US31 | As a member, I want notifications about replies so that I can follow a discussion.   | I am notified about replies to my post, but not about my own actions.                                     | Could    | T4   |     |

## Admin

| ID   | Story                                                                                                        | Acceptance criteria                                                                                                                       | Priority | Task | MVP |
| ---- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | -------- | ---- | --- |
| US32 | As an administrator, I want to manage users and roles so that the right people have access.                  | I can search users, suspend or restore them, and change their role. A suspended user cannot log in. I cannot remove my own admin role.    | Must     | AD1  | 8   |
| US33 | As an administrator, I want to resolve disputes so that rankings stay correct.                               | I can accept, correct or void the match, with a note. Points are applied only if I accept or correct it.                                  | Must     | AD2  | 8   |
| US34 | As an administrator, I want to handle reported content so that communities stay safe.                        | I can hide the content or dismiss the report. Hidden content is no longer shown to members.                                               | Must     | AD2  | 8   |
| US35 | As an administrator, I want to manage venues, bookings, products and communities so that I can fix problems. | Each has a list with a view action and a moderate action.                                                                                 | Must     | AD3  | 8   |
| US36 | As an administrator, I want basic analytics so that I can see how the platform is used.                      | The dashboard shows users, matches, confirmations, bookings, orders, active communities and disputes, and the numbers match the database. | Should   | AD4  |     |

MVP criterion 10 (data is saved correctly and the app can be demonstrated) is not a single story. It is
checked across all of them by the end-to-end tests (TS4) and the deployment (D1).

## Backlog priorities corrected

The first Backlog marked five tasks as **Should**, but Appendix B cannot pass without them. They are now
**Must**:

| Task | Needed for MVP criterion                              |
| ---- | ----------------------------------------------------- |
| RP6  | 4: discover another player                            |
| RP8  | 4: create or join an open game                        |
| SH4  | 6: view order history (seller orders can stay Should) |
| T3   | 7: report content                                     |
| AD3  | 8: manage venues, products and bookings               |

This matters because the plan cuts Should tasks first when the project is behind.

## Still to agree with the supervisor

1. The proposal mentions "verified accounts". Is a simple verified flag set by an administrator enough for
   the prototype, or is an email link expected?
2. Venue managers and sellers register as players, and an administrator then changes their role. Is that
   acceptable?
