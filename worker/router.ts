import { handleApiRequest, type D1DatabaseLike } from './api';

export interface R2ObjectBodyLike {
  body: ReadableStream | string | Uint8Array | null;
  httpEtag?: string;
  size?: number;
  httpMetadata?: {
    contentType?: string;
    cacheControl?: string;
  };
}

export interface R2BucketLike {
  get(key: string): Promise<R2ObjectBodyLike | null>;
  head?(key: string): Promise<{ httpEtag?: string; size?: number; httpMetadata?: { contentType?: string } } | null>;
}

export interface AssetsFetcherLike {
  fetch(request: Request | string): Promise<Response>;
}

export interface PortalWorkerEnv {
  ASSETS?: AssetsFetcherLike;
  GAMES_BUCKET?: R2BucketLike;
  DB?: D1DatabaseLike;
  PORTAL_DOMAIN?: string;
  STUDIO_NAME?: string;
}

const RESERVED_PORTAL_SUBDOMAINS = new Set(['www', 'studio', 'portal', 'games', 'play', 'hub']);
const GAME_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,62}$/;
const PORTAL_SPA_ROUTES = new Set(['/', '/about', '/privacy', '/support', '/press']);

function isPortalSpaPath(normalizedPath: string): boolean {
  return PORTAL_SPA_ROUTES.has(normalizedPath) || /^\/play\/[a-z0-9][a-z0-9-]{0,62}$/i.test(normalizedPath);
}

const MIME_BY_EXT: Record<string, string> = {
  html: 'text/html; charset=utf-8',
  htm: 'text/html; charset=utf-8',
  js: 'application/javascript; charset=utf-8',
  mjs: 'application/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  json: 'application/json; charset=utf-8',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  ico: 'image/x-icon',
  mp3: 'audio/mpeg',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
  mp4: 'video/mp4',
  webm: 'video/webm',
  glb: 'model/gltf-binary',
  gltf: 'model/gltf+json',
  wasm: 'application/wasm',
  woff2: 'font/woff2',
  woff: 'font/woff',
  txt: 'text/plain; charset=utf-8',
  xml: 'application/xml; charset=utf-8',
};

export function inferContentType(key: string): string {
  const clean = key.split('?')[0] ?? key;
  const dot = clean.lastIndexOf('.');
  if (dot < 0) return 'application/octet-stream';
  const ext = clean.slice(dot + 1).toLowerCase();
  return MIME_BY_EXT[ext] ?? 'application/octet-stream';
}

export function resolveCacheControl(relPath: string): string {
  const lower = relPath.toLowerCase();
  if (lower.endsWith('.html') || lower.endsWith('.htm') || lower.endsWith('manifest.json') || lower.endsWith('registry.json')) {
    return 'public, max-age=60, must-revalidate';
  }
  if (lower.startsWith('assets/') || /-[a-z0-9_-]{8}\.[a-z0-9]+$/i.test(relPath)) {
    return 'public, max-age=31536000, immutable';
  }
  return 'public, max-age=3600';
}

export interface ParsedGameRoute {
  mode: 'subdomain' | 'subpath';
  gameId: string;
  relPath: string;
  needsTrailingSlashRedirect?: boolean;
}

/**
 * Resolves whether an incoming URL targets:
 * 1. A game hosted on wildcard subdomain: `<gameId>.<portalDomain>/*`
 * 2. A game hosted on portal subpath: `<portalDomain>/games/<gameId>/*`
 * 3. Or null (the Studio Official Portal itself).
 */
export function parseGameRoute(url: URL, portalDomain: string): ParsedGameRoute | null {
  const host = url.hostname.toLowerCase();
  const baseDomain = portalDomain.toLowerCase().replace(/^www\./, '');

  // 1. Wildcard subdomain routing: <gameId>.gcrdev.top
  if (host !== baseDomain && host.endsWith(`.${baseDomain}`)) {
    const sub = host.slice(0, -(baseDomain.length + 1));
    if (!RESERVED_PORTAL_SUBDOMAINS.has(sub) && GAME_ID_PATTERN.test(sub)) {
      const trimmed = url.pathname.replace(/^\/+/, '');
      const relPath = trimmed === '' || trimmed.endsWith('/') ? `${trimmed}index.html` : trimmed;
      return { mode: 'subdomain', gameId: sub, relPath };
    }
  }

  // 2. Subpath routing: /games/<gameId> or /games/<gameId>/*
  const match = /^\/games\/([a-z0-9][a-z0-9-]{0,62})(\/.*)?$/i.exec(url.pathname);
  if (match) {
    const gameId = match[1]!.toLowerCase();
    const rest = match[2];
    if (!rest) {
      return { mode: 'subpath', gameId, relPath: 'index.html', needsTrailingSlashRedirect: true };
    }
    const trimmed = rest.replace(/^\/+/, '');
    const relPath = trimmed === '' || trimmed.endsWith('/') ? `${trimmed}index.html` : trimmed;
    return { mode: 'subpath', gameId, relPath };
  }

  return null;
}

