-- Kitaab D1 schema (Cloudflare D1 / SQLite)
-- Applied with: wrangler d1 execute kitaab-db --file=db/schema.sql

CREATE TABLE IF NOT EXISTS members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  joined INTEGER,
  library TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS books (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT DEFAULT '',
  added_by TEXT,
  at INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS months (
  id TEXT PRIMARY KEY,          -- 'YYYY-MM'
  title TEXT,
  author TEXT,
  book_id TEXT,
  host TEXT,
  when_ts TEXT,
  place TEXT,
  drawn_at INTEGER
);

CREATE TABLE IF NOT EXISTS rsvps (
  id TEXT PRIMARY KEY,          -- '{month}_{uid}'
  month TEXT NOT NULL,
  uid TEXT NOT NULL,
  status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS votes (
  id TEXT PRIMARY KEY,          -- '{month}_{kind}_{uid}'
  month TEXT NOT NULL,
  uid TEXT NOT NULL,
  kind TEXT NOT NULL,
  choices TEXT,                 -- JSON array for topic votes
  choice TEXT                   -- single value for date votes
);

CREATE TABLE IF NOT EXISTS dishes (
  id TEXT PRIMARY KEY,          -- '{month}_{uid}'
  month TEXT NOT NULL,
  uid TEXT NOT NULL,
  text TEXT DEFAULT ''
);
