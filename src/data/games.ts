export type GameGenre = 'all' | 'roguelite' | 'racing' | 'cozy' | 'strategy' | 'platformer';

export interface StudioGameEntry {
  id: string;
  title: string;
  subtitle: string;
  genre: Exclude<GameGenre, 'all'>;
  genreLabel: string;
  tagline: string;
  description: string;
  cover: string;
  status: 'live' | 'beta' | 'featured';
  statusLabel: string;
  ageRating: '8+' | '12+';
  platforms: string[];
  controls: string;
  highlights: string[];
  /** Primary play URL (auto-routed by our single Cloudflare R2 Router Worker). */
  playUrl: string;
  /** Optional TapTap store/community page URL. */
  taptapUrl?: string;
  githubUrl: string;
}

export const STUDIO_META = {
  name: 'RGC 游戏工作室',
  englishName: 'RGC Interactive Studio',
  domain: 'gcrdev.top',
  tagline: '专注高爽感、强交互、打开即玩的原创跨端精品独立游戏',
  email: 'support@gcrdev.top',
  githubOrgUrl: 'https://github.com/rgc-projects',
  taptapStudioUrl: 'https://www.taptap.cn',
  healthNotice:
    '抵制不良游戏，拒绝盗版游戏。注意自我保护，谨防受骗上当。适度游戏益脑，沉迷游戏伤身。合理安排时间，享受健康生活。',
} as const;

export const GENRE_FILTERS: Array<{ id: GameGenre; label: string }> = [
  { id: 'all', label: '全部作品' },
  { id: 'roguelite', label: '动作肉鸽' },
  { id: 'racing', label: '3D 竞速' },
  { id: 'cozy', label: '解压治愈' },
  { id: 'strategy', label: '策略塔防' },
  { id: 'platformer', label: '像素冒险' },
];

