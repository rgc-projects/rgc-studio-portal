import { describe, expect, it } from 'vitest';
import {
  DEFAULT_THEME,
  getThemeDefinition,
  isValidThemeId,
  STUDIO_THEMES,
} from '../src/theme/themes';

describe('Multi-Theme Engine', () => {
  it('registers all 4 art-directed themes with valid swatches', () => {
    expect(STUDIO_THEMES).toHaveLength(4);
    expect(STUDIO_THEMES.map((t) => t.id)).toEqual(['modern', 'fairytale', 'cosmos', 'cyber']);
    for (const t of STUDIO_THEMES) {
      expect(t.name.length).toBeGreaterThan(0);
      expect(t.nameEn.length).toBeGreaterThan(0);
      expect(t.swatches).toHaveLength(3);
    }
  });

  it('validates theme IDs and defaults cleanly to modern', () => {
    expect(DEFAULT_THEME).toBe('modern');
    expect(isValidThemeId('modern')).toBe(true);
    expect(isValidThemeId('fairytale')).toBe(true);
    expect(isValidThemeId('cosmos')).toBe(true);
    expect(isValidThemeId('cyber')).toBe(true);
    expect(isValidThemeId('unknown')).toBe(false);
    expect(isValidThemeId(null)).toBe(false);
    expect(getThemeDefinition('fairytale').isDark).toBe(false);
    expect(getThemeDefinition('cosmos').isDark).toBe(true);
  });
});
