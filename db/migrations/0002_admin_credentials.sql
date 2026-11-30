-- Stores the rotatable admin password hash outside deployment environment variables.
CREATE TABLE IF NOT EXISTS admin_credentials (
  username text PRIMARY KEY,
  password_hash text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
