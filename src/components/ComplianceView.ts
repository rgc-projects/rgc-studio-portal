import { STUDIO_GAMES, STUDIO_META } from '../data/games';

export function renderAboutPage(): string {
  return `
    <section class="doc-section">
      <h1>关于 ${STUDIO_META.name}</h1>
      <p class="doc-lead">${STUDIO_META.englishName} · ${STUDIO_META.tagline}</p>

      <p>
        我们是一支专注原创轻量跨端游戏的独立研发工作室，致力于让玩家无需漫长下载，打开浏览器或 TapTap 小游戏即可享受高帧率、高打击感与强交互的精品玩法体验。
      </p>

      <div class="doc-grid">
        <div class="doc-card">
          <h3>原创玩法矩阵</h3>
          <p>覆盖动作肉鸽、3D 街头竞速、物理解压、水墨策略塔防与复古像素冒险，当前已上线及测试作品共 ${STUDIO_GAMES.length} 款。</p>
        </div>
        <div class="doc-card">
          <h3>全端即点即玩</h3>
          <p>桌面浏览器、手机、iPad 与 TapTap 小游戏多端自适应布局，并支持跨设备云存档与离线存档码双保险。</p>
        </div>
        <div class="doc-card">
          <h3>玩家体验至上</h3>
          <p>坚持克制优雅的商业化与严格合规标准，持续收集玩家反馈打磨手感、关卡节奏与音频表现。</p>
        </div>
      </div>

      <h2>官方站点与开源主页</h2>
      <p>
        官方网站：<strong>https://${STUDIO_META.domain}</strong><br />
        GitHub 组织：<a href="${STUDIO_META.githubOrgUrl}" target="_blank" rel="noopener noreferrer" style="color:#38bdf8">${STUDIO_META.githubOrgUrl}</a>
      </p>
    </section>
  `;
}

export function renderPrivacyPage(): string {
  return `
    <section class="doc-section">
      <h1>隐私政策与未成年人保护声明</h1>
      <p class="doc-lead">生效主体：${STUDIO_META.name}（适用于 ${STUDIO_META.domain} 及旗下全部跨端与小游戏产品）</p>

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

export function renderSupportPage(): string {
  return `
    <section class="doc-section">
      <h1>玩家支持与商务联系</h1>
      <p class="doc-lead">遇到游戏问题、存档同步异常、建议反馈或合作洽谈，欢迎通过以下渠道联系我们。</p>

      <div class="doc-grid">
        <div class="doc-card">
          <h3>玩家客服与 Bug 反馈</h3>
          <p>联系邮箱：<strong>${STUDIO_META.email}</strong><br />请注明游戏名称、游玩平台（TapTap / Web / 安卓）与复现步骤，我们将尽快排查修复。</p>
        </div>
        <div class="doc-card">
          <h3>问题提交与版本追踪</h3>
          <p>您也可以直接前往工作室 GitHub 组织提交 Issue 或查看最新更新日志：<br /><a href="${STUDIO_META.githubOrgUrl}" target="_blank" rel="noopener noreferrer" style="color:#38bdf8">${STUDIO_META.githubOrgUrl}</a></p>
        </div>
        <div class="doc-card">
          <h3>渠道与发行合作</h3>
          <p>欢迎小游戏平台、联运发行、内容创作者通过邮件 <strong>${STUDIO_META.email}</strong> 与我们取得联系。</p>
        </div>
      </div>
    </section>
  `;
}
