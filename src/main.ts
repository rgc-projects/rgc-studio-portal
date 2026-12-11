import './styles/main.css';
import { renderCommandPalette } from './components/CommandPalette';
import {
  renderAboutPage,
  renderPressKitPage,
  renderPrivacyPage,
  renderSupportPage,
} from './components/ComplianceView';
import { escapeHtml, renderGameCard } from './components/GameCard';
import { renderGameModal } from './components/GameModal';
import { renderPlayView, type CinemaViewportMode } from './components/PlayView';
import { renderThemeHeaderControl } from './components/ThemeSwitcher';
import {
  GENRE_FILTERS,
  STUDIO_DEVLOGS,
  STUDIO_GAMES,
  STUDIO_META,
  type GameGenre,
  type Locale,
} from './data/games';
import {
  fetchAllStats,
  getOrCreateCloudPlayerId,
  readLikedSet,
  readLocalStats,
  recordGamePlay,
  setCloudPlayerId,
  syncCloudSave,
  toggleGameLike,
  writeLikedSet,
  type GameStatItem,
  type StatsBackendMode,
} from './services/statsClient';
import { mountAmbientCanvas } from './theme/ambientCanvas';
import {
  applyTheme,
  getThemeDefinition,
  isValidThemeId,
  resolveInitialTheme,
  STUDIO_THEMES,
  type ThemeId,
} from './theme/themes';

type RouteState =
  | { view: 'home' }
  | { view: 'play'; gameId: string }
  | { view: 'press' }
  | { view: 'about' }
  | { view: 'privacy' }
  | { view: 'support' };

const RECENT_STORAGE_KEY = 'dreamstar_recent_games_v1';
const HERO_FEATURED_IDS = ['cat-blade-brawl', 'neon-apex', 'taba-squishy-lab'] as const;

let route: RouteState = parseRoute(window.location.pathname);
let locale: Locale = 'zh';
let activeTheme: ThemeId = resolveInitialTheme();
let themePopoverOpen = false;
let activeGenre: GameGenre = 'all';
let searchQuery = '';
let heroIndex = 0;
let heroTimer: number | null = null;
let selectedModalGameId: string | null = null;
let cmdPaletteOpen = false;
let cmdQuery = '';
let cinemaLightsOff = false;
let cinemaViewport: CinemaViewportMode = 'desktop';
let lightboxState: { src: string; caption: string } | null = null;
let toastMessage = '';
let toastTimer: number | null = null;
let statsMap: Record<string, GameStatItem> = readLocalStats();
let likedGames: Set<string> = readLikedSet();
let statsMode: StatsBackendMode = 'fallback';
let cloudPlayerId = getOrCreateCloudPlayerId();
let cloudStatusMsg = '';
let heroHovering = false;

applyTheme(activeTheme, false);
const ambient = mountAmbientCanvas(activeTheme);

function parseRoute(pathname: string): RouteState {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const playMatch = /^\/play\/([a-z0-9-]+)$/i.exec(clean);
  if (playMatch) {
    const id = playMatch[1]!.toLowerCase();
    if (STUDIO_GAMES.some((g) => g.id === id)) {
      return { view: 'play', gameId: id };
    }
  }
  if (clean === '/press') return { view: 'press' };
  if (clean === '/about') return { view: 'about' };
  if (clean === '/privacy') return { view: 'privacy' };
  if (clean === '/support') return { view: 'support' };
  return { view: 'home' };
}

function getRecentGameIds(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed
          .filter((id): id is string => typeof id === 'string' && STUDIO_GAMES.some((g) => g.id === id))
          .slice(0, 4)
      : [];
  } catch {
    return [];
  }
}

function recordRecentGame(gameId: string): void {
  try {
    const prev = getRecentGameIds().filter((id) => id !== gameId);
    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify([gameId, ...prev].slice(0, 4)));
  } catch {
    // ignore storage errors
  }
}

function selectTheme(next: ThemeId): void {
  if (!isValidThemeId(next)) return;
  const runSwitch = () => {
    activeTheme = next;
    themePopoverOpen = false;
    applyTheme(next, true);
    ambient.setTheme(next);
    render();
  };
  const docWithVT = document as Document & {
    startViewTransition?: (cb: () => void) => unknown;
  };
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (!reducedMotion && typeof docWithVT.startViewTransition === 'function') {
    docWithVT.startViewTransition(runSwitch);
  } else {
    runSwitch();
  }
  const def = getThemeDefinition(next);
  showToast(
    locale === 'en' ? `Switched to ${def.nameEn}` : `已切换至「${def.name}」视觉风格`,
  );
}

function showToast(msg: string): void {
  toastMessage = msg;
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  renderToastOnly();
  toastTimer = window.setTimeout(() => {
    toastMessage = '';
    renderToastOnly();
  }, 2400);
}

function renderToastOnly(): void {
  let el = document.getElementById('portal-toast');
  if (!toastMessage) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('div');
    el.id = 'portal-toast';
    el.className = 'portal-toast';
    document.body.appendChild(el);
  }
  el.textContent = toastMessage;
}

