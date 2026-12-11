# AGENTS.md — `rgc-studio-portal` 工作室官网与 R2 网关规范

- **定位**：RGC 工作室官方网站（TapTap 厂商主页、游戏陈列馆、合规隐私与客服页）+ 唯一 Cloudflare Single-Worker R2 多游戏托管路由网关。
- **职责边界**：
  - 本仓库不存放任何具体游戏的源码或大体积 `dist/` 产物，游戏元数据统一维护于 `src/data/games.ts`，游戏封面图放于 `public/covers/`；
  - 所有游戏的运行时静态文件由各游戏仓库构建后上传至共享 R2 桶 `rgc-games/games/<gameId>/`。
- **发版门禁**：修改官网 UI、游戏清单或 Worker 路由后，必须执行 `npm run check`（`tsc + vitest + vite build`）并通过真实浏览器桌面（`1280×800`）与移动竖屏（`390×844`）目视验收无裁切、0 报错；推送 `rgc-projects/rgc-studio-portal` 一律走 WSL `gh` / `git`。
