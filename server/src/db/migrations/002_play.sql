-- Play module: challenges between players and open games / sessions.

CREATE TABLE challenges (
  id            SERIAL PRIMARY KEY,
  challenger_id INT          NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenged_id INT          NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  format        match_format NOT NULL,
  message       TEXT,
  status        VARCHAR(10)  NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'accepted', 'declined', 'cancelled')),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
  CHECK (challenger_id <> challenged_id)
);

CREATE TABLE open_games (
  id          SERIAL PRIMARY KEY,
  host_id     INT          NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  venue_id    INT REFERENCES venues(id) ON DELETE SET NULL,
  format      match_format NOT NULL,
  starts_at   TIMESTAMPTZ  NOT NULL,
  max_players SMALLINT     NOT NULL DEFAULT 4 CHECK (max_players BETWEEN 2 AND 12),
  description TEXT,
  status      VARCHAR(10)  NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'full', 'cancelled', 'done')),
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE open_game_players (
  game_id   INT         NOT NULL REFERENCES open_games(id) ON DELETE CASCADE,
  user_id   INT         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (game_id, user_id)
);

CREATE INDEX open_games_start_idx ON open_games (starts_at);
CREATE INDEX challenges_challenged_idx ON challenges (challenged_id, status);
