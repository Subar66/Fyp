# API route list (Task A2)

All routes are under `/api`. Role = who may call it.

| Method | Path                        | Role   | Description                        | Status     |
| ------ | --------------------------- | ------ | ---------------------------------- | ---------- |
| GET    | /health                     | public | API + database status              | done       |
| POST   | /auth/register              | public | Create a player account            | todo (A4)  |
| POST   | /auth/login                 | public | Log in, returns JWT                | todo (A4)  |
| POST   | /rank/matches               | player | Submit a match (stored as pending) | todo (RP2) |
| POST   | /rank/matches/:id/confirm   | player | Opponent confirms or disputes      | todo (RP3) |
| GET    | /rank/leaderboard?category= | public | Leaderboard by category            | todo (RP5) |
