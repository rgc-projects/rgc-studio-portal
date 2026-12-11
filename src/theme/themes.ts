export type ThemeId = 'modern' | 'fairytale' | 'cosmos' | 'cyber';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  nameEn: string;
  tagline: string;
  taglineEn: string;
  badge: string;
  isDark: boolean;
  swatches: [string, string, string];
}

export const THEME_STORAGE_KEY = 'dreamstar_theme_v3';
export const DEFAULT_THEME: ThemeId = 'modern';

export const STUDIO_THEMES: readonly ThemeDefinition[] = [
  {
    id: 'modern',
    name: '现代极简',
    nameEn: 'Modern Studio',
    tagline: '温润白底 · 液态玻璃 · 编辑杂志排版',
    taglineEn: 'Porcelain canvas, liquid glass & editorial precision',
    badge: '✦',
    isDark: false,
    swatches: ['#F6F8FB', '#2563EB', '#0F172A'],
  },
  {
    id: 'fairytale',
    name: '清新童话',
    nameEn: 'Pastel Storybook',
    tagline: '暖阳奶油 · 圆润纸感 · 萤火花瓣秘境',
    taglineEn: 'Sunlit cream parchment, cozy squircles & drifting sparkles',
    badge: '✿',
    isDark: false,
    swatches: ['#FDF8EE', '#10B981', '#F97316'],
  },
  {
    id: 'cosmos',
    name: '逐梦星穹',
    nameEn: 'DreamStar Cosmos',
    tagline: '深空绒黑 · 镜面微光 · 极光流星夜景',
    taglineEn: 'Velvet obsidian, specular glass & drifting starlight',
    badge: '☾',
    isDark: true,
    swatches: ['#070A12', '#38BDF8', '#818CF8'],
  },
  {
    id: 'cyber',
    name: '赛博霓虹',
    nameEn: 'Cyber Synthwave',
    tagline: '锐角 HUD · 霓虹青红 · 街机未来脉冲',
    taglineEn: 'Tactical HUD geometry, synth grid & neon pulse',
    badge: '⚡',
    isDark: true,
    swatches: ['#06030E', '#00F0FF', '#FF2A85'],
  },
] as const;

export function isValidThemeId(value: string | null | undefined): value is ThemeId {
  return value === 'modern' || value === 'fairytale' || value === 'cosmos' || value === 'cyber';
}

export function getThemeDefinition(id: ThemeId): ThemeDefinition {
  return STUDIO_THEMES.find((t) => t.id === id) ?? STUDIO_THEMES[0]!;
}

export function resolveInitialTheme(): ThemeId {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('theme');
    if (isValidThemeId(fromQuery)) {
      return fromQuery;
    }
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isValidThemeId(stored)) {
      return stored;
    }
  } catch {
    // ignore storage / URL errors in restricted contexts
  }
  return DEFAULT_THEME;
}

export function applyTheme(id: ThemeId, persist = true): void {
  const def = getThemeDefinition(id);
  document.documentElement.dataset.theme = def.id;
  document.documentElement.style.colorScheme = def.isDark ? 'dark' : 'light';
  if (persist) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, def.id);
    } catch {
      // ignore storage errors
    }
  }
}
