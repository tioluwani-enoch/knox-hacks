-- Registration answers for KnoxHacks 2027.
--
-- One row per lowercased email. A second submission with the same email
-- updates the answers but keeps the row id, so the Google Sheet copy can match
-- on `id` and never makes a duplicate row.
--
-- `tracks` holds a JSON array of track ids. Optional fields are NULL when the
-- student leaves them empty. `status` is the database-side status ('submitted'
-- or 'withdrawn'); organizer status columns (Accepted, Checked In…) live in the
-- Google Sheet only and are never sent from here.
--
-- `sheet_synced_at` is NULL until the row reaches the Google Sheet webhook. The
-- scheduled Worker job retries rows where it is NULL.

CREATE TABLE IF NOT EXISTS registrants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  school TEXT NOT NULL,
  study_level TEXT NOT NULL,
  major TEXT,
  grad_year TEXT,
  first_hackathon TEXT,
  experience TEXT,
  tracks TEXT,
  team_help TEXT,
  accessibility TEXT,
  conduct_agreed INTEGER NOT NULL DEFAULT 0,
  privacy_agreed INTEGER NOT NULL DEFAULT 0,
  photo_consent INTEGER NOT NULL DEFAULT 0,
  source TEXT NOT NULL DEFAULT 'web',
  status TEXT NOT NULL DEFAULT 'submitted',
  ip_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  sheet_synced_at TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS registrants_email_unique
  ON registrants (email);

CREATE INDEX IF NOT EXISTS registrants_ip_recent
  ON registrants (ip_hash, created_at);

CREATE INDEX IF NOT EXISTS registrants_unsynced
  ON registrants (sheet_synced_at);
