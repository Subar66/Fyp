# Navigation map and UI style guide (Task R4)

**Status:** draft for supervisor review. The guide is already used in the client. Run the app and open
<http://localhost:5173/style-guide> to see every component live.

- Colours and styles are in `client/src/index.css`. It is plain CSS, with no styling library.
- Components are in `client/src/components/ui.jsx`. Pages use these, not their own styles.
- A colour is used by its name, for example `var(--brand-700)`.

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

| Name      | Value     | Use                                   | Contrast         |
| --------- | --------- | ------------------------------------- | ---------------- |
| court     | `#1e3a8a` | Header and links                      | 10.4 with white  |
| brand-700 | `#15803d` | Main button, success                  | 5.0 with white   |
| red-700   | `#b91c1c` | Errors, buttons that remove or refuse | 6.5 with white   |
| slate-800 | `#1e293b` | Text                                  | 14.0 on the page |
| slate-600 | `#475569` | Hints and small text                  | 7.2 on the page  |
| slate-50  | `#f8fafc` | Page background                       |                  |

WCAG 2.1 AA asks for at least 4.5 for normal text. The lighter green `#16a34a` reaches only 3.3 with white,
so it is not used behind white text.

Colour is never the only signal. Every status also has a word, for example "Pending" or "Disputed".

## 3. Text

The app uses the device's own font (`system-ui`), so nothing has to be downloaded.

| Use           | Size and weight |
| ------------- | --------------- |
| Page title    | 24px bold       |
| Section title | 18px semibold   |
| Body          | 16px regular    |
| Small, hints  | 14px regular    |

Use short sentences and sentence case. A button says what it does: "Confirm result", not "OK".

## 4. Components

| Component | Use                                                                                                        |
| --------- | ---------------------------------------------------------------------------------------------------------- |
| `Button`  | `primary` for the main action, at most one in a form. `secondary` for others. `danger` to remove or refuse |
| `Field`   | Label above the box. The error replaces the hint, under the same box                                       |
| `Card`    | Groups content that belongs together                                                                       |
| `Alert`   | A message about the whole page or form: `error`, `success` or `info`                                       |
| `Badge`   | A short status: green confirmed, amber pending, red disputed, grey voided                                  |

## 5. Layout and accessibility

- Phone first. The menu wraps to a second row on small screens.
- Page width is at most 1024px. Spacing uses steps of 4px.
- Buttons, menu links and form fields are at least 44px high, so they are easy to tap.
- Every field has a label, and its error is linked to it for screen readers.
- Keyboard focus is shown with an amber outline.
