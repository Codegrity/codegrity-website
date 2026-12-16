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
