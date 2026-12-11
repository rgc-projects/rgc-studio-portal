# 逐梦星空工作室官网 · DreamStar Studio Portal（`rgc-studio-portal`）

> 线上官网：**https://games.gcrdev.top/**  
> GitHub 仓库：**https://github.com/rgc-projects/rgc-studio-portal**

面向玩家、TapTap 厂商主页、媒体创作者与跨端分发的工作室官方网站，同时内置 **「1 个 Cloudflare Worker + 1 个共享 R2 存储桶（`rgc-games`）」** 的无限游戏托管路由网关。

---

## 核心特性（V3.0）

- **单 Worker 无限游戏托管（彻底解除 Worker 数量上限）**
  - `https://games.gcrdev.top/` → 逐梦星空工作室官网（支持 `/play/:gameId`、`/press`、`/about`、`/privacy`、`/support` SPA 路由）
  - `https://games.gcrdev.top/games/<gameId>/` → 直接从共享 R2 桶 `rgc-games/games/<gameId>/` 提供在线游戏包（自动 301 补全尾斜杠）
  - `https://<gameId>.gcrdev.top/` → 同步支持泛子域名独立直玩路由
- **4 套独立美术风格主题引擎**（支持顶栏菜单、Hero 快捷条、`?theme=` 参数直达与 `localStorage` 防闪烁记忆）
  - **现代极简（默认）**：`https://games.gcrdev.top/?theme=modern` — 温润瓷白底、液态玻璃悬浮顶栏、编辑杂志排版与极淡柔光画布
  - **清新童话**：`https://games.gcrdev.top/?theme=fairytale` — 暖阳奶油纸感、衬线大标题、28px 圆润有机卡片与飘浮萤火花瓣
  - **逐梦星穹**：`https://games.gcrdev.top/?theme=cosmos` — 深空绒黑、1px 镜面高光玻璃与星海流星夜景
  - **赛博霓虹**：`https://games.gcrdev.top/?theme=cyber` — 锐角战术 HUD 几何、霓虹青红脉冲与透视赛博网格
- **站内影院游玩页 `/play/:gameId`**
  - 内嵌直玩 R2 游戏包，支持 **📱 竖屏 390px 模拟 / 🖥 16:9 宽屏切换**、**🌙 影院关灯模式**、**⛶ 原生全屏**、新窗口独立打开、键位说明、截图灯箱画廊与 TapTap 扫码卡。
- **全站 100% 中英双语 + `Ctrl+K` 全局检索 + 媒体资料包 `/press`**
  - 提供透明矢量 Logo（SVG）、官方简介一键复制与全部作品高清 WebP 封面下载。

---

## 旗下作品现状（8/8 全部已接 R2 在线直玩）

| 游戏 ID | 作品名称 | 类型 | 在线直玩状态 | 悬停实机视频 | 影院入口 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `cat-blade-brawl` | 猫刃突围 | 动作肉鸽 | ✅ 已接 R2 自动部署 | ✅ 5s 实机短片 | `/play/cat-blade-brawl` |
| `neon-apex` | NEON APEX | 3D 竞速 | ✅ 已接 R2 自动部署 | ✅ 5s 实机短片 | `/play/neon-apex` |
| `taba-squishy-lab` | 软软捏捏屋 | 解压治愈 | ✅ 已接 R2 自动部署 | — | `/play/taba-squishy-lab` |
| `starlight-story` | 星辉物语 | 像素冒险 | ✅ 已接 R2 自动部署 | — | `/play/starlight-story` |
| `chrono-hop` | 星枢跃者 | 像素冒险 | ✅ 已接 R2 自动部署 | — | `/play/chrono-hop` |
| `mozhen-word-td` | 墨阵：字灵塔防 | 策略塔防 | ✅ 已接 R2 自动部署 | — | `/play/mozhen-word-td` |
| `starblade-survivors` | 星刃猫侠 | 动作肉鸽 | ✅ 已接 R2 自动部署 | — | `/play/starblade-survivors` |
| `azure-horizon` | 蔚蓝地平线 | 3D 竞速 | ✅ 已接 R2 自动部署 | — | `/play/azure-horizon` |

## 2 步开启全球跨设备云存档与热度统计（Cloudflare D1）

本单 Worker 已内置 `/api/stats`、`/api/saves/:gameId`（乐观锁防覆盖）与 `/api/leaderboard/:gameId`，首次请求自动建表（`db/schema.sql`）。未绑定 D1 时自动优雅降级为浏览器本地存档；需要开启跨设备云同步时，在 Cloudflare Dashboard：
1. 进入 **存储和数据库 → D1 SQLite 数据库 → 创建**，新建数据库（如 `rgc-studio-db`）；
2. 进入 **Workers 和 Pages → `rgc-studio-portal` → 设置 → 绑定 → 添加 D1 数据库**，变量名称填 **`DB`**，选择刚才创建的数据库保存即可立即生效（0 新增 Worker）。

---

## 新游戏 2 步快速上架

1. **在游戏仓库新增 `.github/workflows/publish-r2.yml`**（自动继承 `rgc-projects` 组织级 R2 Secrets，无需新建 Worker、无需重配密钥）：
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
         game_id: <your-game-id>
         build_script: build
         dist_dir: dist
       secrets: inherit
   ```
2. **在本仓库登记元数据与高清封面**：
   - 将 16:9 高清 WebP 封面/截图放入 `public/media/`；
   - 在 `src/data/games.ts` 的 `STUDIO_GAMES` 追加条目（`r2Live: true`、`playUrl: '/games/<your-game-id>/'`）；
   - 运行 `npm run check` 并推送 `main`，Cloudflare 约 20 秒自动上线。

> 详细运维指南、多主题扩展规范、三层存档/后端架构与排障手册请见：[docs/OPERATIONS_AND_ONBOARDING.md](./docs/OPERATIONS_AND_ONBOARDING.md)。

---

## 日常研发命令

```powershell
npm install      # 安装依赖
npm run dev      # 本地预览官网 (http://localhost:5180)
npm run check    # tsc --noEmit && vitest run && vite build（提交前必跑）
npm run cf:dev   # 本地模拟 Cloudflare Worker + Assets 路由
npm run deploy   # 手动部署至 Cloudflare Workers（常规推送 main 自动部署）
```

## 文档索引

- [AGENTS.md](./AGENTS.md) — 本仓库工程边界、防坑红线与 AI 协作交付规范
- [docs/OPERATIONS_AND_ONBOARDING.md](./docs/OPERATIONS_AND_ONBOARDING.md) — 新游戏上架 SOP、多风格开发指南、存档与后端演进、Cloudflare 排障手册
