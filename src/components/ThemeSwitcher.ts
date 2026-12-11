import type { Locale } from '../data/games';
import { getThemeDefinition, STUDIO_THEMES, type ThemeId } from '../theme/themes';
import { escapeHtml } from './GameCard';

export function renderThemeHeaderControl(
  activeTheme: ThemeId,
  locale: Locale,
  popoverOpen: boolean,
): string {
  const current = getThemeDefinition(activeTheme);
  const currentName = locale === 'en' ? current.nameEn : current.name;

  const optionsHtml = STUDIO_THEMES.map((theme) => {
    const isActive = theme.id === activeTheme;
    const name = locale === 'en' ? theme.nameEn : theme.name;
    const tagline = locale === 'en' ? theme.taglineEn : theme.tagline;
    return `
      <button
        type="button"
        class="theme-option-btn ${isActive ? 'is-active' : ''}"
        data-select-theme="${theme.id}"
        role="menuitemradio"
        aria-checked="${isActive ? 'true' : 'false'}"
      >
        <span class="theme-preview-chip" style="background:${theme.swatches[0]}; border-color:${theme.swatches[1]}">
          <i style="background:${theme.swatches[1]}"></i>
          <i style="background:${theme.swatches[2]}"></i>
        </span>
        <span class="theme-option-copy">
          <strong>${escapeHtml(theme.badge)} ${escapeHtml(name)}</strong>
          <small>${escapeHtml(tagline)}</small>
        </span>
        <span class="theme-check" aria-hidden="true">${isActive ? '✓' : ''}</span>
      </button>`;
  }).join('');

  return `
    <div class="theme-picker-wrap">
      <button
        type="button"
        class="theme-trigger-btn ${popoverOpen ? 'is-open' : ''}"
        id="btn-theme-toggle"
        aria-haspopup="menu"
        aria-expanded="${popoverOpen ? 'true' : 'false'}"
        title="${locale === 'en' ? 'Switch site visual style' : '切换官网视觉风格'}"
      >
        <span class="theme-dots" aria-hidden="true">
          <i style="background:${current.swatches[0]}"></i>
          <i style="background:${current.swatches[1]}"></i>
        </span>
        <span class="theme-trigger-label">${escapeHtml(currentName)}</span>
        <span class="theme-caret" aria-hidden="true">▾</span>
      </button>

      ${
        popoverOpen
          ? `
        <div class="theme-popover" id="theme-popover" role="menu" aria-label="${locale === 'en' ? 'Visual Style Picker' : '视觉风格切换'}">
          <div class="theme-popover-head">
            <span>${locale === 'en' ? 'VISUAL STYLE' : '官网视觉风格'}</span>
            <small>${locale === 'en' ? '4 crafted themes' : '4 套独立美术主题'}</small>
          </div>
          <div class="theme-option-list">${optionsHtml}</div>
        </div>`
          : ''
      }
    </div>
  `;
}

export function renderInlineThemeStrip(activeTheme: ThemeId, locale: Locale): string {
  const chips = STUDIO_THEMES.map((t) => {
    const isActive = t.id === activeTheme;
    const label = locale === 'en' ? t.nameEn : t.name;
    return `
      <button
        type="button"
        class="style-pill-btn ${isActive ? 'is-active' : ''}"
        data-select-theme="${t.id}"
        aria-pressed="${isActive ? 'true' : 'false'}"
      >
        <span class="style-pill-dot" style="background:${t.swatches[1]}"></span>
        ${escapeHtml(label)}
      </button>`;
  }).join('');

  return `
    <div class="hero-theme-strip" aria-label="${locale === 'en' ? 'Quick style switcher' : '快捷切换风格'}">
      <span class="hero-theme-label">${locale === 'en' ? 'Style' : '视觉风格'}</span>
      <div class="hero-theme-pills">${chips}</div>
    </div>
  `;
}