function navigate(next: RouteState): void {
  route = next;
  cinemaLightsOff = false;
  cinemaViewport = 'desktop';
  selectedModalGameId = null;
  cmdPaletteOpen = false;
  themePopoverOpen = false;
  lightboxState = null;

  const targetPath =
    next.view === 'home'
      ? '/'
      : next.view === 'play'
        ? `/play/${next.gameId}`
        : `/${next.view}`;

  if (next.view === 'play') {
    recordRecentGame(next.gameId);
    cloudStatusMsg = '';
    void recordGamePlay(next.gameId, statsMap).then(({ mode, item }) => {
      statsMode = mode;
      statsMap[next.gameId] = item;
      render();
    });
  }

  if (window.location.pathname !== targetPath) {
    window.history.pushState(next, '', targetPath);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
}

function getFilteredGames() {
  const q = searchQuery.trim().toLowerCase();
  return STUDIO_GAMES.filter((g) => {
    if (activeGenre !== 'all' && g.genre !== activeGenre) return false;
    if (!q) return true;
    return (
      g.title.toLowerCase().includes(q) ||
      g.titleEn.toLowerCase().includes(q) ||
      g.subtitle.toLowerCase().includes(q) ||
      g.tagline.toLowerCase().includes(q) ||
      g.genreLabel.toLowerCase().includes(q)
    );
  });
}

function renderEditorialHero(): string {
  const isEn = locale === 'en';
  const heroGames = HERO_FEATURED_IDS.map((id) => STUDIO_GAMES.find((g) => g.id === id)!).filter(
    Boolean,
  );
  const current = heroGames[heroIndex % heroGames.length]!;
  const title = isEn ? current.titleEn : current.title;
  const tagline = isEn ? current.taglineEn : current.tagline;
  const genre = isEn ? current.genreLabelEn : current.genreLabel;
  const subtitle = isEn ? current.descriptionEn.slice(0, 88) + '…' : current.subtitle;

  const switcherHtml = heroGames
    .map(
      (g, idx) => `
      <button
        type="button"
        class="hero-film-btn ${idx === heroIndex % heroGames.length ? 'is-active' : ''}"
        data-hero-idx="${idx}"
      >
        <img src="${escapeHtml(g.cover)}" alt="${escapeHtml(isEn ? g.titleEn : g.title)}" />
        <div class="hero-film-copy">
          <strong>${escapeHtml(isEn ? g.titleEn : g.title)}</strong>
          <span>${escapeHtml(isEn ? g.genreLabelEn : g.genreLabel)}</span>
        </div>
      </button>`,
    )
    .join('');

  return `
    <section class="hero-editorial" style="--hero-accent:${escapeHtml(current.accentColor)}">
      <div class="hero-editorial-left">
        <div class="hero-studio-kicker">
          <span class="live-dot"></span>
          <span>${escapeHtml(isEn ? STUDIO_META.englishName : STUDIO_META.name)}</span>
          <span class="kicker-sep">·</span>
          <span>${escapeHtml(genre)}</span>
          <span class="kicker-sep">·</span>
          <span>${escapeHtml(current.version)}</span>
        </div>

        <h1 class="hero-display-title">${escapeHtml(title)}</h1>
        <p class="hero-lead-subtitle">${escapeHtml(subtitle)}</p>
        <p class="hero-lead-desc">${escapeHtml(tagline)}</p>

        <div class="hero-cta-row">
          <button
            type="button"
            class="btn-primary btn-hero-launch"
            data-action="play"
            data-game-id="${escapeHtml(current.id)}"
          >
            <span aria-hidden="true">▶</span> ${isEn ? 'Play in Cinema Mode' : '进入影院即刻试玩'}
          </button>
          <button
            type="button"
            class="btn-secondary"
            data-action="detail"
            data-game-id="${escapeHtml(current.id)}"
          >
            ${isEn ? 'Artwork & Details' : '作品详情与画廊'}
          </button>
        </div>
      </div>

      <div class="hero-editorial-right">
        <div
          class="hero-showcase-frame hero-crossfade ${current.previewVideo ? 'has-preview-video' : ''}"
          data-action="play"
          data-game-id="${escapeHtml(current.id)}"
          data-spotlight="true"
          ${current.previewVideo ? 'data-preview-container="true"' : ''}
        >
          <img
            class="hero-showcase-img"
            src="${escapeHtml(current.cover)}"
            alt="${escapeHtml(title)}"
          />
          ${
            current.previewVideo
              ? `<video
                  class="card-preview-video"
                  data-video-src="${escapeHtml(current.previewVideo)}"
                  muted
                  loop
                  playsinline
                  preload="none"
                  aria-hidden="true"
                ></video>`
              : ''
          }
          <div class="hero-showcase-overlay">
            <span class="hero-showcase-badge">
              <span class="video-chip-dot" aria-hidden="true"></span>
              ${current.previewVideo ? (isEn ? 'Hover for Live Gameplay' : '悬停播放实机片段') : isEn ? 'Click to Launch' : '点击即刻试玩'}
            </span>
          </div>
        </div>

        <div class="hero-filmstrip" aria-label="${isEn ? 'Featured showcase switcher' : '主打作品切换'}">
          ${switcherHtml}
        </div>
      </div>
    </section>
  `;
}

function renderStudioMetricsBar(): string {
  const isEn = locale === 'en';
  const liveCount = STUDIO_GAMES.filter((g) => g.r2Live).length;
  return `
    <section class="metrics-bento-bar" aria-label="${isEn ? 'Studio highlights' : '工作室指标'}">
      <div class="metric-tile">
        <strong>${STUDIO_GAMES.length} ${isEn ? 'Titles' : '款原创'}</strong>
        <span>${isEn ? 'Original Indie Portfolio' : '全自研跨端作品矩阵'}</span>
      </div>
      <div class="metric-tile">
        <strong>${liveCount} ${isEn ? 'Instant' : '款直玩'}</strong>
        <span>${isEn ? 'Zero-Download R2 Edge' : '全球边缘云影院秒开'}</span>
      </div>
      <div class="metric-tile">
        <strong>60–120 FPS</strong>
        <span>${isEn ? 'Web · TapTap · Mobile' : '桌面 / 手机 / TapTap 互通'}</span>
      </div>
      <div class="metric-tile">
        <strong>${STUDIO_THEMES.length} ${isEn ? 'Themes' : '套画风'}</strong>
        <span>${isEn ? 'Modern · Fairytale · Cosmos · Cyber' : '现代 / 童话 / 星穹 / 赛博随心换'}</span>
      </div>
    </section>
  `;
}

function renderRecentStrip(): string {
  const recentIds = getRecentGameIds();
  if (recentIds.length === 0) return '';
  const items = recentIds
    .map((id) => STUDIO_GAMES.find((g) => g.id === id))
    .filter((g): g is NonNullable<typeof g> => Boolean(g))
    .map(
      (g) => `
      <button type="button" class="recent-chip" data-action="play" data-game-id="${escapeHtml(g.id)}">
        <img src="${escapeHtml(g.cover)}" alt="" />
        <span>${escapeHtml(locale === 'en' ? g.titleEn : g.title)}</span>
        <em>▶</em>
      </button>`,
    )
    .join('');

  return `
    <section class="recent-bar" aria-label="${locale === 'en' ? 'Continue Playing' : '最近游玩'}">
      <span class="recent-label">⏱ ${locale === 'en' ? 'Continue Playing' : '最近玩过'}</span>
      <div class="recent-list">${items}</div>
    </section>
  `;
}

function renderDevlogSection(): string {
  const isEn = locale === 'en';
  const items = STUDIO_DEVLOGS.map(
    (d) => `
    <article class="devlog-card" data-action="play" data-game-id="${escapeHtml(d.gameId)}" data-spotlight="true">
      <div class="devlog-top">
        <span class="devlog-tag">${escapeHtml(d.tag)}</span>
        <span class="devlog-game">${escapeHtml(d.gameTitle)}</span>
        <time class="devlog-date">${escapeHtml(d.date)}</time>
      </div>
      <h3>${escapeHtml(isEn ? d.titleEn : d.title)}</h3>
      <p>${escapeHtml(isEn ? d.summaryEn : d.summary)}</p>
      <span class="devlog-arrow">${isEn ? 'Launch game →' : '前往试玩 →'}</span>
    </article>`,
  ).join('');

  return `
    <section class="devlog-section" aria-label="${isEn ? 'Studio Devlog' : '工作室动态'}">
      <div class="section-heading">
        <div>
          <span class="section-eyebrow">${isEn ? 'DEVLOG & RELEASES' : '研发日志'}</span>
          <h2>${isEn ? 'Latest From DreamStar Studio' : '逐梦星空 · 最新研发动态'}</h2>
          <p>${isEn ? 'Continuous craft across gameplay feel, cross-device saves & new worlds.' : '持续打磨每一帧操作手感、跨端云存档与全新玩法体验'}</p>
        </div>
        <button type="button" class="btn-secondary" data-nav="press">
          📦 ${isEn ? 'Press Kit' : '媒体与创作者资料包'}
        </button>
      </div>
      <div class="devlog-grid">${items}</div>
    </section>
  `;
}

function renderManifestoBand(): string {
  const isEn = locale === 'en';
  return `
    <section class="manifesto-band reveal-up" aria-label="${isEn ? 'DreamStar Studio Community' : '逐梦星空工作室理念与社区'}">
      <div class="manifesto-left">
        <span class="section-eyebrow">${isEn ? 'OUR CRAFT' : '逐梦星空 · 创作宣言'}</span>
        <h2>${isEn ? 'Zero-Wait Craft Across Every Screen' : '逐梦星海，匠心打磨每一帧手感'}</h2>
        <p>
          ${
            isEn
              ? 'We build high-craft, instant-play original games with unified cloud saves across Web, TapTap MiniGame, and Mobile — no heavy downloads, pure gameplay in seconds.'
              : '我们专注打造高爽感、强交互、打开即玩的原创跨端独立游戏。依托自研统一多端底座与全球边缘云加速，让桌面、手机与 TapTap 玩家都能零等待进入纯粹好玩的游戏世界。'
          }
        </p>
        <div class="manifesto-pillars">
          <span>✦ ${isEn ? '60–120 FPS Tactile Feel' : '60–120 帧丝滑操作手感'}</span>
          <span>✦ ${isEn ? 'Single-Worker Global R2 Edge' : '全球边缘云免下载秒开'}</span>
          <span>✦ ${isEn ? 'Cross-Device Cloud Saves' : '跨设备云存档双保险'}</span>
        </div>
      </div>

      <div class="manifesto-actions">
        <a class="community-card" href="${STUDIO_META.taptapStudioUrl}" target="_blank" rel="noopener noreferrer">
          <strong>🎮 TapTap ${isEn ? 'Official Hub' : '官方工作室主页'}</strong>
          <span>${isEn ? 'Follow releases, playtests & TapTap MiniGames →' : '关注首发动态、测试招募与小游戏云存档 →'}</span>
        </a>
        <a class="community-card" href="${STUDIO_META.githubOrgUrl}" target="_blank" rel="noopener noreferrer">
          <strong>💻 GitHub · rgc-projects</strong>
          <span>${isEn ? 'Explore our multi-platform SDK & release logs →' : '查看跨端框架源码、版本更新日志与技术栈 →'}</span>
        </a>
        <button type="button" class="community-card" data-nav="press">
          <strong>📦 ${isEn ? 'Press Kit & Publishing' : '媒体资料包与商务合作'}</strong>
          <span>${isEn ? 'Download vector logos, HD covers & contact team →' : '获取透明 Logo、全线高清封面或洽谈联运合作 →'}</span>
        </button>
      </div>
    </section>
  `;
}

function renderHomeView(): string {
  const isEn = locale === 'en';
  const filtered = getFilteredGames();
  const useBento = activeGenre === 'all' && searchQuery.trim() === '';

  const pillsHtml = GENRE_FILTERS.map(
    (f) =>
      `<button type="button" class="pill-btn ${activeGenre === f.id ? 'is-active' : ''}" data-genre="${f.id}">${escapeHtml(isEn ? f.labelEn : f.label)}</button>`,
  ).join('');

  const cardsHtml =
    filtered.length > 0
      ? filtered
          .map((g, idx) =>
            renderGameCard(g, locale, useBento && idx < 2, statsMap[g.id], likedGames.has(g.id)),
          )
          .join('')
      : `<div class="empty-state">${isEn ? 'No matching games found.' : '没有找到匹配的游戏作品，试试切换分类或清空搜索词。'}</div>`;

  return `
    <div id="hero-slot">${renderEditorialHero()}</div>
    ${renderStudioMetricsBar()}
    ${renderRecentStrip()}

    <section class="catalog-section" aria-label="${isEn ? 'Game Library' : '全部游戏陈列'}">
      <div class="section-heading">
        <div>
          <span class="section-eyebrow">${isEn ? 'CURATED PORTFOLIO' : '原创作品矩阵'}</span>
          <h2>${isEn ? 'Original Game Library' : '原创游戏陈列馆'}</h2>
          <p>${isEn ? 'Click any live game to launch instant fullscreen Cinema Mode.' : '点击任意已上线作品，即刻在站内影院模式全屏畅玩'}</p>
        </div>
      </div>

      <div class="catalog-toolbar">
        <div class="filter-pills">${pillsHtml}</div>
        <div class="search-wrap">
          <input
            id="game-search"
            class="search-input"
            type="search"
            placeholder="${isEn ? 'Search games... (Ctrl+K)' : '搜索游戏名或类型... (Ctrl+K)'}"
            value="${escapeHtml(searchQuery)}"
            aria-label="${isEn ? 'Search games' : '搜索游戏'}"
          />
        </div>
      </div>

      <div class="games-grid ${useBento ? 'games-grid-bento' : ''}">${cardsHtml}</div>
    </section>

    ${renderDevlogSection()}
    ${renderManifestoBand()}
  `;
}

function renderLightbox(): string {
  if (!lightboxState) return '';
  return `
    <div class="lightbox-backdrop" id="lightbox-backdrop" role="dialog" aria-modal="true">
      <figure class="lightbox-figure">
        <img src="${escapeHtml(lightboxState.src)}" alt="${escapeHtml(lightboxState.caption)}" />
        <figcaption>
          <span>${escapeHtml(lightboxState.caption)}</span>
          <button type="button" class="modal-close" id="btn-close-lightbox">${locale === 'en' ? 'Close' : '关闭'}</button>
        </figcaption>
      </figure>
    </div>
  `;
}

function render(): void {
  const root = document.getElementById('app');
  if (!root) return;
  const isEn = locale === 'en';

  let mainContent = '';
  if (route.view === 'play') {
    const targetGameId = route.gameId;
    const game = STUDIO_GAMES.find((g) => g.id === targetGameId) ?? STUDIO_GAMES[0]!;
    mainContent = renderPlayView(game, locale, cinemaLightsOff, cinemaViewport, {
      stat: statsMap[game.id] ?? { plays: 0, likes: 0 },
      isLiked: likedGames.has(game.id),
      backendMode: statsMode,
      cloudPlayerId,
      cloudStatusMsg,
    });
  } else if (route.view === 'press') {
    mainContent = renderPressKitPage(locale);
  } else if (route.view === 'about') {
    mainContent = renderAboutPage(locale);
  } else if (route.view === 'privacy') {
    mainContent = renderPrivacyPage(locale);
  } else if (route.view === 'support') {
    mainContent = renderSupportPage(locale);
  } else {
    mainContent = renderHomeView();
  }

  const selectedGame = selectedModalGameId
    ? STUDIO_GAMES.find((g) => g.id === selectedModalGameId) ?? null
    : null;

  root.innerHTML = `
    <div class="portal-shell ${cinemaLightsOff ? 'is-lights-off' : ''}">
      <header class="site-header">
        <div class="header-pill">
          <a class="brand-link" href="/" data-nav="home">
            <img class="brand-logo-img" src="/brand/dreamstar-logo.svg" alt="${STUDIO_META.name}" />
            <span class="brand-text">
              <span class="brand-title">${STUDIO_META.name}</span>
              <span class="brand-sub">${STUDIO_META.englishName}</span>
            </span>
          </a>

          <nav class="nav-links" aria-label="${isEn ? 'Primary Navigation' : '主导航'}">
            <button type="button" class="nav-btn ${route.view === 'home' || route.view === 'play' ? 'is-active' : ''}" data-nav="home">
              ${isEn ? 'Games' : '游戏陈列'}
            </button>
            <button type="button" class="nav-btn ${route.view === 'press' ? 'is-active' : ''}" data-nav="press">
              ${isEn ? 'Press Kit' : '资料包'}
            </button>
            <button type="button" class="nav-btn ${route.view === 'about' ? 'is-active' : ''}" data-nav="about">
              ${isEn ? 'About' : '关于我们'}
            </button>
            <button type="button" class="nav-btn ${route.view === 'privacy' ? 'is-active' : ''}" data-nav="privacy">
              ${isEn ? 'Privacy' : '隐私合规'}
            </button>
            <button type="button" class="nav-btn ${route.view === 'support' ? 'is-active' : ''}" data-nav="support">
              ${isEn ? 'Support' : '联系支持'}
            </button>
          </nav>

          <div class="header-tools">
            ${renderThemeHeaderControl(activeTheme, locale, themePopoverOpen)}
            <button type="button" class="tool-icon-btn" id="btn-open-cmd" title="${isEn ? 'Quick Search (Ctrl+K)' : '快捷搜索 (Ctrl+K)'}">
              <span aria-hidden="true">⌕</span>
              <kbd>Ctrl+K</kbd>
            </button>
            <button type="button" class="tool-icon-btn" id="btn-toggle-locale" title="${isEn ? 'Switch Language' : '切换中英文'}">
              ${isEn ? '中文' : 'EN'}
            </button>
          </div>
        </div>
      </header>

      <main class="main-content ${route.view === 'play' ? 'main-content-play' : ''}">
        ${mainContent}
      </main>

      <footer class="site-footer">
        <div class="footer-inner">
          <div class="footer-grid-4">
            <div class="footer-col-brand">
              <div class="footer-brand-top">
                <img src="/brand/dreamstar-logo.svg" alt="${STUDIO_META.name}" />
                <div>
                  <strong>${STUDIO_META.name}</strong>
                  <span>${STUDIO_META.englishName}</span>
                </div>
              </div>
              <p class="footer-pitch">${escapeHtml(isEn ? STUDIO_META.taglineEn : STUDIO_META.tagline)}</p>
              <div class="footer-domain-chip">https://${STUDIO_META.domain}</div>
            </div>

            <div class="footer-col">
              <h4>${isEn ? 'Featured Games' : '精选直玩作品'}</h4>
              <button type="button" data-action="play" data-game-id="cat-blade-brawl">${isEn ? 'Cat Blade Brawl' : '猫刃突围'}</button>
              <button type="button" data-action="play" data-game-id="neon-apex">NEON APEX</button>
              <button type="button" data-action="play" data-game-id="azure-horizon">${isEn ? 'Azure Horizon' : '蔚蓝地平线'}</button>
              <button type="button" data-action="play" data-game-id="taba-squishy-lab">${isEn ? 'Taba Squishy Lab' : '软软捏捏屋'}</button>
            </div>

            <div class="footer-col">
              <h4>${isEn ? 'Studio & Legal' : '工作室与合规'}</h4>
              <button type="button" data-nav="press">${isEn ? 'Press & Media Kit' : '媒体与创作者资料包'}</button>
              <button type="button" data-nav="about">${isEn ? 'About DreamStar' : '关于逐梦星空'}</button>
              <button type="button" data-nav="privacy">${isEn ? 'Privacy & Minor Policy' : '隐私政策与未成年人保护'}</button>
              <button type="button" data-nav="support">${isEn ? 'Support & Contact' : '玩家支持与商务联系'}</button>
            </div>

            <div class="footer-col">
              <h4>${isEn ? 'Visual Themes' : '切换视觉风格'}</h4>
              <div class="footer-theme-grid">
                ${STUDIO_THEMES.map(
                  (t) => `
                  <button
                    type="button"
                    class="footer-theme-chip ${t.id === activeTheme ? 'is-active' : ''}"
                    data-select-theme="${t.id}"
                  >
                    <i style="background:${t.swatches[1]}"></i>
                    ${escapeHtml(isEn ? t.nameEn : t.name)}
                  </button>`,
                ).join('')}
              </div>
            </div>
          </div>

          <div class="footer-bottom">
            <span>© ${new Date().getFullYear()} ${STUDIO_META.name} (${STUDIO_META.englishName})</span>
            <span class="health-notice">${STUDIO_META.healthNotice}</span>
          </div>
        </div>
      </footer>

      ${selectedGame ? renderGameModal(selectedGame, locale) : ''}
      ${cmdPaletteOpen ? renderCommandPalette(cmdQuery, locale) : ''}
      ${renderLightbox()}
    </div>
  `;

  bindEvents();
  setupScrollReveal();
  scheduleHeroRotation();
  renderToastOnly();
}

let revealObserver: IntersectionObserver | null = null;
function setupScrollReveal(): void {
  const targets = document.querySelectorAll<HTMLElement>('.reveal-up');
  if (targets.length === 0) return;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (reducedMotion || typeof IntersectionObserver === 'undefined') {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  revealObserver?.disconnect();
  revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver?.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -32px 0px', threshold: 0.05 },
  );
  targets.forEach((el, idx) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      el.classList.add('is-visible');
    } else {
      el.style.transitionDelay = `${Math.min(idx % 3, 2) * 50}ms`;
      revealObserver?.observe(el);
    }
  });
}

