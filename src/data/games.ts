export type Locale = 'zh' | 'en';
export type GameGenre = 'all' | 'roguelite' | 'racing' | 'cozy' | 'strategy' | 'platformer';

export interface GameScreenshot {
  src: string;
  caption: string;
  captionEn: string;
}

export interface StudioGameEntry {
  id: string;
  title: string;
  titleEn: string;
  subtitle: string;
  genre: Exclude<GameGenre, 'all'>;
  genreLabel: string;
  genreLabelEn: string;
  accentColor: string;
  tagline: string;
  taglineEn: string;
  description: string;
  descriptionEn: string;
  cover: string;
  /** Optional muted 5s gameplay MP4 clip played on card/hero hover. */
  previewVideo?: string;
  screenshots: GameScreenshot[];
  status: 'featured' | 'live' | 'beta';
  statusLabel: string;
  statusLabelEn: string;
  version: string;
  ageRating: '8+' | '12+';
  /** True when R2 bundle is live and ready for instant in-portal Cinema Play. */
  r2Live: boolean;
  platforms: string[];
  controls: string;
  controlsEn: string;
  controlBadges: Array<{ key: string; label: string }>;
  highlights: string[];
  highlightsEn: string[];
  /** Direct R2 game bundle path served by our single Cloudflare Worker. */
  playUrl: string;
  /** Optional TapTap store/community page URL. */
  taptapUrl?: string;
  /** Optional TapTap QR code image for desktop-to-mobile scanning. */
  taptapQr?: string;
  githubUrl: string;
}

export interface DevlogEntry {
  date: string;
  gameId: string;
  gameTitle: string;
  tag: string;
  title: string;
  titleEn: string;
  summary: string;
  summaryEn: string;
}

export const STUDIO_META = {
  name: '逐梦星空工作室',
  englishName: 'DreamStar Studio',
  shortMark: 'DREAMSTAR',
  domain: 'games.gcrdev.top',
  tagline: '逐梦星海，匠心打磨每一帧手感——专注高爽感、强交互、打开即玩的原创跨端独立游戏',
  taglineEn: 'Crafting tactile, instant-play original indie games across Web, TapTap & Mobile.',
  email: 'support@gcrdev.top',
  githubOrgUrl: 'https://github.com/rgc-projects',
  taptapStudioUrl: 'https://www.taptap.cn',
  healthNotice:
    '抵制不良游戏，拒绝盗版游戏。注意自我保护，谨防受骗上当。适度游戏益脑，沉迷游戏伤身。合理安排时间，享受健康生活。',
} as const;

export const GENRE_FILTERS: Array<{ id: GameGenre; label: string; labelEn: string }> = [
  { id: 'all', label: '全部作品', labelEn: 'All Games' },
  { id: 'roguelite', label: '动作肉鸽', labelEn: 'Action Roguelite' },
  { id: 'racing', label: '3D 竞速', labelEn: '3D Racing' },
  { id: 'cozy', label: '解压治愈', labelEn: 'Cozy & ASMR' },
  { id: 'strategy', label: '策略塔防', labelEn: 'Strategy TD' },
  { id: 'platformer', label: '像素冒险', labelEn: 'Pixel Adventure' },
];

