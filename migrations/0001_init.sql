-- Notify-me signups.
--
-- Lowercased email is unique, so re-submitting the same address is a no-op
-- rather than a duplicate row. `ip_hash` is a truncated SHA-256 of the client IP
-- and exists only to rate limit; it is never reversible to an address.

CREATE TABLE IF NOT EXISTS subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'web',
  ip_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE UNIQUE INDEX IF NOT EXISTS subscribers_email_unique
  ON subscribers (email);

CREATE INDEX IF NOT EXISTS subscribers_ip_recent
  ON subscribers (ip_hash, created_at);
