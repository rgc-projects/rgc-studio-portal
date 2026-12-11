import { STUDIO_GAMES, STUDIO_META, type Locale, type StudioGameEntry } from '../data/games';
import type { GameStatItem, StatsBackendMode } from '../services/statsClient';
import { escapeHtml } from './GameCard';

export type CinemaViewportMode = 'desktop' | 'mobile';

export interface PlayViewContext {
  stat: GameStatItem;
  isLiked: boolean;
  backendMode: StatsBackendMode;
  cloudPlayerId: string;
  cloudStatusMsg?: string;
}

export function renderPlayView(
  game: StudioGameEntry,
  locale: Locale,
  lightsOff: boolean,
  viewportMode: CinemaViewportMode = 'desktop',
  ctx?: PlayViewContext,
): string {
  const isEn = locale === 'en';
  const title = isEn ? game.titleEn : game.title;
  const desc = isEn ? game.descriptionEn : game.description;
  const controls = isEn ? game.controlsEn : game.controls;
  const highlights = isEn ? game.highlightsEn : game.highlights;
  const genreLabel = isEn ? game.genreLabelEn : game.genreLabel;
  const subtitle = isEn ? game.taglineEn : game.subtitle;
  const stat = ctx?.stat ?? { plays: 0, likes: 0 };
  const isLiked = ctx?.isLiked ?? false;
  const backendMode = ctx?.backendMode ?? 'fallback';
  const cloudPlayerId = ctx?.cloudPlayerId ?? 'ds_guest01';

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
      <button
        type="button"
        class="gallery-thumb"
        data-lightbox-src="${escapeHtml(shot.src)}"
        data-lightbox-cap="${escapeHtml(isEn ? shot.captionEn : shot.caption)}"
      >
        <img src="${escapeHtml(shot.src)}" alt="${escapeHtml(isEn ? shot.captionEn : shot.caption)}" loading="lazy" />
        <span>${escapeHtml(isEn ? shot.captionEn : shot.caption)}</span>
      </button>`,
    )
    .join('');

  const relatedHtml = related
    .map(
      (r) => `
      <button type="button" class="related-card" data-action="play" data-game-id="${escapeHtml(r.id)}">
        <img src="${escapeHtml(r.cover)}" alt="${escapeHtml(isEn ? r.titleEn : r.title)}" loading="lazy" />
        <div class="related-card-info">
          <strong>${escapeHtml(isEn ? r.titleEn : r.title)}</strong>
          <span>${escapeHtml(isEn ? r.genreLabelEn : r.genreLabel)} · ${escapeHtml(r.version)}</span>
        </div>
      </button>`,
    )
    .join('');

  return `
    <div class="play-page ${lightsOff ? 'cinema-lights-off' : ''}" style="--card-accent:${escapeHtml(game.accentColor)}">
      <div class="play-breadcrumb">
        <button type="button" class="btn-back-lobby" data-nav="home">
          ← ${isEn ? 'Back to Gallery' : '返回游戏陈列馆'}
        </button>
        <div class="play-crumb-meta">
          <span class="badge badge-live"><span class="live-dot"></span>${escapeHtml(genreLabel)}</span>
          <span class="play-crumb-title">${escapeHtml(title)}</span>
          <span class="play-crumb-ver">${escapeHtml(game.version)} · ▶ ${stat.plays}</span>
        </div>
      </div>

      <section class="cinema-stage-wrap" id="cinema-stage-wrap">
        ${
          game.r2Live
            ? `
            <div class="cinema-frame-box ${viewportMode === 'mobile' ? 'is-mobile-frame' : ''}" id="cinema-frame-box">
              <div class="cinema-loading-overlay" id="cinema-loading">
                <div class="cinema-spinner"></div>
                <span>${isEn ? `Loading ${title}...` : `正在加载《${title}》...`}</span>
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
                <h2>${escapeHtml(title)} · ${isEn ? 'Coming to Cloud Soon' : '云端版本筹备中'}</h2>
                <p>${isEn ? 'This title is currently being packaged for instant browser play.' : '该作品正在接入云端 R2 即点即玩管线，敬请期待！'}</p>
                <button type="button" class="btn-primary" data-nav="home">${isEn ? 'Explore Live Games' : '先试玩其他已上线作品'}</button>
              </div>
            </div>`
        }

        <div class="cinema-dock">
          <div class="cinema-dock-left">
            <img class="dock-mini-logo" src="/brand/dreamstar-logo.svg" alt="" />
            <div>
              <strong>${escapeHtml(title)}</strong>
              <span>${escapeHtml(subtitle)}</span>
            </div>
          </div>
          <div class="cinema-dock-actions">
            <button
              type="button"
              class="dock-btn ${isLiked ? 'is-liked-dock' : ''}"
              data-like-game="${escapeHtml(game.id)}"
              aria-pressed="${isLiked ? 'true' : 'false'}"
            >
              ${isLiked ? '♥' : '♡'} ${isEn ? 'Like' : '点赞'} (${stat.likes})
            </button>
            ${
              game.r2Live
                ? `
                <button type="button" class="dock-btn ${viewportMode === 'mobile' ? 'is-active' : ''}" id="btn-cinema-viewport">
                  ${viewportMode === 'mobile' ? (isEn ? '🖥 Widescreen' : '🖥 切换宽屏') : isEn ? '📱 Portrait' : '📱 竖屏模式'}
                </button>`
                : ''
            }
            <button type="button" class="dock-btn ${lightsOff ? 'is-active' : ''}" id="btn-cinema-lights">
              🌙 ${lightsOff ? (isEn ? 'Lights On' : '恢复灯光') : isEn ? 'Cinema Mode' : '影院关灯'}
            </button>
            ${
              game.r2Live
                ? `
                <button type="button" class="dock-btn dock-btn-primary" id="btn-cinema-fullscreen">
                  ⛶ ${isEn ? 'Fullscreen' : '全屏畅玩'}
                </button>
                <a class="dock-btn" href="${escapeHtml(game.playUrl)}" target="_blank" rel="noopener noreferrer">
                  ↗ ${isEn ? 'Standalone' : '新窗口'}
                </a>`
                : ''
            }
            <button type="button" class="dock-btn" id="btn-copy-play-link">
              🔗 ${isEn ? 'Share' : '复制链接'}
            </button>
          </div>
        </div>
      </section>

      <section class="play-details-grid">
        <div class="play-detail-main">
          <div class="detail-panel">
            <h2>${isEn ? 'About This Game' : '作品介绍'}</h2>
            <p class="detail-desc">${escapeHtml(desc)}</p>
            <ul class="detail-highlights">
              ${highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
            </ul>
          </div>

          <div class="detail-panel">
            <h2>${isEn ? 'Screenshots & Artwork' : '实机截图与视觉画廊'}</h2>
            <div class="gallery-grid">${galleryHtml}</div>
          </div>
        </div>

        <aside class="play-detail-side">
          <div class="detail-panel">
            <h3>${isEn ? 'Controls' : '快捷操作指南'}</h3>
            <div class="control-keys-list">${keyBadgesHtml}</div>
            <p class="control-note">${escapeHtml(controls)}</p>
          </div>

          <div class="detail-panel cloud-sync-panel">
            <div class="cloud-sync-head">
              <h3>☁️ ${isEn ? 'Cross-Device Cloud Save' : '跨设备云存档同步'}</h3>
              <span class="cloud-mode-badge ${backendMode === 'd1' ? 'is-online' : ''}">
                ${
                  backendMode === 'd1'
                    ? isEn
                      ? 'D1 Online'
                      : 'D1 云端已就绪'
                    : isEn
                      ? 'Local + Code'
                      : '本地双槽模式'
                }
              </span>
            </div>
            <p class="control-note">
              ${
                backendMode === 'd1'
                  ? isEn
                    ? 'Enter the same Sync ID on desktop & mobile to back up or restore browser saves.'
                    : '在电脑与手机输入同一个同步口令，即可一键备份或恢复当前游戏存档。'
                  : isEn
                    ? 'Local browser saves are active. Bind Cloudflare D1 (`DB`) in Worker settings to enable global cloud sync.'
                    : '当前已自动启用浏览器本地持久化存档；在 Cloudflare Worker 绑定 D1 数据库（变量名 DB）后即自动开启跨设备云同步。'
              }
            </p>
            <div class="cloud-sync-controls">
              <input
                type="text"
                id="cloud-player-id"
                class="cloud-sync-input"
                value="${escapeHtml(cloudPlayerId)}"
                maxlength="48"
                placeholder="${isEn ? 'Sync ID (e.g. ds_hero01)' : '输入同步口令 (4-48位字母数字)'}"
              />
              <div class="cloud-sync-btns">
                <button type="button" class="dock-btn" id="btn-cloud-upload" data-game-id="${escapeHtml(game.id)}">
                  ↑ ${isEn ? 'Backup' : '上传云端'}
                </button>
                <button type="button" class="dock-btn" id="btn-cloud-download" data-game-id="${escapeHtml(game.id)}">
                  ↓ ${isEn ? 'Restore' : '拉取同步'}
                </button>
              </div>
            </div>
            ${ctx?.cloudStatusMsg ? `<div class="cloud-sync-msg">${escapeHtml(ctx.cloudStatusMsg)}</div>` : ''}
          </div>

          <div class="detail-panel">
            <h3>${isEn ? 'Specs & Platforms' : '适配与合规信息'}</h3>
            <div class="card-platforms">${game.platforms.map((p) => `<span class="platform-chip">${escapeHtml(p)}</span>`).join('')}</div>
            <div class="spec-row"><span>${isEn ? 'Version' : '当前版本'}</span><strong>${escapeHtml(game.version)}</strong></div>
            <div class="spec-row"><span>${isEn ? 'Age Rating' : '适龄提示'}</span><strong>CADPA ${escapeHtml(game.ageRating)}</strong></div>
            <div class="spec-row"><span>${isEn ? 'Studio' : '研发工作室'}</span><strong>${isEn ? STUDIO_META.englishName : STUDIO_META.name}</strong></div>
          </div>

          ${
            game.taptapQr
              ? `
              <div class="detail-panel qr-panel">
                <img class="taptap-qr-img" src="${escapeHtml(game.taptapQr)}" alt="${isEn ? 'TapTap QR Code' : 'TapTap 官方扫码'}" />
                <div>
                  <h3>${isEn ? 'Scan on TapTap Mobile' : 'TapTap 手机扫码直玩'}</h3>
                  <p>${isEn ? 'Scan with TapTap App for native touch controls and cross-device cloud saves.' : '使用 TapTap App 扫描二维码，立享移动端原声触控与跨设备官方云存档。'}</p>
                </div>
              </div>`
              : ''
          }
        </aside>
      </section>

      <section class="related-section">
        <div class="section-heading">
          <div>
            <h2>${isEn ? 'More From DreamStar Studio' : '继续探索 · 逐梦星空更多作品'}</h2>
          </div>
        </div>
        <div class="related-grid">${relatedHtml}</div>
      </section>
    </div>
  `;
}