export const STUDIO_GAMES: StudioGameEntry[] = [
  {
    id: 'cat-blade-brawl',
    title: '猫刃突围',
    titleEn: 'Cat Blade Brawl',
    subtitle: '星穹科幻国风 6 武器动作肉鸽',
    genre: 'roguelite',
    genreLabel: '动作肉鸽',
    genreLabelEn: 'Action Roguelite',
    accentColor: '#38bdf8',
    tagline: '6 把升阶神兵同屏齐发 × 10 大首领骨骼对决 × 跨端云存档',
    taglineEn: '6-weapon auto-build cyber-wuxia roguelite with 6 heroes & 10 articulated bosses.',
    description:
      '化身星刃猫侠、赤焰狐忍、雷霆机甲猫等 6 大英雄，在夜竹幽林、霓虹神殿与赛博虚空中同时挥舞 6 把可升阶神兵，触发元素共鸣与连环奥义，挑战 10 大关底首领与无尽突围模式。',
    descriptionEn:
      'Command 6 cyber-feline heroes wielding 6 simultaneous upgradable weapons across Bamboo Forest, Neon Shrine, and Cyber Void. Chain elemental resonances and challenge 10 multi-phase bosses.',
    cover: '/media/cat-blade-brawl-cover.webp',
    previewVideo: '/media/cat-blade-brawl-preview.mp4',
    screenshots: [
      {
        src: '/media/cat-blade-brawl-cover.webp',
        caption: '星刃猫侠 · 科幻国风主视觉',
        captionEn: 'Starblade Cat · Key Art',
      },
      {
        src: '/media/cat-blade-brawl-shot1.webp',
        caption: '6 大英雄军械库与章节大厅实拍',
        captionEn: '6-Hero Armory & Chapter Lobby',
      },
    ],
    status: 'featured',
    statusLabel: 'TapTap 旗舰',
    statusLabelEn: 'Flagship',
    version: 'V1.52',
    ageRating: '12+',
    r2Live: true,
    platforms: ['TapTap 小游戏', 'Web 影院直玩', '手机 / iPad'],
    controls: 'WASD / 方向键移动，空格释放英雄奥义；触屏支持自适应虚拟摇杆',
    controlsEn: 'WASD / Arrow keys to move, Space for Ultimate; adaptive virtual joystick on touch.',
    controlBadges: [
      { key: 'WASD', label: '移动走位' },
      { key: 'SPACE', label: '英雄奥义' },
      { key: 'ESC', label: '暂停 / 暂存' },
    ],
    highlights: [
      '6 英雄 × 多套可解锁炫酷皮肤与专属大招领域',
      '武器 T1→T4 升阶、元素共鸣与无尽模式超限锻造',
      '支持 TapTap 官方跨设备云存档 + 离线存档码双保险',
    ],
    highlightsEn: [
      '6 playable heroes with unlockable skins and signature ultimates',
      'T1-T4 weapon evolution, elemental resonances & Endless Overclock',
      'Cross-device cloud saves + portable offline save codes',
    ],
    playUrl: '/games/cat-blade-brawl/',
    taptapUrl: 'https://www.taptap.cn',
    taptapQr: '/media/cat-blade-brawl-qr.png',
    githubUrl: 'https://github.com/rgc-projects/cat-blade-brawl',
  },
  {
    id: 'neon-apex',
    title: 'NEON APEX',
    titleEn: 'NEON APEX',
    subtitle: '2099 霓虹都市 3D 街机赛车',
    genre: 'racing',
    genreLabel: '3D 竞速',
    genreLabelEn: '3D Racing',
    accentColor: '#f43f5e',
    tagline: '5 款旗舰超跑 × 10 条 30° 倾角霓虹赛道 × 漂移氮气极速狂飙',
    taglineEn: '5 supercars, 10 banked neon tracks, drift-boost nitro & synthwave soundtrack.',
    description:
      '穿梭在 2099 年霓虹湾岸高速、海湾跨海大桥与苍松暗夜盘山道之间。精准甩尾集气释放氮气冲刺，与 AI 车手在 30° 倾斜弯道展开贴身超车对决，支持桌面端与安卓沉浸全屏畅玩。',
    descriptionEn:
      'Drift across 10 elevated neon highways, suspension bridges, and touge mountain passes in 5 tuned supercars with full bloom lighting and dynamic synthwave audio.',
    cover: '/media/neon-apex-cover.webp',
    previewVideo: '/media/neon-apex-preview.mp4',
    screenshots: [
      {
        src: '/media/neon-apex-shot1.webp',
        caption: '霓虹湾岸高速 · 夜间狂飙实拍',
        captionEn: 'Neon Bayshore Expressway Race',
      },
      {
        src: '/media/neon-apex-shot2.webp',
        caption: '海湾跨海大桥 · 黄昏极速漂移',
        captionEn: 'Harbor Bridge Sunset Drift',
      },
      {
        src: '/media/neon-apex-shot3.webp',
        caption: '3D 车库展台 · 5 款旗舰超跑任选',
        captionEn: '3D Showroom · 5 Supercars',
      },
      {
        src: '/media/neon-apex-shot4.webp',
        caption: '苍松暗夜盘山道 · 弯道贴身竞速',
        captionEn: 'Shadow Pine Touge Night Run',
      },
    ],
    status: 'featured',
    statusLabel: '3D 旗舰',
    statusLabelEn: '3D Flagship',
    version: 'V2.1',
    ageRating: '12+',
    r2Live: true,
    platforms: ['Web 影院直玩', 'Android 原生', 'TapTap H5'],
    controls: 'W/A/S/D 驾驶，Space 漂移甩尾，Shift 氮气加速，C 切换视角，R 复位',
    controlsEn: 'WASD to steer, Space to drift, Shift for nitro, C camera, R reset.',
    controlBadges: [
      { key: 'WASD', label: '加速转向' },
      { key: 'SPACE', label: '漂移集气' },
      { key: 'SHIFT', label: '氮气喷射' },
      { key: 'C', label: '切换视角' },
    ],
    highlights: [
      '5 款高精度 3D 超跑模型与独立极速/漂移调校',
      '10 条都市、跨海大桥、隧道与山道高落差赛道',
      '支持 Web 影院全屏与 Android 原生沉浸体验',
    ],
    highlightsEn: [
      '5 detailed 3D supercars with distinct handling & stats',
      '10 neon city, bridge, tunnel & mountain touge tracks',
      'Full 60FPS WebGL bloom & Android native shell',
    ],
    playUrl: '/games/neon-apex/',
    githubUrl: 'https://github.com/rgc-projects/neon-apex',
  },
  {
    id: 'taba-squishy-lab',
    title: '软软捏捏屋',
    titleEn: 'Taba Squishy Lab',
    subtitle: '3D 物理粘塑解压 × ASMR 手作工坊',
    genre: 'cozy',
    genreLabel: '解压治愈',
    genreLabelEn: 'Cozy & ASMR',
    accentColor: '#fb7185',
    tagline: '1:1 真实 3D 大形变慢回弹 × 流体史莱姆池 × 脆皮蜡壳拟音',
    taglineEn: 'Tactile 3D viscoplastic squishy workshop with crispy wax shells & ASMR sound.',
    description:
      '专为治愈解压打造的 3D 物理手作工坊。支持多指真实按压、揉捏、拉丝、捏碎脆皮蜡壳与爆波波珠，自由定制配色、闪粉与慢回弹手感，戴上耳机即可沉浸在颗粒感 ASMR 声景中。',
    descriptionEn:
      'Squeeze, stretch, pinch, crack crispy wax shells, and swirl marbled slime with 1:1 viscoplastic physics and rich procedural ASMR audio.',
    cover: '/media/taba-squishy-lab-cover.webp',
    screenshots: [
      {
        src: '/media/taba-squishy-lab-cover.webp',
        caption: '3D 奶油猫爪捏捏实机交互画面',
        captionEn: '3D Taba Paw Squishy Workshop',
      },
    ],
    status: 'live',
    statusLabel: '在线可玩',
    statusLabelEn: 'Playable',
    version: 'V1.0',
    ageRating: '8+',
    r2Live: true,
    platforms: ['Web 影院直玩', 'TapTap H5', '手机多指触控'],
    controls: '鼠标或单/双指直接按压、揉捏、拉丝，支持自由旋转观察角度',
    controlsEn: 'Click or multi-touch directly to knead, pinch, stretch, and orbit.',
    controlBadges: [
      { key: '左键/触控', label: '揉捏拉丝' },
      { key: '双指', label: '捏合塑形' },
    ],
    highlights: [
      '真实 1:1 大形变慢回弹与「定型粘土」双物理模式',
      '脆皮爆壳 + 波波珠 + 2.5D 渐变流体史莱姆池',
      '支持离线存档码与双槽防损本地持久化',
    ],
    highlightsEn: [
      'Real 1:1 large viscoplastic deformation & hold-shape clay mode',
      'Crispy wax shell shatters, popping bubbles & 2.5D fluid slime',
      'Dual-slot corruption-resistant saves with export codes',
    ],
    playUrl: '/games/taba-squishy-lab/',
    githubUrl: 'https://github.com/rgc-projects/taba-squishy-lab',
  },
  {
    id: 'starlight-story',
    title: '星辉物语',
    titleEn: 'Starlight Story',
    subtitle: '复古横版像素风动作 RPG',
    genre: 'platformer',
    genreLabel: '像素冒险',
    genreLabelEn: 'Pixel Adventure',
    accentColor: '#a78bfa',
    tagline: '横版像素幻想世界 × 剑技连招 × 原创芯片乐冒险旅途',
    taglineEn: 'Classic 2D side-scrolling pixel-art action RPG with chiptune adventure soundtrack.',
    description:
      '重温经典横版像素动作冒险的纯粹快乐。从晨风村启程，探索静谧星夜森林、古堡遗迹与秘境洞窟，在轻快芯片乐陪伴下挥剑斩击、闪避反击并逐步解锁强力装备与技能。',
    descriptionEn:
      'Journey from Morningbreeze Village across forests and ruins in a handcrafted pixel-art action RPG powered by crisp combat and retro chiptune audio.',
    cover: '/media/starlight-story-cover.webp',
    screenshots: [
      {
        src: '/media/starlight-story-cover.webp',
        caption: '晨风村横版像素实机探索画面',
        captionEn: 'Morningbreeze Village Pixel Gameplay',
      },
      {
        src: '/media/starlight-story-shot1.webp',
        caption: '星辉物语复古标题界面',
        captionEn: 'Retro Title Screen',
      },
    ],
    status: 'live',
    statusLabel: '在线可玩',
    statusLabelEn: 'Playable',
    version: 'V1.0',
    ageRating: '8+',
    r2Live: true,
    platforms: ['Web 影院直玩', 'TapTap H5'],
    controls: '方向键 / WASD 移动跳跃，J/Z 挥剑攻击，K/X 释放技能',
    controlsEn: 'Arrow keys / WASD to move & jump, J/Z attack, K/X skill.',
    controlBadges: [
      { key: 'WASD', label: '移动跳跃' },
      { key: 'J / Z', label: '剑技攻击' },
      { key: 'K / X', label: '特殊技能' },
    ],
    highlights: [
      '原汁原味像素风角色动画与多层次视差场景',
      '流畅横版动作手感与明快复古芯片配乐',
      '超轻 200 KB 包体，点击即秒开畅玩',
    ],
    highlightsEn: [
      'Authentic pixel-art sprites and parallax fantasy environments',
      'Snappy side-scrolling combat & original chiptune soundtrack',
      'Ultra-lightweight 200 KB bundle for instant play',
    ],
    playUrl: '/games/starlight-story/',
    githubUrl: 'https://github.com/rgc-projects/starlight-story',
  },
  {
    id: 'chrono-hop',
    title: '星枢跃者',
    titleEn: 'CHRONO HOP',
    subtitle: '星光王国时空平台跳跃冒险',
    genre: 'platformer',
    genreLabel: '像素冒险',
    genreLabelEn: 'Pixel Adventure',
    accentColor: '#facc15',
    tagline: '星光浮空遗迹 × 精准跳跃节奏 × 零等待即时重试',
    taglineEn: 'Crisp pixel platforming across floating starlight ruins with instant restarts.',
    description:
      '穿梭于星光王国的浮空遗迹之间，利用精准跳跃、空中控距与机关节奏突破层层考验，收集星辉碎片并寻找失落的时序星核。',
    descriptionEn:
      'Leap across floating starlight ruins, master tight platforming rhythms, collect shards, and restore the Chrono Core.',
    cover: '/media/chrono-hop-cover.webp',
    screenshots: [
      {
        src: '/media/chrono-hop-cover.webp',
        caption: '1-1 星光浮空遗迹实机跳跃画面',
        captionEn: 'Stage 1-1 Starlight Ruins',
      },
      {
        src: '/media/chrono-hop-shot1.webp',
        caption: '星枢跃者启程画面',
        captionEn: 'Title Entry Screen',
      },
    ],
    status: 'live',
    statusLabel: '在线可玩',
    statusLabelEn: 'Playable',
    version: 'V1.0',
    ageRating: '8+',
    r2Live: true,
    platforms: ['Web 影院直玩', 'TapTap H5'],
    controls: '方向键 / WASD 移动，Space / Z 跳跃，R 快速重开本关',
    controlsEn: 'Arrow keys / WASD to run, Space / Z jump, R quick restart.',
    controlBadges: [
      { key: 'WASD', label: '左右移动' },
      { key: 'SPACE', label: '跳跃滞空' },
      { key: 'R', label: '瞬间重开' },
    ],
    highlights: [
      '细腻动态光影与星光像素平台氛围',
      '紧凑爽快关卡节奏，失败零延迟瞬间重开',
      '130 KB 极致轻量，任意网络环境秒开',
    ],
    highlightsEn: [
      'Atmospheric dynamic lighting over crisp pixel art',
      'Tight level pacing with zero-wait instant restarts',
      '130 KB featherweight bundle loads instantly',
    ],
    playUrl: '/games/chrono-hop/',
    githubUrl: 'https://github.com/rgc-projects/chrono-hop',
  },
  {
    id: 'mozhen-word-td',
    title: '墨阵：字灵塔防',
    titleEn: 'Mozhen Word TD',
    subtitle: '东方水墨汉字合成肉鸽塔防',
    genre: 'strategy',
    genreLabel: '策略塔防',
    genreLabelEn: 'Strategy TD',
    accentColor: '#e84545',
    tagline: '宣纸棋盘落字成阵 × 「木+木→林」汉字合成 × 五行羁绊',
    taglineEn: 'Ink-wash Chinese character fusion & grid synergy roguelite tower defense.',
    description:
      '在棋盘宣纸上落字成阵！「木+木→林」「火+火→炎」「金+水」触发五行阵法羁绊，每一回合灵活拖动组合汉字单位，以独特东方文字美学抵御连绵妖潮。',
    descriptionEn:
      'Fuse Chinese characters on an ink-wash chessboard—combine wood into forest, fire into blaze, and chain five-element grid synergies against incoming waves.',
    cover: '/media/mozhen-word-td-cover.webp',
    screenshots: [
      {
        src: '/media/mozhen-word-td-cover.webp',
        caption: '墨阵 · 宣纸水墨布阵与汉字合成实机画面',
        captionEn: 'Mozhen Ink-Wash Grid & Character Fusion',
      },
    ],
    status: 'live',
    statusLabel: '在线可玩',
    statusLabelEn: 'Playable',
    version: 'V0.1',
    ageRating: '8+',
    r2Live: true,
    platforms: ['Web 影院直玩', 'TapTap H5'],
    controls: '鼠标/触屏拖拽汉字落位与合成，支持 1× / 2× 战斗倍速',
    controlsEn: 'Drag and drop characters to fuse and arrange grid synergies.',
    controlBadges: [
      { key: '拖拽', label: '汉字合成' },
      { key: '1×/2×', label: '战斗倍速' },
    ],
    highlights: [
      '独创汉字偏旁合成与高阶进化图谱',
      '邻接格子五行羁绊，每一局构筑截然不同',
      '极简国风宣纸美学，不足 100 KB 超轻包体',
    ],
    highlightsEn: [
      'Original Chinese radical fusion & evolution recipes',
      'Positional five-element synergies for deep replayability',
      'Minimalist ink aesthetics under 100 KB',
    ],
    playUrl: '/games/mozhen-word-td/',
    githubUrl: 'https://github.com/rgc-projects/mozhen-word-td',
  },
  {
    id: 'starblade-survivors',
    title: '星刃猫侠',
    titleEn: 'Starblade Survivors',
    subtitle: '赛博霓虹弹幕割草生存',
    genre: 'roguelite',
    genreLabel: '动作肉鸽',
    genreLabelEn: 'Action Roguelite',
    accentColor: '#c084fc',
    tagline: '满屏弹幕进化武器 × 双画风一键切换 × 5 分钟爽快生存',
    taglineEn: 'Cyber-neon bullet-heaven survival with weapon evolutions & dual art styles.',
    description:
      '置身霓虹竹林与虚空战场，通过击杀敌潮拾取经验晶石、不断进化武器与被动构筑，在 5 分钟极速生存与 Boss 决战中体验满屏清怪快感。',
    descriptionEn:
      'Survive relentless cyber swarms, evolve weapons into screen-clearing combos, and switch between chibi and HD art modes on the fly.',
    cover: '/media/starblade-survivors-cover.webp',
    screenshots: [
      {
        src: '/media/starblade-survivors-cover.webp',
        caption: '星刃猫侠 · 赛博竹林决战主视觉',
        captionEn: 'Starblade Survivors Key Art',
      },
      {
        src: '/media/starblade-survivors-shot1.webp',
        caption: '霓虹首领决战实机画面',
        captionEn: 'Neon Boss Fight Gameplay',
      },
      {
        src: '/media/starblade-survivors-shot2.webp',
        caption: '满屏弹幕清怪生存实机',
        captionEn: 'Bullet-Heaven Swarm Survival',
      },
    ],
    status: 'live',
    statusLabel: '在线可玩',
    statusLabelEn: 'Playable',
    version: 'V2.8',
    ageRating: '12+',
    r2Live: true,
    platforms: ['Web 影院直玩', 'TapTap H5'],
    controls: 'WASD / 方向键走位，自动瞄准射击，支持 Q萌 / 立绘实时切换',
    controlsEn: 'WASD / Arrow keys to dodge & kite, auto-aim weapons.',
    controlBadges: [
      { key: 'WASD', label: '闪避走位' },
      { key: '画风切换', label: 'Q萌 / 立绘' },
    ],
    highlights: [
      '丰富弹幕武器进化链与全套成就解锁体系',
      '内置每日挑战模式与 Q萌 / 立绘双画风热切换',
      '经典零依赖轻量引擎，流畅高帧割草体验',
    ],
    highlightsEn: [
      'Deep weapon evolution trees & achievement progression',
      'Daily challenge seeds & live art-style toggle',
      'Silky-smooth bullet-heaven survival action',
    ],
    playUrl: '/games/starblade-survivors/',
    githubUrl: 'https://github.com/rgc-projects/starblade-survivors',
  },
  {
    id: 'azure-horizon',
    title: '蔚蓝地平线',
    titleEn: 'Azure Horizon',
    subtitle: '海岸公路 3D 开放超跑兜风',
    genre: 'racing',
    genreLabel: '3D 竞速',
    genreLabelEn: '3D Racing',
    accentColor: '#0ea5e9',
    tagline: '阳光悬崖海岸公路 × 多款 V12 PBR 超跑实时换车换漆',
    taglineEn: 'Open coastal highway 3D supercar cruising with real-time car & paint switching.',
    description:
      '沿着碧海晴空的悬崖海岸线自由驰骋，实时切换多款 V12 超跑与车漆配色，体验电影级大气散射、海面反射与动态引擎声浪。',
    descriptionEn:
      'Cruise sunlit coastal cliffs with real-time ocean reflections, PBR supercars, instant paint swaps, and dynamic engine acoustics.',
    cover: '/media/azure-horizon-cover.webp',
    screenshots: [
      {
        src: '/media/azure-horizon-cover.webp',
        caption: '蔚蓝地平线 · 黄金时刻海滨棕榈大道实拍',
        captionEn: 'Azure Horizon Sunset Palm Coast 3D',
      },
    ],
    status: 'live',
    statusLabel: '在线可玩',
    statusLabelEn: 'Playable',
    version: 'V1.0',
    ageRating: '8+',
    r2Live: true,
    platforms: ['Web 影院直玩', '3D PBR 超跑'],
    controls: 'WASD / 方向键驾驶，Space 手刹漂移，G 换车换漆，C 切视角',
    controlsEn: 'WASD to drive, Space handbrake, G garage & paint, C camera.',
    controlBadges: [
      { key: 'WASD', label: '公路驰骋' },
      { key: 'SPACE', label: '手刹漂移' },
      { key: 'G / C', label: '换车 / 视角' },
    ],
    highlights: [
      '碧海晴空海岸线地形与实时海洋光影渲染',
      '多款高精度 PBR 超跑模型与自由车漆定制',
      '程序化物理引擎轰鸣声浪反馈',
    ],
    highlightsEn: [
      'Sunlit coastal terrain with live ocean atmosphere',
      'Multiple PBR supercars with instant paint customization',
      'Dynamic procedural V12 engine audio',
    ],
    playUrl: '/games/azure-horizon/',
    githubUrl: 'https://github.com/rgc-projects/azure-horizon',
  },
];

