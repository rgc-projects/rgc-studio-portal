-- DreamStar Studio (逐梦星空工作室) — Cloudflare D1 Schema
-- Attach a D1 database with binding name `DB` to the existing `rgc-studio-portal` Worker.
-- Note: worker/api.ts also auto-runs these CREATE TABLE IF NOT EXISTS statements on first request.

CREATE TABLE IF NOT EXISTS game_stats (
  game_id TEXT PRIMARY KEY,
  plays INTEGER NOT NULL DEFAULT 0,
  likes INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS cloud_saves (
  game_id TEXT NOT NULL,
  player_id TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  payload TEXT NOT NULL,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (game_id, player_id)
);

CREATE TABLE IF NOT EXISTS leaderboards (
  game_id TEXT NOT NULL,
  player_id TEXT NOT NULL,
  nickname TEXT NOT NULL,
  score INTEGER NOT NULL,
  meta TEXT,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (game_id, player_id)
);

CREATE INDEX IF NOT EXISTS idx_leaderboards_rank
  ON leaderboards (game_id, score DESC, updated_at ASC);
