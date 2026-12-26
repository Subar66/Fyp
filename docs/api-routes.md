# API design (Task A2)

**Status:** draft for supervisor review. Covers all six modules and accounts.

The browser calls one address, `/api`. Node answers most routes and forwards `/api/book` and `/api/shop`
to PHP. Both services check the same token and use the same database.

- **Role:** who may call the route. "Any user" means anyone who is logged in.
- **Status:** `done`, or the Backlog task that builds it.

## 1. Rules for every route

**Format.** Requests and responses are JSON. Field names use `snake_case`, the same as the database.
Dates are ISO 8601 in UTC, for example `2027-01-08T11:15:00.000Z`. Prices are strings with two decimals,
for example `"500.00"`, so no rounding happens on the way.

**Login.** Protected routes need the header `Authorization: Bearer <token>`. The token lasts one hour.
The role is read from the database on every request, so a suspension or role change works at once.

**Lists.** Lists accept `?page=1&limit=20` (at most 50) and return:

```json
{ "items": [], "page": 1, "limit": 20, "total": 0 }
```

**Errors.** Every error has the same shape. `details` is added only when input is not valid.

```json
{
  "error": "Validation failed",
  "details": [{ "path": ["email"], "message": "Enter a valid email address" }]
}
```

| Code | Meaning                                                                      |
| ---- | ---------------------------------------------------------------------------- |
| 200  | Done, with a result                                                          |
| 201  | Created                                                                      |
| 204  | Done, nothing to return                                                      |
| 400  | The input is not valid                                                       |
| 401  | Not logged in, or the token is expired, logged out or not valid              |
| 403  | Logged in, but not allowed                                                   |
| 404  | Not found                                                                    |
| 409  | Clashes with the current state (email used, slot booked, match already done) |
| 502  | The PHP service is not running                                               |

## 2. Accounts (Node)

| Method | Path                    | Role     | What it does                                                     | Status |
| ------ | ----------------------- | -------- | ---------------------------------------------------------------- | ------ |
| GET    | /health                 | public   | State of Node, PHP and the database                              | done   |
| POST   | /auth/register          | public   | Create a player account and log in                               | done   |
| POST   | /auth/login             | public   | Log in                                                           | done   |
| GET    | /auth/me                | any user | The logged-in user                                               | done   |
| POST   | /auth/logout            | any user | Cancel this token in Node and PHP (204)                          | done   |
| PATCH  | /users/me               | any user | Edit own `name`, `location`, `gender`, `bio`                     | RP1    |
| GET    | /users/:id              | any user | Public profile with points for each category. Never has an email | RP1    |
| GET    | /notifications          | any user | Own notifications, newest first, with `unread`                   | RP3    |
| POST   | /notifications/:id/read | any user | Mark one as read (204)                                           | RP3    |

`POST /auth/register`

```json
{ "name": "Player One", "email": "player1@rallyrank.test", "password": "at least 8 characters" }
```

`201`. `/auth/login` returns the same shape with `200`.

```json
{
  "user": {
    "id": 2,
    "name": "Player One",
    "email": "player1@rallyrank.test",
    "role": "player",
    "location": null,
    "email_verified": false,
    "created_at": "2026-12-26T10:00:00.000Z"
  },
  "token": "<jwt>"
}
```

Errors: `409` the email is used. Login gives the same `401` for a wrong password and an unknown email, and
`403` for a suspended account.

## 3. Rank (Node)

| Method | Path                        | Role     | What it does                                                             | Status |
| ------ | --------------------------- | -------- | ------------------------------------------------------------------------ | ------ |
| GET    | /rank/categories            | public   | Active categories with team size and gender rule                         | RP2    |
| POST   | /rank/matches               | player   | Submit a result. Saved as `pending`                                      | RP2    |
| GET    | /rank/matches?status=       | player   | Own matches                                                              | RP2    |
| GET    | /rank/matches/:id           | any user | One match                                                                | RP2    |
| POST   | /rank/matches/:id/confirm   | player   | Opponent only. Points are applied once, after the last opponent confirms | RP3    |
| POST   | /rank/matches/:id/dispute   | player   | Opponent only. Body: `reason`                                            | RP3    |
| GET    | /rank/leaderboard?category= | public   | List in the order set by `ranking-rules.md`, section 8                   | RP5    |
| GET    | /rank/players/:id/history   | any user | Confirmed matches with points change and points after it                 | RP5    |

