import { STUDIO_GAMES, STUDIO_META, type Locale } from '../data/games';
import { escapeHtml } from './GameCard';

export function renderAboutPage(locale: Locale): string {
  const isEn = locale === 'en';
  const liveCount = STUDIO_GAMES.filter((g) => g.r2Live).length;
  return `
    <section class="doc-section">
      <div class="doc-hero-row">
        <img class="doc-brand-logo" src="/brand/dreamstar-logo.svg" alt="${STUDIO_META.name}" />
        <div>
          <span class="doc-kicker">${isEn ? 'INDEPENDENT GAME STUDIO' : '独立原创游戏研发工作室'}</span>
          <h1>${isEn ? `About ${STUDIO_META.englishName}` : `关于${STUDIO_META.name}`}</h1>
          <p class="doc-lead">${STUDIO_META.englishName} · ${isEn ? STUDIO_META.taglineEn : STUDIO_META.tagline}</p>
        </div>
      </div>

      <p>
        ${
          isEn
            ? 'DreamStar Studio is an independent game studio dedicated to crafting tactile, instant-play original games across Web, TapTap MiniGame, and Mobile. We believe great games should launch in seconds—delivering silky 60–120 FPS gameplay without waiting on heavy downloads.'
            : '逐梦星空工作室（DreamStar Studio）是一支专注原创跨端精品游戏的独立研发团队。我们相信好游戏不该被漫长下载挡在门外——无论在桌面浏览器、手机、iPad 还是 TapTap 小游戏，点开即可享受 60~120 帧丝滑手感与沉浸视听体验。'
        }
      </p>

      <div class="doc-grid">
        <div class="doc-card">
          <h3>🌌 ${isEn ? 'Original Multi-Genre Portfolio' : '多元原创矩阵'}</h3>
          <p>${
            isEn
              ? `Spanning Action Roguelite, 3D Arcade Racing, Physics ASMR, Ink-Wash Strategy TD, and Pixel Adventure — ${STUDIO_GAMES.length} original titles (${liveCount} instant-play live today).`
              : `覆盖动作肉鸽、3D 街头竞速、物理 ASMR 解压、东方水墨塔防与复古像素冒险，当前陈列 ${STUDIO_GAMES.length} 款原创作品（${liveCount} 款支持官网影院即时直玩）。`
          }</p>
        </div>
        <div class="doc-card">
          <h3>⚡ ${isEn ? 'Zero-Wait Instant Play' : '零等待即点即玩'}</h3>
          <p>${
            isEn
              ? 'Built on our in-house cross-platform game SDK and global edge cloud hosting, featuring instant loading, cloud saves, and portable offline save codes.'
              : '全线作品基于自研跨平台 SDK 与全球边缘云托管构建，首包轻盈秒开，支持跨设备云存档与离线存档码双保险。'
          }</p>
        </div>
        <div class="doc-card">
          <h3>🛡️ ${isEn ? 'Player-First & Compliant' : '克制商业与合规'}</h3>
          <p>${
            isEn
              ? 'Committed to transparent privacy practices, minor protection standards, and continuous post-launch polish driven by real player feedback.'
              : '严守国家网络游戏合规标准与未成年人保护体系，重视每一条玩家反馈，坚持高频打磨玩法深度与打击感。'
          }</p>
        </div>
      </div>

      <h2>${isEn ? 'Official Channels' : '官方阵地'}</h2>
      <p>
        ${isEn ? 'Official Portal' : '官方网站'}：<strong>https://${STUDIO_META.domain}</strong><br />
        ${isEn ? 'GitHub Organization' : 'GitHub 开源组织'}：<a class="accent-link" href="${STUDIO_META.githubOrgUrl}" target="_blank" rel="noopener noreferrer">${STUDIO_META.githubOrgUrl}</a><br />
        ${isEn ? 'Contact Email' : '官方联系邮箱'}：<strong>${STUDIO_META.email}</strong>
      </p>
    </section>
  `;
}

