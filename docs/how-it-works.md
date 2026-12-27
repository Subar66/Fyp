# How RallyRank works

A short guide to the tools in the project, how a request travels through the code, and how each task is
built.

## 1. The big picture

```mermaid
flowchart LR
  browser[Browser: React] -->|/api| node[Node + Express]
  node -->|/api/book and /api/shop| php[PHP]
  node --> db[(PostgreSQL)]
  php --> db
```

| Part      | What it does                                      | Folder           | Address          |
| --------- | ------------------------------------------------- | ---------------- | ---------------- |
| Front end | The pages people see and click                    | `client/`        | `localhost:5173` |
| Back end  | Node: accounts, Rank, Play, Talk and Admin        | `server/`        | `localhost:5001` |
| Back end  | PHP: Book and Shop                                | `php-api/`       | `localhost:8000` |
| Database  | Stores users, matches, bookings, orders and posts | `server/src/db/` | `localhost:5432` |

The browser never talks to PHP or the database directly. It calls Node, and Node passes Book and Shop
requests to PHP.

## 2. Front end tools

| Tool         | What it is                                   | What it does here                                     | See it in               |
| ------------ | -------------------------------------------- | ----------------------------------------------------- | ----------------------- |
| React        | A library for building pages from components | Every page and button is a component                  | `client/src/pages/`     |
| React Router | Page navigation without a full reload        | Connects an address such as `/login` to a page        | `client/src/App.jsx`    |
| CSS          | The language that styles web pages           | Colours, spacing and layout                           | `client/src/index.css`  |
| Vite         | Development server and build tool            | Shows changes at once, and sends `/api` calls to Node | `client/vite.config.js` |

## 3. Back end tools

| Tool               | What it is                               | What it does here                                         | See it in                                |
| ------------------ | ---------------------------------------- | --------------------------------------------------------- | ---------------------------------------- |
| Node.js            | Runs JavaScript outside the browser      | Runs the main API                                         | `server/src/index.js`                    |
| Express            | A web framework for Node                 | Connects a route such as `POST /auth/login` to a function | `server/src/routes/index.js`             |
| PHP                | A server language                        | Runs the Book and Shop API                                | `php-api/public/index.php`               |
| PostgreSQL         | A relational database                    | Stores all data in linked tables                          | `server/src/db/migrations/`              |
| JSON Web Token     | A signed text that says who is logged in | Sent with each request after login                        | `server/src/middleware/auth.js`          |
| bcrypt             | A slow, one-way password hash            | The real password is never stored                         | `server/src/modules/auth/auth.routes.js` |
| Zod                | A validation library                     | Rejects bad input, such as a short password               | `server/src/modules/auth/auth.routes.js` |
| Helmet, rate limit | Security helpers for Express             | Safe headers, and a limit on the number of requests       | `server/src/app.js`                      |
| Socket.IO          | Live messages from server to browser     | Set up only. Notifications will use it later              | `server/src/index.js`                    |

## 4. Tools for working on the code

| Tool             | What it does here                                                             |
| ---------------- | ----------------------------------------------------------------------------- |
| Docker           | Runs PostgreSQL and PHP the same way on any computer                          |
| npm              | Installs packages and runs the commands in `package.json`                     |
| Supertest        | Sends real requests to the API in the tests. Node's own test runner runs them |
| ESLint, Prettier | ESLint finds likely mistakes. Prettier keeps the formatting the same          |
| Git, GitHub      | Save versions of the code. GitHub Actions runs the checks on pull requests    |

## 5. What happens when someone logs in

1. The user fills in the form in `client/src/pages/Login.jsx`.
2. `client/src/auth/AuthProvider.jsx` calls `api('/auth/login')` from `client/src/api/client.js`.
3. Vite passes the request to Node. `server/src/routes/index.js` sends it to `auth.routes.js`.
4. Zod checks the input. Node then finds the user in PostgreSQL by email.
5. bcrypt compares the password with the saved hash.
6. If they match, Node returns a token that lasts one hour. The browser keeps it.
7. Every later request sends the token. `authenticate` checks it, and `requireRole` checks the role.
8. For Book and Shop, PHP makes the same two checks in `php-api/src/Http.php`.

**Logout:** each token has its own id. Logging out saves that id in the `revoked_tokens` table, and both
Node and PHP refuse it from then on.

**401 and 403:** 401 means "we do not know who you are". 403 means "we know you, but your role is not
allowed".

## 6. How each task is built

```mermaid
flowchart LR
  story[1 Read the story] --> branch[2 New Git branch] --> data[3 Database] --> api[4 API route]
  api --> test[5 Tests] --> page[6 React page] --> check[7 Check in browser] --> push[8 Commit and push]
```

| Step                | Where                                                                        |
| ------------------- | ---------------------------------------------------------------------------- |
| 1. Read the story   | `docs/user-stories.md`, the wireframe and `docs/api-routes.md`               |
| 2. New Git branch   | One for each task, for example `feat/player-profile`                         |
| 3. Database         | If a table changes, add a new file in `server/src/db/migrations/`            |
| 4. API route        | `server/src/modules/<name>/`, or `php-api/` for Book and Shop                |
| 5. Tests            | `server/tests/`, then `npm test`                                             |
| 6. React page       | `client/src/pages/`, using the components in `ui.jsx`                        |
| 7. Check in browser | Try it as the right role, and as a wrong role                                |
| 8. Commit and push  | Message with the task ID, for example `feat(rank): add player profile (RP1)` |

**Next example, RP1 (player profile):** the `users` table already has name, location, gender and bio. The
task adds `PATCH /api/users/me` in Node, its tests, and an edit form on the My account page.

## 7. Where each thing goes

| I want to change...     | Open                                      |
| ----------------------- | ----------------------------------------- |
| A page                  | `client/src/pages/`                       |
| The menu                | `client/src/components/Layout.jsx`        |
| Colours and styles      | `client/src/index.css`                    |
| Buttons and form fields | `client/src/components/ui.jsx`            |
| A Node route            | `server/src/modules/`                     |
| A PHP route             | `php-api/public/index.php`                |
| Database tables         | A new file in `server/src/db/migrations/` |
| Demo data               | `server/src/db/seed.js`                   |