function hasPathTraversal(relPath: string, rawUrl?: string): boolean {
  if (rawUrl && /(%2e%2e|%252e%252e|\.\.|%5c|\\|%00)/i.test(rawUrl)) {
    return true;
  }
  let decoded = relPath;
  try {
    decoded = decodeURIComponent(relPath);
    if (decoded.includes('%')) decoded = decodeURIComponent(decoded);
  } catch {
    return true;
  }
  return (
    decoded.includes('\0') ||
    decoded.includes('\\') ||
    decoded.split('/').some((seg) => seg === '..' || seg === '.')
  );
}

function renderNotFoundPage(gameId: string): Response {
  const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>游戏尚未上架 — 逐梦星空工作室</title><style>body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#050814;color:#f1f5f9;font-family:system-ui,sans-serif;text-align:center;padding:24px}a{display:inline-block;margin-top:16px;padding:10px 22px;border-radius:12px;background:linear-gradient(135deg,#0ea5e9,#6366f1);color:#fff;text-decoration:none;font-weight:700}</style></head><body><main><h1>404 · 未找到游戏资源</h1><p>作品 <code>${gameId}</code> 尚未同步至云端 R2 托管或路径不存在。</p><a href="/">返回逐梦星空工作室官网</a></main></body></html>`;
  return new Response(html, {
    status: 404,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

async function serveFromR2(
  request: Request,
  bucket: R2BucketLike,
  gameId: string,
  relPath: string,
): Promise<Response> {
  if (hasPathTraversal(relPath, request.url)) {
    return new Response('Invalid path', { status: 400 });
  }

  const key = `games/${gameId}/${relPath}`;
  const isHead = request.method === 'HEAD';

  const object = await bucket.get(key);
  if (!object) {
    return relPath === 'index.html'
      ? renderNotFoundPage(gameId)
      : new Response('Not Found', { status: 404 });
  }

  const headers = new Headers();
  headers.set('Content-Type', object.httpMetadata?.contentType ?? inferContentType(key));
  headers.set('Cache-Control', object.httpMetadata?.cacheControl ?? resolveCacheControl(relPath));
  headers.set('X-RGC-Game', gameId);
  headers.set('X-Content-Type-Options', 'nosniff');

  if (object.httpEtag) {
    headers.set('ETag', object.httpEtag);
    const inm = request.headers.get('If-None-Match');
    if (inm && inm === object.httpEtag) {
      return new Response(null, { status: 304, headers });
    }
  }

  return new Response(isHead ? null : (object.body as BodyInit | null), {
    status: 200,
    headers,
  });
}

/**
 * Unified Single-Worker request router:
 * - Serves `gcrdev.top` / `www.gcrdev.top` from Static Assets (`env.ASSETS`)
 * - Serves `<gameId>.gcrdev.top/*` AND `gcrdev.top/games/<gameId>/*` from R2 (`env.GAMES_BUCKET`)
 */
export async function handlePortalRequest(
  request: Request,
  env: PortalWorkerEnv,
): Promise<Response> {
  const url = new URL(request.url);
  const portalDomain = env.PORTAL_DOMAIN ?? 'gcrdev.top';

  if (url.pathname === '/api/health') {
    return new Response(
      JSON.stringify({
        ok: true,
        service: 'rgc-studio-portal',
        domain: portalDomain,
        d1Connected: Boolean(env.DB),
      }),
      { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } },
    );
  }

  if (url.pathname.startsWith('/api/')) {
    return handleApiRequest(request, env.DB);
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const gameRoute = parseGameRoute(url, portalDomain);
  if (gameRoute) {
    if (gameRoute.needsTrailingSlashRedirect) {
      const target = new URL(url.toString());
      target.pathname = `${url.pathname}/`;
      return Response.redirect(target.toString(), 301);
    }

    if (!env.GAMES_BUCKET) {
      return new Response('GAMES_BUCKET R2 binding not configured', { status: 503 });
    }

    return serveFromR2(request, env.GAMES_BUCKET, gameRoute.gameId, gameRoute.relPath);
  }

  // Otherwise serve the Studio Official Website from Static Assets
  if (!env.ASSETS) {
    return new Response('ASSETS binding not configured', { status: 503 });
  }

  // Otherwise serve the Studio Official Website from Static Assets.
  // NOTE: Cloudflare Workers Static Assets redirects `/index.html` -> `/` by default!
  // Always fetch `/` (not `/index.html`) for SPA routes to avoid ERR_TOO_MANY_REDIRECTS.
  const normalizedPath = url.pathname.replace(/\/+$/, '') || '/';
  if (normalizedPath === '/') {
    return env.ASSETS.fetch(request);
  }
  if (isPortalSpaPath(normalizedPath)) {
    const rootUrl = new URL('/', url.origin);
    return env.ASSETS.fetch(new Request(rootUrl.toString(), request));
  }

  return env.ASSETS.fetch(request);
}
