import type { MentalityLevel, PositionGroup, RoleDefinition } from '../types/fm26';

export const MENTALITY_META: Record<
  MentalityLevel,
  { label: string; en: string; color: string; bg: string; desc: string }
> = {
  1: {
    label: '极度防守',
    en: 'Very Defensive',
    color: '#1e3a8a',
    bg: '#dbeafe',
    desc: '全员龟缩禁区前，绝对优先保球门，几乎不冒传球风险。',
  },
  2: {
    label: '防守',
    en: 'Defensive',
    color: '#1d4ed8',
    bg: '#dbeafe',
    desc: '严守阵型与防线间距，伺机打高把握度直接反击。',
  },
  3: {
    label: '谨慎',
    en: 'Cautious',
    color: '#0f766e',
    bg: '#ccfbf1',
    desc: '客战强队务实之选：控风险、重保护，抓对方压上身后空当。',
  },
  4: {
    label: '平衡',
    en: 'Balanced',
    color: '#15803d',
    bg: '#dcfce7',
    desc: '攻守节奏均衡，适合强强对话根据局势灵活掌控比赛。',
  },
  5: {
    label: '积极进取',
    en: 'Positive',
    color: '#16a34a',
    bg: '#bbf7d0',
    desc: '3-2-4-1 传控主战术黄金心态：主动压迫控球、敢于直塞肋部。',
  },
  6: {
    label: '进攻',
    en: 'Attacking',
    color: '#d97706',
    bg: '#fef3c7',
    desc: '大幅前压投入兵力破铁桶，边中卫与后腰高频前插禁区。',
  },
  7: {
    label: '全力进攻',
    en: 'Very Attacking',
    color: '#dc2626',
    bg: '#fee2e2',
    desc: '孤注一掷全面狂攻，最后 15 分钟搏命扳平或绝杀使用。',
  },
};