function bindPreviewContainer(box: HTMLElement): void {
  const video = box.querySelector<HTMLVideoElement>('video.card-preview-video');
  if (!video) return;
  video.addEventListener('playing', () => {
    box.classList.remove('is-video-loading');
    box.classList.add('is-video-playing');
  });
  box.addEventListener('pointerenter', () => {
    if (box.classList.contains('hero-showcase-frame')) heroHovering = true;
    const src = video.dataset.videoSrc;
    if (src && !video.getAttribute('src')) {
      video.setAttribute('src', src);
    }
    box.classList.add('is-video-loading');
    void video
      .play()
      .then(() => {
        box.classList.remove('is-video-loading');
        box.classList.add('is-video-playing');
      })
      .catch(() => {
        box.classList.remove('is-video-loading', 'is-video-playing');
      });
  });
  box.addEventListener('pointerleave', () => {
    if (box.classList.contains('hero-showcase-frame')) heroHovering = false;
    box.classList.remove('is-video-loading', 'is-video-playing');
    video.pause();
    try {
      video.currentTime = 0;
    } catch {
      // ignore seek error before metadata loads
    }
  });
}

function bindHeroEvents(slot: HTMLElement): void {
  slot.querySelectorAll<HTMLElement>('[data-hero-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.heroIdx ?? '0');
      if (!Number.isNaN(idx) && idx !== heroIndex) {
        heroIndex = idx;
        updateHeroOnly();
        scheduleHeroRotation();
      }
    });
  });

  slot.querySelectorAll<HTMLElement>('[data-action]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const action = el.dataset.action;
      const gameId = el.dataset.gameId;
      if (!gameId) return;
      if (action === 'play') {
        e.stopPropagation();
        navigate({ view: 'play', gameId });
      } else if (action === 'detail') {
        e.stopPropagation();
        selectedModalGameId = gameId;
        themePopoverOpen = false;
        render();
      }
    });
  });

  slot.querySelectorAll<HTMLElement>('[data-preview-container="true"]').forEach(bindPreviewContainer);
}

