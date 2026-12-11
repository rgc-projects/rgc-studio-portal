# RGC 工作室官网与单 Worker 多游戏托管网关（`rgc-studio-portal`）

面向玩家与 TapTap 厂商认证的工作室官方网站，同时内置 **1 个 Cloudflare Worker + 1 个 R2 存储桶** 的无限游戏托管路由网关。

## 核心架构优势

- **只消耗 1 个 Cloudflare Worker**：彻底告别每个游戏单开 Worker 触及上限的问题；
- **泛子域名 + 子路径双路由**：
  - `https://gcrdev.top` / `https://www.gcrdev.top` → 展示工作室官网、全部游戏陈列馆、隐私政策、适龄说明与客服支持页；
  - `https://<gameId>.gcrdev.top/` → 自动从 R2 `games/<gameId>/` 托管游戏（100% 兼容 `cat-blade-brawl.gcrdev.top` 等老链接与老玩家独立 `localStorage` 存档！）；
  - `https://gcrdev.top/games/<gameId>/` → 同步支持官网子路径直玩（自动 301 补全尾斜杠保证 `./assets/` 相对路径解析正确）。
- **智能分层缓存**：`index.html` 60 秒更新，带哈希的 `assets/*` 边缘永久缓存（`immutable`），配合 `ETag / 304`，将 R2 回源读取压到极低。

---

## Cloudflare 上线配置（一次性 3 步）

1. **创建共享 R2 存储桶**：
   ```powershell
   npx wrangler r2 bucket create rgc-games
   ```
2. **部署官网与唯一 Router Worker**：
   ```powershell
   npm install
   npm run check
   npm run deploy
   ```
3. **在 Cloudflare Dashboard 绑定域名路由**：
   - 将 `gcrdev.top/*`、`www.gcrdev.top/*` 与 `*.gcrdev.top/*` 绑定到 `rgc-studio-portal` Worker（并在 DNS 为 `*` 添加 Proxied `AAAA 100::` 泛解析记录）。

---

## 上传/自动发布任意游戏到 R2

### 方式 A：本地一键上传单个游戏
```powershell
node scripts/upload-game-r2.mjs --game cat-blade-brawl --dir ../cat-blade-brawl/dist
```

### 方式 B：游戏仓库 GitHub Actions 自动发布（推荐）
在任意游戏仓库添加 `.github/workflows/deploy-r2.yml`，直接复用 `@rgc/game-kit` 的公共发布流水线：

```yaml
name: Publish Web to RGC Portal R2
on:
  push:
    branches: [main]
jobs:
  publish:
    uses: rgc-projects/rgc-game-kit/.github/workflows/reusable-publish-r2.yml@main
    with:
      game_id: cat-blade-brawl
      build_script: build:web
    secrets:
      R2_ACCOUNT_ID: ${{ secrets.R2_ACCOUNT_ID }}
      R2_ACCESS_KEY_ID: ${{ secrets.R2_ACCESS_KEY_ID }}
      R2_SECRET_ACCESS_KEY: ${{ secrets.R2_SECRET_ACCESS_KEY }}
```
*(在 `rgc-projects` 组织级 Secrets 配一次这 3 个 R2 S3 凭据，旗下所有游戏仓库自动继承，每次 `push main` 10 秒增量上架！)*

---

## 日常命令

```powershell
npm run dev      # 本地预览官网 (http://localhost:5180)
npm run check    # tsc --noEmit + vitest run + vite build
npm run cf:dev   # 本地模拟 Worker + Assets 运行
npm run deploy   # 部署至 Cloudflare Workers
```
