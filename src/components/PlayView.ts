import { STUDIO_GAMES, type Locale, type StudioGameEntry } from '../data/games';
import { escapeHtml } from './GameCard';

export function renderPlayView(game: StudioGameEntry, locale: Locale, lightsOff: boolean): string {
  const title = locale === 'en' ? game.titleEn : game.title;
  const desc = locale === 'en' ? game.descriptionEn : game.description;
  const controls = locale === 'en' ? game.controlsEn : game.controls;
  const highlights = locale === 'en' ? game.highlightsEn : game.highlights;
  const genreLabel = locale === 'en' ? game.genreLabelEn : game.genreLabel;

  const related = STUDIO_GAMES.filter((g) => g.id !== game.id && g.r2Live).slice(0, 4);

  const keyBadgesHtml = game.controlBadges
    .map(
      (b) => `
      <div class="control-key-item">
        <kbd>${escapeHtml(b.key)}</kbd>
        <span>${escapeHtml(b.label)}</span>
      </div>`,
    )
    .join('');

  const galleryHtml = game.screenshots
    .map(
      (shot) => `
      <button type="button" class="gallery-thumb" data-lightbox-src="${escapeHtml(shot.src)}" data-lightbox-cap="${escapeHtml(locale === 'en' ? shot.captionEn : shot.caption)}">
        <img src="${escapeHtml(shot.src)}" alt="${escapeHtml(shot.caption)}" loading="lazy" />
        <span>${escapeHtml(locale === 'en' ? shot.captionEn : shot.caption)}</span>
      </button>`,
    )
    .join('');

  const relatedHtml = related
    .map(
      (r) => `
      <button type="button" class="related-card" data-action="play" data-game-id="${escapeHtml(r.id)}">
        <img src="${escapeHtml(r.cover)}" alt="${escapeHtml(r.title)}" loading="lazy" />
        <div class="related-card-info">
          <strong>${escapeHtml(locale === 'en' ? r.titleEn : r.title)}</strong>
          <span>${escapeHtml(locale === 'en' ? r.genreLabelEn : r.genreLabel)} · ${escapeHtml(r.version)}</span>
        </div>
      </button>`,
    )
    .join('');

  return `
    <div class="play-page ${lightsOff ? 'cinema-lights-off' : ''}" style="--card-accent:${escapeHtml(game.accentColor)}">
      <div class="play-breadcrumb">
        <button type="button" class="btn-back-lobby" data-nav="home">
          ← ${locale === 'en' ? 'Back to Gallery' : '返回游戏陈列馆'}
        </button>
        <div class="play-crumb-meta">
          <span class="badge badge-live"><span class="live-dot"></span>${escapeHtml(genreLabel)}</span>
          <span class="play-crumb-title">${escapeHtml(title)}</span>
          <span class="play-crumb-ver">${escapeHtml(game.version)}</span>
        </div>
      </div>

      <section class="cinema-stage-wrap" id="cinema-stage-wrap">
        ${
          game.r2Live
            ? `
            <div class="cinema-frame-box" id="cinema-frame-box">
              <div class="cinema-loading-overlay" id="cinema-loading">
                <div class="cinema-spinner"></div>
                <span>${locale === 'en' ? `Loading ${title}...` : `正在加载《${title}》...`}</span>
              </div>
              <iframe
                id="game-iframe"
                class="cinema-iframe"
                src="${escapeHtml(game.playUrl)}"
                title="${escapeHtml(title)}"
                allow="autoplay; fullscreen; gamepad; clipboard-write"
                allowfullscreen
              ></iframe>
            </div>`
            : `
            <div class="cinema-offline-box">
              <img src="${escapeHtml(game.cover)}" alt="${escapeHtml(title)}" />
              <div class="cinema-offline-scrim">
                <h2>${escapeHtml(title)} · ${locale === 'en' ? 'Coming to Cloud Soon' : '云端版本筹备中'}</h2>
                <p>${locale === 'en' ? 'This title is currently being packaged for instant browser play.' : '该作品正在接入云端 R2 即点即玩管线，敬请期待！'}</p>
                <button type="button" class="btn-primary" data-nav="home">${locale === 'en' ? 'Explore Live Games' : '先试玩其他已上线作品'}</button>
              </div>
            </div>`
        }

        <div class="cinema-dock">
          <div class="cinema-dock-left">
            <img class="dock-mini-logo" src="/brand/dreamstar-logo.svg" alt="" />
            <div>
              <strong>${escapeHtml(title)}</strong>
              <span>${escapeHtml(game.subtitle)}</span>
            </div>
          </div>
          <div class="cinema-dock-actions">
            <button type="button" class="dock-btn ${lightsOff ? 'is-active' : ''}" id="btn-cinema-lights">
              🌙 ${lightsOff ? (locale === 'en' ? 'Lights On' : '恢复灯光') : locale === 'en' ? 'Cinema Mode' : '影院关灯'}
            </button>
            ${
              game.r2Live
                ? `
                <button type="button" class="dock-btn dock-btn-primary" id="btn-cinema-fullscreen">
                  ⛶ ${locale === 'en' ? 'Fullscreen' : '全屏畅玩'}
                </button>
                <a class="dock-btn" href="${escapeHtml(game.playUrl)}" target="_blank" rel="noopener noreferrer">
                  ↗ ${locale === 'en' ? 'Standalone' : '新窗口'}
                </a>`
                : ''
            }
            <button type="button" class="dock-btn" id="btn-copy-play-link">
              🔗 ${locale === 'en' ? 'Share' : '复制链接'}
            </button>
          </div>
        </div>
      </section>

      <section class="play-details-grid">
        <div class="play-detail-main">
          <div class="detail-panel">
            <h2>${locale === 'en' ? 'About This Game' : '作品介绍'}</h2>
            <p class="detail-desc">${escapeHtml(desc)}</p>
            <ul class="detail-highlights">
              ${highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
            </ul>
          </div>

          <div class="detail-panel">
            <h2>${locale === 'en' ? 'Screenshots & Artwork' : '实机截图与视觉画廊'}</h2>
            <div class="gallery-grid">${galleryHtml}</div>
          </div>
        </div>

        <aside class="play-detail-side">
          <div class="detail-panel">
            <h3>${locale === 'en' ? 'Controls' : '快捷操作指南'}</h3>
            <div class="control-keys-list">${keyBadgesHtml}</div>
            <p class="control-note">${escapeHtml(controls)}</p>
          </div>

          <div class="detail-panel">
            <h3>${locale === 'en' ? 'Specs & Platforms' : '适配与合规信息'}</h3>
            <div class="card-platforms">${game.platforms.map((p) => `<span class="platform-chip">${escapeHtml(p)}</span>`).join('')}</div>
            <div class="spec-row"><span>${locale === 'en' ? 'Version' : '当前版本'}</span><strong>${escapeHtml(game.version)}</strong></div>
            <div class="spec-row"><span>${locale === 'en' ? 'Age Rating' : '适龄提示'}</span><strong>CADPA ${escapeHtml(game.ageRating)}</strong></div>
            <div class="spec-row"><span>${locale === 'en' ? 'Studio' : '研发工作室'}</span><strong>逐梦星空工作室</strong></div>
          </div>

          ${
            game.taptapQr
              ? `
              <div class="detail-panel qr-panel">
                <img class="taptap-qr-img" src="${escapeHtml(game.taptapQr)}" alt="TapTap 官方扫码" />
                <div>
                  <h3>TapTap 手机扫码直玩</h3>
                  <p>使用 TapTap App 扫描二维码，立享移动端原声触控与跨设备官方云存档。</p>
                </div>
              </div>`
              : ''
          }
        </aside>
      </section>

      <section class="related-section">
        <div class="section-heading">
          <h2>${locale === 'en' ? 'More From DreamStar Studio' : '继续探索 · 逐梦星空更多作品'}</h2>
        </div>
        <div class="related-grid">${relatedHtml}</div>
      </section>
    </div>
  `;
}