export const IP_ROLES: RoleDefinition[] = [
  // GK
  { code: 'SK', nameZh: '清道夫门将', nameEn: 'Sweeper Keeper', phase: 'ip', groups: ['GK'], summary: '站位靠前参与后场 3+1 出球循环，化解高位防线身后长传。' },
  { code: 'BPGK', nameZh: '出球门将', nameEn: 'Ball-Playing GK', phase: 'ip', groups: ['GK'], summary: '冷静寻找空位中卫或直接长传打穿第一道逼抢线。' },
  { code: 'GK', nameZh: '传统门将', nameEn: 'Goalkeeper', phase: 'ip', groups: ['GK'], summary: '出球求稳，减少后场冒险传导。' },

  // CB & WCB
  { code: 'BPD', nameZh: '出球中卫', nameEn: 'Ball-Playing Defender', phase: 'ip', groups: ['CB', 'WCB'], summary: '三中卫核心枢纽，敢于持球吸引压迫并送出穿透直塞。' },
  { code: 'WCB', nameZh: '边中卫', nameEn: 'Wide Centre-Back', phase: 'ip', groups: ['WCB'], summary: '有球时向边肋部拉开宽度，支援边路并适度前压推进。' },
  { code: 'OCB', nameZh: '套上中卫', nameEn: 'Overlapping CB', phase: 'ip', groups: ['WCB'], summary: 'FM26 激进边中卫：破大巴时高频套边传中制造局部多打少。' },
  { code: 'CB', nameZh: '中后卫', nameEn: 'Centre-Back', phase: 'ip', groups: ['CB', 'WCB'], summary: '稳固后场出球底座，保障 3+2 剩余防守不失位。' },

  // DM
  { code: 'DLP', nameZh: '拖后组织核心', nameEn: 'Deep-Lying Playmaker', phase: 'ip', groups: ['DM'], summary: '3-2-4-1 的节拍器！负责接应中卫出球、调度弱侧并输送肋部直塞。' },
  { code: 'DM', nameZh: '防守型后腰', nameEn: 'Defensive Midfielder', phase: 'ip', groups: ['DM'], summary: '稳健衔接后场与双 10 号，同时保护转换瞬间的中路余防。' },
  { code: 'A', nameZh: '锚人后腰', nameEn: 'Anchor', phase: 'ip', groups: ['DM'], summary: '牢牢钉在三中卫身前，打强队时给双 10 号和边翼卫提供铁血兜底。' },
  { code: 'HB', nameZh: '半后卫', nameEn: 'Half-Back', phase: 'ip', groups: ['DM'], summary: '后场出球时回撤嵌入防线形成额外人数优势破双前锋逼抢。' },
  { code: 'BWM', nameZh: '抢球机器', nameEn: 'Ball-Winning Mid', phase: 'ip', groups: ['DM'], summary: '快速上抢夺回二次球权，短传交给身旁组织核心。' },
  { code: 'VOL', nameZh: '全能前插后腰', nameEn: 'Segundo Volante', phase: 'ip', groups: ['DM'], summary: '带球推进并后排插上攻入禁区，破密集防守杀手锏。' },
  { code: 'RPM', nameZh: '节拍器', nameEn: 'Regista', phase: 'ip', groups: ['DM'], summary: '大范围游弋接球的高自由度组织者，极致传控核心。' },

  // AM (Dual 10s / Half-space)
  { code: 'AP', nameZh: '前场组织核心', nameEn: 'Advanced Playmaker', phase: 'ip', groups: ['AM', 'WIDE'], summary: '肋部核心大脑！在对手后腰与防线之间转身接球、送出致命直塞。' },
  { code: 'AM', nameZh: '进攻型中场', nameEn: 'Attacking Midfielder', phase: 'ip', groups: ['AM'], summary: '全能 10 号位：既能回撤形成魔方中场 4v3，也能前插弧顶远射。' },
  { code: 'SS', nameZh: '影子前锋', nameEn: 'Shadow Striker', phase: 'ip', groups: ['AM'], summary: '专攻中锋拉扯出的中卫身后空当，高频直插小禁区终结。' },
  { code: 'TREQ', nameZh: '九号半', nameEn: 'Trequartista', phase: 'ip', groups: ['AM'], summary: '极高自由度寻找弱侧肋部盲区，用创造力瓦解密集防线。' },

  // WIDE (Wing width in 3-2-4-1)
  { code: 'W', nameZh: '拉边边锋', nameEn: 'Winger', phase: 'ip', groups: ['WIDE'], summary: '死死踩住边线拉扯对手四后卫，为双 10 号撕开巨大肋部通道。' },
  { code: 'IW', nameZh: '内切边锋', nameEn: 'Inverted Winger', phase: 'ip', groups: ['WIDE'], summary: '边路接球后持球内切与 10 号做撞墙配合或弱侧弧线兜射。' },
  { code: 'IF', nameZh: '内锋', nameEn: 'Inside Forward', phase: 'ip', groups: ['WIDE'], summary: '斜插禁区抢后点，与中锋形成双点冲击门前。' },

  // ST
  { code: 'AF', nameZh: '突前前锋', nameEn: 'Advanced Forward', phase: 'ip', groups: ['ST'], summary: '持续压迫对手中卫防线、反越位斜插接 AP/DLP 直塞一击致命。' },
  { code: 'DLF', nameZh: '拖后前锋', nameEn: 'Deep-Lying Forward', phase: 'ip', groups: ['ST'], summary: '回撤背身做墙，吸引中卫跟出后为双 10 号/影锋制造纵深通道。' },
  { code: 'F9', nameZh: '伪九号', nameEn: 'False Nine', phase: 'ip', groups: ['ST'], summary: '极致美丽传控：回撤把中场变成 5 人碾压局，打乱对方中卫盯防。' },
  { code: 'PF', nameZh: '压迫前锋', nameEn: 'Pressing Forward', phase: 'ip', groups: ['ST'], summary: '高对抗搅局前锋，兼顾前场支点与转换瞬间抢断。' },
  { code: 'P', nameZh: '抢点前锋', nameEn: 'Poacher', phase: 'ip', groups: ['ST'], summary: '专职禁区内抢低平球倒三角与二点补射。' },
];

