import './styles/main.css';
import { renderAboutPage, renderPrivacyPage, renderSupportPage } from './components/ComplianceView';
import { renderGameCard } from './components/GameCard';
import { renderGameModal } from './components/GameModal';
import { GENRE_FILTERS, STUDIO_GAMES, STUDIO_META, type GameGenre } from './data/games';

type RouteId = 'home' | 'about' | 'privacy' | 'support';

let activeRoute: RouteId = parseRoute(window.location.pathname);
let activeGenre: GameGenre = 'all';
let searchQuery = '';
let selectedGameId: string | null = null;

function parseRoute(pathname: string): RouteId {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/about') return 'about';
  if (clean === '/privacy') return 'privacy';
  if (clean === '/support') return 'support';
  return 'home';
}

function navigate(route: RouteId): void {
  activeRoute = route;
  const targetPath = route === 'home' ? '/' : `/${route}`;
  if (window.location.pathname !== targetPath) {
    window.history.pushState({ route }, '', targetPath);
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
      g.subtitle.toLowerCase().includes(q) ||
      g.tagline.toLowerCase().includes(q) ||
      g.genreLabel.toLowerCase().includes(q)
    );
  });
}

function renderHomeView(): string {
  const featured = STUDIO_GAMES[0]!;
  const filtered = getFilteredGames();
  const pillsHtml = GENRE_FILTERS.map(
    (f) =>
      `<button type="button" class="pill-btn ${activeGenre === f.id ? 'is-active' : ''}" data-genre="${f.id}">${f.label}</button>`,
  ).join('');

  const cardsHtml =
    filtered.length > 0
      ? filtered.map((g) => renderGameCard(g)).join('')
      : `<div class="empty-state">没有找到匹配的游戏作品，试试切换分类或清空搜索词。</div>`;

  return `
    <section class="hero-banner">
      <div>
        <div class="hero-eyebrow">RGC ORIGINAL GAMES · 官方游戏陈列馆</div>
        <h1 class="hero-title">探索我们的<span>原创跨端游戏宇宙</span></h1>
        <p class="hero-desc">${STUDIO_META.tagline}。全站作品支持即点即玩与 TapTap 跨端体验，欢迎试玩并留下你的反馈。</p>
        <div class="hero-actions">
          <a class="btn-primary" href="${featured.playUrl}" target="_blank" rel="noopener noreferrer">
            ▶ 试玩主打《${featured.title}》
          </a>
          <button type="button" class="btn-secondary" data-nav="about">了解工作室</button>
        </div>
        <div class="hero-metrics">
          <div class="metric-item">
            <strong>${STUDIO_GAMES.length} 款</strong>
            <span>自研原创作品</span>
          </div>
          <div class="metric-item">
            <strong>即点即玩</strong>
            <span>无需下载安装</span>
          </div>
          <div class="metric-item">
            <strong>多端同步</strong>
            <span>桌面 / 手机 / TapTap</span>
          </div>
        </div>
      </div>

      <div class="hero-featured-card">
        <img src="${featured.cover}" alt="${featured.title}" />
        <div class="hero-featured-footer">
          <div>
            <h3>主打推荐 · ${featured.title}</h3>
            <p>${featured.tagline}</p>
          </div>
          <button type="button" class="btn-card-detail" data-action="detail" data-game-id="${featured.id}">详情</button>
        </div>
      </div>
    </section>

    <section aria-label="全部游戏陈列">
      <div class="catalog-toolbar">
        <div class="filter-pills">${pillsHtml}</div>
        <input
          id="game-search"
          class="search-input"
          type="search"
          placeholder="搜索游戏名、类型或关键词..."
          value="${searchQuery.replace(/"/g, '&quot;')}"
          aria-label="搜索游戏"
        />
      </div>
      <div class="games-grid">${cardsHtml}</div>
    </section>
  `;
}

function render(): void {
  const root = document.getElementById('app');
  if (!root) return;

  const mainContent =
    activeRoute === 'about'
      ? renderAboutPage()
      : activeRoute === 'privacy'
        ? renderPrivacyPage()
        : activeRoute === 'support'
          ? renderSupportPage()
          : renderHomeView();

  const selectedGame = selectedGameId ? STUDIO_GAMES.find((g) => g.id === selectedGameId) ?? null : null;

  root.innerHTML = `
    <div class="portal-shell">
      <header class="site-header">
        <div class="header-inner">
          <a class="brand-link" href="/" data-nav="home">
            <span class="brand-mark">RGC</span>
            <span class="brand-text">
              <span class="brand-title">${STUDIO_META.name}</span>
              <span class="brand-sub">${STUDIO_META.domain}</span>
            </span>
          </a>
          <nav class="nav-links" aria-label="主导航">
            <button type="button" class="nav-btn ${activeRoute === 'home' ? 'is-active' : ''}" data-nav="home">游戏陈列</button>
            <button type="button" class="nav-btn ${activeRoute === 'about' ? 'is-active' : ''}" data-nav="about">关于工作室</button>
            <button type="button" class="nav-btn ${activeRoute === 'privacy' ? 'is-active' : ''}" data-nav="privacy">隐私与合规</button>
            <button type="button" class="nav-btn ${activeRoute === 'support' ? 'is-active' : ''}" data-nav="support">联系支持</button>
          </nav>
        </div>
      </header>

      <main class="site-main">${mainContent}</main>

      <footer class="site-footer">
        <div class="footer-inner">
          <div class="footer-top">
            <span>© 2026 ${STUDIO_META.name} (${STUDIO_META.englishName}) · All Rights Reserved.</span>
            <div class="footer-links">
              <button type="button" data-nav="privacy">隐私政策与未成年人保护</button>
              <button type="button" data-nav="support">玩家反馈与合作</button>
              <a href="${STUDIO_META.githubOrgUrl}" target="_blank" rel="noopener noreferrer">GitHub</a>
            </div>
          </div>
          <div class="health-notice">${STUDIO_META.healthNotice}</div>
        </div>
      </footer>

      ${selectedGame ? renderGameModal(selectedGame) : ''}
    </div>
  `;

  bindEvents(root);
}

function bindEvents(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const target = el.dataset.nav as RouteId;
      selectedGameId = null;
      navigate(target);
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

  root.querySelectorAll<HTMLElement>('[data-action="detail"]').forEach((el) => {
    el.addEventListener('click', () => {
      const id = el.dataset.gameId;
      if (id) {
        selectedGameId = id;
        render();
      }
    });
  });

  const closeBtn = root.querySelector('#btn-close-modal');
  closeBtn?.addEventListener('click', () => {
    selectedGameId = null;
    render();
  });

  const backdrop = root.querySelector('#game-modal-backdrop');
  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      selectedGameId = null;
      render();
    }
  });
}

window.addEventListener('popstate', () => {
  activeRoute = parseRoute(window.location.pathname);
  selectedGameId = null;
  render();
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && selectedGameId) {
    selectedGameId = null;
    render();
  }
});

render();
