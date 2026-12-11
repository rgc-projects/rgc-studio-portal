# AGENTS.md — `rgc-studio-portal`（逐梦星空工作室官网与 R2 网关）工程规范

## 1. 仓库定位与品牌规范
- **官方品牌**：**逐梦星空工作室**（英文 **DreamStar Studio**），线上主域名 `https://games.gcrdev.top/`，品牌矢量徽标位于 `public/brand/dreamstar-logo.svg`。
- **核心职责**：
  1. 工作室官方网站（V3.0 现代编辑风布局、4 套多风格视觉主题、游戏陈列馆、站内影院页 `/play/:gameId`、媒体资料包 `/press`、合规与客服页）；
  2. 唯一 Cloudflare Single-Worker 多游戏 R2 路由网关（`worker/index.ts` + `worker/router.ts`），托管所有已接入游戏的静态包 `rgc-games/games/<gameId>/*`。
- **严禁事项**：本仓库不存放任何具体游戏的业务源码或构建产物 `dist/`；只存放游戏元数据（`src/data/games.ts`）与压缩后的 WebP 封面/实机截图（`public/media/`）。

## 2. 关键技术红线（血泪经验，不可破坏）
1. **Cloudflare Static Assets SPA 回退必须请求根路径 `'/'`**：
   - 在 `worker/router.ts` 中回退 SPA 路由时，**必须**调用 `env.ASSETS.fetch(new Request(new URL('/', url.origin), ...))`，**严禁**请求 `/index.html`，否则 Cloudflare Static Assets 会自动 308/307 重定向 `/index.html -> /` 引发 `ERR_TOO_MANY_REDIRECTS` 死循环。
2. **保留子域名清单（`RESERVED_PORTAL_SUBDOMAINS`）**：
   - `games`、`play`、`hub`、`www`、`studio`、`portal` 必须始终保留在 `worker/router.ts` 的 `RESERVED_PORTAL_SUBDOMAINS` 中，避免 `games.gcrdev.top` 被误解析为游戏 `games` 的 R2 目录。
3. **路径穿越防护**：
   - 必须对原始 URL 与双重 decode 后的路径检查 `..` / `%2e%2e` 并返回 `400`，确保 `tests/router.test.ts` 全绿。
4. **多风格语义化 Token 铁律**：
   - 禁止在组件或样式中硬编码浅/深色固定文字或背景色（如写死 `#38bdf8`、`#ffffff` 正文色），所有色彩/圆角/阴影必须使用 `src/styles/main.css` 定义的 CSS 语义变量，保证 **`modern` / `fairytale` / `cosmos` / `cyber`** 4 套主题均达标 AAA 对比度。
5. **100% 真中英双语**：
   - 所有新增文案、按钮、合规页和资料包内容必须同时提供中英文（`zh` / `en`），切换 `EN` 后页面正文不可残留中文。

## 3. 发版与视觉自查门禁
- 每次修改后必须执行：`npm run check`（`tsc --noEmit && vitest run && vite build`），确保所有单测（含封面文件存在性校验、路由单测、主题单测）100% 通过。
- 任何 UI / 主题 / 排版改动交付前，必须在真实浏览器中实拍并肉眼审图核验：
  - 桌面端 `1280×800`（核验涉及的主题与页面，0 控制台报错、0 破图、0 横向溢出）；
  - 移动端竖屏 `390×844`（顶栏两行不裁切、单列堆叠、0 横向溢出）。
- Git 推送 `rgc-projects/rgc-studio-portal` 一律遵循工作区根目录 `AGENTS.md`，通过 WSL `gh` + `git push origin main` 执行。