`POST /rank/matches`. The sender must be in `team1` or `team2`.

```json
{
  "category": "singles",
  "team1": [2],
  "team2": [3],
  "team1_score": 11,
  "team2_score": 6,
  "played_at": "2027-01-08T11:15:00.000Z"
}
```

`201`

```json
{
  "match": {
    "id": 58,
    "category": "singles",
    "status": "pending",
    "is_flagged": false,
    "team1": [{ "id": 2, "name": "Player One" }],
    "team2": [{ "id": 3, "name": "Player Two" }],
    "team1_score": 11,
    "team2_score": 6,
    "played_at": "2027-01-08T11:15:00.000Z",
    "created_by": 2
  }
}
```

`POST /rank/matches/58/confirm` returns `200` with the match and the points. In doubles, both opponents must
confirm: after the first one, the status stays `pending` and `changes` is empty. For a flagged repeat match,
the status stays `pending`, `is_flagged` is `true` and `changes` is empty.

```json
{
  "match": { "id": 58, "status": "confirmed", "is_flagged": false },
  "changes": [
    { "user_id": 2, "points_change": 20, "points_after": 140 },
    { "user_id": 3, "points_change": -10, "points_after": 140 }
  ]
}
```

Errors: `400` for a score or team that breaks the rules, `403` if the sender is not an opponent, `409` if
the match is not pending any more.

`GET /rank/leaderboard?category=singles` item:

```json
{ "rank": 1, "user_id": 2, "name": "Player One", "points": 140, "matches_played": 9 }
```

## 4. Play (Node)

| Method | Path                                      | Role     | What it does                                 | Status |
| ------ | ----------------------------------------- | -------- | -------------------------------------------- | ------ |
| GET    | /play/players?search=&location=&category= | any user | Find players. Emails are never returned      | RP6    |
| POST   | /play/challenges                          | player   | Body: `user_id`, `category`, `message`       | RP7    |
| GET    | /play/challenges                          | player   | Sent and received                            | RP7    |
| POST   | /play/challenges/:id/accept               | player   | Receiver only                                | RP7    |
| POST   | /play/challenges/:id/decline              | player   | Receiver only                                | RP7    |
| POST   | /play/challenges/:id/cancel               | player   | Sender only, before an answer                | RP7    |
| GET    | /play/games?category=                     | any user | Open games that have not started             | RP8    |
| POST   | /play/games                               | player   | Create an open game. The host is added to it | RP8    |
| POST   | /play/games/:id/join                      | player   | `409` if full, cancelled or already joined   | RP8    |
| POST   | /play/games/:id/leave                     | player   | Not for the host, who cancels instead        | RP8    |
| POST   | /play/games/:id/cancel                    | player   | Host only                                    | RP8    |

`POST /play/games`. `venue_id` and `description` are optional.

```json
{
  "category": "mixed_doubles",
  "starts_at": "2027-01-10T01:15:00.000Z",
  "max_players": 4,
  "venue_id": 1,
  "description": "Friendly games"
}
```

`201`

```json
{
  "game": {
    "id": 7,
    "category": "mixed_doubles",
    "starts_at": "2027-01-10T01:15:00.000Z",
    "status": "open",
    "max_players": 4,
    "places_left": 3,
    "host": { "id": 2, "name": "Player One" },
    "venue": { "id": 1, "name": "Demo Pickleball Arena" }
  }
}
```

## 5. Book (PHP)

