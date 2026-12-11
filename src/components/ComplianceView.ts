import { STUDIO_GAMES, STUDIO_META, type Locale } from '../data/games';
import { escapeHtml } from './GameCard';

export function renderAboutPage(locale: Locale): string {
  const liveCount = STUDIO_GAMES.filter((g) => g.r2Live).length;
  return `
    <section class="doc-section">
      <div class="doc-hero-row">
        <img class="doc-brand-logo" src="/brand/dreamstar-logo.svg" alt="${STUDIO_META.name}" />
        <div>
          <h1>${locale === 'en' ? `About ${STUDIO_META.englishName}` : `关于${STUDIO_META.name}`}</h1>
          <p class="doc-lead">${STUDIO_META.englishName} · ${locale === 'en' ? STUDIO_META.taglineEn : STUDIO_META.tagline}</p>
        </div>
      </div>

      <p>
        ${
          locale === 'en'
            ? 'DreamStar Studio is an independent game studio dedicated to crafting tactile, instant-play original games across Web, TapTap MiniGame, and Mobile.'
            : '逐梦星空工作室（DreamStar Studio）是一支专注原创跨端精品游戏的独立研发团队。我们相信好游戏不该被漫长下载挡在门外——无论在桌面浏览器、手机、iPad 还是 TapTap 小游戏，点开即可享受 60~120 帧丝滑手感与沉浸视听体验。'
        }
      </p>

      <div class="doc-grid">
        <div class="doc-card">
          <h3>🌌 多元原创矩阵</h3>
          <p>覆盖动作肉鸽、3D 街头竞速、物理 ASMR 解压、东方水墨塔防与复古像素冒险，当前陈列 ${STUDIO_GAMES.length} 款原创作品（${liveCount} 款支持官网影院即时直玩）。</p>
        </div>
        <div class="doc-card">
          <h3>⚡ 零等待即点即玩</h3>
          <p>全线作品基于自研跨平台 SDK 与全球边缘云托管构建，首包轻盈秒开，支持跨设备云存档与离线存档码双保险。</p>
        </div>
        <div class="doc-card">
          <h3>🛡️ 克制商业与合规</h3>
          <p>严守国家网络游戏合规标准与未成年人保护体系，重视每一条玩家反馈，坚持高频打磨玩法深度与打击感。</p>
        </div>
      </div>

      <h2>官方阵地</h2>
      <p>
        官方网站：<strong>https://${STUDIO_META.domain}</strong><br />
        GitHub 开源组织：<a href="${STUDIO_META.githubOrgUrl}" target="_blank" rel="noopener noreferrer" style="color:#38bdf8">${STUDIO_META.githubOrgUrl}</a><br />
        官方联系邮箱：<strong>${STUDIO_META.email}</strong>
      </p>
    </section>
  `;
}

export function renderPressKitPage(locale: Locale): string {
  const boilerplateZh = `逐梦星空工作室（DreamStar Studio）是一家专注原创跨端精品游戏的独立研发工作室，代表作包括科幻国风动作肉鸽《猫刃突围》、3D 未来街机赛车《NEON APEX》、3D 物理 ASMR 手作解压游戏《软软捏捏屋》以及复古像素冒险《星辉物语》《星枢跃者》等。官网 https://${STUDIO_META.domain} 支持全线作品影院模式即点即玩。`;

  const assetCards = STUDIO_GAMES.map(
    (g) => `
    <div class="press-asset-card">
      <img src="${escapeHtml(g.cover)}" alt="${escapeHtml(g.title)}" loading="lazy" />
      <div class="press-asset-meta">
        <strong>${escapeHtml(g.title)} · ${escapeHtml(g.version)}</strong>
        <a class="dock-btn" href="${escapeHtml(g.cover)}" download="${escapeHtml(g.id)}-cover">↓ 下载封面</a>
      </div>
    </div>`,
  ).join('');

  return `
    <section class="doc-section doc-section-wide">
      <h1>${locale === 'en' ? 'Press & Creator Media Kit' : '媒体与创作者资料包（Press Kit）'}</h1>
      <p class="doc-lead">
        ${
          locale === 'en'
            ? 'Official logos, high-resolution covers, screenshots, and boilerplate copy for TapTap editors, streamers, and press.'
            : '欢迎 TapTap 运营、视频 UP 主、游戏媒体与社区创作者自由下载使用以下官方品牌标识、高清封面与简介文案。'
        }
      </p>

      <h2>1. 工作室品牌标识与官方简介</h2>
      <div class="press-brand-row">
        <div class="press-logo-box">
          <img src="/brand/dreamstar-logo.svg" alt="DreamStar Studio Logo" />
          <a class="btn-secondary" href="/brand/dreamstar-logo.svg" download="dreamstar-studio-logo.svg">↓ 下载透明矢量 Logo (SVG)</a>
        </div>
        <div class="press-copy-box">
          <strong>官方标准简介（可直接引用）</strong>
          <p id="press-boilerplate-text">${escapeHtml(boilerplateZh)}</p>
          <button type="button" class="btn-primary" id="btn-copy-boilerplate">📋 一键复制官方简介</button>
        </div>
      </div>

      <h2>2. 全线作品高清封面素材</h2>
      <div class="press-assets-grid">${assetCards}</div>

      <h2>3. 媒体与商务对接</h2>
      <p>
        如需无水印 4K 实机录屏、测试兑换或联运合作，请邮件联系 <strong>${STUDIO_META.email}</strong>。
      </p>
    </section>
  `;
}