export const STUDIO_DEVLOGS: DevlogEntry[] = [
  {
    date: '2026-12-11',
    gameId: 'azure-horizon',
    gameTitle: '逐梦星空',
    tag: 'V3.1 里程碑',
    title: '全矩阵 8 款作品 100% 接通 R2 影院直玩 + 多风格主题与悬停实机预览上线',
    titleEn: 'All 8 Studio Games Live on R2 + 4 Themes, Hover Video Previews & D1 Sync',
    summary: '《墨阵：字灵塔防》《星刃猫侠》《蔚蓝地平线》同步接入共享 R2 云托管；官网支持 4 套独立美术风格、悬停 5 秒实机短片与 D1 跨设备云存档接口。',
    summaryEn: 'All 8 titles are now instant-play via our single-Worker R2 gateway, featuring 4 art-directed themes, hover gameplay videos, and D1 cloud sync.',
  },
  {
    date: '2026-12-09',
    gameId: 'cat-blade-brawl',
    gameTitle: '猫刃突围',
    tag: 'V1.52',
    title: 'TapTap 官方跨设备云存档 & 7 日循环签到上线',
    titleEn: 'TapTap Cross-Device Cloud Saves & 7-Day Check-In',
    summary: '手机、iPad 与 TapTap PC 端同账号自动无损合并进度，同步优化 iPad 竖横屏安全区避让与激励广告音频自愈。',
    summaryEn: 'Seamless monotonic cloud save merging across phone, iPad, and PC with hardened audio recovery.',
  },
  {
    date: '2026-12-10',
    gameId: 'taba-squishy-lab',
    gameTitle: '软软捏捏屋',
    tag: '新作上线',
    title: '3D 粘塑大形变引擎与 2.5D 渐变史莱姆池公开试玩',
    titleEn: '3D Viscoplastic Squishy Engine & Fluid Slime Pool Live',
    summary: '支持多指揉捏拉丝、脆皮蜡壳碎裂、波波珠爆破与高颗粒感 ASMR 拟音，支持离线存档码备份。',
    summaryEn: 'Multi-touch kneading, crispy shell shattering, bubble pops, and procedural ASMR soundscapes.',
  },
  {
    date: '2026-11-29',
    gameId: 'neon-apex',
    gameTitle: 'NEON APEX',
    tag: 'V2.1',
    title: '10 条高落差霓虹赛道与 Android 沉浸全屏版发布',
    titleEn: '10 Banked Neon Tracks & Native Android Shell',
    summary: '新增苍松暗夜盘山道与海湾跨海大桥赛道，优化 3D 超跑车库展台与漂移氮气反馈。',
    summaryEn: 'Added Shadow Pine Touge & Harbor Bridge tracks with tuned drift nitro and Android support.',
  },
];