export const STUDIO_GAMES: StudioGameEntry[] = [
  {
    id: 'cat-blade-brawl',
    title: '猫刃突围',
    subtitle: 'Cat Blade Brawl',
    genre: 'roguelite',
    genreLabel: '动作肉鸽',
    tagline: '6 武器同屏自动构筑 × 科幻国风赛博猫侠割草突围',
    description:
      '化身星刃猫侠、赤焰狐忍、雷霆机甲猫等 6 大英雄，在夜竹幽林、霓虹神殿与赛博虚空中同时挥舞 6 把可升阶神兵，触发元素共鸣与连环奥义，挑战 10 大关底首领与无尽突围模式。',
    cover: '/covers/cat-blade-brawl.jpg',
    status: 'featured',
    statusLabel: 'TapTap 主推',
    ageRating: '12+',
    platforms: ['TapTap 小游戏', 'Web 网页', '手机 / iPad'],
    controls: '键鼠 WASD / 方向键移动，空格放奥义；触屏支持自适应虚拟摇杆',
    highlights: ['6 英雄 × 多套可解锁皮肤', '武器 T1→T4 升阶与无尽超限锻造', 'TapTap 跨设备云存档自动同步'],
    playUrl: 'https://cat-blade-brawl.gcrdev.top/',
    taptapUrl: 'https://www.taptap.cn',
    githubUrl: 'https://github.com/rgc-projects/cat-blade-brawl',
  },
  {
    id: 'neon-apex',
    title: 'NEON APEX',
    subtitle: '未来霓虹 3D 街机赛车',
    genre: 'racing',
    genreLabel: '3D 竞速',
    tagline: '5 款旗舰超跑 × 10 条高落差霓虹赛道 × 漂移氮气极速狂飙',
    description:
      '穿梭在 2099 年霓虹都市高架、海湾跨海大桥与暗夜盘山道之间。精准甩尾集气释放氮气冲刺，与 AI 车手在 30° 倾斜弯道展开贴身超车对决，支持桌面端与安卓沉浸全屏畅玩。',
    cover: '/covers/neon-apex.jpg',
    status: 'featured',
    statusLabel: '3D 旗舰',
    ageRating: '12+',
    platforms: ['Web 网页', 'Android 原生', 'TapTap H5'],
    controls: 'W/A/S/D 或方向键驾驶，Space 漂移，Shift 氮气喷射，C 切换视角',
    highlights: ['5 款高精度 3D 超跑与独立手感调校', '10 条特色都市/山道/隧道赛道', '动态合成波音轨与极速光流特效'],
    playUrl: 'https://neon-apex.gcrdev.top/',
    githubUrl: 'https://github.com/rgc-projects/neon-apex',
  },
  {
    id: 'taba-squishy-lab',
    title: '软软捏捏屋',
    subtitle: 'Taba Squishy Lab',
    genre: 'cozy',
    genreLabel: '解压治愈',
    tagline: '1:1 真实 3D 粘塑性大形变 × 2.5D 流体史莱姆 × ASMR 拟音',
    description:
      '专为治愈解压打造的 3D 物理手作工坊。支持多指真实按压、揉捏、拉丝、捏碎脆皮蜡壳与爆波波珠，自由定制配色、闪粉与慢回弹手感，戴上耳机即可沉浸在颗粒感 ASMR 声景中。',
    cover: '/covers/taba-squishy-lab.svg',
    status: 'live',
    statusLabel: '在线可玩',
    ageRating: '8+',
    platforms: ['Web 网页', 'TapTap H5', '手机多指触控'],
    controls: '鼠标或单/双指直接按压、拖拽拉丝、捏合与旋转视角',
    highlights: ['真实大形变慢回弹与定型粘土双模式', '脆皮爆壳 + 波波珠 + 渐变史莱姆池', '支持离线存档码跨设备备份'],
    playUrl: 'https://taba-squishy-lab.gcrdev.top/',
    githubUrl: 'https://github.com/rgc-projects/taba-squishy-lab',
  },
  {
    id: 'mozhen-word-td',
    title: '墨阵：字灵塔防',
    subtitle: 'Mozhen Word TD',
    genre: 'strategy',
    genreLabel: '策略塔防',
    tagline: '水墨宣纸汉字合成 × 格子羁绊 × 轻度肉鸽塔防',
    description:
      '在棋盘宣纸上落字成阵！「木+木→林」「火+火→炎」「金+水」触发五行阵法羁绊，每一回合灵活拖动组合汉字单位，以独特东方文字美学抵御连绵妖潮。',
    cover: '/covers/mozhen-word-td.svg',
    status: 'beta',
    statusLabel: '体验测试',
    ageRating: '8+',
    platforms: ['TapTap H5', 'Web 网页'],
    controls: '点击或拖拽汉字落位与合成，支持 1× / 2× 倍速战斗',
    highlights: ['独创汉字偏旁合成与进化图谱', '站位邻接羁绊与五行联动策略', '极简水墨美学，超轻秒开包体'],
    playUrl: 'https://mozhen-word-td.gcrdev.top/',
    githubUrl: 'https://github.com/rgc-projects/mozhen-word-td',
  },
  {
    id: 'starlight-story',
    title: '星辉物语',
    subtitle: 'Starlight Story',
    genre: 'platformer',
    genreLabel: '像素冒险',
    tagline: '复古横版像素风 ARPG × 剑技连招与幻想旅途',
    description:
      '重温经典横版像素动作冒险的纯粹快乐。探索静谧星夜森林、古堡遗迹与秘境洞窟，在轻快芯片乐陪伴下挥剑斩击、闪避反击并一步步强化角色成长。',
    cover: '/covers/starlight-story.svg',
    status: 'live',
    statusLabel: '在线可玩',
    ageRating: '8+',
    platforms: ['Web 网页', 'TapTap H5'],
    controls: '方向键 / WASD 移动跳跃，J/Z 攻击，K/X 技能与交互',
    highlights: ['原汁原味像素风角色与多层次场景', '流畅横版动作打击与芯片音乐', '轻量秒开，手机与电脑皆可畅玩'],
    playUrl: 'https://starlight-story.gcrdev.top/',
    githubUrl: 'https://github.com/rgc-projects/starlight-story',
  },
  {
    id: 'chrono-hop',
    title: '星枢跃者',
    subtitle: 'CHRONO HOP: Starlight Kingdom',
    genre: 'platformer',
    genreLabel: '像素冒险',
    tagline: '时空跃迁横版平台跳跃 × 精巧机关与芯片音轨',
    description:
      '穿梭于星光王国的浮空遗迹之间，利用精准跳跃、二段滞空与机关节奏突破层层考验，寻找失落的时序星核。',
    cover: '/covers/chrono-hop.svg',
    status: 'live',
    statusLabel: '在线可玩',
    ageRating: '8+',
    platforms: ['Web 网页', 'TapTap H5'],
    controls: '方向键 / WASD 移动，Space / Z 跳跃，R 快速重开',
    highlights: ['明快像素平台跳跃与光影氛围', '紧凑关卡设计与即时重试零等待', '复古原创 Chiptune 配乐'],
    playUrl: 'https://chrono-hop.gcrdev.top/',
    githubUrl: 'https://github.com/rgc-projects/chrono-hop',
  },
  {
    id: 'starblade-survivors',
    title: '星刃猫侠',
    subtitle: 'Starblade Survivors',
    genre: 'roguelite',
    genreLabel: '动作肉鸽',
    tagline: '赛博霓虹吸血鬼式满屏弹幕割草生存挑战',
    description:
      '置身霓虹竹林与虚空战场，通过击杀敌潮拾取经验晶石、不断进化武器与被动构筑，在 5 分钟极速生存与 Boss 决战中体验满屏清怪快感。',
    cover: '/covers/starblade-survivors.jpg',
    status: 'beta',
    statusLabel: '经典原型',
    ageRating: '12+',
    platforms: ['Web 网页', 'TapTap H5'],
    controls: 'WASD / 方向键走位，自动瞄准射击，支持 Q萌 / 立绘画风切换',
    highlights: ['满屏弹幕进化武器与成就体系', '内置每日挑战与双画风一键切换', '极速加载，随时随地来一局'],
    playUrl: 'https://starblade-survivors.gcrdev.top/',
    githubUrl: 'https://github.com/rgc-projects',
  },
  {
    id: 'azure-horizon',
    title: '蔚蓝地平线',
    subtitle: 'Azure Horizon Supercar',
    genre: 'racing',
    genreLabel: '3D 竞速',
    tagline: '海岸公路 3D 开放兜风 × 多款 PBR 超跑自由切换',
    description:
      '沿着碧海晴空的悬崖海岸线自由驰骋，实时切换多款 V12 超跑与车漆配色，体验电影级光照、海面反射与动态引擎声浪。',
    cover: '/covers/azure-horizon.svg',
    status: 'beta',
    statusLabel: '3D 演示',
    ageRating: '8+',
    platforms: ['桌面 Web 网页'],
    controls: 'WASD / 方向键驾驶，Space 手刹，支持多视角与实时换车换漆',
    highlights: ['阳光海岸开放地形与实时海洋大气渲染', '多款高精度超跑模型与车漆定制', '动态物理引擎声浪反馈'],
    playUrl: 'https://azure-horizon.gcrdev.top/',
    githubUrl: 'https://github.com/rgc-projects',
  },
];
