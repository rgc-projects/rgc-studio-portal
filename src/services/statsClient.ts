export interface GameStatItem {
  plays: number;
  likes: number;
}

export type StatsBackendMode = 'd1' | 'fallback';

const LOCAL_STATS_KEY = 'dreamstar_local_stats_v1';
const LOCAL_LIKED_KEY = 'dreamstar_liked_games_v1';
const SYNC_PLAYER_KEY = 'dreamstar_cloud_player_id_v1';

export function readLocalStats(): Record<string, GameStatItem> {
  try {
    const raw = window.localStorage.getItem(LOCAL_STATS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, GameStatItem>) : {};
  } catch {
    return {};
  }
}

function writeLocalStats(map: Record<string, GameStatItem>): void {
  try {
    window.localStorage.setItem(LOCAL_STATS_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function readLikedSet(): Set<string> {
  try {
    const raw = window.localStorage.getItem(LOCAL_LIKED_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as unknown;
    return Array.isArray(arr) ? new Set(arr.filter((v): v is string => typeof v === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

export function writeLikedSet(liked: Set<string>): void {
  try {
    window.localStorage.setItem(LOCAL_LIKED_KEY, JSON.stringify(Array.from(liked)));
  } catch {
    // ignore
  }
}

export function getOrCreateCloudPlayerId(): string {
  try {
    const existing = window.localStorage.getItem(SYNC_PLAYER_KEY);
    if (existing && /^[a-zA-Z0-9_-]{4,48}$/.test(existing)) return existing;
    const generated = `ds_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(SYNC_PLAYER_KEY, generated);
    return generated;
  } catch {
    return 'ds_guest01';
  }
}

export function setCloudPlayerId(playerId: string): boolean {
  const clean = playerId.trim();
  if (!/^[a-zA-Z0-9_-]{4,48}$/.test(clean)) return false;
  try {
    window.localStorage.setItem(SYNC_PLAYER_KEY, clean);
  } catch {
    // ignore
  }
  return true;
}

export async function fetchAllStats(): Promise<{
  mode: StatsBackendMode;
  stats: Record<string, GameStatItem>;
}> {
  const local = readLocalStats();
  try {
    const res = await fetch('/api/stats', { method: 'GET' });
    if (!res.ok) return { mode: 'fallback', stats: local };
    const data = (await res.json()) as {
      mode?: StatsBackendMode;
      stats?: Record<string, GameStatItem>;
    };
    if (data.mode === 'd1' && data.stats) {
      return { mode: 'd1', stats: data.stats };
    }
    return { mode: 'fallback', stats: local };
  } catch {
    return { mode: 'fallback', stats: local };
  }
}

export async function recordGamePlay(
  gameId: string,
  currentMap: Record<string, GameStatItem>,
): Promise<{ mode: StatsBackendMode; item: GameStatItem }> {
  const prev = currentMap[gameId] ?? { plays: 0, likes: 0 };
  const optimistic: GameStatItem = { plays: prev.plays + 1, likes: prev.likes };
  const nextLocal = { ...readLocalStats(), [gameId]: optimistic };
  writeLocalStats(nextLocal);

  try {
    const res = await fetch(`/api/stats/${encodeURIComponent(gameId)}/play`, { method: 'POST' });
    if (res.ok) {
      const data = (await res.json()) as { mode?: StatsBackendMode; plays?: number; likes?: number };
      if (data.mode === 'd1') {
        return {
          mode: 'd1',
          item: { plays: Number(data.plays) || optimistic.plays, likes: Number(data.likes) || optimistic.likes },
        };
      }
    }
  } catch {
    // fallback already saved locally
  }
  return { mode: 'fallback', item: optimistic };
}

export async function toggleGameLike(
  gameId: string,
  delta: 1 | -1,
  currentMap: Record<string, GameStatItem>,
): Promise<{ mode: StatsBackendMode; item: GameStatItem }> {
  const prev = currentMap[gameId] ?? { plays: 0, likes: 0 };
  const optimistic: GameStatItem = { plays: prev.plays, likes: Math.max(0, prev.likes + delta) };
  const nextLocal = { ...readLocalStats(), [gameId]: optimistic };
  writeLocalStats(nextLocal);

  try {
    const res = await fetch(`/api/stats/${encodeURIComponent(gameId)}/like`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ delta }),
    });
    if (res.ok) {
      const data = (await res.json()) as { mode?: StatsBackendMode; plays?: number; likes?: number };
      if (data.mode === 'd1') {
        return {
          mode: 'd1',
          item: { plays: Number(data.plays) || optimistic.plays, likes: Number(data.likes) || optimistic.likes },
        };
      }
    }
  } catch {
    // fallback already saved locally
  }
  return { mode: 'fallback', item: optimistic };
}

export async function syncCloudSave(
  gameId: string,
  playerId: string,
  action: 'upload' | 'download',
): Promise<{ ok: boolean; mode: StatsBackendMode; message: string; version?: number }> {
  try {
    if (action === 'download') {
      const res = await fetch(
        `/api/saves/${encodeURIComponent(gameId)}?player=${encodeURIComponent(playerId)}`,
      );
      const data = (await res.json()) as {
        mode?: StatsBackendMode;
        exists?: boolean;
        version?: number;
        payload?: string | null;
      };
      if (data.mode !== 'd1') {
        return { ok: false, mode: 'fallback', message: 'd1_not_bound' };
      }
      if (!data.exists || !data.payload) {
        return { ok: false, mode: 'd1', message: 'no_cloud_save' };
      }
      // Restore snapshot into localStorage namespace for same-origin games
      const snapshot = JSON.parse(data.payload) as Record<string, string>;
      for (const [k, v] of Object.entries(snapshot)) {
        if (typeof v === 'string') window.localStorage.setItem(k, v);
      }
      return { ok: true, mode: 'd1', version: data.version ?? 1, message: 'downloaded' };
    }

    // Collect localStorage entries relevant to this game (or general save entries)
    const snapshot: Record<string, string> = {};
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key || key.startsWith('dreamstar_')) continue;
      const val = window.localStorage.getItem(key);
      if (val !== null && val.length < 32768) {
        snapshot[key] = val;
      }
    }

    // Read current cloud version first for optimistic locking
    const headRes = await fetch(
      `/api/saves/${encodeURIComponent(gameId)}?player=${encodeURIComponent(playerId)}`,
    );
    const headData = (await headRes.json()) as { mode?: StatsBackendMode; version?: number };
    if (headData.mode !== 'd1') {
      return { ok: false, mode: 'fallback', message: 'd1_not_bound' };
    }

    const putRes = await fetch(`/api/saves/${encodeURIComponent(gameId)}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        player: playerId,
        expectedVersion: Number(headData.version) || 0,
        payload: JSON.stringify(snapshot),
      }),
    });
    const putData = (await putRes.json()) as { ok?: boolean; version?: number; error?: string };
    if (!putRes.ok || !putData.ok) {
      return { ok: false, mode: 'd1', message: putData.error ?? 'upload_failed' };
    }
    return { ok: true, mode: 'd1', version: putData.version ?? 1, message: 'uploaded' };
  } catch {
    return { ok: false, mode: 'fallback', message: 'network_error' };
  }
}
