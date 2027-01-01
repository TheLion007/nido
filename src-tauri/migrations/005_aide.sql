-- Étape 4 : ressenti noté au jardin zen, journal intime chiffré.
CREATE TABLE IF NOT EXISTS feeling (
  id TEXT PRIMARY KEY,
  day TEXT NOT NULL,
  value INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);
-- Le texte n'est jamais écrit en clair : seulement iv + données chiffrées.
CREATE TABLE IF NOT EXISTS journal_entry (
  id TEXT PRIMARY KEY,
  iv TEXT NOT NULL,
  data TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);