function updateHeroOnly(): void {
  const slot = document.getElementById('hero-slot');
  if (!slot) return;
  heroHovering = false;
  slot.innerHTML = renderEditorialHero();
  bindHeroEvents(slot);
}

function scheduleHeroRotation(): void {
  if (heroTimer !== null) {
    window.clearInterval(heroTimer);
    heroTimer = null;
  }
  if (route.view !== 'home') return;
  heroTimer = window.setInterval(() => {
    if (
      route.view === 'home' &&
      !selectedModalGameId &&
      !cmdPaletteOpen &&
      !lightboxState &&
      !themePopoverOpen &&
      !heroHovering
    ) {
      heroIndex = (heroIndex + 1) % HERO_FEATURED_IDS.length;
      updateHeroOnly();
    }
  }, 8000);
}

function bindEvents(): void {
  document.querySelectorAll<HTMLElement>('[data-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const target = el.dataset.nav as 'home' | 'press' | 'about' | 'privacy' | 'support';
      navigate({ view: target });
    });
  });

  // Theme picker trigger & selection buttons
  document.getElementById('btn-theme-toggle')?.addEventListener('click', (e) => {
    e.stopPropagation();
    themePopoverOpen = !themePopoverOpen;
    render();
  });

  document.querySelectorAll<HTMLElement>('[data-select-theme]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const next = btn.dataset.selectTheme;
      if (isValidThemeId(next)) {
        selectTheme(next);
      }
    });
  });

  // Hero switcher (partial DOM update only — zero layout shift or flicker below!)
  document.querySelectorAll<HTMLElement>('[data-hero-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.heroIdx ?? '0');
      if (!Number.isNaN(idx) && idx !== heroIndex) {
        heroIndex = idx;
        updateHeroOnly();
        scheduleHeroRotation();
      }
    });
  });

  // Genre pills
  document.querySelectorAll<HTMLElement>('[data-genre]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeGenre = (btn.dataset.genre as GameGenre) ?? 'all';
      render();
    });
  });

  // Search box
  const searchInput = document.getElementById('game-search') as HTMLInputElement | null;
  searchInput?.addEventListener('input', () => {
    searchQuery = searchInput.value;
    const pos = searchInput.selectionStart ?? searchQuery.length;
    render();
    const nextInput = document.getElementById('game-search') as HTMLInputElement | null;
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(pos, pos);
    }
  });

  // Game actions (play / detail)
  document.querySelectorAll<HTMLElement>('[data-action]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const action = el.dataset.action;
      const gameId = el.dataset.gameId;
      if (!gameId) return;
      if (action === 'play') {
        e.stopPropagation();
        navigate({ view: 'play', gameId });
      } else if (action === 'detail') {
        e.stopPropagation();
        selectedModalGameId = gameId;
        themePopoverOpen = false;
        render();
      }
    });
  });

  // Like button toggle (Card & Cinema Dock)
  document.querySelectorAll<HTMLElement>('[data-like-game]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const gameId = btn.dataset.likeGame;
      if (!gameId) return;
      const wasLiked = likedGames.has(gameId);
      const delta: 1 | -1 = wasLiked ? -1 : 1;
      if (wasLiked) likedGames.delete(gameId);
      else likedGames.add(gameId);
      writeLikedSet(likedGames);
      const snapshotBefore = { ...statsMap };
      const prev = snapshotBefore[gameId] ?? { plays: 0, likes: 0 };
      statsMap[gameId] = { plays: prev.plays, likes: Math.max(0, prev.likes + delta) };
      render();
      void toggleGameLike(gameId, delta, snapshotBefore).then(({ mode, item }) => {
        statsMode = mode;
        statsMap[gameId] = item;
        render();
      });
    });
  });

  // Hover gameplay preview video lazy play/pause with buffering indicator
  document.querySelectorAll<HTMLElement>('[data-preview-container="true"]').forEach(bindPreviewContainer);

  // Cloud Save Sync panel buttons
  const syncInput = document.getElementById('cloud-player-id') as HTMLInputElement | null;
  syncInput?.addEventListener('change', () => {
    if (setCloudPlayerId(syncInput.value)) {
      cloudPlayerId = syncInput.value.trim();
    }
  });

  const handleCloudSync = (action: 'upload' | 'download', gameId: string) => {
    const inputEl = document.getElementById('cloud-player-id') as HTMLInputElement | null;
    const rawId = inputEl?.value.trim() ?? cloudPlayerId;
    if (!setCloudPlayerId(rawId)) {
      cloudStatusMsg =
        locale === 'en'
          ? 'Sync ID must be 4-48 letters/numbers/_/-'
          : '同步口令需为 4-48 位字母、数字、下划线或短横线';
      render();
      return;
    }
    cloudPlayerId = rawId;
    cloudStatusMsg = locale === 'en' ? 'Syncing with Cloudflare D1...' : '正在连接云端同步...';
    render();
    void syncCloudSave(gameId, cloudPlayerId, action).then((res) => {
      statsMode = res.mode;
      if (res.ok) {
        cloudStatusMsg =
          action === 'upload'
            ? locale === 'en'
              ? `Backed up to D1 (v${res.version ?? 1})`
              : `已成功备份至云端（版本 v${res.version ?? 1}）`
            : locale === 'en'
              ? `Restored cloud save (v${res.version ?? 1})! Reload game to apply.`
              : `已拉取云端存档（v${res.version ?? 1}），刷新游戏即可生效！`;
      } else if (res.message === 'd1_not_bound') {
        cloudStatusMsg =
          locale === 'en'
            ? 'D1 binding (DB) not attached in Cloudflare yet — local browser save remains active.'
            : '当前 Worker 尚未绑定 D1（变量名 DB），已保留本地双槽存档；绑定后即可跨设备同步。';
      } else if (res.message === 'no_cloud_save') {
        cloudStatusMsg =
          locale === 'en' ? 'No cloud backup found for this Sync ID yet.' : '该同步口令下暂无云端备份。';
      } else {
        cloudStatusMsg =
          locale === 'en' ? `Sync failed: ${res.message}` : `同步未完成：${res.message}`;
      }
      render();
    });
  };

  document.getElementById('btn-cloud-upload')?.addEventListener('click', (e) => {
    const gid = (e.currentTarget as HTMLElement).dataset.gameId;
    if (gid) handleCloudSync('upload', gid);
  });
  document.getElementById('btn-cloud-download')?.addEventListener('click', (e) => {
    const gid = (e.currentTarget as HTMLElement).dataset.gameId;
    if (gid) handleCloudSync('download', gid);
  });

  // Lightbox triggers
  document.querySelectorAll<HTMLElement>('[data-lightbox-src]').forEach((el) => {
    el.addEventListener('click', () => {
      const src = el.dataset.lightboxSrc;
      const caption = el.dataset.lightboxCap ?? '';
      if (src) {
        lightboxState = { src, caption };
        render();
      }
    });
  });

  // Header tools
  document.getElementById('btn-open-cmd')?.addEventListener('click', () => {
    cmdPaletteOpen = true;
    themePopoverOpen = false;
    cmdQuery = '';
    render();
    document.getElementById('cmd-palette-input')?.focus();
  });

  document.getElementById('btn-toggle-locale')?.addEventListener('click', () => {
    locale = locale === 'zh' ? 'en' : 'zh';
    render();
  });

  // Cinema Play View controls
  const iframe = document.getElementById('game-iframe') as HTMLIFrameElement | null;
  const loadingOverlay = document.getElementById('cinema-loading');
  iframe?.addEventListener('load', () => {
    loadingOverlay?.classList.add('is-hidden');
  });

  document.getElementById('btn-cinema-viewport')?.addEventListener('click', () => {
    cinemaViewport = cinemaViewport === 'desktop' ? 'mobile' : 'desktop';
    render();
  });

  document.getElementById('btn-cinema-lights')?.addEventListener('click', () => {
    cinemaLightsOff = !cinemaLightsOff;
    render();
  });

  document.getElementById('btn-cinema-fullscreen')?.addEventListener('click', () => {
    const box = document.getElementById('cinema-frame-box');
    if (box?.requestFullscreen) {
      box.requestFullscreen().catch(() => {
        showToast(locale === 'en' ? 'Fullscreen blocked by browser' : '浏览器拦截了全屏请求');
      });
    }
  });

  document.getElementById('btn-copy-play-link')?.addEventListener('click', () => {
    navigator.clipboard?.writeText(window.location.href).then(
      () => showToast(locale === 'en' ? 'Link copied!' : '已复制作品影院链接，快分享给好友吧！'),
      () => showToast(window.location.href),
    );
  });

  // Press Kit copy button
  document.getElementById('btn-copy-boilerplate')?.addEventListener('click', () => {
    const text = document.getElementById('press-boilerplate-text')?.textContent ?? '';
    navigator.clipboard?.writeText(text).then(
      () => showToast(locale === 'en' ? 'Studio boilerplate copied!' : '已复制逐梦星空工作室官方简介！'),
      () => showToast(locale === 'en' ? 'Please copy manually' : '请手动选中文字复制'),
    );
  });

  // Modal close
  const modalBackdrop = document.getElementById('game-modal-backdrop');
  modalBackdrop?.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) {
      selectedModalGameId = null;
      render();
    }
  });
  document.getElementById('btn-close-modal')?.addEventListener('click', () => {
    selectedModalGameId = null;
    render();
  });

  // Command palette
  const cmdBackdrop = document.getElementById('cmd-palette-backdrop');
  cmdBackdrop?.addEventListener('click', (e) => {
    if (e.target === cmdBackdrop) {
      cmdPaletteOpen = false;
      render();
    }
  });
  const cmdInput = document.getElementById('cmd-palette-input') as HTMLInputElement | null;
  cmdInput?.addEventListener('input', () => {
    cmdQuery = cmdInput.value;
    const pos = cmdInput.selectionStart ?? cmdQuery.length;
    render();
    const next = document.getElementById('cmd-palette-input') as HTMLInputElement | null;
    if (next) {
      next.focus();
      next.setSelectionRange(pos, pos);
    }
  });

  // Lightbox close
  const lightboxBackdrop = document.getElementById('lightbox-backdrop');
  lightboxBackdrop?.addEventListener('click', (e) => {
    if (e.target === lightboxBackdrop) {
      lightboxState = null;
      render();
    }
  });
  document.getElementById('btn-close-lightbox')?.addEventListener('click', () => {
    lightboxState = null;
    render();
  });
}