export function renderPressKitPage(locale: Locale): string {
  const isEn = locale === 'en';
  const boilerplate = isEn
    ? `DreamStar Studio (逐梦星空工作室) is an independent game studio crafting instant-play, high-craft cross-platform titles including Cat Blade Brawl, NEON APEX, Taba Squishy Lab, Starlight Story, and Chrono Hop. All live titles are playable instantly in Cinema Mode at https://${STUDIO_META.domain}.`
    : `逐梦星空工作室（DreamStar Studio）是一家专注原创跨端精品游戏的独立研发工作室，代表作包括科幻国风动作肉鸽《猫刃突围》、3D 未来街机赛车《NEON APEX》、3D 物理 ASMR 手作解压游戏《软软捏捏屋》以及复古像素冒险《星辉物语》《星枢跃者》等。官网 https://${STUDIO_META.domain} 支持全线作品影院模式即点即玩。`;

  const assetCards = STUDIO_GAMES.map(
    (g) => `
    <div class="press-asset-card">
      <img src="${escapeHtml(g.cover)}" alt="${escapeHtml(isEn ? g.titleEn : g.title)}" loading="lazy" />
      <div class="press-asset-meta">
        <strong>${escapeHtml(isEn ? g.titleEn : g.title)} · ${escapeHtml(g.version)}</strong>
        <a class="dock-btn" href="${escapeHtml(g.cover)}" download="${escapeHtml(g.id)}-cover">↓ ${isEn ? 'Download' : '下载封面'}</a>
      </div>
    </div>`,
  ).join('');

  return `
    <section class="doc-section doc-section-wide">
      <span class="doc-kicker">${isEn ? 'MEDIA & CREATORS' : '媒体与创作者中心'}</span>
      <h1>${isEn ? 'Press & Creator Media Kit' : '媒体与创作者资料包（Press Kit）'}</h1>
      <p class="doc-lead">
        ${
          isEn
            ? 'Official logos, high-resolution covers, screenshots, and boilerplate copy for TapTap editors, streamers, and press.'
            : '欢迎 TapTap 运营、视频 UP 主、游戏媒体与社区创作者自由下载使用以下官方品牌标识、高清封面与简介文案。'
        }
      </p>

      <h2>${isEn ? '1. Brand Identity & Official Boilerplate' : '1. 工作室品牌标识与官方简介'}</h2>
      <div class="press-brand-row">
        <div class="press-logo-box">
          <img src="/brand/dreamstar-logo.svg" alt="DreamStar Studio Logo" />
          <a class="btn-secondary" href="/brand/dreamstar-logo.svg" download="dreamstar-studio-logo.svg">↓ ${isEn ? 'Download Vector Logo (SVG)' : '下载透明矢量 Logo (SVG)'}</a>
        </div>
        <div class="press-copy-box">
          <strong>${isEn ? 'Official Studio Boilerplate' : '官方标准简介（可直接引用）'}</strong>
          <p id="press-boilerplate-text">${escapeHtml(boilerplate)}</p>
          <button type="button" class="btn-primary" id="btn-copy-boilerplate">📋 ${isEn ? 'Copy Boilerplate' : '一键复制官方简介'}</button>
        </div>
      </div>

      <h2>${isEn ? '2. High-Resolution Game Covers' : '2. 全线作品高清封面素材'}</h2>
      <div class="press-assets-grid">${assetCards}</div>

      <h2>${isEn ? '3. Media & Publishing Inquiries' : '3. 媒体与商务对接'}</h2>
      <p>
        ${
          isEn
            ? `For watermark-free 4K gameplay footage, review keys, or publishing partnerships, email <strong>${STUDIO_META.email}</strong>.`
            : `如需无水印 4K 实机录屏、测试兑换或联运合作，请邮件联系 <strong>${STUDIO_META.email}</strong>。`
        }
      </p>
    </section>
  `;
}

