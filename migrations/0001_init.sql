-- Quintanorte Cervecería — initial schema (Cloudflare D1 / SQLite)

CREATE TABLE IF NOT EXISTS club_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  municipality TEXT NOT NULL,
  birthdate TEXT NOT NULL,            -- YYYY-MM-DD, validated 18+
  source TEXT NOT NULL DEFAULT 'web', -- ?src= (event QR, instagram, ...)
  consent_at TEXT NOT NULL,           -- Ley 1581: when the data authorization was given
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS b2b_leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  business_name TEXT NOT NULL,
  business_type TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  email TEXT,
  municipality TEXT NOT NULL,
  message TEXT,
  source TEXT NOT NULL DEFAULT 'web',
  consent_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS maquila_leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  email TEXT NOT NULL,
  volume_liters REAL NOT NULL,
  format TEXT NOT NULL,
  message TEXT,
  source TEXT NOT NULL DEFAULT 'web',
  consent_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Orders (phase 2: Wompi checkout)
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,
  items_json TEXT NOT NULL,
  total_cents INTEGER NOT NULL,
  zone TEXT NOT NULL,
  address TEXT NOT NULL,
  customer TEXT NOT NULL,             -- JSON: name, document, whatsapp, email
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'declined', 'voided', 'error')),
  wompi_transaction_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_club_source ON club_members(source);
CREATE INDEX IF NOT EXISTS idx_b2b_created ON b2b_leads(created_at);
CREATE INDEX IF NOT EXISTS idx_maquila_created ON maquila_leads(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