// Dismiss theme popover on outside click
document.addEventListener('click', (e) => {
  if (!themePopoverOpen) return;
  const target = e.target as HTMLElement | null;
  if (!target?.closest('.theme-picker-wrap')) {
    themePopoverOpen = false;
    render();
  }
});

// Subtle mouse-tracking spotlight on cards & showcase frame
document.addEventListener('pointermove', (e) => {
  const card = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-spotlight="true"]');
  if (!card) return;
  const rect = card.getBoundingClientRect();
  card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
  card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
});

window.addEventListener('popstate', () => {
  route = parseRoute(window.location.pathname);
  selectedModalGameId = null;
  cmdPaletteOpen = false;
  themePopoverOpen = false;
  lightboxState = null;
  render();
});

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    cmdPaletteOpen = !cmdPaletteOpen;
    themePopoverOpen = false;
    cmdQuery = '';
    render();
    if (cmdPaletteOpen) document.getElementById('cmd-palette-input')?.focus();
    return;
  }
  if (e.key === 'Escape') {
    if (lightboxState) {
      lightboxState = null;
      render();
    } else if (themePopoverOpen) {
      themePopoverOpen = false;
      render();
    } else if (cmdPaletteOpen) {
      cmdPaletteOpen = false;
      render();
    } else if (selectedModalGameId) {
      selectedModalGameId = null;
      render();
    }
  }
});

window.addEventListener('beforeunload', () => ambient.destroy());

render();

void fetchAllStats().then(({ mode, stats }) => {
  statsMode = mode;
  statsMap = { ...statsMap, ...stats };
  render();
});
