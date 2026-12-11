import { describe, expect, it } from 'vitest';
import {
  handlePortalRequest,
  inferContentType,
  parseGameRoute,
  resolveCacheControl,
  type PortalWorkerEnv,
  type R2BucketLike,
  type R2ObjectBodyLike,
} from '../worker/router';

function createMockEnv(files: Record<string, { body: string; etag?: string }>): PortalWorkerEnv {
  const bucket: R2BucketLike = {
    get: async (key: string): Promise<R2ObjectBodyLike | null> => {
      const entry = files[key];
      if (!entry) return null;
      return {
        body: entry.body,
        httpEtag: entry.etag ?? '"etag-1"',
      };
    },
  };
  return {
    PORTAL_DOMAIN: 'gcrdev.top',
    GAMES_BUCKET: bucket,
    ASSETS: {
      fetch: async (req: Request | string) => {
        const u = new URL(typeof req === 'string' ? req : req.url);
        return new Response(`PORTAL_ASSET:${u.pathname}`, { status: 200 });
      },
    },
  };
}

describe('Single-Worker R2 Dual-Router', () => {
  it('routes apex & www domains to studio portal assets (including SPA routes)', async () => {
    const env = createMockEnv({});
    const homeRes = await handlePortalRequest(new Request('https://gcrdev.top/'), env);
    expect(homeRes.status).toBe(200);
    expect(await homeRes.text()).toBe('PORTAL_ASSET:/');

    const privacyRes = await handlePortalRequest(new Request('https://www.gcrdev.top/privacy'), env);
    expect(privacyRes.status).toBe(200);
    expect(await privacyRes.text()).toBe('PORTAL_ASSET:/');

    const gamesPortalRes = await handlePortalRequest(new Request('https://games.gcrdev.top/'), env);
    expect(gamesPortalRes.status).toBe(200);
    expect(await gamesPortalRes.text()).toBe('PORTAL_ASSET:/');

    const playPageRes = await handlePortalRequest(
      new Request('https://games.gcrdev.top/play/cat-blade-brawl'),
      env,
    );
    expect(playPageRes.status).toBe(200);
    expect(await playPageRes.text()).toBe('PORTAL_ASSET:/');

    const pressRes = await handlePortalRequest(new Request('https://games.gcrdev.top/press'), env);
    expect(pressRes.status).toBe(200);
    expect(await pressRes.text()).toBe('PORTAL_ASSET:/');

    const coverRes = await handlePortalRequest(
      new Request('https://gcrdev.top/covers/cat-blade-brawl.jpg'),
      env,
    );
    expect(await coverRes.text()).toBe('PORTAL_ASSET:/covers/cat-blade-brawl.jpg');
  });

  it('routes wildcard game subdomains (<gameId>.gcrdev.top) directly to R2 with tiered caching & ETag 304', async () => {
    const env = createMockEnv({
      'games/cat-blade-brawl/index.html': { body: '<html>CBB</html>', etag: '"v150"' },
      'games/cat-blade-brawl/assets/index-Ab12Cd34.js': { body: 'console.log(1)', etag: '"js1"' },
    });

    const htmlRes = await handlePortalRequest(new Request('https://cat-blade-brawl.gcrdev.top/'), env);
    expect(htmlRes.status).toBe(200);
    expect(htmlRes.headers.get('Content-Type')).toContain('text/html');
    expect(htmlRes.headers.get('Cache-Control')).toContain('max-age=60');
    expect(htmlRes.headers.get('X-RGC-Game')).toBe('cat-blade-brawl');
    expect(await htmlRes.text()).toBe('<html>CBB</html>');

    const jsRes = await handlePortalRequest(
      new Request('https://cat-blade-brawl.gcrdev.top/assets/index-Ab12Cd34.js'),
      env,
    );
    expect(jsRes.status).toBe(200);
    expect(jsRes.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');

    const notMod = await handlePortalRequest(
      new Request('https://cat-blade-brawl.gcrdev.top/', { headers: { 'If-None-Match': '"v150"' } }),
      env,
    );
    expect(notMod.status).toBe(304);
  });

  it('routes /games/<gameId> subpath with 301 trailing-slash redirect and serves R2 files', async () => {
    const env = createMockEnv({
      'games/taba-squishy-lab/index.html': { body: '<html>TABA</html>' },
    });

    const redirectRes = await handlePortalRequest(
      new Request('https://gcrdev.top/games/taba-squishy-lab'),
      env,
    );
    expect(redirectRes.status).toBe(301);
    expect(redirectRes.headers.get('Location')).toBe('https://gcrdev.top/games/taba-squishy-lab/');

    const okRes = await handlePortalRequest(
      new Request('https://gcrdev.top/games/taba-squishy-lab/'),
      env,
    );
    expect(okRes.status).toBe(200);
    expect(await okRes.text()).toBe('<html>TABA</html>');
  });

  it('blocks path traversal attempts and handles unknown games gracefully with 404', async () => {
    const env = createMockEnv({});
    const badRes = await handlePortalRequest(
      new Request('https://cat-blade-brawl.gcrdev.top/%252e%252e/secret.json'),
      env,
    );
    expect(badRes.status).toBe(400);

    const missingRes = await handlePortalRequest(new Request('https://unknown-game.gcrdev.top/'), env);
    expect(missingRes.status).toBe(404);
    expect(await missingRes.text()).toContain('未找到游戏资源');
  });

  it('infers MIME types, cache policies, and route parsing accurately', () => {
    expect(inferContentType('games/a/assets/car.glb')).toBe('model/gltf-binary');
    expect(inferContentType('games/a/audio/bgm.mp3')).toBe('audio/mpeg');
    expect(resolveCacheControl('index.html')).toContain('max-age=60');
    expect(resolveCacheControl('assets/app-12345678.js')).toContain('immutable');
    expect(parseGameRoute(new URL('https://www.gcrdev.top/'), 'gcrdev.top')).toBeNull();
  });
});
