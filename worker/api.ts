/**
 * Lightweight Single-Worker D1 Backend API for DreamStar Studio Portal
 * Routes under `/api/*` share the SAME Cloudflare Worker as the portal & R2 game gateway:
 *   - GET  /api/stats
 *   - POST /api/stats/:gameId/play
 *   - POST /api/stats/:gameId/like
 *   - GET  /api/saves/:gameId?player=<id>
 *   - PUT  /api/saves/:gameId
 *   - GET  /api/leaderboard/:gameId
 *   - POST /api/leaderboard/:gameId
 */

export interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<{ success: boolean; meta?: { changes?: number } }>;
}

export interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike;
  batch<T = unknown>(statements: D1PreparedStatementLike[]): Promise<T[]>;
}

const VALID_GAME_ID = /^[a-z0-9][a-z0-9-]{0,62}$/;
const VALID_PLAYER_ID = /^[a-zA-Z0-9_-]{4,48}$/;
const MAX_SAVE_PAYLOAD_BYTES = 64 * 1024;

let schemaReadyForDb: WeakSet<object> = new WeakSet();

async function ensureSchema(db: D1DatabaseLike): Promise<void> {
  if (schemaReadyForDb.has(db)) return;
  await db.batch([
    db.prepare(
      `CREATE TABLE IF NOT EXISTS game_stats (
        game_id TEXT PRIMARY KEY,
        plays INTEGER NOT NULL DEFAULT 0,
        likes INTEGER NOT NULL DEFAULT 0,
        updated_at INTEGER NOT NULL DEFAULT (unixepoch())
      )`,
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS cloud_saves (
        game_id TEXT NOT NULL,
        player_id TEXT NOT NULL,
        version INTEGER NOT NULL DEFAULT 1,
        payload TEXT NOT NULL,
        updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
        PRIMARY KEY (game_id, player_id)
      )`,
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS leaderboards (
        game_id TEXT NOT NULL,
        player_id TEXT NOT NULL,
        nickname TEXT NOT NULL,
        score INTEGER NOT NULL,
        meta TEXT,
        updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
        PRIMARY KEY (game_id, player_id)
      )`,
    ),
    db.prepare(
      `CREATE INDEX IF NOT EXISTS idx_leaderboards_rank ON leaderboards (game_id, score DESC, updated_at ASC)`,
    ),
  ]);
  schemaReadyForDb.add(db);
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET, POST, PUT, OPTIONS',
      'access-control-allow-headers': 'content-type',
    },
  });
}

