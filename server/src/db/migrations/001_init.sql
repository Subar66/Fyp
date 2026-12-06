-- RallyRank initial schema (PostgreSQL 16). Based on the proposal ERD:
-- users, matches, rankings, venues, bookings, products, orders, communities, posts, disputes.

CREATE TYPE user_role      AS ENUM ('player', 'venue_manager', 'seller', 'admin');
CREATE TYPE match_format   AS ENUM ('singles', 'mens_doubles', 'womens_doubles', 'mixed_doubles');
CREATE TYPE match_status   AS ENUM ('pending', 'confirmed', 'disputed', 'voided');
CREATE TYPE dispute_status AS ENUM ('open', 'resolved', 'dismissed');
CREATE TYPE booking_status AS ENUM ('booked', 'cancelled');
CREATE TYPE order_status   AS ENUM ('pending', 'paid_simulated', 'shipped', 'delivered', 'cancelled');
CREATE TYPE report_status  AS ENUM ('open', 'actioned', 'dismissed');

-- ---------------------------------------------------------------- users
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT         NOT NULL,
  role          user_role    NOT NULL DEFAULT 'player',
  location      VARCHAR(120),
  bio           TEXT,
  avatar_url    TEXT,
  is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------- Rank
CREATE TABLE matches (
  id           SERIAL PRIMARY KEY,
  format       match_format NOT NULL,
  created_by   INT          NOT NULL REFERENCES users(id),
  team1_score  SMALLINT     NOT NULL CHECK (team1_score >= 0),
  team2_score  SMALLINT     NOT NULL CHECK (team2_score >= 0),
  status       match_status NOT NULL DEFAULT 'pending',
  played_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
  confirmed_at TIMESTAMPTZ,
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE match_players (
  match_id     INT      NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  user_id      INT      NOT NULL REFERENCES users(id),
  team         SMALLINT NOT NULL CHECK (team IN (1, 2)),
  confirmed_at TIMESTAMPTZ,
  PRIMARY KEY (match_id, user_id)
);

CREATE TABLE rankings (
  id             SERIAL PRIMARY KEY,
  user_id        INT          NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category       match_format NOT NULL,
  points         INT          NOT NULL DEFAULT 0,
  matches_played INT          NOT NULL DEFAULT 0,
  updated_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
  UNIQUE (user_id, category)
);

-- Audit trail: every ranking change is explained by a confirmed match.
CREATE TABLE ranking_events (
  id            SERIAL PRIMARY KEY,
  ranking_id    INT         NOT NULL REFERENCES rankings(id) ON DELETE CASCADE,
  match_id      INT         NOT NULL REFERENCES matches(id),
  points_change INT         NOT NULL,
  points_after  INT         NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE disputes (
  id              SERIAL PRIMARY KEY,
  match_id        INT            NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  reporter_id     INT            NOT NULL REFERENCES users(id),
  reason          TEXT           NOT NULL,
  status          dispute_status NOT NULL DEFAULT 'open',
  resolution_note TEXT,
  resolved_by     INT REFERENCES users(id),
  created_at      TIMESTAMPTZ    NOT NULL DEFAULT now(),
  resolved_at     TIMESTAMPTZ
);

-- ---------------------------------------------------------------- Book
CREATE TABLE venues (
  id          SERIAL PRIMARY KEY,
  manager_id  INT          NOT NULL REFERENCES users(id),
  name        VARCHAR(150) NOT NULL,
  address     VARCHAR(255) NOT NULL,
  latitude    NUMERIC(9, 6),
  longitude   NUMERIC(9, 6),
  description TEXT,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE court_slots (
  id         SERIAL PRIMARY KEY,
  venue_id   INT         NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  court_name VARCHAR(60) NOT NULL,
  starts_at  TIMESTAMPTZ NOT NULL,
  ends_at    TIMESTAMPTZ NOT NULL,
  price      NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (price >= 0),
  CHECK (ends_at > starts_at),
  UNIQUE (venue_id, court_name, starts_at)
);

CREATE TABLE bookings (
  id           SERIAL PRIMARY KEY,
  slot_id      INT            NOT NULL REFERENCES court_slots(id),
  user_id      INT            NOT NULL REFERENCES users(id),
  status       booking_status NOT NULL DEFAULT 'booked',
  created_at   TIMESTAMPTZ    NOT NULL DEFAULT now(),
  cancelled_at TIMESTAMPTZ
);
-- Prevents double booking: only ONE active booking per slot (cancelled ones are ignored).
CREATE UNIQUE INDEX bookings_one_active_per_slot ON bookings (slot_id) WHERE status = 'booked';

-- ---------------------------------------------------------------- Shop
CREATE TABLE products (
  id          SERIAL PRIMARY KEY,
  seller_id   INT          NOT NULL REFERENCES users(id),
  name        VARCHAR(150) NOT NULL,
  category    VARCHAR(60)  NOT NULL,
  description TEXT,
  price       NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  stock       INT          NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url   TEXT,
  is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE orders (
  id         SERIAL PRIMARY KEY,
  user_id    INT          NOT NULL REFERENCES users(id),
  total      NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
  status     order_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE order_items (
  id         SERIAL PRIMARY KEY,
  order_id   INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INT NOT NULL REFERENCES products(id),
  quantity   INT NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0)
);

-- ---------------------------------------------------------------- Talk
CREATE TABLE communities (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  visibility  VARCHAR(10)  NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'private')),
  created_by  INT          NOT NULL REFERENCES users(id),
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE community_members (
  community_id INT         NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  user_id      INT         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role         VARCHAR(10) NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'moderator')),
  joined_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (community_id, user_id)
);

CREATE TABLE posts (
  id           SERIAL PRIMARY KEY,
  community_id INT         NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  author_id    INT         NOT NULL REFERENCES users(id),
  content      TEXT        NOT NULL,
  is_hidden    BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE comments (
  id         SERIAL PRIMARY KEY,
  post_id    INT         NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  author_id  INT         NOT NULL REFERENCES users(id),
  content    TEXT        NOT NULL,
  is_hidden  BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE reactions (
  post_id    INT         NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id    INT         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type       VARCHAR(10) NOT NULL DEFAULT 'like' CHECK (type IN ('like', 'love', 'laugh')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, user_id)
);

-- Content reports feed the admin moderation queue.
CREATE TABLE reports (
  id          SERIAL PRIMARY KEY,
  reporter_id INT           NOT NULL REFERENCES users(id),
  target_type VARCHAR(10)   NOT NULL CHECK (target_type IN ('post', 'comment', 'user')),
  target_id   INT           NOT NULL,
  reason      TEXT          NOT NULL,
  status      report_status NOT NULL DEFAULT 'open',
  resolved_by INT REFERENCES users(id),
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE TABLE notifications (
  id         SERIAL PRIMARY KEY,
  user_id    INT         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type       VARCHAR(40) NOT NULL,
  message    TEXT        NOT NULL,
  is_read    BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------- indexes
CREATE INDEX matches_status_idx        ON matches (status);
CREATE INDEX match_players_user_idx    ON match_players (user_id);
CREATE INDEX rankings_category_pts_idx ON rankings (category, points DESC);
CREATE INDEX court_slots_start_idx     ON court_slots (starts_at);
CREATE INDEX bookings_user_idx         ON bookings (user_id);
CREATE INDEX products_category_idx     ON products (category);
CREATE INDEX posts_community_idx       ON posts (community_id, created_at DESC);
CREATE INDEX notifications_user_idx    ON notifications (user_id, is_read);