export function renderPrivacyPage(locale: Locale): string {
  const isEn = locale === 'en';
  return `
    <section class="doc-section">
      <span class="doc-kicker">${isEn ? 'COMPLIANCE & TRUST' : '合规与隐私保护'}</span>
      <h1>${isEn ? 'Privacy Policy & Minor Protection' : '隐私政策与未成年人保护声明'}</h1>
      <p class="doc-lead">
        ${
          isEn
            ? `Entity: ${STUDIO_META.englishName} (${STUDIO_META.name}) · Applies to ${STUDIO_META.domain} and all studio cross-platform titles.`
            : `生效主体：${STUDIO_META.name}（${STUDIO_META.englishName} · 适用于 ${STUDIO_META.domain} 及旗下全部跨端与小游戏产品）`
        }
      </p>

      <h2>${isEn ? '1. Data Minimization Principle' : '1. 最小必要信息原则'}</h2>
      <p>
        ${
          isEn
            ? 'Our games store progress, unlocks, achievements, and audio/visual preferences locally on your device or via platform-authorized cloud save services. We <strong>never</strong> access contacts, photo libraries, microphones, precise location, SMS, or unrelated sensitive device permissions.'
            : '本工作室旗下游戏仅在设备本地（或经您主动授权的平台官方云存档）保存游戏进度、角色解锁记录、成就统计与画面音效设置。我们<strong>不会</strong>采集您的通讯录、相册、麦克风、地理位置、短信或剪贴板等无关敏感设备权限。'
        }
      </p>

      <h2>${isEn ? '2. Platform Services & Optional Rewarded Ads' : '2. 第三方平台服务与激励广告说明'}</h2>
      <ul>
        <li>${
          isEn
            ? 'When playing on TapTap or WeChat MiniGame, authentication, real-name verification, and official cloud saves are handled by the host platform under its privacy policy.'
            : '当您在 TapTap、微信小游戏等宿主平台体验时，登录授权、实名防沉迷与官方云存档由所在平台提供并遵循对应平台隐私协议。'
        }</li>
        <li>${
          isEn
            ? 'Where rewarded video is offered, it is triggered strictly on explicit user tap via official platform SDKs without sharing personal identity data.'
            : '若某款游戏包含激励视频互动，仅在您主动点击触发时调用所在平台官方广告组件以完成奖励发放，绝不私自共享您的个人身份信息。'
        }</li>
      </ul>

      <h2>${isEn ? '3. Full Player Control Over Saves' : '3. 玩家数据控制权'}</h2>
      <p>
        ${
          isEn
            ? 'You can export portable save codes, restore backups, or wipe local game data at any time under in-game Settings → Save & About.'
            : '您可随时在各款游戏的「设置 → 存档与关于」中导出离线存档码、导入备份，或一键彻底清空本地存储记录。'
        }
      </p>

      <h2>${isEn ? '4. Age Rating & Healthy Play' : '4. 适龄提示与未成年人保护'}</h2>
      <p>
        ${
          isEn
            ? 'All titles carry clear CADPA age ratings (8+ / 12+) and adhere to platform minor protection systems to encourage balanced, healthy gaming habits.'
            : '我们严格落实国家网络游戏管理规范及 CADPA 适龄提示标准（8+ / 12+），配合发行平台实名认证与防沉迷体系运行，倡导健康合理的游戏时间安排。'
        }
      </p>
      <p><strong>${STUDIO_META.healthNotice}</strong></p>
    </section>
  `;
}

export function renderSupportPage(locale: Locale): string {
  const isEn = locale === 'en';
  return `
    <section class="doc-section">
      <span class="doc-kicker">${isEn ? 'CONTACT & HELP' : '玩家支持与合作'}</span>
      <h1>${isEn ? 'Player Support & Contact' : '玩家支持与商务联系'}</h1>
      <p class="doc-lead">
        ${
          isEn
            ? `Questions, bug reports, save sync help, or publishing inquiries? Reach out to ${STUDIO_META.englishName} anytime.`
            : `遇到游戏问题、存档同步异常、玩法建议或发行合作，欢迎随时联系${STUDIO_META.name}。`
        }
      </p>

      <div class="doc-grid">
        <div class="doc-card">
          <h3>📮 ${isEn ? 'Player Support & Bug Reports' : '玩家客服与 Bug 反馈'}</h3>
          <p>
            ${isEn ? 'Email' : '联系邮箱'}：<strong>${STUDIO_META.email}</strong><br />
            ${
              isEn
                ? 'Please include the game title, device/browser, and a brief description so we can investigate quickly.'
                : '请注明游戏名称、设备/浏览器与问题现象，我们将第一时间排查修复。'
            }
          </p>
        </div>
        <div class="doc-card">
          <h3>💻 ${isEn ? 'Community & Changelogs' : '社区与版本追踪'}</h3>
          <p>
            ${
              isEn
                ? 'Follow ongoing releases and submit feedback via our GitHub organization:'
                : '可前往工作室 GitHub 组织查看最新更新日志与提交建议：'
            }<br />
            <a class="accent-link" href="${STUDIO_META.githubOrgUrl}" target="_blank" rel="noopener noreferrer">${STUDIO_META.githubOrgUrl}</a>
          </p>
        </div>
        <div class="doc-card">
          <h3>🤝 ${isEn ? 'Publishing & Creators' : '发行与内容合作'}</h3>
          <p>
            ${
              isEn
                ? `Platform partnerships and creator collaborations are welcome at <strong>${STUDIO_META.email}</strong>, or grab assets in our `
                : `欢迎小游戏平台、联运发行、视频创作者通过 <strong>${STUDIO_META.email}</strong> 洽谈合作，也可前往 `
            }
            <button type="button" class="inline-link-btn" data-nav="press">${isEn ? 'Press Kit' : '媒体资料包'}</button>${isEn ? '.' : ' 获取官方素材。'}
          </p>
        </div>
      </div>
    </section>
  `;
}
