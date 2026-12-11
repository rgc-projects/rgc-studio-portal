import type { Locale, StudioGameEntry } from '../data/games';
import type { GameStatItem } from '../services/statsClient';

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderGameCard(
  game: StudioGameEntry,
  locale: Locale,
  isWide = false,
  stat?: GameStatItem,
  isLiked = false,
): string {
  const isEn = locale === 'en';
  const title = isEn ? game.titleEn : game.title;
  const genreLabel = isEn ? game.genreLabelEn : game.genreLabel;
  const tagline = isEn ? game.taglineEn : game.tagline;
  const statusLabel = isEn ? game.statusLabelEn : game.statusLabel;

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
    ? isEn
      ? 'Play Now'
      : '影院直玩'
    : isEn
      ? 'Explore'
      : '查看档案';

  const plays = stat?.plays ?? 0;
  const likes = stat?.likes ?? 0;

  return `
    <article
      class="game-card ${isWide ? 'game-card-wide' : ''} ${game.previewVideo ? 'has-preview-video' : ''}"
      data-game-id="${escapeHtml(game.id)}"
      data-spotlight="true"
      style="--card-accent:${escapeHtml(game.accentColor)}"
    >
      <div
        class="card-cover-wrap"
        data-action="${game.r2Live ? 'play' : 'detail'}"
        data-game-id="${escapeHtml(game.id)}"
        ${game.previewVideo ? `data-preview-container="true"` : ''}
      >
        <img src="${escapeHtml(game.cover)}" alt="${escapeHtml(title)}" loading="lazy" />
        ${
          game.previewVideo
            ? `<video
                class="card-preview-video"
                data-video-src="${escapeHtml(game.previewVideo)}"
                muted
                loop
                playsinline
                preload="none"
                aria-hidden="true"
              ></video>`
            : ''
        }
        <div class="card-cover-scrim"></div>
        <div class="card-badges">
          <span class="badge ${badgeClass}">
            ${game.r2Live ? '<span class="live-dot"></span>' : ''}${escapeHtml(statusLabel)}
          </span>
          <span class="badge badge-age">${escapeHtml(game.version)} · ${escapeHtml(game.ageRating)}</span>
        </div>
        <div class="card-bottom-pills">
          ${
            game.previewVideo
              ? `<span class="card-video-chip">▶ ${isEn ? 'Hover Preview' : '悬停看实机'}</span>`
              : ''
          }
          ${
            game.screenshots.length > 1
              ? `<span class="card-shot-count">${game.screenshots.length} ${isEn ? 'shots' : '图'}</span>`
              : ''
          }
        </div>
        <div class="card-hover-cta">
          <span class="card-hover-pill">
            ${game.r2Live ? (isEn ? '▶ Launch Cinema Mode' : '▶ 点开即入影院畅玩') : isEn ? 'View Showcase →' : '查看作品详情 →'}
          </span>
        </div>
      </div>

      <div class="card-body">
        <div class="card-meta-row">
          <span class="card-genre">${escapeHtml(genreLabel)}</span>
          <div class="card-platforms-inline">${platformHtml}</div>
        </div>
        <h3 class="card-title">${escapeHtml(title)}</h3>
        ${isWide && !isEn ? `<div class="card-subtitle">${escapeHtml(game.subtitle)}</div>` : ''}
        <p class="card-tagline">${escapeHtml(tagline)}</p>
        <div class="card-social-row">
          <span class="stat-pill" title="${isEn ? 'Cinema plays' : '影院游玩热度'}">
            ▶ ${plays} ${isEn ? 'plays' : '次游玩'}
          </span>
          <button
            type="button"
            class="like-btn ${isLiked ? 'is-liked' : ''}"
            data-like-game="${escapeHtml(game.id)}"
            aria-pressed="${isLiked ? 'true' : 'false'}"
            title="${isEn ? 'Like this game' : '为作品点赞'}"
          >
            ${isLiked ? '♥' : '♡'} <span>${likes}</span>
          </button>
        </div>
        <div class="card-actions">
          ${
            game.r2Live
              ? `<button type="button" class="btn-card-play" data-action="play" data-game-id="${escapeHtml(game.id)}"><span aria-hidden="true">▶</span> ${playBtnLabel}</button>`
              : `<button type="button" class="btn-card-play btn-card-preview" data-action="detail" data-game-id="${escapeHtml(game.id)}">${playBtnLabel}</button>`
          }
          <button type="button" class="btn-card-detail" data-action="detail" data-game-id="${escapeHtml(game.id)}">
            ${isEn ? 'Details' : '详情'}
          </button>
        </div>
      </div>
    </article>
  `;
}
