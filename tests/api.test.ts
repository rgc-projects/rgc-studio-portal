import { describe, expect, it } from 'vitest';
import type { D1DatabaseLike, D1PreparedStatementLike } from '../worker/api';
import { handlePortalRequest } from '../worker/router';

function createMockD1(): D1DatabaseLike {
  const stats = new Map<string, { plays: number; likes: number }>();
  const saves = new Map<string, { version: number; payload: string; updated_at: number }>();
  const lb = new Map<string, { game_id: string; player_id: string; nickname: string; score: number; updated_at: number }>();

  const makeStmt = (sql: string, bound: unknown[] = []): D1PreparedStatementLike => ({
    bind(...values: unknown[]) {
      return makeStmt(sql, values);
    },
    async first<T>() {
      if (sql.includes('SELECT plays, likes FROM game_stats')) {
        const row = stats.get(String(bound[0]));
        return (row ?? null) as T | null;
      }
      if (sql.includes('SELECT version, payload, updated_at FROM cloud_saves')) {
        const key = `${bound[0]}::${bound[1]}`;
        return ((saves.get(key) ?? null) as unknown) as T | null;
      }
      if (sql.includes('SELECT version FROM cloud_saves')) {
        const key = `${bound[0]}::${bound[1]}`;
        const row = saves.get(key);
        return ((row ? { version: row.version } : null) as unknown) as T | null;
      }
      return null;
    },
    async all<T>() {
      if (sql.includes('SELECT game_id, plays, likes FROM game_stats')) {
        const results = Array.from(stats.entries()).map(([game_id, v]) => ({
          game_id,
          plays: v.plays,
          likes: v.likes,
        }));
        return { results: results as unknown as T[] };
      }
      if (sql.includes('FROM leaderboards')) {
        const gameId = String(bound[0]);
        const limit = Number(bound[1]) || 20;
        const results = Array.from(lb.values())
          .filter((r) => r.game_id === gameId)
          .sort((a, b) => b.score - a.score)
          .slice(0, limit);
        return { results: results as unknown as T[] };
      }
      return { results: [] };
    },
    async run() {
      if (sql.includes('INSERT INTO game_stats') && sql.includes('plays = plays + 1')) {
        const id = String(bound[0]);
        const cur = stats.get(id) ?? { plays: 0, likes: 0 };
        stats.set(id, { ...cur, plays: cur.plays + 1 });
      } else if (sql.includes('INSERT INTO game_stats') && sql.includes('likes')) {
        const id = String(bound[0]);
        const delta = Number(bound[1]) || 1;
        const cur = stats.get(id) ?? { plays: 0, likes: 0 };
        stats.set(id, { ...cur, likes: Math.max(0, cur.likes + delta) });
      } else if (sql.includes('INSERT INTO cloud_saves')) {
        const key = `${bound[0]}::${bound[1]}`;
        saves.set(key, {
          version: Number(bound[2]),
          payload: String(bound[3]),
          updated_at: Math.floor(Date.now() / 1000),
        });
      } else if (sql.includes('INSERT INTO leaderboards')) {
        const key = `${bound[0]}::${bound[1]}`;
        const prev = lb.get(key);
        const nextScore = Number(bound[3]);
        lb.set(key, {
          game_id: String(bound[0]),
          player_id: String(bound[1]),
          nickname: String(bound[2]),
          score: prev ? Math.max(prev.score, nextScore) : nextScore,
          updated_at: Math.floor(Date.now() / 1000),
        });
      }
      return { success: true };
    },
  });

  return {
    prepare: (q) => makeStmt(q),
    async batch(stmts) {
      for (const s of stmts) await s.run();
      return [];
    },
  };
}

describe('Single-Worker D1 Backend API (/api/*)', () => {
  it('gracefully falls back when D1 binding is not attached yet', async () => {
    const res = await handlePortalRequest(new Request('https://games.gcrdev.top/api/stats'), {});
    expect(res.status).toBe(200);
    const body = (await res.json()) as { mode: string; stats: Record<string, unknown> };
    expect(body.mode).toBe('fallback');
    expect(body.stats).toEqual({});
  });

  it('tracks play counts and like toggles in D1', async () => {
    const db = createMockD1();
    const p1 = await handlePortalRequest(
      new Request('https://games.gcrdev.top/api/stats/cat-blade-brawl/play', { method: 'POST' }),
      { DB: db },
    );
    expect(p1.status).toBe(200);
    expect((await p1.json()) as { plays: number }).toMatchObject({ mode: 'd1', plays: 1, likes: 0 });

    const l1 = await handlePortalRequest(
      new Request('https://games.gcrdev.top/api/stats/cat-blade-brawl/like', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ delta: 1 }),
      }),
      { DB: db },
    );
    expect((await l1.json()) as { likes: number }).toMatchObject({ plays: 1, likes: 1 });

    const all = await handlePortalRequest(new Request('https://games.gcrdev.top/api/stats'), {
      DB: db,
    });
    expect(await all.json()).toEqual({
      mode: 'd1',
      stats: { 'cat-blade-brawl': { plays: 1, likes: 1 } },
    });
  });

  it('enforces optimistic version locking on cross-device cloud saves', async () => {
    const db = createMockD1();

    const save1 = await handlePortalRequest(
      new Request('https://games.gcrdev.top/api/saves/cat-blade-brawl', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ player: 'hero_001', expectedVersion: 0, payload: { level: 5 } }),
      }),
      { DB: db },
    );
    expect(save1.status).toBe(200);
    expect(await save1.json()).toMatchObject({ ok: true, version: 1 });

    // Stale expectedVersion=0 must be rejected with 409 conflict
    const conflict = await handlePortalRequest(
      new Request('https://games.gcrdev.top/api/saves/cat-blade-brawl', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ player: 'hero_001', expectedVersion: 0, payload: { level: 2 } }),
      }),
      { DB: db },
    );
    expect(conflict.status).toBe(409);

    const load = await handlePortalRequest(
      new Request('https://games.gcrdev.top/api/saves/cat-blade-brawl?player=hero_001'),
      { DB: db },
    );
    expect(await load.json()).toMatchObject({ exists: true, version: 1, payload: '{"level":5}' });
  });

  it('supports leaderboard score submission and sorted queries', async () => {
    const db = createMockD1();
    await handlePortalRequest(
      new Request('https://games.gcrdev.top/api/leaderboard/neon-apex', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ player: 'p_alice', nickname: 'Alice', score: 9200 }),
      }),
      { DB: db },
    );
    await handlePortalRequest(
      new Request('https://games.gcrdev.top/api/leaderboard/neon-apex', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ player: 'p_bob', nickname: 'Bob', score: 12500 }),
      }),
      { DB: db },
    );

    const res = await handlePortalRequest(
      new Request('https://games.gcrdev.top/api/leaderboard/neon-apex?limit=5'),
      { DB: db },
    );
    const data = (await res.json()) as { entries: Array<{ nickname: string; score: number }> };
    expect(data.entries.map((e) => e.nickname)).toEqual(['Bob', 'Alice']);
  });
});