async function parseJsonBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const raw = await request.text();
    if (!raw) return {};
    if (raw.length > MAX_SAVE_PAYLOAD_BYTES + 2048) return null;
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export async function handleApiRequest(
  request: Request,
  db: D1DatabaseLike | undefined,
): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'access-control-allow-origin': '*',
        'access-control-allow-methods': 'GET, POST, PUT, OPTIONS',
        'access-control-allow-headers': 'content-type',
      },
    });
  }

  const url = new URL(request.url);
  const pathname = url.pathname.replace(/\/+$/, '');

  // GET /api/stats
  if (pathname === '/api/stats' && request.method === 'GET') {
    if (!db) {
      return jsonResponse({ mode: 'fallback', stats: {} });
    }
    await ensureSchema(db);
    const { results } = await db
      .prepare('SELECT game_id, plays, likes FROM game_stats')
      .all<{ game_id: string; plays: number; likes: number }>();
    const stats: Record<string, { plays: number; likes: number }> = {};
    for (const row of results) {
      stats[row.game_id] = { plays: Number(row.plays) || 0, likes: Number(row.likes) || 0 };
    }
    return jsonResponse({ mode: 'd1', stats });
  }

  // POST /api/stats/:gameId/(play|like)
  const statMatch = /^\/api\/stats\/([a-z0-9-]+)\/(play|like)$/.exec(pathname);
  if (statMatch && request.method === 'POST') {
    const gameId = statMatch[1]!;
    const action = statMatch[2]!;
    if (!VALID_GAME_ID.test(gameId)) {
      return jsonResponse({ error: 'invalid_game_id' }, 400);
    }
    if (!db) {
      return jsonResponse({ ok: true, mode: 'fallback', gameId, plays: 0, likes: 0 });
    }
    await ensureSchema(db);
    if (action === 'play') {
      await db
        .prepare(
          `INSERT INTO game_stats (game_id, plays, likes, updated_at)
           VALUES (?1, 1, 0, unixepoch())
           ON CONFLICT(game_id) DO UPDATE SET plays = plays + 1, updated_at = unixepoch()`,
        )
        .bind(gameId)
        .run();
    } else {
      const body = await parseJsonBody(request);
      const delta = body?.delta === -1 ? -1 : 1;
      await db
        .prepare(
          `INSERT INTO game_stats (game_id, plays, likes, updated_at)
           VALUES (?1, 0, MAX(0, ?2), unixepoch())
           ON CONFLICT(game_id) DO UPDATE SET likes = MAX(0, likes + ?2), updated_at = unixepoch()`,
        )
        .bind(gameId, delta)
        .run();
    }
    const row = await db
      .prepare('SELECT plays, likes FROM game_stats WHERE game_id = ?1')
      .bind(gameId)
      .first<{ plays: number; likes: number }>();
    return jsonResponse({
      ok: true,
      mode: 'd1',
      gameId,
      plays: Number(row?.plays) || 0,
      likes: Number(row?.likes) || 0,
    });
  }

  // GET / PUT /api/saves/:gameId
  const saveMatch = /^\/api\/saves\/([a-z0-9-]+)$/.exec(pathname);
  if (saveMatch) {
    const gameId = saveMatch[1]!;
    if (!VALID_GAME_ID.test(gameId)) {
      return jsonResponse({ error: 'invalid_game_id' }, 400);
    }
    if (!db) {
      return jsonResponse({
        ok: false,
        mode: 'fallback',
        error: 'd1_not_bound',
        message: 'Cloudflare D1 binding (DB) is not attached yet; using local browser saves.',
      });
    }
    await ensureSchema(db);

    if (request.method === 'GET') {
      const playerId = url.searchParams.get('player') ?? '';
      if (!VALID_PLAYER_ID.test(playerId)) {
        return jsonResponse({ error: 'invalid_player_id' }, 400);
      }
      const row = await db
        .prepare(
          'SELECT version, payload, updated_at FROM cloud_saves WHERE game_id = ?1 AND player_id = ?2',
        )
        .bind(gameId, playerId)
        .first<{ version: number; payload: string; updated_at: number }>();
      if (!row) {
        return jsonResponse({ mode: 'd1', exists: false, version: 0, payload: null });
      }
      return jsonResponse({
        mode: 'd1',
        exists: true,
        version: Number(row.version) || 1,
        updatedAt: Number(row.updated_at) || 0,
        payload: row.payload,
      });
    }

    if (request.method === 'PUT') {
      const body = await parseJsonBody(request);
      if (!body) {
        return jsonResponse({ error: 'invalid_json_or_too_large' }, 400);
      }
      const playerId = typeof body.player === 'string' ? body.player : '';
      if (!VALID_PLAYER_ID.test(playerId)) {
        return jsonResponse({ error: 'invalid_player_id' }, 400);
      }
      const payloadStr =
        typeof body.payload === 'string' ? body.payload : JSON.stringify(body.payload ?? {});
      if (payloadStr.length > MAX_SAVE_PAYLOAD_BYTES) {
        return jsonResponse({ error: 'payload_too_large' }, 413);
      }
      const expectedVersion =
        typeof body.expectedVersion === 'number' && body.expectedVersion >= 0
          ? Math.floor(body.expectedVersion)
          : 0;

      const existing = await db
        .prepare('SELECT version FROM cloud_saves WHERE game_id = ?1 AND player_id = ?2')
        .bind(gameId, playerId)
        .first<{ version: number }>();

      const currentVersion = Number(existing?.version) || 0;
      if (expectedVersion !== currentVersion) {
        return jsonResponse(
          {
            error: 'version_conflict',
            currentVersion,
          },
          409,
        );
      }

      const nextVersion = currentVersion + 1;
      await db
        .prepare(
          `INSERT INTO cloud_saves (game_id, player_id, version, payload, updated_at)
           VALUES (?1, ?2, ?3, ?4, unixepoch())
           ON CONFLICT(game_id, player_id) DO UPDATE SET
             version = excluded.version,
             payload = excluded.payload,
             updated_at = unixepoch()`,
        )
        .bind(gameId, playerId, nextVersion, payloadStr)
        .run();

      return jsonResponse({ ok: true, mode: 'd1', gameId, player: playerId, version: nextVersion });
    }
  }

  // GET / POST /api/leaderboard/:gameId
  const lbMatch = /^\/api\/leaderboard\/([a-z0-9-]+)$/.exec(pathname);
  if (lbMatch) {
    const gameId = lbMatch[1]!;
    if (!VALID_GAME_ID.test(gameId)) {
      return jsonResponse({ error: 'invalid_game_id' }, 400);
    }
    if (!db) {
      return jsonResponse({ mode: 'fallback', gameId, entries: [] });
    }
    await ensureSchema(db);

    if (request.method === 'GET') {
      const limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit')) || 20));
      const { results } = await db
        .prepare(
          `SELECT player_id, nickname, score, updated_at
           FROM leaderboards
           WHERE game_id = ?1
           ORDER BY score DESC, updated_at ASC
           LIMIT ?2`,
        )
        .bind(gameId, limit)
        .all<{ player_id: string; nickname: string; score: number; updated_at: number }>();
      return jsonResponse({ mode: 'd1', gameId, entries: results });
    }

    if (request.method === 'POST') {
      const body = await parseJsonBody(request);
      const playerId = typeof body?.player === 'string' ? body.player : '';
      const nickname =
        typeof body?.nickname === 'string' ? body.nickname.trim().slice(0, 24) : '';
      const score = typeof body?.score === 'number' && Number.isFinite(body.score) ? Math.floor(body.score) : -1;
      if (!VALID_PLAYER_ID.test(playerId) || !nickname || score < 0) {
        return jsonResponse({ error: 'invalid_leaderboard_payload' }, 400);
      }
      await db
        .prepare(
          `INSERT INTO leaderboards (game_id, player_id, nickname, score, updated_at)
           VALUES (?1, ?2, ?3, ?4, unixepoch())
           ON CONFLICT(game_id, player_id) DO UPDATE SET
             nickname = excluded.nickname,
             score = MAX(leaderboards.score, excluded.score),
             updated_at = unixepoch()`,
        )
        .bind(gameId, playerId, nickname, score)
        .run();
      return jsonResponse({ ok: true, mode: 'd1', gameId, player: playerId, score });
    }
  }

  return jsonResponse({ error: 'api_route_not_found' }, 404);
}
