import type { StudioGameEntry } from '../data/games';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderGameCard(game: StudioGameEntry): string {
  const badgeClass =
    game.status === 'featured'
      ? 'badge-featured'
      : game.status === 'live'
        ? 'badge-live'
        : 'badge-beta';

  const platformHtml = game.platforms
    .map((p) => `<span class="platform-chip">${escapeHtml(p)}</span>`)
    .join('');

  return `
    <article class="game-card" data-game-id="${escapeHtml(game.id)}">
      <div class="card-cover-wrap" data-action="detail" data-game-id="${escapeHtml(game.id)}">
        <img src="${escapeHtml(game.cover)}" alt="${escapeHtml(game.title)} 封面" loading="lazy" />
        <div class="card-badges">
          <span class="badge ${badgeClass}">${escapeHtml(game.statusLabel)}</span>
          <span class="badge badge-age">CADPA ${escapeHtml(game.ageRating)}</span>
        </div>
      </div>
      <div class="card-body">
        <div class="card-meta-row">
          <span class="card-genre">${escapeHtml(game.genreLabel)}</span>
        </div>
        <h3 class="card-title">${escapeHtml(game.title)}</h3>
        <div class="card-subtitle">${escapeHtml(game.subtitle)}</div>
        <p class="card-tagline">${escapeHtml(game.tagline)}</p>
        <div class="card-platforms">${platformHtml}</div>
        <div class="card-actions">
          <a class="btn-card-play" href="${escapeHtml(game.playUrl)}" target="_blank" rel="noopener noreferrer">
            ▶ 立即游玩
          </a>
          <button type="button" class="btn-card-detail" data-action="detail" data-game-id="${escapeHtml(game.id)}">
            详情
          </button>
        </div>
      </div>
    </article>
  `;
}
