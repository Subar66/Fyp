-- Align the schema with the SUBMITTED proposal (Nov 2026):
--  * "configurable future categories"   -> ranking_categories table instead of a fixed ENUM
--  * "verified accounts"                -> users.email_verified
--  * men's / women's / mixed doubles    -> users.gender (eligibility checks)
--  * "suspicious or repeated matches are flagged for review" -> matches.is_flagged
--  * venue manager can "view, manage and cancel bookings"    -> bookings.cancelled_by
-- Written to be safe if some columns were already added by hand (IF NOT EXISTS).

-- ---------------------------------------------------------------- categories
CREATE TABLE ranking_categories (
  id          SERIAL PRIMARY KEY,
  code        VARCHAR(30) NOT NULL UNIQUE,
  name        VARCHAR(60) NOT NULL,
  team_size   SMALLINT    NOT NULL CHECK (team_size IN (1, 2)),
  gender_rule VARCHAR(10) NOT NULL DEFAULT 'any' CHECK (gender_rule IN ('any', 'male', 'female', 'mixed')),
  is_active   BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO ranking_categories (code, name, team_size, gender_rule) VALUES
  ('singles',        'Singles',         1, 'any'),
  ('mens_doubles',   'Men''s doubles',  2, 'male'),
  ('womens_doubles', 'Women''s doubles', 2, 'female'),
  ('mixed_doubles',  'Mixed doubles',   2, 'mixed');

-- matches
ALTER TABLE matches ADD COLUMN category_id INT REFERENCES ranking_categories(id);
UPDATE matches m SET category_id = c.id FROM ranking_categories c WHERE c.code = m.format::text;
ALTER TABLE matches ALTER COLUMN category_id SET NOT NULL;
ALTER TABLE matches DROP COLUMN format;

-- rankings (dropping the column also drops its unique constraint and index)
ALTER TABLE rankings ADD COLUMN category_id INT REFERENCES ranking_categories(id);
UPDATE rankings r SET category_id = c.id FROM ranking_categories c WHERE c.code = r.category::text;
ALTER TABLE rankings ALTER COLUMN category_id SET NOT NULL;
ALTER TABLE rankings DROP COLUMN category;
ALTER TABLE rankings ADD CONSTRAINT rankings_user_category_key UNIQUE (user_id, category_id);
CREATE INDEX rankings_category_pts_idx ON rankings (category_id, points DESC);

-- challenges
ALTER TABLE challenges ADD COLUMN category_id INT REFERENCES ranking_categories(id);
UPDATE challenges ch SET category_id = c.id FROM ranking_categories c WHERE c.code = ch.format::text;
ALTER TABLE challenges ALTER COLUMN category_id SET NOT NULL;
ALTER TABLE challenges DROP COLUMN format;

-- open games
ALTER TABLE open_games ADD COLUMN category_id INT REFERENCES ranking_categories(id);
UPDATE open_games g SET category_id = c.id FROM ranking_categories c WHERE c.code = g.format::text;
ALTER TABLE open_games ALTER COLUMN category_id SET NOT NULL;
ALTER TABLE open_games DROP COLUMN format;

DROP TYPE match_format;

-- ---------------------------------------------------------------- trust & accounts
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS gender VARCHAR(10) CHECK (gender IN ('male', 'female'));

ALTER TABLE matches ADD COLUMN IF NOT EXISTS is_flagged  BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE matches ADD COLUMN IF NOT EXISTS flag_reason TEXT;
CREATE INDEX IF NOT EXISTS matches_created_by_idx ON matches (created_by);
CREATE INDEX IF NOT EXISTS matches_flagged_idx    ON matches (is_flagged) WHERE is_flagged;

ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancelled_by INT REFERENCES users(id);
