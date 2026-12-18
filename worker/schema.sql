CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  idea TEXT NOT NULL,
  status TEXT NOT NULL,
  phase_index INTEGER NOT NULL DEFAULT 0,
  deploy_url TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
