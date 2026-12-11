# 逐梦星空工作室官网 — 运维、上架与架构演进手册

本文档面向工作室开发者与后续接手维护者，完整记录「单 Worker + 共享 R2 托管」「新游戏上架 SOP」「4 套多风格视觉系统」「游戏存档与云后端演进」以及「Cloudflare 常见故障排查」。

---

## 1. 整体部署与流量架构

```text
玩家浏览器
  │
  ▼
https://games.gcrdev.top  (唯一 Cloudflare Worker: rgc-studio-portal)
  ├── / , /play/:gameId , /press , /about , /privacy , /support
  │       └─► Cloudflare Static Assets (官网 V3.0 SPA)
  │
  ├── /games/<gameId>/*  (或 <gameId>.gcrdev.top/*)
  │       └─► 共享 Cloudflare R2 存储桶: rgc-games
  │             └── games/<gameId>/index.html + assets/*
  │
  └── (预留未来扩展) /api/*
          └─► 绑定 Cloudflare D1 (跨设备云存档 / 排行榜 / 游玩计数)
```

### 为什么采用单 Worker + 共享 R2？
1. **突破 Cloudflare Workers 数量上限**：无论工作室未来增长到 10 款、50 款还是 200 款游戏，始终只占用 **1 个 Worker**。
2. **边缘分层缓存省费用**：
   - `index.html`：`Cache-Control: public, max-age=60, must-revalidate`（新版本 1 分钟内全网生效）；
   - `assets/*` 等带内容哈希的 JS/CSS/WebP：`Cache-Control: public, max-age=31536000, immutable`（边缘永久命中，几乎零 R2 回源）。
3. **自动持续集成**：所有游戏与官网均通过 GitHub `push main` 自动触发打包与发布，无需手工登录后台传包。

---

## 2. 新游戏上架标准流程（SOP）

### 前置条件（已完成，无需重复）
- Cloudflare 共享 R2 桶 `rgc-games` 已创建并绑定至 `rgc-studio-portal` Worker（binding 名称：`GAMES_BUCKET`）。
- GitHub 组织 `rgc-projects` 已配置组织级 Secrets：`R2_ACCOUNT_ID`、`R2_ACCESS_KEY_ID`、`R2_SECRET_ACCESS_KEY`，所有组织内仓库自动继承。

### 步骤 A：新游戏仓库接入自动同步到 R2
1. 使用 `@rgc/game-kit` 初始化或迁移游戏，确保 `vite.config.ts` 中 `base: './'`（相对路径，保证挂在 `/games/<gameId>/` 子路径下所有资源正常加载）。
2. 在游戏仓库创建 `.github/workflows/publish-r2.yml`：
   ```yaml
   name: Publish Web Game to Studio R2
   on:
     push:
       branches: [main]
     workflow_dispatch:

   jobs:
     publish:
       uses: rgc-projects/rgc-game-kit/.github/workflows/reusable-publish-r2.yml@main
       with:
         game_id: <game-id>
         build_script: build
         dist_dir: dist
       secrets: inherit
   ```
3. 推送 `main` 分支，等待 GitHub Actions 运行绿灯（约 25–40 秒），验证 `https://games.gcrdev.top/games/<game-id>/` 返回 `HTTP 200`。
   - 如需本地临时手动上传，也可在官网仓库运行：
     ```powershell
     node scripts/upload-game-r2.mjs --game <game-id> --dir ../<game-id>/dist
     ```

### 步骤 B：官网登记卡片与素材
1. 截取 16:9 实机高清封面（建议 `1280×720`）并转为 WebP，放入 `public/media/<game-id>-cover.webp`（实机截图放 `<game-id>-shot1.webp` 等）。
2. 编辑 `src/data/games.ts`，在 `STUDIO_GAMES` 中添加条目：
   - 必填：`id`（与 `game_id` 严格一致）、`title` / `titleEn`、`genre`、`accentColor`、`cover`、`screenshots`、`r2Live: true`、`playUrl: '/games/<game-id>/'`、`controlBadges`、`highlights` / `highlightsEn`。
   - 如需登上首页顶部轮播，在 `src/main.ts` 的 `HERO_FEATURED_IDS` 中调整对应 ID。
