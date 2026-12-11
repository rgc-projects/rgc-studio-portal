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
import { renderPlayView } from './components/PlayView';
import {
  GENRE_FILTERS,
  STUDIO_DEVLOGS,
  STUDIO_GAMES,
  STUDIO_META,
  type GameGenre,
  type Locale,
} from './data/games';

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
let activeGenre: GameGenre = 'all';
let searchQuery = '';
let heroIndex = 0;
let heroTimer: number | null = null;
let selectedModalGameId: string | null = null;
let cmdPaletteOpen = false;
let cmdQuery = '';
let cinemaLightsOff = false;
let lightboxState: { src: string; caption: string } | null = null;
let toastMessage = '';
let toastTimer: number | null = null;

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
      ? parsed.filter((id): id is string => typeof id === 'string' && STUDIO_GAMES.some((g) => g.id === id)).slice(0, 4)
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
  selectedModalGameId = null;
  cmdPaletteOpen = false;
  lightboxState = null;

  const targetPath =
    next.view === 'home'
      ? '/'
      : next.view === 'play'
        ? `/play/${next.gameId}`
        : `/${next.view}`;

  if (next.view === 'play') {
    recordRecentGame(next.gameId);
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

function renderHeroStage(): string {
  const heroGames = HERO_FEATURED_IDS.map((id) => STUDIO_GAMES.find((g) => g.id === id)!).filter(Boolean);
  const current = heroGames[heroIndex % heroGames.length]!;
  const title = locale === 'en' ? current.titleEn : current.title;
  const tagline = locale === 'en' ? current.taglineEn : current.tagline;
  const genre = locale === 'en' ? current.genreLabelEn : current.genreLabel;

  const switcherHtml = heroGames
    .map(
      (g, idx) => `
      <button type="button" class="hero-thumb-btn ${idx === heroIndex % heroGames.length ? 'is-active' : ''}" data-hero-idx="${idx}">
        <img src="${escapeHtml(g.cover)}" alt="${escapeHtml(g.title)}" />
        <div class="hero-thumb-meta">
          <strong>${escapeHtml(locale === 'en' ? g.titleEn : g.title)}</strong>
          <span>${escapeHtml(locale === 'en' ? g.genreLabelEn : g.genreLabel)}</span>
        </div>
      </button>`,
    )
    .join('');

  return `
    <section class="hero-stage" style="--hero-accent:${escapeHtml(current.accentColor)}">
      <div class="hero-backdrop-wrap">
        <img class="hero-backdrop-img" src="${escapeHtml(current.cover)}" alt="${escapeHtml(title)}" />
        <div class="hero-backdrop-scrim"></div>
      </div>

      <div class="hero-content-grid">
        <div class="hero-left">
          <div class="hero-eyebrow">
            <span class="live-dot"></span>
            ${escapeHtml(genre)} · ${escapeHtml(current.version)} · ${locale === 'en' ? 'INSTANT PLAY' : '逐梦星空官方主打'}
          </div>
          <h1 class="hero-title">${escapeHtml(title)}</h1>
          <p class="hero-subtitle-line">${escapeHtml(current.subtitle)}</p>
          <p class="hero-desc">${escapeHtml(tagline)}</p>

          <div class="hero-actions">
            <button type="button" class="btn-primary btn-hero-play" data-action="play" data-game-id="${escapeHtml(current.id)}">
              ▶ ${locale === 'en' ? 'Play in Cinema Mode' : '进入影院即刻试玩'}
            </button>
            <button type="button" class="btn-secondary" data-action="detail" data-game-id="${escapeHtml(current.id)}">
              ${locale === 'en' ? 'Game Details' : '作品详情与截图'}
            </button>
          </div>

          <div class="hero-metrics">
            <div class="metric-item">
              <strong>${STUDIO_GAMES.length} ${locale === 'en' ? 'Titles' : '款原创'}</strong>
              <span>${locale === 'en' ? 'Original Portfolio' : '全自研精品矩阵'}</span>
            </div>
            <div class="metric-item">
              <strong>${STUDIO_GAMES.filter((g) => g.r2Live).length} ${locale === 'en' ? 'Instant' : '款直玩'}</strong>
              <span>${locale === 'en' ? 'Zero Download' : '点开即入影院'}</span>
            </div>
            <div class="metric-item">
              <strong>60–120 FPS</strong>
              <span>${locale === 'en' ? 'Web & TapTap' : '桌面 / 手机 / TapTap'}</span>
            </div>
          </div>
        </div>

        <div class="hero-switcher-dock" aria-label="主打作品切换">
          ${switcherHtml}
        </div>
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
    <section class="recent-bar" aria-label="最近游玩">
      <span class="recent-label">⏱ ${locale === 'en' ? 'Continue Playing' : '最近玩过'}</span>
      <div class="recent-list">${items}</div>
    </section>
  `;
}

function renderDevlogSection(): string {
  const items = STUDIO_DEVLOGS.map(
    (d) => `
    <article class="devlog-card" data-action="play" data-game-id="${escapeHtml(d.gameId)}">
      <div class="devlog-top">
        <span class="devlog-tag">${escapeHtml(d.tag)}</span>
        <span class="devlog-game">${escapeHtml(d.gameTitle)}</span>
        <time class="devlog-date">${escapeHtml(d.date)}</time>
      </div>
      <h3>${escapeHtml(locale === 'en' ? d.titleEn : d.title)}</h3>
      <p>${escapeHtml(locale === 'en' ? d.summaryEn : d.summary)}</p>
    </article>`,
  ).join('');

  return `
    <section class="devlog-section" aria-label="工作室动态">
      <div class="section-heading">
        <div>
          <h2>${locale === 'en' ? 'Studio Devlog & Updates' : '逐梦星空 · 最新研发动态'}</h2>
          <p>${locale === 'en' ? 'Continuous updates from our independent studio.' : '持续打磨玩法手感、跨端云存档与全新作品'}</p>
        </div>
        <button type="button" class="btn-secondary" data-nav="press">
          📦 ${locale === 'en' ? 'Press Kit' : '媒体与创作者资料包'}
        </button>
      </div>
      <div class="devlog-grid">${items}</div>
    </section>
  `;
}

function renderHomeView(): string {
  const filtered = getFilteredGames();
  const useBento = activeGenre === 'all' && searchQuery.trim() === '';

  const pillsHtml = GENRE_FILTERS.map(
    (f) =>
      `<button type="button" class="pill-btn ${activeGenre === f.id ? 'is-active' : ''}" data-genre="${f.id}">${escapeHtml(locale === 'en' ? f.labelEn : f.label)}</button>`,
  ).join('');

  const cardsHtml =
    filtered.length > 0
      ? filtered.map((g, idx) => renderGameCard(g, locale, useBento && idx < 2)).join('')
      : `<div class="empty-state">${locale === 'en' ? 'No matching games found.' : '没有找到匹配的游戏作品，试试切换分类或清空搜索词。'}</div>`;

  return `
    ${renderHeroStage()}
    ${renderRecentStrip()}

    <section class="catalog-section" aria-label="全部游戏陈列">
      <div class="section-heading">
        <div>
          <h2>${locale === 'en' ? 'Original Game Library' : '原创游戏陈列馆'}</h2>
          <p>${locale === 'en' ? 'Click any live game to launch instant fullscreen Cinema Mode.' : '点击任意已上线作品，即刻在站内影院模式全屏畅玩'}</p>
        </div>
      </div>

      <div class="catalog-toolbar">
        <div class="filter-pills">${pillsHtml}</div>
        <div class="search-wrap">
          <input
            id="game-search"
            class="search-input"
            type="search"
            placeholder="${locale === 'en' ? 'Search games... (Ctrl+K)' : '搜索游戏名或类型... (Ctrl+K)'}"
            value="${escapeHtml(searchQuery)}"
            aria-label="搜索游戏"
          />
        </div>
      </div>

      <div class="games-grid ${useBento ? 'games-grid-bento' : ''}">${cardsHtml}</div>
    </section>

    ${renderDevlogSection()}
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
          <button type="button" class="modal-close" id="btn-close-lightbox">关闭</button>
        </figcaption>
      </figure>
    </div>
  `;
}

function render(): void {
  const root = document.getElementById('app');
  if (!root) return;

  let mainContent = '';
  if (route.view === 'play') {
    const targetGameId = route.gameId;
    const game = STUDIO_GAMES.find((g) => g.id === targetGameId) ?? STUDIO_GAMES[0]!;
    mainContent = renderPlayView(game, locale, cinemaLightsOff);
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
        <div class="header-inner">
          <a class="brand-link" href="/" data-nav="home">
            <img class="brand-logo-img" src="/brand/dreamstar-logo.svg" alt="${STUDIO_META.name}" />
            <span class="brand-text">
              <span class="brand-title">${STUDIO_META.name}</span>
              <span class="brand-sub">${STUDIO_META.englishName}</span>
            </span>
          </a>

          <nav class="nav-links" aria-label="主导航">
            <button type="button" class="nav-btn ${route.view === 'home' || route.view === 'play' ? 'is-active' : ''}" data-nav="home">${locale === 'en' ? 'Games' : '游戏陈列'}</button>
            <button type="button" class="nav-btn ${route.view === 'press' ? 'is-active' : ''}" data-nav="press">${locale === 'en' ? 'Press Kit' : '资料包'}</button>
            <button type="button" class="nav-btn ${route.view === 'about' ? 'is-active' : ''}" data-nav="about">${locale === 'en' ? 'About' : '关于我们'}</button>
            <button type="button" class="nav-btn ${route.view === 'privacy' ? 'is-active' : ''}" data-nav="privacy">${locale === 'en' ? 'Privacy' : '隐私合规'}</button>
            <button type="button" class="nav-btn ${route.view === 'support' ? 'is-active' : ''}" data-nav="support">${locale === 'en' ? 'Support' : '联系支持'}</button>
          </nav>

          <div class="header-tools">
            <button type="button" class="tool-pill" id="btn-open-cmd" title="快速搜索 (Ctrl+K)">
              🔍 <span>Ctrl+K</span>
            </button>
            <button type="button" class="tool-pill" id="btn-toggle-locale" title="切换中英文">
              ${locale === 'zh' ? 'EN' : '中文'}
            </button>
          </div>
        </div>
      </header>

      <main class="site-main">${mainContent}</main>

      <footer class="site-footer">
        <div class="footer-inner">
          <div class="footer-top">
            <div class="footer-brand">
              <img src="/brand/dreamstar-logo.svg" alt="" />
              <span>© 2026 ${STUDIO_META.name} (${STUDIO_META.englishName}) · ${STUDIO_META.domain}</span>
            </div>
            <div class="footer-links">
              <button type="button" data-nav="press">媒体资料包</button>
              <button type="button" data-nav="privacy">隐私政策与未成年人保护</button>
              <button type="button" data-nav="support">玩家支持</button>
              <a href="${STUDIO_META.githubOrgUrl}" target="_blank" rel="noopener noreferrer">GitHub</a>
            </div>
          </div>
          <div class="health-notice">${STUDIO_META.healthNotice}</div>
        </div>
      </footer>

      ${selectedGame ? renderGameModal(selectedGame, locale) : ''}
      ${cmdPaletteOpen ? renderCommandPalette(cmdQuery, locale) : ''}
      ${renderLightbox()}
    </div>
  `;

  bindEvents(root);
  resetHeroAutoRotate();
}

function resetHeroAutoRotate(): void {
  if (heroTimer !== null) {
    window.clearInterval(heroTimer);
    heroTimer = null;
  }
  if (route.view !== 'home') return;
  heroTimer = window.setInterval(() => {
    if (selectedModalGameId || cmdPaletteOpen || lightboxState || document.hidden) return;
    heroIndex = (heroIndex + 1) % HERO_FEATURED_IDS.length;
    render();
  }, 7500);
}

function bindEvents(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const target = el.dataset.nav as Exclude<RouteState['view'], 'play'>;
      navigate({ view: target });
    });
  });

  root.querySelectorAll<HTMLElement>('[data-hero-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      heroIndex = Number(btn.dataset.heroIdx ?? 0);
      render();
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-genre]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeGenre = (btn.dataset.genre as GameGenre) ?? 'all';
      render();
    });
  });

  const searchEl = root.querySelector<HTMLInputElement>('#game-search');
  if (searchEl) {
    searchEl.addEventListener('input', () => {
      searchQuery = searchEl.value;
      const caret = searchEl.selectionStart ?? searchQuery.length;
      render();
      const nextInput = document.getElementById('game-search') as HTMLInputElement | null;
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(caret, caret);
      }
    });
  }

  root.querySelectorAll<HTMLElement>('[data-action="play"]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = el.dataset.gameId;
      if (id) navigate({ view: 'play', gameId: id });
    });
  });

  root.querySelectorAll<HTMLElement>('[data-action="detail"]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = el.dataset.gameId;
      if (id) {
        selectedModalGameId = id;
        render();
      }
    });
  });

  // Cinema play page controls
  const iframe = root.querySelector<HTMLIFrameElement>('#game-iframe');
  const loadingOverlay = root.querySelector<HTMLElement>('#cinema-loading');
  if (iframe && loadingOverlay) {
    iframe.addEventListener('load', () => {
      loadingOverlay.classList.add('is-hidden');
      try {
        iframe.contentWindow?.focus();
      } catch {
        // ignore cross-origin focus error
      }
    });
  }

  root.querySelector('#btn-cinema-lights')?.addEventListener('click', () => {
    cinemaLightsOff = !cinemaLightsOff;
    document.querySelector('.portal-shell')?.classList.toggle('is-lights-off', cinemaLightsOff);
    document.querySelector('.play-page')?.classList.toggle('cinema-lights-off', cinemaLightsOff);
    const btn = document.getElementById('btn-cinema-lights');
    if (btn) {
      btn.classList.toggle('is-active', cinemaLightsOff);
      btn.textContent = cinemaLightsOff
        ? `🌙 ${locale === 'en' ? 'Lights On' : '恢复灯光'}`
        : `🌙 ${locale === 'en' ? 'Cinema Mode' : '影院关灯'}`;
    }
  });

  root.querySelector('#btn-cinema-fullscreen')?.addEventListener('click', () => {
    const box = document.getElementById('cinema-frame-box');
    if (!box) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else {
      void box.requestFullscreen().catch(() => {
        showToast('当前浏览器不支持内嵌全屏，可点击「新窗口」畅玩');
      });
    }
  });

  root.querySelector('#btn-copy-play-link')?.addEventListener('click', () => {
    void navigator.clipboard
      ?.writeText(window.location.href)
      .then(() => showToast(locale === 'en' ? 'Play link copied!' : '已复制当前影院试玩链接'))
      .catch(() => showToast(window.location.href));
  });

  root.querySelector('#btn-copy-boilerplate')?.addEventListener('click', () => {
    const text = document.getElementById('press-boilerplate-text')?.textContent ?? '';
    void navigator.clipboard
      ?.writeText(text)
      .then(() => showToast('已复制逐梦星空工作室官方简介'))
      .catch(() => {});
  });

  // Header tools
  root.querySelector('#btn-toggle-locale')?.addEventListener('click', () => {
    locale = locale === 'zh' ? 'en' : 'zh';
    render();
  });

  root.querySelector('#btn-open-cmd')?.addEventListener('click', () => {
    cmdPaletteOpen = true;
    cmdQuery = '';
    render();
    document.getElementById('cmd-palette-input')?.focus();
  });

  // Command palette
  const cmdInput = root.querySelector<HTMLInputElement>('#cmd-palette-input');
  if (cmdInput) {
    cmdInput.addEventListener('input', () => {
      cmdQuery = cmdInput.value;
      const pos = cmdInput.selectionStart ?? cmdQuery.length;
      render();
      const next = document.getElementById('cmd-palette-input') as HTMLInputElement | null;
      if (next) {
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    });
  }

  root.querySelectorAll<HTMLElement>('[data-cmd-play]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.cmdPlay;
      const g = STUDIO_GAMES.find((x) => x.id === id);
      cmdPaletteOpen = false;
      if (!g) return;
      if (g.r2Live) navigate({ view: 'play', gameId: g.id });
      else {
        selectedModalGameId = g.id;
        render();
      }
    });
  });

  root.querySelector('#cmd-palette-backdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      cmdPaletteOpen = false;
      render();
    }
  });

  // Modal & Lightbox
  root.querySelector('#btn-close-modal')?.addEventListener('click', () => {
    selectedModalGameId = null;
    render();
  });
  root.querySelector('#game-modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      selectedModalGameId = null;
      render();
    }
  });

  root.querySelectorAll<HTMLElement>('[data-lightbox-src]').forEach((el) => {
    el.addEventListener('click', () => {
      const src = el.dataset.lightboxSrc;
      if (!src) return;
      lightboxState = { src, caption: el.dataset.lightboxCap ?? '' };
      render();
    });
  });
  root.querySelector('#btn-close-lightbox')?.addEventListener('click', () => {
    lightboxState = null;
    render();
  });
  root.querySelector('#lightbox-backdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      lightboxState = null;
      render();
    }
  });
}

/** Subtle twinkling starry night sky canvas celebrating 逐梦星空工作室. */
function mountStarfield(): void {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'starfield-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  interface Star {
    x: number;
    y: number;
    r: number;
    phase: number;
    speed: number;
  }

  let stars: Star[] = [];
  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = Math.min(72, Math.max(32, Math.floor((canvas.width * canvas.height) / 22000)));
    stars = Array.from({ length: count }, (_, i) => ({
      x: ((i * 7919) % 1000) / 1000 * canvas.width,
      y: ((i * 6271) % 1000) / 1000 * canvas.height,
      r: 0.7 + ((i * 31) % 14) / 10,
      phase: (i * 1.7) % (Math.PI * 2),
      speed: 0.4 + ((i * 19) % 10) * 0.08,
    }));
  };
  resize();
  window.addEventListener('resize', resize);

  let raf = 0;
  const draw = (tMs: number) => {
    if (!document.hidden) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const t = tMs * 0.001;
      for (const s of stars) {
        const alpha = 0.22 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        ctx.fillStyle = `rgba(224, 242, 254, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    raf = requestAnimationFrame(draw);
  };
  raf = requestAnimationFrame(draw);
  window.addEventListener('beforeunload', () => cancelAnimationFrame(raf));
}

window.addEventListener('popstate', () => {
  route = parseRoute(window.location.pathname);
  selectedModalGameId = null;
  cmdPaletteOpen = false;
  lightboxState = null;
  render();
});

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    cmdPaletteOpen = !cmdPaletteOpen;
    cmdQuery = '';
    render();
    if (cmdPaletteOpen) document.getElementById('cmd-palette-input')?.focus();
    return;
  }
  if (e.key === 'Escape') {
    if (lightboxState) {
      lightboxState = null;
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

mountStarfield();
render();
