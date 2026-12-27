-- Auth (task A4): logout must make a token useless before it expires.
-- Each JWT has a unique id (jti). Logging out stores that id here, and both the Node and the PHP
-- API refuse any token whose id is in this table. Rows can be deleted once the token has expired.

CREATE TABLE revoked_tokens (
  jti        UUID        PRIMARY KEY,
  user_id    INT         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX revoked_tokens_expires_idx ON revoked_tokens (expires_at);
