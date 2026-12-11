import type { Locale, StudioGameEntry } from '../data/games';

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderGameCard(game: StudioGameEntry, locale: Locale, isWide = false): string {
  const title = locale === 'en' ? game.titleEn : game.title;
  const genreLabel = locale === 'en' ? game.genreLabelEn : game.genreLabel;
  const tagline = locale === 'en' ? game.taglineEn : game.tagline;
  const statusLabel = locale === 'en' ? game.statusLabelEn : game.statusLabel;

  const badgeClass =
    game.status === 'featured'
      ? 'badge-featured'
      : game.status === 'live'
        ? 'badge-live'
        : 'badge-beta';

  const platformHtml = game.platforms
    .slice(0, isWide ? 3 : 2)
    .map((p) => `<span class="platform-chip">${escapeHtml(p)}</span>`)
    .join('');

  const playBtnLabel = game.r2Live
    ? locale === 'en'
      ? 'Play Now'
      : '影院直玩'
    : locale === 'en'
      ? 'Explore'
      : '查看档案';

  return `
    <article
      class="game-card ${isWide ? 'game-card-wide' : ''}"
      data-game-id="${escapeHtml(game.id)}"
      data-spotlight="true"
      style="--card-accent:${escapeHtml(game.accentColor)}"
    >
      <div class="card-cover-wrap" data-action="${game.r2Live ? 'play' : 'detail'}" data-game-id="${escapeHtml(game.id)}">
        <img src="${escapeHtml(game.cover)}" alt="${escapeHtml(title)}" loading="lazy" />
        <div class="card-cover-scrim"></div>
        <div class="card-badges">
          <span class="badge ${badgeClass}">
            ${game.r2Live ? '<span class="live-dot"></span>' : ''}${escapeHtml(statusLabel)}
          </span>
          <span class="badge badge-age">${escapeHtml(game.version)} · ${escapeHtml(game.ageRating)}</span>
        </div>
        ${
          game.screenshots.length > 1
            ? `<span class="card-shot-count">${game.screenshots.length} ${locale === 'en' ? 'shots' : '图'}</span>`
            : ''
        }
        <div class="card-hover-cta">
          <span class="card-hover-pill">
            ${game.r2Live ? (locale === 'en' ? '▶ Launch Cinema Mode' : '▶ 点开即入影院畅玩') : locale === 'en' ? 'View Showcase →' : '查看作品详情 →'}
          </span>
        </div>
      </div>

      <div class="card-body">
        <div class="card-meta-row">
          <span class="card-genre">${escapeHtml(genreLabel)}</span>
          <div class="card-platforms-inline">${platformHtml}</div>
        </div>
        <h3 class="card-title">${escapeHtml(title)}</h3>
        ${isWide && locale !== 'en' ? `<div class="card-subtitle">${escapeHtml(game.subtitle)}</div>` : ''}
        <p class="card-tagline">${escapeHtml(tagline)}</p>
        <div class="card-actions">
          ${
            game.r2Live
              ? `<button type="button" class="btn-card-play" data-action="play" data-game-id="${escapeHtml(game.id)}"><span aria-hidden="true">▶</span> ${playBtnLabel}</button>`
              : `<button type="button" class="btn-card-play btn-card-preview" data-action="detail" data-game-id="${escapeHtml(game.id)}">${playBtnLabel}</button>`
          }
          <button type="button" class="btn-card-detail" data-action="detail" data-game-id="${escapeHtml(game.id)}">
            ${locale === 'en' ? 'Details' : '详情'}
          </button>
        </div>
      </div>
    </article>
  `;
}
