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
      class="game-card ${isWide ? 'game-card-wide' : ''} ${game.previewVideo ? 'has-preview-video' : ''} reveal-up"
      data-game-id="${escapeHtml(game.id)}"
      data-spotlight="true"
      style="--card-accent:${escapeHtml(game.accentColor)}"
    >
      <div
        class="card-cover-wrap"
        data-action="${game.r2Live ? 'play' : 'detail'}"
        data-game-id="${escapeHtml(game.id)}"
        ${game.previewVideo ? 'data-preview-container="true"' : ''}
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
        <div class="card-top-right">
          <span class="badge badge-subtle">${escapeHtml(game.version)}</span>
        </div>
        ${
          game.previewVideo
            ? `<div class="card-bottom-left">
                <span class="card-video-chip">
                  <span class="video-chip-dot" aria-hidden="true"></span>
                  ${isEn ? 'Live Preview' : '悬停看实机'}
                </span>
              </div>`
            : ''
        }
        <div class="card-hover-cta">
          <span class="card-hover-pill">
            ${game.r2Live ? (isEn ? '▶ Launch Cinema' : '▶ 点开即入影院') : isEn ? 'View Showcase →' : '查看作品详情 →'}
          </span>
        </div>
      </div>

      <div class="card-body">
        <div class="card-meta-row">
          <span class="card-genre">
            <span class="genre-dot" style="background:${escapeHtml(game.accentColor)}"></span>
            ${escapeHtml(genreLabel)}
          </span>
          <span class="card-meta-right">
            ${plays > 0 ? `<span class="meta-plays">▶ ${plays}</span>` : ''}
            <span>CADPA ${escapeHtml(game.ageRating)}</span>
          </span>
        </div>

        <h3 class="card-title">${escapeHtml(title)}</h3>
        <p class="card-tagline">${escapeHtml(tagline)}</p>

        <div class="card-actions-v4">
          ${
            game.r2Live
              ? `<button type="button" class="btn-card-play" data-action="play" data-game-id="${escapeHtml(game.id)}"><span aria-hidden="true">▶</span> ${playBtnLabel}</button>`
              : `<button type="button" class="btn-card-play btn-card-preview" data-action="detail" data-game-id="${escapeHtml(game.id)}">${playBtnLabel}</button>`
          }
          <button type="button" class="btn-card-detail" data-action="detail" data-game-id="${escapeHtml(game.id)}">
            ${isEn ? 'Info' : '详情'}
          </button>
          <button
            type="button"
            class="like-btn ${isLiked ? 'is-liked' : ''}"
            data-like-game="${escapeHtml(game.id)}"
            aria-pressed="${isLiked ? 'true' : 'false'}"
            aria-label="${isEn ? 'Like this game' : '为作品点赞'}"
            title="${isEn ? 'Like this game' : '为作品点赞'}"
          >
            ${isLiked ? '♥' : '♡'}${likes > 0 ? ` <span>${likes}</span>` : ''}
          </button>
        </div>
      </div>
    </article>
  `;
}
