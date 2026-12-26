# Wireframes (Tasks R2 and R3)

**Status:** draft for supervisor review. Low-detail wireframes: they show content and steps, not final
colours or fonts (those belong to the style guide, task R4).

Pages 1 to 4 are task R2 (accounts, Rank and Play). Pages 5 to 8 are task R3 (Book, Shop, Talk and Admin).
Screens are drawn for a phone first. Screen 12 and the Admin screens are drawn for a desktop.

## 1. Account and profile

![Sign up, log in, profile and edit profile](1-account.png)

## 2. Submit and confirm a match

![Enter, wait, confirm, dispute and confirmed result](2-match.png)

## 3. Leaderboard and match history

![Leaderboard on phone and desktop, and match history](3-leaderboard.png)

## 4. Find players

![Player search, player page and no results](4-find-players.png)

## 5. Venues and court booking

![Venues, slots, slot taken, my bookings, venue manager](5-book.png)

## 6. Shop

![Products, product, cart, my orders, seller](6-shop.png)

## 7. Communities

![Communities, community page, comments, report](7-talk.png)

## 8. Admin

![Overview, users, resolve a dispute, reported content](8-admin.png)

## How the Rank and Play screens connect

```mermaid
flowchart LR
  signup[1 Sign up] --> login[2 Log in]
  login --> board[10 Leaderboard]
  board --> entry[5 Enter a match]
  search[13 Search] --> player[14 Player page] --> entry
  entry --> waiting[6 Waiting]
  waiting --> confirm[7 Opponent reviews]
  confirm -->|correct| done[9 Confirmed, points added]
  confirm -->|problem| dispute[8 Dispute]
  dispute --> admin[Administrator decides]
  admin -->|accept or correct| done
  done --> board
  done --> history[11 Match history]
```

The menu for all modules is in the navigation map in `docs/style-guide.md`.

The editable versions are the HTML files in `src/`. The images are screenshots of those pages.
