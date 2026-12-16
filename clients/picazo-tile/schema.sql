-- Picazo Tile & Stone: lead and usage records. Photos are not stored here; they go to Cleo by email.
CREATE TABLE IF NOT EXISTS designs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,          -- ISO time, UTC
  day TEXT NOT NULL,                 -- YYYY-MM-DD in Texas time, for the per-person daily limit
  month TEXT NOT NULL,               -- YYYY-MM in Texas time, for the monthly cap
  ip TEXT,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,               -- digits only
  picks TEXT NOT NULL,               -- JSON of the finishes chosen
  status TEXT NOT NULL               -- ok | failed | capped
);
CREATE INDEX IF NOT EXISTS designs_day ON designs (day, phone);
CREATE INDEX IF NOT EXISTS designs_day_ip ON designs (day, ip);
CREATE INDEX IF NOT EXISTS designs_month ON designs (month, status);

CREATE TABLE IF NOT EXISTS estimates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  ip TEXT,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  message TEXT,
  photos INTEGER NOT NULL DEFAULT 0
);

-- Reviews: Cleo texts a one-time link; nothing shows until he approves it.
CREATE TABLE IF NOT EXISTS review_invites (
  token TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  created_at TEXT NOT NULL,
  used_at TEXT
);
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  invite_token TEXT NOT NULL,
  created_at TEXT NOT NULL,
  name TEXT NOT NULL,
  city TEXT,
  rating INTEGER NOT NULL,
  body TEXT NOT NULL,
  photos TEXT NOT NULL DEFAULT '[]',   -- JSON array of R2 keys that passed screening
  flagged INTEGER NOT NULL DEFAULT 0,  -- photos the screening held back
  status TEXT NOT NULL DEFAULT 'pending', -- pending | approved | removed
  decided_at TEXT,
  reason TEXT                          -- why it was removed (spam, profanity, unrelated)
);
CREATE INDEX IF NOT EXISTS reviews_status ON reviews (status, created_at);
