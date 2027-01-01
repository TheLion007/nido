-- Étape 3 : le jardin. Une tâche faite compte une fois pour toutes : le jardin ne régresse jamais.
CREATE TABLE IF NOT EXISTS garden_credit (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);
INSERT OR IGNORE INTO garden_credit (id, created_at, updated_at)
  SELECT id, done_at, done_at FROM task WHERE done_at IS NOT NULL;
CREATE TABLE IF NOT EXISTS garden_item (
  id TEXT PRIMARY KEY,
  decor TEXT NOT NULL,
  object TEXT NOT NULL,
  slot INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);
