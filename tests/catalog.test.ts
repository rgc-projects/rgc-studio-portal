import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { STUDIO_GAMES } from '../src/data/games';

describe('Studio game catalog integrity', () => {
  it('contains all 8 unique games with valid existing cover assets and single-Worker R2 routes', () => {
    expect(STUDIO_GAMES.length).toBeGreaterThanOrEqual(8);
    const ids = new Set<string>();
    const publicDir = path.resolve(process.cwd(), 'public');

    for (const game of STUDIO_GAMES) {
      expect(ids.has(game.id)).toBe(false);
      ids.add(game.id);
      expect(game.playUrl).toBe(`/games/${game.id}/`);
      const coverAbs = path.join(publicDir, game.cover.replace(/^\/+/, ''));
      expect(fs.existsSync(coverAbs)).toBe(true);
      for (const shot of game.screenshots) {
        expect(fs.existsSync(path.join(publicDir, shot.src.replace(/^\/+/, '')))).toBe(true);
      }
      if (game.taptapQr) {
        expect(fs.existsSync(path.join(publicDir, game.taptapQr.replace(/^\/+/, '')))).toBe(true);
      }
    }
  });
});
