CREATE TABLE IF NOT EXISTS festival (
  season text PRIMARY KEY, settings jsonb NOT NULL, version integer NOT NULL DEFAULT 1
);
ALTER TABLE festival ADD COLUMN IF NOT EXISTS payment_qr bytea, ADD COLUMN IF NOT EXISTS qr_id uuid;
CREATE TABLE IF NOT EXISTS staff (
  season text REFERENCES festival, email text NOT NULL, dept text NOT NULL,
  PRIMARY KEY(season,email,dept)
);
CREATE TABLE IF NOT EXISTS jersey_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), season text NOT NULL REFERENCES festival,
  email text NOT NULL, roll_key text NOT NULL, details jsonb NOT NULL,
  price integer NOT NULL CHECK (price>0), status text NOT NULL DEFAULT 'Awaiting payment',
  reference text, note text NOT NULL DEFAULT '', token text NOT NULL UNIQUE,
  created timestamptz NOT NULL DEFAULT now(), verified timestamptz, collected timestamptz,
  version integer NOT NULL DEFAULT 1,
  CHECK (CASE WHEN details->>'dept'='fy' THEN details->>'year'='FE' ELSE details->>'year' IN ('SE','TE','BE') END IS TRUE),
  UNIQUE(season,email), UNIQUE(season,roll_key)
);
CREATE UNIQUE INDEX IF NOT EXISTS active_payment ON jersey_orders(reference)
  WHERE status <> 'Correction needed';
CREATE TABLE IF NOT EXISTS players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),season text NOT NULL REFERENCES festival,
  email text NOT NULL, roll_key text NOT NULL, details jsonb NOT NULL,
  created timestamptz NOT NULL DEFAULT now(),version integer NOT NULL DEFAULT 1,
  CHECK (CASE WHEN details->>'dept'='fy' THEN details->>'year'='FE' ELSE details->>'year' IN ('SE','TE','BE') END IS TRUE),
  UNIQUE(season,email), UNIQUE(season,roll_key), UNIQUE(season,id)
);
CREATE TABLE IF NOT EXISTS teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), season text NOT NULL REFERENCES festival,
  dept text NOT NULL,sport text NOT NULL,gender text NOT NULL,format text NOT NULL,name text NOT NULL,
  status text NOT NULL DEFAULT 'Draft', created timestamptz NOT NULL DEFAULT now(),
  version integer NOT NULL DEFAULT 1, UNIQUE(season,id,sport,format)
);
CREATE UNIQUE INDEX IF NOT EXISTS team_names ON teams(season,dept,sport,gender,format,lower(name));
CREATE TABLE IF NOT EXISTS members (
  season text NOT NULL,team_id uuid NOT NULL, player_id uuid NOT NULL, role text NOT NULL,
  sport text NOT NULL,format text NOT NULL,position integer NOT NULL,
  FOREIGN KEY(season,team_id,sport,format) REFERENCES teams(season,id,sport,format) ON DELETE CASCADE,
  FOREIGN KEY(season,player_id) REFERENCES players(season,id),
  PRIMARY KEY(season,player_id,sport,format)
);
CREATE TABLE IF NOT EXISTS activity (
  id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,season text NOT NULL REFERENCES festival,
  actor text NOT NULL,action text NOT NULL,detail text NOT NULL,created timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS activity_season ON activity(season,id DESC);
CREATE INDEX IF NOT EXISTS roster_team ON members(team_id);
