import { STUDIO_GAMES, type Locale } from '../data/games';
import { escapeHtml } from './GameCard';

export function renderCommandPalette(query: string, locale: Locale): string {
  const q = query.trim().toLowerCase();
  const matchedGames = STUDIO_GAMES.filter(
    (g) =>
      !q ||
      g.title.toLowerCase().includes(q) ||
      g.titleEn.toLowerCase().includes(q) ||
      g.genreLabel.toLowerCase().includes(q) ||
      g.tagline.toLowerCase().includes(q),
  );

  const gameItems = matchedGames
    .map(
      (g) => `
      <button type="button" class="cmd-item" data-cmd-play="${escapeHtml(g.id)}">
        <img src="${escapeHtml(g.cover)}" alt="" />
        <div class="cmd-item-text">
          <strong>${escapeHtml(locale === 'en' ? g.titleEn : g.title)}</strong>
          <span>${escapeHtml(locale === 'en' ? g.genreLabelEn : g.genreLabel)} · ${escapeHtml(g.version)}</span>
        </div>
        <span class="cmd-action-tag">${g.r2Live ? (locale === 'en' ? 'Play' : '影院直玩') : locale === 'en' ? 'Info' : '详情'}</span>
      </button>`,
    )
    .join('');

  return `
    <div class="modal-backdrop" id="cmd-palette-backdrop" role="dialog" aria-modal="true" aria-label="快速搜索">
      <div class="cmd-panel">
        <div class="cmd-input-row">
          <span class="cmd-icon">⌘</span>
          <input
            id="cmd-palette-input"
            type="text"
            placeholder="${locale === 'en' ? 'Search games or jump to a page...' : '快速搜索游戏、类型或跳转页面...'}"
            value="${escapeHtml(query)}"
            autocomplete="off"
          />
          <kbd class="cmd-esc">ESC</kbd>
        </div>
        <div class="cmd-list">
          ${gameItems || `<div class="cmd-empty">${locale === 'en' ? 'No matching games' : '没有找到匹配作品'}</div>`}
          <div class="cmd-divider">${locale === 'en' ? 'Studio Pages' : '工作室页面'}</div>
          <div class="cmd-quick-pages">
            <button type="button" class="dock-btn" data-nav="press">📦 ${locale === 'en' ? 'Press Kit' : '媒体资料包'}</button>
            <button type="button" class="dock-btn" data-nav="about">🌌 ${locale === 'en' ? 'About' : '关于逐梦星空'}</button>
            <button type="button" class="dock-btn" data-nav="privacy">🛡️ ${locale === 'en' ? 'Privacy' : '隐私合规'}</button>
            <button type="button" class="dock-btn" data-nav="support">📮 ${locale === 'en' ? 'Support' : '联系支持'}</button>
          </div>
        </div>
      </div>
    </div>
  `;
}
