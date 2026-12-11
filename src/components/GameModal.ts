import type { StudioGameEntry } from '../data/games';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderGameModal(game: StudioGameEntry): string {
  const highlights = game.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('');
  const platforms = game.platforms
    .map((p) => `<span class="platform-chip">${escapeHtml(p)}</span>`)
    .join('');

  return `
    <div class="modal-backdrop" id="game-modal-backdrop" role="dialog" aria-modal="true" aria-label="${escapeHtml(game.title)} 游戏详情">
      <div class="modal-panel">
        <div class="modal-header">
          <div>
            <h2>${escapeHtml(game.title)} · ${escapeHtml(game.subtitle)}</h2>
          </div>
          <button type="button" class="modal-close" id="btn-close-modal">关闭</button>
        </div>
        <div class="modal-content">
          <img class="modal-cover" src="${escapeHtml(game.cover)}" alt="${escapeHtml(game.title)}" />
          <div class="card-platforms">${platforms}<span class="platform-chip">适龄 ${escapeHtml(game.ageRating)}</span></div>
          <p>${escapeHtml(game.description)}</p>
          <ul class="modal-highlights">${highlights}</ul>
          <div class="modal-info-box">
            <strong>操作方式：</strong>${escapeHtml(game.controls)}
          </div>
        </div>
        <div class="modal-footer">
          ${
            game.taptapUrl
              ? `<a class="btn-secondary" href="${escapeHtml(game.taptapUrl)}" target="_blank" rel="noopener noreferrer">前往 TapTap</a>`
              : ''
          }
          <a class="btn-primary" href="${escapeHtml(game.playUrl)}" target="_blank" rel="noopener noreferrer">
            ▶ 立即在线游玩
          </a>
        </div>
      </div>
    </div>
  `;
}