| Method | Path                             | Role          | What it does                                       | Status |
| ------ | -------------------------------- | ------------- | -------------------------------------------------- | ------ |
| GET    | /book/whoami                     | any user      | Shows that PHP accepts a token made by Node        | done   |
| GET    | /book/venues?search=             | public        | Venues with position and lowest price              | B1, B3 |
| GET    | /book/venues/:id                 | public        | One venue                                          | B1     |
| GET    | /book/venues/:id/slots?date=     | public        | Slots on a day, each with `is_booked`              | B2     |
| POST   | /book/bookings                   | player        | Book a slot. `409` if somebody has it              | B2     |
| GET    | /book/bookings                   | player        | Own bookings                                       | B2, B4 |
| POST   | /book/bookings/:id/cancel        | player        | Own booking, before it starts                      | B2     |
| GET    | /book/manage/venues              | venue manager | Own venues                                         | B1     |
| POST   | /book/manage/venues              | venue manager | Create a venue                                     | B1     |
| PATCH  | /book/manage/venues/:id          | venue manager | Edit own venue                                     | B1     |
| POST   | /book/manage/venues/:id/slots    | venue manager | Add a slot. `409` if it overlaps on the same court | B1     |
| PATCH  | /book/manage/slots/:id           | venue manager | Edit a free slot                                   | B1     |
| DELETE | /book/manage/slots/:id           | venue manager | Remove a slot that was never booked                | B1     |
| GET    | /book/manage/bookings            | venue manager | Bookings at own venues                             | B4     |
| POST   | /book/manage/bookings/:id/cancel | venue manager | Cancel, and notify the player                      | B4     |

`POST /book/bookings` with `{ "slot_id": 14 }` returns `201`:

```json
{
  "booking": {
    "id": 31,
    "status": "booked",
    "slot": {
      "id": 14,
      "court_name": "Court 1",
      "starts_at": "2027-01-28T01:15:00.000Z",
      "ends_at": "2027-01-28T02:15:00.000Z",
      "price": "500.00"
    },
    "venue": { "id": 1, "name": "Demo Pickleball Arena" }
  }
}
```

Double booking is stopped by a unique index in the database, not only by a check in PHP. So if two
players book at the same moment, one gets `201` and the other gets `409`.

## 6. Shop (PHP)

| Method | Path                             | Role   | What it does                                           | Status |
| ------ | -------------------------------- | ------ | ------------------------------------------------------ | ------ |
| GET    | /shop/products?search=&category= | public | Active products                                        | SH2    |
| GET    | /shop/products/:id               | public | One product                                            | SH2    |
| POST   | /shop/orders                     | player | Simulated checkout. `409` if there is not enough stock | SH3    |
| GET    | /shop/orders                     | player | Own orders with items and the prices paid              | SH4    |
| GET    | /shop/manage/products            | seller | Own products, hidden ones too                          | SH1    |
| POST   | /shop/manage/products            | seller | Add a product                                          | SH1    |
| PATCH  | /shop/manage/products/:id        | seller | Edit, or hide with `"is_active": false`                | SH1    |
| GET    | /shop/manage/orders              | seller | Orders for own products                                | SH4    |
| PATCH  | /shop/manage/orders/:id          | seller | Body: `status` (`shipped`, `delivered` or `cancelled`) | SH4    |

The cart stays in the browser until checkout, so it needs no routes. The browser sends only product ids
and quantities. The server reads the prices and works out the total.

`POST /shop/orders`

```json
{
  "items": [
    { "product_id": 1, "quantity": 1 },
    { "product_id": 2, "quantity": 2 }
  ]
}
```

`201`

```json
{
  "orders": [
    {
      "id": 12,
      "status": "paid_simulated",
      "total": "10300.00",
      "items": [
        { "product_id": 1, "name": "Demo Carbon Paddle", "quantity": 1, "unit_price": "8500.00" },
        {
          "product_id": 2,
          "name": "Outdoor Pickleballs (3 pack)",
          "quantity": 2,
          "unit_price": "900.00"
        }
      ]
    }
  ]
}
```

`orders` is a list because a cart with products from two sellers becomes two orders. Each seller can then
change the status of their own order without changing the other seller's.

**Payment flow (simulated).** RallyRank is the marketplace between the buyer and the seller:

1. The buyer pays RallyRank the full total.
2. RallyRank keeps a commission and owes the rest to the seller.
3. When the order is delivered, `payout_status` changes from `pending` to `paid_simulated`.
4. If the order is cancelled, the buyer gets the full total back and the seller gets no payout.

`commission` = `total` x the rate, rounded to two decimals. `seller_payout` = `total` - `commission`, so the
two always add up. The rate is one setting (10% in this example). It is saved on each order, so changing
it later does not change old orders. Only the seller and administrators see the commission and payout.

`GET /shop/manage/orders` item:

```json
{
  "id": 12,
  "status": "paid_simulated",
  "total": "10300.00",
  "commission_rate": "0.10",
  "commission": "1030.00",
  "seller_payout": "9270.00",
  "payout_status": "pending"
}
```

No real money moves and no card details are collected. The proposal keeps real payments for future scope.
SH3 adds the columns `seller_id`, `commission_rate`, `commission`, `seller_payout` and `payout_status` to
`orders`.

## 7. Talk (Node)

| Method | Path                        | Role     | What it does                                                   | Status |
| ------ | --------------------------- | -------- | -------------------------------------------------------------- | ------ |
| GET    | /talk/communities?search=   | public   | Communities with member count                                  | T1     |
| POST   | /talk/communities           | any user | Create. The creator becomes moderator. `409` if name is used   | T1     |
| GET    | /talk/communities/:id       | public   | One community, with `is_member` when logged in                 | T1     |
| POST   | /talk/communities/:id/join  | any user | `409` if already a member                                      | T1     |
| POST   | /talk/communities/:id/leave | any user | Leave (204)                                                    | T1     |
| GET    | /talk/communities/:id/posts | any user | Posts that are not hidden, newest first                        | T2     |
| POST   | /talk/communities/:id/posts | member   | Body: `content`                                                | T2     |
| GET    | /talk/posts/:id/comments    | any user | Comments that are not hidden                                   | T2     |
| POST   | /talk/posts/:id/comments    | member   | Body: `content`                                                | T2     |
| PUT    | /talk/posts/:id/reaction    | member   | Body: `type` (`like`, `love` or `laugh`). Replaces the old one | T2     |
| DELETE | /talk/posts/:id/reaction    | member   | Remove own reaction (204)                                      | T2     |
| POST   | /talk/reports               | any user | Body: `target_type`, `target_id`, `reason`                     | T3     |

"Member" means a member of that community. It is checked in the database and is not an account role.

A post:

```json
{
  "id": 40,
  "author": { "id": 3, "name": "Player Two" },
  "content": "Anyone free on Saturday?",
  "created_at": "2027-02-10T09:30:00.000Z",
  "reactions": { "like": 4, "love": 1, "laugh": 0 },
  "my_reaction": "like",
  "comment_count": 2
}
```

## 8. Admin (Node)

Every route here is for administrators only.

| Method | Path                                                                               | What it does                                                          | Status |
| ------ | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------ |
| GET    | /admin/users?search=&role=                                                         | All users                                                             | AD1    |
| PATCH  | /admin/users/:id                                                                   | Body: `role` or `is_active`. `409` on the administrator's own account | AD1    |
| GET    | /admin/disputes?status=                                                            | Disputed matches with both sides                                      | AD2    |
| POST   | /admin/disputes/:id/resolve                                                        | Accept, correct or void the match                                     | AD2    |
| GET    | /admin/flagged-matches                                                             | Repeat matches waiting for review                                     | AD2    |
| POST   | /admin/flagged-matches/:id/resolve                                                 | Body: `action` (`accept` or `void`)                                   | AD2    |
| GET    | /admin/reports?status=                                                             | Reported content                                                      | AD2    |
| POST   | /admin/reports/:id/resolve                                                         | Body: `action` (`hide` or `dismiss`)                                  | AD2    |
| GET    | /admin/analytics                                                                   | The seven counts from the proposal                                    | AD4    |
| GET    | /admin/venues, /admin/bookings, /admin/products, /admin/orders, /admin/communities | Lists for checking                                                    | AD3    |
| POST   | /admin/bookings/:id/cancel                                                         | Cancel a booking                                                      | AD3    |
| PATCH  | /admin/products/:id                                                                | Hide or show a product                                                | AD3    |

Moderating a venue, an order or a community needs one more column in each table. That will be decided in
AD3.

`POST /admin/disputes/6/resolve`. The scores are sent only with `correct`.

```json
{
  "action": "correct",
  "team1_score": 11,
  "team2_score": 9,
  "note": "Both players agreed on 11 - 9"
}
```

## 9. To agree with the supervisor

1. What commission rate should RallyRank use? The examples use 10%.
2. Is a one-hour login long enough for the prototype? After that the user logs in again.