export const OOP_ROLES: RoleDefinition[] = [
  // GK OOP
  { code: 'SK', nameZh: '清道夫门将', nameEn: 'Sweeper Keeper', phase: 'oop', groups: ['GK'], summary: '高位防线必备，及时出击清扫对手长传打身后的单刀。' },
  { code: 'LHK', nameZh: '门线门将', nameEn: 'Line-Holding GK', phase: 'oop', groups: ['GK'], summary: '低位防反首选：稳守门线专注近距离神扑，不盲目出击。' },

  // CB / WCB OOP
  { code: 'SCB', nameZh: '上抢中卫', nameEn: 'Stopping CB', phase: 'oop', groups: ['CB'], summary: '主动顶出防线贴防背身中锋，掐断对手第一脚做墙。' },
  { code: 'CCB', nameZh: '拖后保护中卫', nameEn: 'Covering CB', phase: 'oop', groups: ['CB'], summary: '略微拖后半步扫荡身后直塞，三中卫体系的定海神针。' },
  { code: 'SWCB', nameZh: '上抢边中卫', nameEn: 'Stopping WCB', phase: 'oop', groups: ['WCB'], summary: '激进顶防边肋部接球人，压缩对手转身空间。' },
  { code: 'CWCB', nameZh: '保护边中卫', nameEn: 'Covering WCB', phase: 'oop', groups: ['WCB'], summary: '防强队快马边锋必备：沉稳卡住边肋通道，绝不轻易被一步过。' },
  { code: 'PFB', nameZh: '压迫边卫', nameEn: 'Pressing Full-Back', phase: 'oop', groups: ['WCB', 'WIDE'], summary: '无球顶出成四后卫边卫，主动向边线压迫对手边锋/边卫。' },
  { code: 'HFB', nameZh: '站位边卫', nameEn: 'Holding Full-Back', phase: 'oop', groups: ['WCB', 'WIDE'], summary: '无球深度落位形成严密五后卫/四后卫链条，绝不失位。' },

  // DM OOP
  { code: 'SDM', nameZh: '屏障后腰', nameEn: 'Screening DM', phase: 'oop', groups: ['DM'], summary: 'FM26 防守基石：死守禁区弧顶与肋部传球线路，只卡位不盲抢。' },
  { code: 'PDM', nameZh: '压迫后腰', nameEn: 'Pressing DM', phase: 'oop', groups: ['DM'], summary: '主动扑抢持球中场触发反抢，把对手赶向边路陷阱。' },
  { code: 'WCDM', nameZh: '补边后腰', nameEn: 'Wide-Covering DM', phase: 'oop', groups: ['DM'], summary: '当边路压上留空时及时横移补防边肋通道。' },

  // AM / MID OOP
  { code: 'PM', nameZh: '压迫中场', nameEn: 'Pressing AM/CM', phase: 'oop', groups: ['AM'], summary: '丢球瞬间带头反抢对手后腰，切断其向前出球路线。' },
  { code: 'TM', nameZh: '回防中场', nameEn: 'Tracking AM/CM', phase: 'oop', groups: ['AM'], summary: '迅速回撤并入 4 人中场屏障，贴防对手前插中场。' },
  { code: 'HM', nameZh: '站位中场', nameEn: 'Holding Midfielder', phase: 'oop', groups: ['AM', 'DM'], summary: '保持中位阵型紧凑，锁死中路直塞通道。' },

  // WIDE OOP
  { code: 'TW', nameZh: '回防边锋', nameEn: 'Tracking Winger', phase: 'oop', groups: ['WIDE'], summary: '深度回撤协防边路，防止对方边卫套上形成 2v1 强吃。' },
  { code: 'WO', nameZh: '边路反击支点', nameEn: 'Wide Outlet', phase: 'oop', groups: ['WIDE'], summary: '保留体力不深防，断球后第一时间沿边路高速反击。' },

  // ST OOP
  { code: 'PF', nameZh: '压迫前锋', nameEn: 'Pressing Forward', phase: 'oop', groups: ['ST', 'AM'], summary: '高位逼抢箭头：封锁中卫回传与中路出球，逼对手开大脚。' },
  { code: 'TCF', nameZh: '回防中锋', nameEn: 'Tracking CF', phase: 'oop', groups: ['ST'], summary: '退到中圈附近干扰对方后腰拿球，增强中位拦截密度。' },
  { code: 'CO', nameZh: '中路反击支点', nameEn: 'Central Outlet', phase: 'oop', groups: ['ST', 'AM'], summary: 'FM26 防反神角色：停留在中线附近牵制中卫，断球瞬间直塞单刀！' },
  { code: 'SO', nameZh: '拉边反击支点', nameEn: 'Splitting Outlet', phase: 'oop', groups: ['ST', 'AM'], summary: '斜拉至对手边卫与中卫结合部待命，专打强队高位边卫身后空当。' },
];

export function getRoleDef(code: string, phase: 'ip' | 'oop'): RoleDefinition | undefined {
  const list = phase === 'ip' ? IP_ROLES : OOP_ROLES;
  return list.find((r) => r.code === code);
}

export function getRolesForGroup(group: PositionGroup, phase: 'ip' | 'oop'): RoleDefinition[] {
  const list = phase === 'ip' ? IP_ROLES : OOP_ROLES;
  return list.filter((r) => r.groups.includes(group));
}