export function renderPrivacyPage(locale: Locale): string {
  return `
    <section class="doc-section">
      <h1>${locale === 'en' ? 'Privacy Policy & Minor Protection' : '隐私政策与未成年人保护声明'}</h1>
      <p class="doc-lead">生效主体：${STUDIO_META.name}（${STUDIO_META.englishName} · 适用于 ${STUDIO_META.domain} 及旗下全部跨端与小游戏产品）</p>

      <h2>1. 最小必要信息原则</h2>
      <p>
        本工作室旗下游戏仅在设备本地（或经您主动授权的平台官方云存档）保存游戏进度、角色解锁记录、成就统计与画面音效设置。
        我们<strong>不会</strong>采集您的通讯录、相册、麦克风、地理位置、短信或剪贴板等无关敏感设备权限。
      </p>

      <h2>2. 第三方平台服务与激励广告说明</h2>
      <ul>
        <li>当您在 TapTap、微信小游戏等宿主平台体验时，登录授权、实名防沉迷与官方云存档由所在平台提供并遵循对应平台隐私协议。</li>
        <li>若某款游戏包含激励视频互动，仅在您主动点击触发时调用所在平台官方广告组件以完成奖励发放，绝不私自共享您的个人身份信息。</li>
      </ul>

      <h2>3. 玩家数据控制权</h2>
      <p>
        您可随时在各款游戏的「设置 → 存档与关于」中导出离线存档码、导入备份，或一键彻底清空本地存储记录。
      </p>

      <h2>4. 适龄提示与未成年人保护</h2>
      <p>
        我们严格落实国家网络游戏管理规范及 CADPA 适龄提示标准（8+ / 12+），配合发行平台实名认证与防沉迷体系运行，倡导健康合理的游戏时间安排。
      </p>
      <p><strong>${STUDIO_META.healthNotice}</strong></p>
    </section>
  `;
}

export function renderSupportPage(locale: Locale): string {
  return `
    <section class="doc-section">
      <h1>${locale === 'en' ? 'Player Support & Contact' : '玩家支持与商务联系'}</h1>
      <p class="doc-lead">遇到游戏问题、存档同步异常、玩法建议或发行合作，欢迎随时联系${STUDIO_META.name}。</p>

      <div class="doc-grid">
        <div class="doc-card">
          <h3>📮 玩家客服与 Bug 反馈</h3>
          <p>联系邮箱：<strong>${STUDIO_META.email}</strong><br />请注明游戏名称、设备/浏览器与问题现象，我们将第一时间排查修复。</p>
        </div>
        <div class="doc-card">
          <h3>💻 社区与版本追踪</h3>
          <p>可前往工作室 GitHub 组织查看最新更新日志与提交建议：<br /><a href="${STUDIO_META.githubOrgUrl}" target="_blank" rel="noopener noreferrer" style="color:#38bdf8">${STUDIO_META.githubOrgUrl}</a></p>
        </div>
        <div class="doc-card">
          <h3>🤝 发行与内容合作</h3>
          <p>欢迎小游戏平台、联运发行、视频创作者通过 <strong>${STUDIO_META.email}</strong> 洽谈合作，也可前往 <button type="button" class="inline-link-btn" data-nav="press">媒体资料包</button> 获取官方素材。</p>
        </div>
      </div>
    </section>
  `;
}
