# RallyRank

Pickleball super app: verified match **Rank**ing, **Play** (player discovery), **Book** (courts),
**Shop** and **Talk** (communities), with an **Admin** layer. Final-year project prototype.

| Part     | Tech                                                         |
| -------- | ------------------------------------------------------------ |
| Client   | React 19 + Vite + React Router, styled with plain CSS        |
| API      | Node.js + Express (auth, Rank, Play, Talk, Admin, Socket.IO) |
| PHP API  | PHP 8.3 (Book + Shop), same JWT and database                 |
| Database | PostgreSQL 16 (SQL migrations in `server/src/db/migrations`) |
| Tooling  | npm workspaces, ESLint 9, Prettier, Vitest + Supertest, CI   |

> This follows the **submitted proposal**: a "Node.js and PHP REST API". Node is the front door
> (the browser only calls `/api/...`); it forwards `/api/book` and `/api/shop` to the PHP service.
> See `docs/proposal-alignment.md`.

## 1. Install once

- [Node.js 20 or newer](https://nodejs.org) (22 LTS recommended) - check with `node -v`
- [Git](https://git-scm.com) and [VS Code](https://code.visualstudio.com)
- **Either** [Docker Desktop](https://www.docker.com/products/docker-desktop) **or** a local
  [PostgreSQL 16](https://www.postgresql.org/download/) (see "No Docker?" below)

## 2. First run

Open the `rallyrank` folder in VS Code (`File > Open Folder`), accept the **"Install recommended
extensions"** prompt, then open the terminal (`Ctrl + backtick`) and run:

```bash
npm install            # installs client + server + tooling
npm run setup          # creates server/.env with a random JWT secret
npm run db:up          # starts PostgreSQL + the PHP API in Docker (first run builds the PHP image)
npm run db:migrate     # creates all tables
npm run db:seed        # adds demo users, a venue with slots, products, a community
npm run dev            # Node API on :5001, client on :5173 (PHP API runs in Docker on :8000)
```

Open <http://localhost:5173>. You should see three green pills: **API connected**, **Database
connected** and **PHP service connected**. That is the definition of done for task **A3 (project scaffold)** in the Backlog.

Demo logins (development only, password `Password123!`): `admin@`, `player1@`, `player2@`,
`manager@`, `seller@` + `rallyrank.test`.

### No Docker?

Install PostgreSQL, open "SQL Shell (psql)" and run:

```sql
CREATE USER rallyrank WITH PASSWORD 'rallyrank';
CREATE DATABASE rallyrank OWNER rallyrank;
```

Then skip `npm run db:up`, install PHP (`brew install php` on macOS) and run the PHP API yourself in a
second terminal with `npm run php:local`. Continue with `npm run db:migrate`. If you use other
credentials, edit `DATABASE_URL` in `server/.env` (PHP reads the same file).

## 3. Everyday commands

| Command                           | What it does                                        |
| --------------------------------- | --------------------------------------------------- |
| `npm run dev`                     | Start API + client with auto-reload                 |
| `npm test`                        | API tests (login, logout, roles in Node and PHP)    |
| `npm run lint` / `npm run format` | Check code / auto-format everything                 |
| `npm run build`                   | Production build of the client                      |
| `npm run db:migrate`              | Apply new SQL files from `server/src/db/migrations` |
| `npm run db:reset`                | **Drop everything**, re-migrate, re-seed (dev only) |
| `npm run db:up` / `db:down`       | Start / stop the Docker database                    |

In VS Code, press **Cmd/Ctrl + Shift + B** to start everything. **Terminal > Run Task...** lists the other
actions. **Run and Debug (F5)** has
"Debug API (Node)", "Debug Client (Chrome)" and "Debug API tests". For client debugging, start
`npm run dev -w client` first. Open `server/requests.http` and click **Send Request** to try the API
(REST Client extension).

The tests need PostgreSQL running (`npm run db:up`) and PHP installed on your computer
(`brew install php` on macOS). They use their own database, `rallyrank_test`, so your data is not touched.

New to the code? Read `docs/how-it-works.md` first.

## 4. Project structure

```
rallyrank/
  client/                React app (src/pages, components, hooks, api)
  php-api/               PHP service: Book + Shop (public/index.php, src/)
  server/
    src/
      app.js index.js    Express app + HTTP/Socket.IO server
      config/env.js      Environment settings
      db/                pool, migrate.js, seed.js, migrations/*.sql
      middleware/        auth (JWT + requireRole), error handling
      modules/           rank, play, talk, admin  (Book and Shop live in php-api/)
      routes/            /api router + health check
    tests/               Vitest + Supertest
  docs/                  ranking rules, user stories, API design, wireframes, style guide
  .vscode/               settings, extensions, debug configs, tasks
```

Build Rank, Play, Talk and Admin inside `server/src/modules/<name>/`, Book and Shop inside `php-api/`,
and every module's pages in `client/src/pages`.

## 5. Database changes

Never edit an applied migration. Add a new file instead, for example
`server/src/db/migrations/003_add_something.sql`, then run `npm run db:migrate`.

## 6. Git workflow (matches the risk plan: commit daily, one branch per feature)

```bash
git init -b main
git add . && git commit -m "chore: initial scaffold"
# create an empty repo on GitHub, then:
git remote add origin https://github.com/<you>/rallyrank.git
git push -u origin main

git switch -c feat/rank-match-entry      # one branch per backlog task
git commit -m "feat(rank): add match submission endpoint (RP2)"
```

Commit style: `feat`, `fix`, `test`, `docs`, `chore` + the Backlog task ID. GitHub Actions
(`.github/workflows/ci.yml`) runs lint, tests and build on every push.

## 7. Troubleshooting

- **Port 5001 / 5173 / 5432 already in use** - stop the other program or change `PORT` /
  the Docker port mapping. (Port 5000 is avoided on purpose: macOS AirPlay uses it.)
- **"Database not connected" on the home page** - run `npm run db:up` (or start local PostgreSQL),
  then `npm run db:migrate`.
- **`password authentication failed`** - `DATABASE_URL` in `server/.env` must match the database user.
- **Windows PowerShell blocks `npm`** - run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`
  or use the Command Prompt terminal in VS Code.
- **ESLint not working in VS Code** - run `Developer: Reload Window` after `npm install`.
