#!/usr/bin/env node
/**
 * Uploads any built game's `dist/` directory into the shared Cloudflare R2 bucket
 * under `games/<gameId>/` using `wrangler r2 object put --remote`.
 *
 * Usage:
 *   node scripts/upload-game-r2.mjs --game cat-blade-brawl --dir ../cat-blade-brawl/dist [--bucket rgc-games] [--dry-run]
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const MIME_MAP = {
  html: 'text/html; charset=utf-8',
  js: 'application/javascript; charset=utf-8',
  mjs: 'application/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  json: 'application/json; charset=utf-8',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  mp3: 'audio/mpeg',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
  glb: 'model/gltf-binary',
  wasm: 'application/wasm',
  ico: 'image/x-icon',
};

function parseFlags(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        out[k] = next;
        i++;
      } else {
        out[k] = true;
      }
    }
  }
  return out;
}

function walk(dir, root, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, root, acc);
    else if (entry.isFile()) {
      acc.push({ full, rel: path.relative(root, full).replace(/\\/g, '/') });
    }
  }
  return acc;
}

function getContentType(rel) {
  const ext = rel.split('.').pop()?.toLowerCase() ?? '';
  return MIME_MAP[ext] ?? 'application/octet-stream';
}

function getCacheControl(rel) {
  if (rel.endsWith('.html') || rel.endsWith('manifest.json')) {
    return 'public, max-age=60, must-revalidate';
  }
  if (rel.startsWith('assets/') || /-[a-z0-9_-]{8}\.[a-z0-9]+$/i.test(rel)) {
    return 'public, max-age=31536000, immutable';
  }
  return 'public, max-age=3600';
}

const flags = parseFlags(process.argv.slice(2));
const gameId = flags.game;
const distDir = flags.dir ? path.resolve(flags.dir) : '';
const bucket = flags.bucket || 'rgc-games';
const dryRun = Boolean(flags['dry-run']);

if (!gameId || !distDir || !fs.existsSync(distDir)) {
  console.error(
    'Usage: node scripts/upload-game-r2.mjs --game <gameId> --dir <distDir> [--bucket rgc-games] [--dry-run]',
  );
  process.exit(1);
}

const files = walk(distDir, distDir);
console.log(
  `[upload-game-r2] ${dryRun ? '[DRY-RUN] ' : ''}Syncing ${files.length} files from ${distDir} -> r2://${bucket}/games/${gameId}/`,
);

let uploaded = 0;
for (const f of files) {
  const objectKey = `${bucket}/games/${gameId}/${f.rel}`;
  const contentType = getContentType(f.rel);
  const cacheControl = getCacheControl(f.rel);

  if (dryRun) {
    console.log(`  PUT ${objectKey} (${contentType}; ${cacheControl})`);
    uploaded++;
    continue;
  }

  const res = spawnSync(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    [
      'wrangler',
      'r2',
      'object',
      'put',
      objectKey,
      '--remote',
      '--file',
      f.full,
      '--content-type',
      contentType,
      '--cache-control',
      cacheControl,
    ],
    { stdio: 'inherit', shell: process.platform === 'win32' },
  );
  if (res.status !== 0) {
    console.error(`[upload-game-r2] Failed uploading ${objectKey}`);
    process.exit(res.status ?? 1);
  }
  uploaded++;
}

console.log(`[upload-game-r2] Done: ${uploaded}/${files.length} objects synced.`);
console.log(`[upload-game-r2] Live URLs: https://${gameId}.gcrdev.top/  &  https://gcrdev.top/games/${gameId}/`);
