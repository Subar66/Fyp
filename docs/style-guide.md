# Navigation map and UI style guide (Task R4)

**Status:** draft for supervisor review. The guide is already used in the client. Run the app and open
<http://localhost:5173/style-guide> to see every component live.

- Colours and styles are in `client/src/index.css`. It is plain CSS, with no styling library.
- Components are in `client/src/components/ui.jsx`. Pages use these, not their own styles.
- A colour is used by its name, for example `var(--orange-700)`.

## 1. Navigation map

```mermaid
flowchart TD
  home[Home] --> rank[Rank] & play[Play] & book[Book] & shop[Shop] & talk[Talk]
  home --> login[Log in] --> account[My account]
  home --> register[Sign up] --> account
  rank --> board[Leaderboard] & entry[Enter a match] & confirm[Confirm or dispute] & history[Match history]
  play --> players[Find players] & games[Open games] & challenges[Challenges]
  book --> venues[Venues and slots] & bookings[My bookings]
  shop --> products[Products] --> cart[Cart and checkout] --> orders[My orders]
  talk --> communities[Communities] --> posts[Posts and comments]
  account --> myvenue[My venue: venue manager only]
  account --> myshop[My shop: seller only]
  account --> admin[Admin: administrator only]
```

| Menu item                    | Visitor | Player | Venue manager | Seller | Administrator |
| ---------------------------- | ------- | ------ | ------------- | ------ | ------------- |
| Rank, Play, Book, Shop, Talk | Yes     | Yes    | Yes           | Yes    | Yes           |
| Log in, Sign up              | Yes     |        |               |        |               |
| My account, Log out          |         | Yes    | Yes           | Yes    | Yes           |
| My venue                     |         |        | Yes           |        |               |
| My shop                      |         |        |               | Yes    |               |
| Admin                        |         |        |               |        | Yes           |

Hiding a menu item is only for a clear interface. Node and PHP check the role again on every request.

## 2. Colours

| Name       | Value     | Use                             | Contrast         |
| ---------- | --------- | ------------------------------- | ---------------- |
| orange-700 | `#c2410c` | Main button, links, active menu | 5.2 with white   |
| orange-600 | `#ea580c` | Logo only                       | 3.6 with white   |
| stone-800  | `#292524` | Text                            | 14.5 on the page |
| stone-600  | `#57534e` | Hints and small text            | 7.3 on the page  |
| stone-50   | `#fafaf9` | Page background                 |                  |
| green-700  | `#15803d` | Success                         | 5.0 with white   |
| red-700    | `#b91c1c` | Errors, buttons that remove     | 6.5 with white   |

WCAG 2.1 AA asks for at least 4.5 for normal text. The brighter orange-600 does not reach that, so it is never
used behind or for text. Buttons that remove something have a red outline, because solid red looks too much like
the orange main button.

**Why orange:** similar apps were compared on 28 December 2026. All of them use a white header, dark text and one
strong colour for buttons.

| App         | Main colours                         | What RallyRank takes from it            |
| ----------- | ------------------------------------ | --------------------------------------- |
| DUPR        | Navy and bright blue on white        | White header, one colour for the action |
| Strava      | Orange and black on white, warm grey | Orange with warm greys                  |
| Pickleheads | Teal with an orange sign-up button   | Orange only for the main action         |

Colour is never the only signal. Every status also has a word, for example "Pending" or "Disputed".

## 3. Logo

![RallyRank logo](logo/logo.svg)

The logo is a ball that bounces up. The bounce is the rally, and the rising ball is a player moving up the
ranking. The shape is also a tick, because every result is confirmed by the opponent. It is flat and uses two
colours, dark stone and orange, so it stays clear at 16px in a browser tab. The name next to it is
in heavy italic text.

- On white, use `docs/logo/logo.svg`. On dark colours, use `docs/logo/logo-white.svg`.
- Do not stretch it, change its colours or add shadows.
- Six ideas were compared: [A to C](logo/ideas.png) and [D to F](logo/ideas-sporty.png). D was chosen, and later
  changed to the orange colours.

## 4. Text

The app uses the device's own font (`system-ui`), so nothing has to be downloaded.

| Use           | Size and weight |
| ------------- | --------------- |
| Page title    | 24px bold       |
| Section title | 18px semibold   |
| Body          | 16px regular    |
| Small, hints  | 14px regular    |

Use short sentences and sentence case. A button says what it does: "Confirm result", not "OK".

## 5. Components

| Component | Use                                                                                                        |
| --------- | ---------------------------------------------------------------------------------------------------------- |
| `Button`  | `primary` for the main action, at most one in a form. `secondary` for others. `danger` to remove or refuse |
| `Field`   | Label above the box. The error replaces the hint, under the same box                                       |
| `Card`    | Groups content that belongs together                                                                       |
| `Alert`   | A message about the whole page or form: `error`, `success` or `info`                                       |
| `Badge`   | A short status: green confirmed, amber pending, red disputed, grey voided                                  |

## 6. Layout and accessibility

- Phone first. The menu wraps to a second row on small screens.
- Page width is at most 1024px. Spacing uses steps of 4px.
- Buttons, menu links and form fields are at least 44px high, so they are easy to tap.
- Every field has a label, and its error is linked to it for screen readers.
- Keyboard focus is shown with a dark outline.
