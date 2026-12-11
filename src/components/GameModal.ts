import type { Locale, StudioGameEntry } from '../data/games';
import { escapeHtml } from './GameCard';

export function renderGameModal(game: StudioGameEntry, locale: Locale): string {
  const title = locale === 'en' ? game.titleEn : game.title;
  const desc = locale === 'en' ? game.descriptionEn : game.description;
  const controls = locale === 'en' ? game.controlsEn : game.controls;
  const highlights = (locale === 'en' ? game.highlightsEn : game.highlights)
    .map((h) => `<li>${escapeHtml(h)}</li>`)
    .join('');
  const platforms = game.platforms
    .map((p) => `<span class="platform-chip">${escapeHtml(p)}</span>`)
    .join('');

  const shots =
    game.screenshots.length > 1
      ? `<div class="modal-shots">${game.screenshots
          .map(
            (s) =>
              `<button type="button" class="modal-shot-btn" data-lightbox-src="${escapeHtml(s.src)}" data-lightbox-cap="${escapeHtml(locale === 'en' ? s.captionEn : s.caption)}"><img src="${escapeHtml(s.src)}" alt="${escapeHtml(s.caption)}" /></button>`,
          )
          .join('')}</div>`
      : '';

  return `
    <div class="modal-backdrop" id="game-modal-backdrop" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
      <div class="modal-panel" style="--card-accent:${escapeHtml(game.accentColor)}">
        <div class="modal-header">
          <div>
            <h2>${escapeHtml(title)} <span class="modal-ver">${escapeHtml(game.version)}</span></h2>
            <div class="modal-sub">${escapeHtml(game.subtitle)}</div>
          </div>
          <button type="button" class="modal-close" id="btn-close-modal">${locale === 'en' ? 'Close' : '关闭'}</button>
        </div>
        <div class="modal-content">
          <img class="modal-cover" src="${escapeHtml(game.cover)}" alt="${escapeHtml(title)}" />
          ${shots}
          <div class="card-platforms">${platforms}<span class="platform-chip">CADPA ${escapeHtml(game.ageRating)}</span></div>
          <p class="modal-desc">${escapeHtml(desc)}</p>
          <ul class="modal-highlights">${highlights}</ul>
          <div class="modal-info-box">
            <strong>${locale === 'en' ? 'Controls: ' : '操作方式：'}</strong>${escapeHtml(controls)}
          </div>
          ${
            game.taptapQr
              ? `
              <div class="modal-qr-row">
                <img src="${escapeHtml(game.taptapQr)}" alt="TapTap QR" />
                <div>
                  <strong>TapTap 扫码同步云存档</strong>
                  <p>手机扫码打开 TapTap 小游戏，支持手机 / iPad / PC 同账号进度互通。</p>
                </div>
              </div>`
              : ''
          }
        </div>
        <div class="modal-footer">
          ${
            game.r2Live
              ? `
              <a class="btn-secondary" href="${escapeHtml(game.playUrl)}" target="_blank" rel="noopener noreferrer">
                ↗ ${locale === 'en' ? 'Open Standalone' : '新窗口打开'}
              </a>
              <button type="button" class="btn-primary" data-action="play" data-game-id="${escapeHtml(game.id)}">
                ▶ ${locale === 'en' ? 'Play in Cinema' : '进入影院即刻试玩'}
              </button>`
              : `<span class="modal-soon-pill">${locale === 'en' ? 'Cloud package coming soon' : '云端版本即将开放'}</span>`
          }
        </div>
      </div>
    </div>
  `;
}