3. 运行 `npm run check`（`tests/catalog.test.ts` 会自动校验每张封面/截图/二维码文件真实存在于 `public/` 下）。
4. 通过 WSL 推送 `rgc-projects/rgc-studio-portal` 的 `main` 分支，Cloudflare Workers 自动构建并上线。

### 步骤 C：后续日常迭代
- 游戏后续改代码、修 Bug、发小版本只需在**游戏自身仓库推 `main`**，GitHub Actions 自动覆盖 R2 游戏包，**无需改动官网仓库**。
- 仅在更换封面图、更新大版本号展示或新增研发日志（`STUDIO_DEVLOGS`）时更新官网 `src/data/games.ts`。

---

## 3. 多风格视觉主题开发指南

主题系统由 3 个模块解耦构成：
- `src/theme/themes.ts`：主题注册表（`STUDIO_THEMES`）、`?theme=` 与 `localStorage`（`dreamstar_theme_v3`）解析及 `document.documentElement.dataset.theme` 应用；
- `src/theme/ambientCanvas.ts`：单一轻量 Canvas，根据当前主题动态切换粒子与背景氛围（尊重 `prefers-reduced-motion`）；
- `src/styles/main.css`：在 `[data-theme="<id>"]` 作用域下集中覆写全套语义化 Design Tokens（背景、玻璃表面、文字、边框、高光、圆角、阴影、字体族）。
- `index.html` `<head>` 内置防闪烁（Anti-FOUC）同步脚本，在首帧绘制前恢复用户上次选择的主题。

新增第 5 套主题只需：
1. 在 `src/theme/themes.ts` 扩展 `ThemeId` 并往 `STUDIO_THEMES` 追加配置；
2. 在 `src/styles/main.css` 新增 `[data-theme="..."]` Token 映射；
3. 在 `src/theme/ambientCanvas.ts` 添加对应绘制函数并补充 `tests/theme.test.ts` 断言。

---

## 4. 游戏存档与后端演进（3 层架构）

> **核心原则**：R2 仅存放静态游戏包与媒体大文件，**不用于存储高频读写的小体积玩家存档**。

| 层级 | 适用场景 | 技术方案 | 后端与运维成本 |
| :--- | :--- | :--- | :--- |
| **第 1 层（默认）** | 官网试玩、单设备游玩 | 浏览器 `localStorage / IndexedDB`（按 `gameId` 隔离）+ 游戏内离线存档码导入/导出 | **0 后端 / 0 成本** |
| **第 2 层（厂商渠道）** | TapTap 小游戏、微信小游戏 | `@rgc/game-kit` `rgc.config.ts` 切换 `cloud: 'taptap-cloud'` 或 `'wechat-cloud'` | **0 自建后端**，走官方云存档与实名合规 |
| **第 3 层（按需演进）** | 官网跨设备云同步、全服排行榜、热度计数 | 在现有 `rgc-studio-portal` 单 Worker 挂载 `/api/*` + **Cloudflare D1（SQLite）**，配合 `@rgc/game-kit/templates/cloud-worker` 与 `custom-http` 驱动 | **不新增 Worker**，D1 免费额度每日 500 万读 / 10 万写 |

---

## 5. 常见故障排查

1. **访问官网出现 `ERR_TOO_MANY_REDIRECTS`**：
   - 检查 `worker/router.ts` 是否误将 SPA 回退写成了 `env.ASSETS.fetch('/index.html')`；必须改为 `new URL('/', url.origin)`。
2. **访问 `games.gcrdev.top` 出现 `404 · 作品 games 尚未同步`**：
   - 检查 `worker/router.ts` 的 `RESERVED_PORTAL_SUBDOMAINS` 是否包含当前主站子域名（如 `games`）。
3. **打开 `/games/<gameId>/` 白屏或 JS/CSS 404**：
   - 检查该游戏 `vite.config.ts` 是否配置 `base: './'`（若写死 `/` 会在子路径下把静态资源请求打到根域名）。
4. **推送后线上仍是旧版页面**：
   - 先用 `gh run list -R rgc-projects/<repo> --limit 3` 确认 GitHub Actions 已成功；再检查浏览器是否命中本地强缓存（`Ctrl + F5` 强刷，或等待 `index.html` 60 秒边缘缓存过期）。
