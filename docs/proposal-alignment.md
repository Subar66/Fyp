# Proposal alignment (submitted 22 Nov 2026)

What the submitted proposal commits to, and where it lives in the code. Keep this up to date and use
it in the final report ("Appendix A: Requirements Traceability").

## Architecture (Proposal 3.A, 4.B)

| Proposal says                         | Implemented as                                                 |
| ------------------------------------- | -------------------------------------------------------------- |
| React.js + JavaScript web/PWA         | `client/` (Vite + React). Styled with plain CSS                |
| "Node.js and PHP REST API"            | `server/` (Node/Express) **and** `php-api/` (PHP 8.3)          |
| JWT, RBAC, validation, ranking engine | Node: auth, rank engine, validation. PHP verifies the same JWT |
| PostgreSQL                            | `server/src/db/migrations/*.sql`                               |
| Socket.IO notifications               | `server/src/index.js`                                          |
| Cloudinary, Leaflet + OpenStreetMap   | to do (B3 map, profile/product images)                         |
| Supertest + browser testing           | `server/tests/`                                                |

### Which service owns which module

| Module           | Service | Why                                                |
| ---------------- | ------- | -------------------------------------------------- |
| Auth, Rank, Play | Node    | Ranking engine, notifications, Socket.IO           |
| Talk, Admin      | Node    | Moderation + real-time updates, admin RBAC         |
| Book, Shop       | PHP     | Transactional CRUD (slots, bookings, cart, orders) |

The browser only calls Node (`/api/...`). Node forwards `/api/book/*` and `/api/shop/*` to PHP, which
checks the same JWT (`JWT_SECRET`) and uses the same PostgreSQL database.

## Data model decisions that come from the proposal

- Ranking categories are a table (`ranking_categories`), not a fixed list, because the proposal says
  "configurable future categories".
- `matches.status`: pending, confirmed, disputed, voided. A disputed match is frozen until an
  administrator resolves it.
- `matches.is_flagged`: "suspicious or repeated matches are flagged for review".
- `users.email_verified`: "verified accounts".
- One active booking per court slot is enforced by the database itself.

## Commitments to remember for the viva

1. Checkout is simulated - no real payments. A real payment gateway is future scope.
2. Ranking is rule-based and deterministic (same input, same result); Elo/Glicko is future scope.
3. Success is measured by the 10 MVP acceptance criteria (Appendix B).
4. JWT has token expiry **and logout handling** (Proposal 4.C). Logout stores the token's id in
   `revoked_tokens`, and both Node and PHP refuse it from then on (task A4).

## Scope rule

Build what the approved proposal promises first. A new idea goes in the list below, not into the code. It is
built only after the MVP works and the supervisor agrees.

| Idea                                                 | Where it comes from                                       | State           |
| ---------------------------------------------------- | --------------------------------------------------------- | --------------- |
| Seller commission (10%) and payout                   | Proposal, Future Scope 10 (business model)                | Future scope    |
| Real payment gateway                                 | Proposal, Future Scope 4                                  | Future scope    |
| Elo or Glicko ratings                                | Proposal, Future Scope 1                                  | Future scope    |
| Tournaments and brackets                             | Proposal, Future Scope 2                                  | Future scope    |
| Apply in the app to become a seller or venue manager | Our idea. For now an administrator changes the role (AD1) | Possible update |

When something is added later, write down the date, the reason and the supervisor's answer here.
