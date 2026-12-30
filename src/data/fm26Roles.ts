import type {
  InPossessionInstructions,
  MentalityLevel,
  OutOfPossessionInstructions,
  RoleDefinition,
  SlotPositionGroup,
} from '../types/fm26';

export const POSITION_GROUP_META: Record<
  SlotPositionGroup,
  { label: string; short: string }
> = {
  GK: { label: '门将 GK', short: 'GK' },
  FB: { label: '边后卫 D(L/R)', short: 'D(L/R)' },
  WB: { label: '边翼卫 WB(L/R)', short: 'WB' },
  DC: { label: '中后卫 D(C)', short: 'D(C)' },
  DM: { label: '后腰 DM', short: 'DM' },
  MC: { label: '中前卫 M(C)', short: 'M(C)' },
  MLR: { label: '边前卫 M(L/R)', short: 'M(L/R)' },
  AMLR: { label: '边锋/边前腰 AM(L/R)', short: 'AM(L/R)' },
  AMC: { label: '前腰 AM(C)', short: 'AM(C)' },
  ST: { label: '前锋 ST(C)', short: 'ST' },
};

export const MENTALITY_META: Record<
  MentalityLevel,
  { label: string; en: string; desc: string }
> = {
  1: {
    label: '全力防守',
    en: 'Very Defensive',
    desc: '刻度最防守端：所有“标准”项偏向极度保守，适合领先最后几分钟死守。',
  },
  2: {
    label: '防守',
    en: 'Defensive',
    desc: '明显防守倾向，适合客战实力悬殊强队、准备让出大部分球权。',
  },
  3: {
    label: '小心谨慎',
    en: 'Cautious',
    desc: '轻微防守倾向：防线偏深、低风险出球，适合稳守反击或客场保领先。',
  },
  4: {
    label: '攻守平衡',
    en: 'Balanced',
    desc: '七档正中基准：最清晰反映各角色与指令真实效果，适合强强对话开局。',
  },
  5: {
    label: '积极进取',
    en: 'Positive',
    desc: '翼卫版 3-4-2-1 控球黄金心态：主动前压控制局面、鼓励向肋部直塞。',
  },
  6: {
    label: '进攻',
    en: 'Attacking',
    desc: '明显进攻倾向：大幅压上破铁桶大巴，或落后时全力追分。',
  },
  7: {
    label: '全力进攻',
    en: 'Very Attacking',
    desc: '全员压上孤注一掷，配合极快节奏与极限紧逼用于比赛末段搏命绝杀。',
  },
};

/**
 * COMPLETE 40 AUTHENTIC FM26 IN POSSESSION (IP) ROLES
 * Verified against FM26 live client screenshots + official FM26/FM27 datasets (AGENTS.md).
 */
export const IP_ROLES: RoleDefinition[] = [
  // ==================== GK (3) ====================
  {
    code: 'GK',
    nameZh: '门将',
    nameEn: 'Goalkeeper',
    phase: 'ip',
    groups: ['GK'],
    traits: [],
    lockedPIs: [
      { key: 'freedom', label: '行动自由度', value: '遵循战术位置' },
      { key: 'holdUpBall', label: '拿住球', value: '否' },
    ],
    summary: '稳健接应回传并按球队指令分球，不主动出禁区倒脚，也不强行冒险直塞。',
    keyAttrs: ['手控球', '制空', '指挥防守', '站位', '反应', '集中'],
  },
  {
    code: 'BGK',
    nameZh: '出球门将',
    nameEn: 'Ball-Playing Goalkeeper',
    phase: 'ip',
    groups: ['GK'],
    traits: ['更富表现', '自由游走'],
    lockedPIs: [{ key: 'passingRisk', label: '传球风险', value: '更多冒险传球' }],
    summary: '控球体系首选门将（FM26 实机简码 BGK）：主动前提参与后场三角倒脚，敢于用穿线短传或精准长传破逼抢。',
    keyAttrs: ['手控球', '制空', '大脚开球', '站位', '反应', '传球'],
  },
  {
    code: 'NGK',
    nameZh: '纯扑救型门将',
    nameEn: 'No-Nonsense Goalkeeper',
    phase: 'ip',
    groups: ['GK'],
    traits: ['小心谨慎', '坚守位置'],
    lockedPIs: [
      { key: 'passingRisk', label: '传球风险', value: '更少冒险传球' },
      { key: 'dribblingFreq', label: '盘带频率', value: '减少带球' },
    ],
    summary: '零风险出球，绝不脚下花哨控球或冒险横传，受压立刻大脚解围找前场。',
    keyAttrs: ['手控球', '制空', '指挥防守', '站位', '反应', '集中'],
  },

  // ==================== D(L/R) & WB(L/R) (6) ====================
  {
    code: 'FB',
    nameZh: '边后卫',
    nameEn: 'Full-Back',
    phase: 'ip',
    groups: ['FB'],
    traits: ['坚守位置', '抱紧边路'],
    lockedPIs: [{ key: 'freedom', label: '行动自由度', value: '遵循战术位置' }],
    summary: '稳守本侧边路后场通道，提供边线安全出球点，不过度压上暴露身后。',
    keyAttrs: ['盯人', '抢断', '预判', '站位', '团队合作', '爆发力'],
  },
  {
    code: 'IFB',
    nameZh: '内收型边后卫',
    nameEn: 'Inside Full-Back',
    phase: 'ip',
    groups: ['FB'],
    traits: ['坚守位置', '内收到中后卫位置'],
    lockedPIs: [{ key: 'freedom', label: '行动自由度', value: '遵循战术位置' }],
    summary: '四后卫变三中卫核心：出球起步在边卫位，推进后主动内收为外侧边中卫封锁反击。',
    keyAttrs: ['头球', '盯人', '抢断', '预判', '站位', '强壮'],
  },
  {
    code: 'WB',
    nameZh: '边翼卫',
    nameEn: 'Wing-Back',
    phase: 'ip',
    groups: ['FB', 'WB'],
    traits: ['向前压上', '抱紧边路'],
    lockedPIs: [
      { key: 'forwardRuns', label: '向前插上', value: '增加插上' },
      { key: 'freedom', label: '行动自由度', value: '遵循战术位置' },
    ],
    summary: '沿边线大幅前压拉开 3-4-2-1 边路宽度，高频下底/45°传中，同时保持较高战术纪律性。',
    keyAttrs: ['传中', '盯人', '抢断', '团队合作', '工作投入', '耐力', '速度'],
  },
  {
    code: 'IWB',
    nameZh: '内收型边翼卫',
    nameEn: 'Inside Wing-Back',
    phase: 'ip',
    groups: ['FB', 'WB'],
    traits: ['坚守位置', '内收到后腰位置'],
    lockedPIs: [],
    presetPIs: [{ key: 'forwardRuns', label: '向前插上', value: '减少插上' }],
    summary: '经典边后腰变形：出球站边路，随进攻推进内收到后腰线组成 3-2 底座掌控中场。',
    keyAttrs: ['传球', '抢断', '预判', '决断', '站位', '团队合作', '镇定'],
  },
  {
    code: 'PWB',
    nameZh: '组织型边翼卫',
    shortZh: '组翼卫',
    nameEn: 'Playmaking Wing-Back',
    phase: 'ip',
    groups: ['FB', 'WB'],
    traits: ['内收到后腰位置', '更富表现'],
    lockedPIs: [{ key: 'freedom', label: '行动自由度', value: '灵活跑位' }],
    summary: '边路组织核心（阿诺德/津琴科型）：推进期内收腰位自由漫游，用直塞与斜长传主宰进攻。',
    keyAttrs: ['传球', '抢断', '视野', '决断', '停球', '技术', '团队合作'],
  },
  {
    code: 'AWB',
    nameZh: '靠前边翼卫',
    nameEn: 'Advanced Wing-Back',
    phase: 'ip',
    groups: ['WB'],
    traits: ['向前压上', '抱紧边路'],
    lockedPIs: [{ key: 'forwardRuns', label: '向前插上', value: '增加插上' }],
    summary: '翼卫版 3-4-2-1 边路爆点！无约束直插对方底线与边锋位，专攻盘带突破、套边与倒三角传中。',
    keyAttrs: ['传中', '盘带', '无球跑动', '技术', '团队合作', '工作投入', '耐力'],
  },

  // ==================== D(C) (6) ====================
  {
    code: 'CB',
    nameZh: '中后卫',
    nameEn: 'Centre-Back',
    phase: 'ip',
    groups: ['DC'],
    traits: ['坚守位置'],
    lockedPIs: [
      { key: 'forwardRuns', label: '向前插上', value: '减少插上' },
      { key: 'freedom', label: '行动自由度', value: '遵循战术位置' },
    ],
    summary: '稳守后防中路，以简洁稳妥的短传交给门将、后腰或边中卫，不冒进丢位。',
    keyAttrs: ['头球', '盯人', '抢断', '预判', '站位', '强壮', '弹跳'],
  },
  {
    code: 'BCB',
    nameZh: '出球中后卫',
    nameEn: 'Ball-Playing Centre-Back',
    phase: 'ip',
    groups: ['DC'],
    traits: ['更富表现', '坚守位置'],
    lockedPIs: [
      { key: 'passingRisk', label: '传球风险', value: '更多冒险传球' },
      { key: 'forwardRuns', label: '向前插上', value: '减少插上' },
    ],
    summary: '3-4-2-1 后场发牌塔（FM26 实机简码 BCB）：保持深度站位，用贴地穿透直塞直接联系双 10 号或中锋。',
    keyAttrs: ['头球', '盯人', '传球', '抢断', '预判', '站位', '强壮'],
  },
  {
    code: 'ACB',
    nameZh: '靠前中后卫',
    nameEn: 'Advanced Centre-Back',
    phase: 'ip',
    groups: ['DC'],
    traits: ['前提到后腰位置', '更富表现'],
    lockedPIs: [{ key: 'forwardRuns', label: '向前插上', value: '减少插上' }],
    summary: '斯通斯式中卫前提后腰：出球起始于中卫线，随推进主动前压进入后腰线创造中场人数优势。',
    keyAttrs: ['头球', '盯人', '传球', '抢断', '决断', '站位', '技术'],
  },
  {
    code: 'NCB',
    nameZh: '防守型中后卫',
    nameEn: 'No-Nonsense Centre-Back',
    phase: 'ip',
    groups: ['DC'],
    traits: ['坚守位置', '小心谨慎'],
    lockedPIs: [
      { key: 'passingRisk', label: '传球风险', value: '更少冒险传球' },
      { key: 'dribblingFreq', label: '盘带频率', value: '减少带球' },
      { key: 'passingStrategy', label: '传球策略', value: '更多直传' },
    ],
    summary: '严禁后场冒险控球，拿球第一时间解围或长传找前场，彻底杜绝后场失误。',
    keyAttrs: ['头球', '盯人', '抢断', '预判', '站位', '强壮', '弹跳'],
  },
  {
    code: 'WCB',
    nameZh: '边中后卫',
    nameEn: 'Wide Centre-Back',
    phase: 'ip',
    groups: ['DC'],
    conditionNote: '三中卫外侧最佳',
    traits: ['坚守位置', '抱紧边路'],
    lockedPIs: [{ key: 'freedom', label: '行动自由度', value: '遵循战术位置' }],
    summary: '三中卫外侧核心：持球大幅外扩到边后卫通道接应出球，带球推进并斜传翼卫与前腰，兼顾转换宽度。',
    keyAttrs: ['盯人', '抢断', '传球', '站位', '速度', '盘带', '强壮'],
  },
  {
    code: 'OCB',
    nameZh: '套边中后卫',
    nameEn: 'Overlapping Centre-Back',
    phase: 'ip',
    groups: ['DC'],
    conditionNote: '三中卫外侧最佳',
    traits: ['向前压上', '抱紧边路'],
    lockedPIs: [{ key: 'forwardRuns', label: '向前插上', value: '增加插上' }],
    summary: '破铁桶大巴激进利器：从三中卫外侧直接套上冲入进攻三区完成边路 2v1 与传中，需后腰兜底。',
    keyAttrs: ['传中', '盘带', '无球跑动', '耐力', '速度', '抢断'],
  },

  // ==================== DM (5) ====================
  {
    code: 'DM',
    nameZh: '后腰',
    nameEn: 'Defensive Midfielder',
    phase: 'ip',
    groups: ['DM'],
    traits: ['坚守位置', '小心谨慎'],
    lockedPIs: [
      { key: 'dribblingFreq', label: '盘带频率', value: '减少带球' },
      { key: 'forwardRuns', label: '向前插上', value: '减少插上' },
    ],
    summary: '3-4-2-1 稳固防反保险丝：坐镇三中卫身前做安全简洁传导，绝不盲目前插，严防丢失球权。',
    keyAttrs: ['抢断', '预判', '站位', '团队合作', '集中'],
  },
  {
    code: 'DLP',
    nameZh: '拖后组织核心',
    nameEn: 'Deep-Lying Playmaker',
    phase: 'ip',
    groups: ['DM'],
    traits: ['坚守位置', '更富表现'],
    lockedPIs: [
      { key: 'passingRisk', label: '传球风险', value: '更多冒险传球' },
      { key: 'forwardRuns', label: '向前插上', value: '减少插上' },
    ],
    summary: '3-4-2-1 节拍器大脑：坐稳腰位接应所有回传再分配，用精准肋部直塞与大范围斜长传喂球给前场四人组。',
    keyAttrs: ['传球', '视野', '决断', '停球', '技术', '团队合作', '镇定'],
  },
  {
    code: 'HB',
    nameZh: '拖后后腰',
    nameEn: 'Half-Back',
    phase: 'ip',
    groups: ['DM'],
    traits: ['回撤到中后卫位置', '小心谨慎'],
    lockedPIs: [
      { key: 'forwardRuns', label: '向前插上', value: '减少插上' },
      { key: 'freedom', label: '行动自由度', value: '遵循战术位置' },
    ],
    summary: '后场组织期深撤落入中后卫之间组成临时三中卫出球，解放两侧边后卫/边翼卫大胆前压。',
    keyAttrs: ['头球', '盯人', '抢断', '预判', '站位', '团队合作', '强壮'],
  },
  {
    code: 'BBM',
    nameZh: '全能中场',
    nameEn: 'Box-To-Box Midfielder',
    phase: 'ip',
    groups: ['DM'],
    conditionNote: '仅双后腰可用',
    traits: ['前提到前腰位置', '门前威胁'],
    lockedPIs: [],
    summary: '双后腰突击引擎（取代旧 VOL）：出球期站后腰接应，一旦推进至前场便纵深前插至前腰区与禁区寻进球。',
    keyAttrs: ['无球跑动', '传球', '抢断', '团队合作', '工作投入', '耐力'],
  },
  {
    code: 'BBP',
    nameZh: '全能组织核心',
    nameEn: 'Box-To-Box Playmaker',
    phase: 'ip',
    groups: ['DM'],
    conditionNote: '仅双后腰可用',
    traits: ['前提到前腰位置', '创造性威胁'],
    lockedPIs: [{ key: 'boxDepth', label: '禁区进攻-纵深', value: '后插上进攻' }],
    presetPIs: [{ key: 'passingRisk', label: '传球风险', value: '更多冒险传球' }],
    summary: '组织型前插双后腰：从后腰推进至前腰/弧顶区域与双 10 号做撞墙连线，送出致命直塞并延迟进禁区。',
    keyAttrs: ['无球跑动', '传球', '视野', '决断', '停球', '技术', '工作投入'],
  },

  // ==================== M(C) (4 exclusive + shared AM/AP) ====================
  {
    code: 'CM',
    nameZh: '中前卫',
    nameEn: 'Central Midfielder',
    phase: 'ip',
    groups: ['MC'],
    traits: [],
    lockedPIs: [],
    summary: '最灵活的白板全能中场，无强制锁定指令，完全靠个人指令与周边搭档塑造角色职能。',
    keyAttrs: ['传球', '抢断', '决断', '停球', '团队合作'],
  },
  {
    code: 'WCM',
    nameZh: '边中前卫',
    shortZh: '边中场',
    nameEn: 'Wide Central Midfielder',
    phase: 'ip',
    groups: ['MC'],
    conditionNote: '仅左右中前卫可用',
    traits: ['往边路游走'],
    lockedPIs: [{ key: 'attackingWidth', label: '进攻宽度', value: '抱紧边路' }],
    summary: '从中路起步主动拉向同侧边肋接应，为内收边锋让出中路或与翼卫形成边路 2v1。',
    keyAttrs: ['传球', '抢断', '决断', '停球', '团队合作'],
  },
  {
    code: 'CHM',
    nameZh: '肋部中场',
    nameEn: 'Channel Midfielder',
    phase: 'ip',
    groups: ['MC', 'AMC'],
    traits: ['跑肋部空间接球', '创造性威胁'],
    lockedPIs: [],
    presetPIs: [{ key: 'attackingWidth', label: '进攻宽度', value: '跑肋部空间接球' }],
    summary: '取代旧 Mezzala 的肋部杀手：专注斜插对方中卫与边卫之间的肋部走廊，接直塞后倒三角或内切制造威胁。',
    keyAttrs: ['传中', '无球跑动', '传球', '停球', '技术', '工作投入', '爆发力'],
  },
  {
    code: 'MP',
    nameZh: '中场组织核心',
    nameEn: 'Midfield Playmaker',
    phase: 'ip',
    groups: ['MC'],
    traits: ['更富表现', '创造性威胁'],
    lockedPIs: [{ key: 'passingRisk', label: '传球风险', value: '更多冒险传球' }],
    summary: '中场中圈区域的节拍器与创造核心（介于 DLP 与 AP 之间），主控推进节奏并连接锋线。',
    keyAttrs: ['无球跑动', '传球', '视野', '决断', '停球', '技术', '镇定'],
  },

  // ==================== M(L/R) & AM(L/R) (6) ====================
  {
    code: 'WM',
    nameZh: '边前卫',
    nameEn: 'Wide Midfielder',
    phase: 'ip',
    groups: ['MLR'],
    traits: ['坚守位置', '抱紧边路'],
    lockedPIs: [],
    summary: '稳守边线中场深度，提供稳定安全出球点与 45° 传中，不冒进丢位置。',
    keyAttrs: ['传中', '传球', '决断', '技术', '团队合作', '工作投入', '耐力'],
  },
  {
    code: 'W',
    nameZh: '边锋',
    nameEn: 'Winger',
    phase: 'ip',
    groups: ['MLR', 'AMLR'],
    traits: ['抱紧边路', '创造性威胁'],
    lockedPIs: [],
    summary: '紧贴边线拉扯对方边后卫，擅长 1v1 外线突破下底传中或低平球横扫门前。',
    keyAttrs: ['传中', '盘带', '技术', '团队合作', '爆发力', '速度', '灵活'],
  },
  {
    code: 'PW',
    nameZh: '组织型边锋',
    nameEn: 'Playmaking Winger',
    phase: 'ip',
    groups: ['MLR', 'AMLR'],
    traits: ['往内移动', '更富表现'],
    lockedPIs: [
      { key: 'attackingWidth', label: '进攻宽度', value: '拉回中路' },
      { key: 'freedom', label: '行动自由度', value: '灵活跑位' },
      { key: 'passingRisk', label: '传球风险', value: '更多冒险传球' },
    ],
    summary: '边路前腰：出球站边线，推进后内收至肋部/10号位自由漫游送出手术刀直塞（需边卫套上补宽度）。',
    keyAttrs: ['传中', '盘带', '无球跑动', '传球', '视野', '决断', '技术'],
  },
  {
    code: 'IW',
    nameZh: '内收型边锋',
    nameEn: 'Inside Winger',
    phase: 'ip',
    groups: ['MLR', 'AMLR'],
    traits: ['往内移动', '创造性威胁'],
    lockedPIs: [],
    summary: '传射均衡的逆足边锋：由边线顺滑内切进入肋部面向球门，优先通过直塞、斜传后点与远射制造杀机。',
    keyAttrs: ['盘带', '停球', '技术', '团队合作', '爆发力', '灵活', '镇定'],
  },
  {
    code: 'IF',
    nameZh: '内锋',
    nameEn: 'Inside Forward',
    phase: 'ip',
    groups: ['AMLR'],
    traits: ['往内移动', '门前威胁'],
    lockedPIs: [
      { key: 'forwardRuns', label: '向前插上', value: '增加插上' },
      { key: 'boxDepth', label: '禁区进攻-纵深', value: '直击防线' },
    ],
    summary: '禁区刺客型逆足边锋：一旦推进立刻斜插对方边卫与中卫身后直冲禁区抢点破门。',
    keyAttrs: ['盘带', '无球跑动', '预判', '停球', '技术', '爆发力', '镇定'],
  },
  {
    code: 'WF',
    nameZh: '边前锋',
    nameEn: 'Wide Forward',
    phase: 'ip',
    groups: ['AMLR'],
    traits: ['抱紧边路', '门前威胁'],
    lockedPIs: [
      { key: 'forwardRuns', label: '向前插上', value: '增加插上' },
      { key: 'passingStrategy', label: '传球策略', value: '尽量短传' },
      { key: 'boxDepth', label: '禁区进攻-纵深', value: '直击防线' },
    ],
    summary: 'FM26 高危终结边锋：高位紧贴边线拉宽，但不执着传中，而是反越位斜插后点直接冲击禁区终结。',
    keyAttrs: ['盘带', '无球跑动', '预判', '停球', '技术', '爆发力', '速度'],
  },

  // ==================== AM(C) (4 + shared CHM) ====================
  {
    code: 'AM',
    nameZh: '前腰',
    nameEn: 'Attacking Midfielder',
    phase: 'ip',
    groups: ['MC', 'AMC'],
    traits: ['寻找阵型线之间的空当', '门前威胁'],
    lockedPIs: [],
    summary: '全能 10 号位：在对方中场与防线之间的盲区游弋接球，兼顾做墙连线、弧顶远射与前插抢点。',
    keyAttrs: ['远射', '无球跑动', '传球', '停球', '技术', '才华', '镇定'],
  },
  {
    code: 'AP',
    nameZh: '前场组织核心',
    nameEn: 'Advanced Playmaker',
    phase: 'ip',
    groups: ['MC', 'AMC'],
    traits: ['寻找阵型线之间的空当', '更富表现'],
    lockedPIs: [
      { key: 'passingRisk', label: '传球风险', value: '更多冒险传球' },
      { key: 'boxDepth', label: '禁区进攻-纵深', value: '后插上进攻' },
    ],
    summary: '3-4-2-1 双 10 号主组织核：潜伏对方双后腰与中卫夹缝转身发牌，延迟后插上绝不与中锋抢空间。',
    keyAttrs: ['无球跑动', '传球', '视野', '决断', '停球', '技术', '镇定'],
  },
  {
    code: 'FR',
    nameZh: '前场自由人',
    nameEn: 'Free Role',
    phase: 'ip',
    groups: ['AMC'],
    traits: ['更富表现', '创造性威胁'],
    lockedPIs: [
      { key: 'dribblingFreq', label: '盘带频率', value: '增加盘带' },
      { key: 'freedom', label: '行动自由度', value: '灵活跑位' },
      { key: 'passingRisk', label: '传球风险', value: '更多冒险传球' },
    ],
    summary: '终极自由 10 号（取代旧 Trequartista）：全场主动寻球、高频盘带突破并送出不可预测的致命球。',
    keyAttrs: ['盘带', '远射', '无球跑动', '传球', '视野', '停球', '才华'],
  },
  {
    code: 'SS',
    nameZh: '二前锋',
    nameEn: 'Second Striker',
    phase: 'ip',
    groups: ['AMC'],
    traits: ['前提到前锋位置', '门前威胁'],
    lockedPIs: [
      { key: 'forwardRuns', label: '向前插上', value: '增加插上' },
      { key: 'boxDepth', label: '禁区进攻-纵深', value: '直击防线' },
    ],
    summary: '3-4-2-1 禁区刺客（与 DLF/AP 黄金搭档）：趁中锋回撤吸出中卫瞬间，高速越位线前插杀入腹地破门。',
    keyAttrs: ['射门', '无球跑动', '预判', '停球', '爆发力', '镇定'],
  },

  // ==================== ST (6) ====================
  {
    code: 'CFD',
    nameZh: '中锋',
    nameEn: 'Centre Forward',
    phase: 'ip',
    groups: ['ST'],
    traits: ['门前威胁'],
    lockedPIs: [],
    summary: '现代全能中锋（FM26 实机简码 CFD）：无强制锁定，兼顾基础支点、接直塞与禁区抢点。',
    keyAttrs: ['射门', '头球', '无球跑动', '停球', '技术', '强壮', '镇定'],
  },
  {
    code: 'CHF',
    nameZh: '肋部前锋',
    nameEn: 'Channel Forward',
    phase: 'ip',
    groups: ['ST'],
    traits: ['跑肋部空间接球', '门前威胁'],
    lockedPIs: [{ key: 'boxDepth', label: '禁区进攻-纵深', value: '直击防线' }],
    presetPIs: [{ key: 'attackingWidth', label: '进攻宽度', value: '跑肋部空间接球' }],
    summary: 'FM26 顶替旧 AF 的纵深突击前锋：高频斜插中卫与边卫身后肋部空当，专吃 AP/DLP 穿透直塞。',
    keyAttrs: ['盘带', '射门', '无球跑动', '停球', '技术', '工作投入', '爆发力'],
  },
  {
    code: 'DLF',
    nameZh: '拖后前锋',
    nameEn: 'Deep-Lying Forward',
    phase: 'ip',
    groups: ['ST'],
    traits: ['回撤找空当', '连线'],
    lockedPIs: [{ key: 'holdUpBall', label: '拿住球', value: '是' }],
    summary: '3-4-2-1 传控支点核心：回撤背身护球吸出对方一名中卫，随即做球给高速前插的 SS 与 AWB 击穿真空。',
    keyAttrs: ['射门', '无球跑动', '停球', '技术', '强壮', '镇定'],
  },
  {
    code: 'TF',
    nameZh: '站桩中锋',
    nameEn: 'Target Forward',
    phase: 'ip',
    groups: ['ST'],
    traits: ['坚守最后防线', '连线'],
    lockedPIs: [{ key: 'holdUpBall', label: '拿住球', value: '是' }],
    summary: '钉死最后防线争抢高空球与长传摆渡，强力牵制双中卫为二排前腰腾出空间。',
    keyAttrs: ['射门', '头球', '无球跑动', '强壮', '弹跳', '平衡', '勇敢'],
  },
  {
    code: 'P',
    nameZh: '抢点型前锋',
    nameEn: 'Poacher',
    phase: 'ip',
    groups: ['ST'],
    traits: ['坚守最后防线', '门前威胁'],
    lockedPIs: [
      { key: 'freedom', label: '行动自由度', value: '遵循战术位置' },
      { key: 'boxDepth', label: '禁区进攻-纵深', value: '直击防线' },
    ],
    summary: '纯粹禁区终结者：紧贴越位线专等低平球传中与门前倒三角，破大巴“光控球不进球”的解药。',
    keyAttrs: ['射门', '头球', '无球跑动', '预判', '爆发力', '镇定', '集中'],
  },
  {
    code: 'F9',
    nameZh: '伪九号',
    nameEn: 'False Nine',
    phase: 'ip',
    groups: ['ST'],
    traits: ['回撤到前腰位置', '连线'],
    lockedPIs: [
      { key: 'freedom', label: '行动自由度', value: '灵活跑位' },
      { key: 'boxDepth', label: '禁区进攻-纵深', value: '后插上进攻' },
    ],
    summary: '深度回撤进入前腰线化身第五名中场，用过载传控迫使对方中卫两难，将禁区完全让给 SS/IF。',
    keyAttrs: ['盘带', '无球跑动', '传球', '视野', '决断', '停球', '技术'],
  },
];

/**
 * COMPLETE 39 AUTHENTIC FM26 OUT OF POSSESSION (OOP) ROLES
 * Verified against FM26 live client screenshots + official FM26/FM27 datasets (AGENTS.md).
 */
export const OOP_ROLES: RoleDefinition[] = [
  // ==================== GK (3) ====================
  {
    code: 'GK',
    nameZh: '门将',
    nameEn: 'Goalkeeper',
    phase: 'oop',
    groups: ['GK'],
    traits: [],
    lockedPIs: [],
    summary: '标准无球门将，按球位常规站位，既不过度冲出禁区也不死守门线。',
    keyAttrs: ['手控球', '制空', '指挥防守', '站位', '反应', '集中'],
  },
  {
    code: 'SK',
    nameZh: '清道夫门将',
    nameEn: 'Sweeper Keeper',
    phase: 'oop',
    groups: ['GK'],
    traits: ['主动上前', 'Proactive'],
    lockedPIs: [],
    summary: '高位防线必备（FM26 为无球专属角色）：大胆离开门线清理对手直塞与过顶长传身后球。',
    keyAttrs: ['手控球', '制空', '预判', '决断', '一对一', '反应'],
  },
  {
    code: 'LGK',
    nameZh: '门线型门将',
    nameEn: 'Line-Holding Goalkeeper',
    phase: 'oop',
    groups: ['GK'],
    traits: ['保持站位线', 'Reactive'],
    lockedPIs: [],
    summary: '低位收缩/摆大巴首选：牢守门线附近最大化反应时间，专注门线神扑。',
    keyAttrs: ['手控球', '制空', '指挥防守', '站位', '反应', '灵活'],
  },

  // ==================== D(L/R) (3) ====================
  {
    code: 'FB',
    nameZh: '边后卫',
    nameEn: 'Full-Back',
    phase: 'oop',
    groups: ['FB'],
    traits: [],
    lockedPIs: [],
    summary: '标准无球边后卫，严格跟随球队防线高度与触发紧逼协同防守边路。',
    keyAttrs: ['盯人', '抢断', '预判', '站位', '团队合作', '爆发力'],
  },
  {
    code: 'PFB',
    nameZh: '压迫型边后卫',
    nameEn: 'Pressing Full-Back',
    phase: 'oop',
    groups: ['FB'],
    traits: ['前提', 'Assertive'],
    lockedPIs: [{ key: 'triggerPress', label: '触发紧逼', value: '增加频率' }],
    summary: '高位压迫边卫：无球主动前提顶防对手边卫/边锋，掐断对手边路推进（身后需 WCB 保护）。',
    keyAttrs: ['盯人', '抢断', '预判', '站位', '工作投入', '侵略性'],
  },
  {
    code: 'HFB',
    nameZh: '固守型边后卫',
    nameEn: 'Holding Full-Back',
    phase: 'oop',
    groups: ['FB'],
    traits: ['坚守位置', '小心谨慎'],
    lockedPIs: [{ key: 'triggerPress', label: '触发紧逼', value: '减少频率' }],
    summary: '翼卫回撤五后卫首选：快速落位稳守边路防线不盲目扑抢，锁死对方边锋速度爆点。',
    keyAttrs: ['盯人', '抢断', '预判', '决断', '站位', '集中'],
  },

  // ==================== WB(L/R) (3) ====================
  {
    code: 'WB',
    nameZh: '边翼卫',
    nameEn: 'Wing-Back',
    phase: 'oop',
    groups: ['WB'],
    traits: [],
    lockedPIs: [],
    summary: '五后卫/三中卫体系标准无球边翼卫，按球侧均衡执行回撤落位或适度顶防。',
    keyAttrs: ['盯人', '抢断', '预判', '站位', '团队合作', '耐力'],
  },
  {
    code: 'PWB',
    nameZh: '压迫型边翼卫',
    shortZh: '压翼卫',
    nameEn: 'Pressing Wing-Back',
    phase: 'oop',
    groups: ['WB'],
    traits: ['前提', 'Assertive'],
    lockedPIs: [{ key: 'triggerPress', label: '触发紧逼', value: '增加频率' }],
    summary: '无球主动前顶压迫对手边后卫出球，由同侧边中卫保护其身后空当（注意与 IP 组翼卫同码）。',
    keyAttrs: ['盯人', '抢断', '预判', '工作投入', '爆发力', '耐力'],
  },
  {
    code: 'HWB',
    nameZh: '固守型边翼卫',
    nameEn: 'Holding Wing-Back',
    phase: 'oop',
    groups: ['WB'],
    traits: ['坚守位置', '小心谨慎'],
    lockedPIs: [{ key: 'triggerPress', label: '触发紧逼', value: '减少频率' }],
    summary: '防边路被打穿神器：丢球立刻退回五后卫链条坚守站位，不给对手边路套边与肋部直塞机会。',
    keyAttrs: ['盯人', '抢断', '预判', '决断', '站位', '集中'],
  },

  // ==================== D(C) (6) ====================
  {
    code: 'CB',
    nameZh: '中后卫',
    nameEn: 'Centre-Back',
    phase: 'oop',
    groups: ['DC'],
    traits: [],
    lockedPIs: [],
    summary: '标准无球中后卫，保持防线平齐、按球队防线指令执行造越位或回退。',
    keyAttrs: ['头球', '盯人', '抢断', '预判', '站位', '强壮', '弹跳'],
  },
  {
    code: 'SCB',
    nameZh: '阻截型中后卫',
    nameEn: 'Stopping Centre-Back',
    phase: 'oop',
    groups: ['DC'],
    traits: ['上前', 'Assertive'],
    lockedPIs: [{ key: 'triggerPress', label: '触发紧逼', value: '增加频率' }],
    summary: '主动出列前提顶防背身前锋/前腰，争抢第一点迫使失误（需身旁中卫保护身后）。',
    keyAttrs: ['头球', '盯人', '抢断', '站位', '弹跳', '勇敢'],
  },
  {
    code: 'CCB',
    nameZh: '补位型中后卫',
    nameEn: 'Covering Centre-Back',
    phase: 'oop',
    groups: ['DC'],
    traits: ['坚守位置', '小心谨慎'],
    lockedPIs: [{ key: 'triggerPress', label: '触发紧逼', value: '减少频率' }],
    summary: '站位略深半步绝不盲目上抢，专职清扫穿透直塞与队友身后的单刀球。',
    keyAttrs: ['头球', '盯人', '抢断', '预判', '决断', '速度'],
  },
  {
    code: 'WCB',
    nameZh: '边中后卫',
    nameEn: 'Wide Centre-Back',
    phase: 'oop',
    groups: ['DC'],
    conditionNote: '三中卫外侧最佳',
    traits: [],
    lockedPIs: [],
    summary: '三中卫外侧标准防守角色，兼顾肋部封堵与翼卫前提后的边路补位。',
    keyAttrs: ['头球', '盯人', '抢断', '站位', '速度', '强壮'],
  },
  {
    code: 'SWCB',
    nameZh: '阻截型边中后卫',
    nameEn: 'Stopping Wide Centre-Back',
    phase: 'oop',
    groups: ['DC'],
    conditionNote: '三中卫外侧最佳',
    traits: ['上前', 'Assertive'],
    lockedPIs: [],
    summary: '边中卫版上抢者：对手边锋或前腰回撤肋部接球时果断出列贴防断球（无菜单硬锁，可手调）。',
    keyAttrs: ['盯人', '抢断', '预判', '勇敢', '强壮', '速度'],
  },
  {
    code: 'CWCB',
    nameZh: '补位型边中后卫',
    nameEn: 'Covering Wide Centre-Back',
    phase: 'oop',
    groups: ['DC'],
    conditionNote: '三中卫外侧最佳',
    traits: ['坚守位置', '小心谨慎'],
    lockedPIs: [],
    summary: '对抗高速反击边锋首选：稳守三中卫外侧深处，专门保护狂压翼卫身后的大片空当。',
    keyAttrs: ['盯人', '抢断', '预判', '决断', '站位', '速度'],
  },

  // ==================== DM (5) ====================
  {
    code: 'DM',
    nameZh: '后腰',
    nameEn: 'Defensive Midfielder',
    phase: 'oop',
    groups: ['DM'],
    traits: [],
    lockedPIs: [],
    summary: '标准无球后腰，按球位均衡保护防线身前十号位区域。',
    keyAttrs: ['抢断', '预判', '决断', '站位', '团队合作', '工作投入'],
  },
  {
    code: 'DDM',
    nameZh: '回撤型后腰',
    nameEn: 'Dropping Defensive Midfielder',
    phase: 'oop',
    groups: ['DM'],
    traits: ['回撤到中后卫位置'],
    lockedPIs: [],
    summary: '无球四后卫变五后卫神器：对手进入我方防守三区时退回两名中卫之间加厚禁区防线。',
    keyAttrs: ['盯人', '抢断', '预判', '决断', '站位', '强壮'],
  },
  {
    code: 'PDM',
    nameZh: '压迫型后腰',
    nameEn: 'Pressing Defensive Midfielder',
    phase: 'oop',
    groups: ['DM'],
    conditionNote: '双后腰配合 SDM 最佳',
    traits: ['前提', 'Assertive'],
    lockedPIs: [{ key: 'triggerPress', label: '触发紧逼', value: '增加频率' }],
    summary: '主动前提扑抢对手持球中场破坏推进（取代旧 BWM 扫荡职能），最佳搭档为 SDM 屏障后腰。',
    keyAttrs: ['抢断', '预判', '团队合作', '工作投入', '耐力', '侵略性'],
  },
  {
    code: 'SDM',
    nameZh: '屏障型后腰',
    nameEn: 'Screening Defensive Midfielder',
    phase: 'oop',
    groups: ['DM'],
    traits: ['坚守位置', '小心谨慎'],
    lockedPIs: [{ key: 'triggerPress', label: '触发紧逼', value: '减少频率' }],
    summary: '锁死对手 10 号核心的定海神针：死守中卫身前弧顶绝不盲抢，专门封堵中路直塞线路。',
    keyAttrs: ['盯人', '抢断', '预判', '决断', '站位', '集中'],
  },
  {
    code: 'WCDM',
    nameZh: '边路补位型后腰',
    nameEn: 'Wide Covering Defensive Midfielder',
    phase: 'oop',
    groups: ['DM'],
    conditionNote: '仅双后腰可用',
    traits: ['保护两翼'],
    lockedPIs: [{ key: 'defendChannels', label: '空间覆盖', value: '保护两翼与肋部' }],
    summary: '3-4-2-1 补防边路神角色：无球主动向同侧边肋横移，第一时间填补翼卫压上留下的空当！',
    keyAttrs: ['盯人', '抢断', '预判', '站位', '工作投入', '耐力'],
  },

  // ==================== M(C) (4) ====================
  {
    code: 'CM',
    nameZh: '中前卫',
    nameEn: 'Central Midfielder',
    phase: 'oop',
    groups: ['MC'],
    traits: [],
    lockedPIs: [],
    summary: '标准无球中前卫，保持中场防线紧凑并按球队指令协防。',
    keyAttrs: ['抢断', '决断', '团队合作', '工作投入'],
  },
  {
    code: 'PCM',
    nameZh: '压迫型中前卫',
    nameEn: 'Pressing Central Midfielder',
    phase: 'oop',
    groups: ['MC'],
    traits: ['前提', 'Assertive'],
    lockedPIs: [{ key: 'triggerPress', label: '触发紧逼', value: '增加频率' }],
    summary: '高位逼抢发动机：积极前顶骚扰对手后腰与中卫出球。',
    keyAttrs: ['抢断', '预判', '团队合作', '工作投入', '耐力', '侵略性'],
  },
  {
    code: 'SCM',
    nameZh: '屏障型中前卫',
    nameEn: 'Screening Central Midfielder',
    phase: 'oop',
    groups: ['MC'],
    traits: ['坚守位置', '小心谨慎'],
    lockedPIs: [{ key: 'triggerPress', label: '触发紧逼', value: '减少频率' }],
    summary: '稳守中场防线不贸然出脚，切断对手纵向穿线直塞。',
    keyAttrs: ['盯人', '抢断', '决断', '站位', '集中'],
  },
  {
    code: 'WCM',
    nameZh: '边路补位型中前卫',
    shortZh: '边补中',
    nameEn: 'Wide Covering Central Midfielder',
    phase: 'oop',
    groups: ['MC'],
    conditionNote: '仅左右中前卫可用',
    traits: ['保护两翼'],
    lockedPIs: [{ key: 'defendChannels', label: '空间覆盖', value: '保护两翼与肋部' }],
    summary: '横向拉开协助保护同侧边路走廊（注意与 IP 边中前卫同码 WCM）。',
    keyAttrs: ['盯人', '抢断', '决断', '工作投入', '耐力', '灵活'],
  },

  // ==================== M(L/R) (3) ====================
  {
    code: 'WM',
    nameZh: '边前卫',
    nameEn: 'Wide Midfielder',
    phase: 'oop',
    groups: ['MLR'],
    traits: [],
    lockedPIs: [],
    summary: '保持边前卫平齐防线，均衡参与边路拦截与协防。',
    keyAttrs: ['决断', '团队合作', '工作投入', '爆发力'],
  },
  {
    code: 'TWM',
    nameZh: '回追型边前卫',
    nameEn: 'Tracking Wide Midfielder',
    phase: 'oop',
    groups: ['MLR'],
    traits: ['回撤', '支援防守'],
    lockedPIs: [],
    summary: '深度回追至禁区边缘协助边后卫双人夹防，彻底锁死对手边卫套上。',
    keyAttrs: ['预判', '决断', '团队合作', '工作投入', '耐力', '侵略性'],
  },
  {
    code: 'WOWM',
    nameZh: '边路支点边前卫',
    nameEn: 'Wide Outlet Wide Midfielder',
    phase: 'oop',
    groups: ['MLR'],
    traits: ['保持高位', '防守反击'],
    lockedPIs: [],
    summary: '减少深度回防，贴近边线高位待命，断球即刻沿边路高速反击。',
    keyAttrs: ['无球跑动', '预判', '决断', '团队合作', '速度', '集中'],
  },

  // ==================== AM(L/R) (4) ====================
  {
    code: 'W',
    nameZh: '边锋',
    nameEn: 'Winger',
    phase: 'oop',
    groups: ['AMLR'],
    traits: [],
    lockedPIs: [],
    summary: '平衡型无球边锋，按遭遇线压迫对方边卫并适度回撤，保留反击衔接速度。',
    keyAttrs: ['预判', '决断', '团队合作', '工作投入', '爆发力'],
  },
  {
    code: 'TW',
    nameZh: '回追型边锋',
    nameEn: 'Tracking Winger',
    phase: 'oop',
    groups: ['AMLR'],
    traits: ['回撤', '支援防守'],
    lockedPIs: [],
    summary: '失球立刻高速深度回撤协防边路，保护同侧边卫/翼卫避免陷入 1v2 险境。',
    keyAttrs: ['预判', '决断', '团队合作', '工作投入', '爆发力', '耐力'],
  },
  {
    code: 'IOW',
    nameZh: '内收型支点边锋',
    nameEn: 'Inside Outlet Winger',
    phase: 'oop',
    groups: ['AMLR'],
    traits: ['保持高位', '防守反击'],
    lockedPIs: [],
    summary: '留守对方半场偏内侧肋部高位不深防，断球瞬间斜插对手防线中肋打反击。',
    keyAttrs: ['无球跑动', '预判', '决断', '平衡', '集中'],
  },
  {
    code: 'WOW',
    nameZh: '边路支点边锋',
    nameEn: 'Wide Outlet Winger',
    phase: 'oop',
    groups: ['AMLR'],
    traits: ['保持高位', '防守反击'],
    lockedPIs: [],
    summary: '紧贴边线高位等待断球，专打对手套边边卫身后的巨大空当。',
    keyAttrs: ['无球跑动', '预判', '决断', '速度', '集中'],
  },

  // ==================== AM(C) (4) ====================
  {
    code: 'AM',
    nameZh: '前腰',
    nameEn: 'Attacking Midfielder',
    phase: 'oop',
    groups: ['AMC'],
    traits: [],
    lockedPIs: [],
    summary: '标准无球前腰，按遭遇线干扰对手后腰拿球并保持与锋线的紧凑间距。',
    keyAttrs: ['预判', '决断', '工作投入'],
  },
  {
    code: 'TAM',
    nameZh: '回追型前腰',
    nameEn: 'Tracking Attacking Midfielder',
    phase: 'oop',
    groups: ['AMC'],
    traits: ['回撤', '支援防守'],
    lockedPIs: [],
    summary: '主动深撤进入中场线参与人海围剿拦截，让 5-2-2-1 瞬间收紧成铁桶 5-4-1。',
    keyAttrs: ['预判', '决断', '团队合作', '工作投入', '耐力', '侵略性'],
  },
  {
    code: 'COAM',
    nameZh: '中路支点前腰',
    nameEn: 'Central Outlet Attacking Midfielder',
    phase: 'oop',
    groups: ['AMC'],
    traits: ['保持高位', '防守反击'],
    lockedPIs: [],
    summary: '留守中路高位不回追，作为抢断后第一接应中转站拿稳球策动快攻。',
    keyAttrs: ['无球跑动', '预判', '决断', '团队合作', '平衡', '集中'],
  },
  {
    code: 'SOAM',
    nameZh: '游走支点前腰',
    nameEn: 'Splitting Outlet Attacking Midfielder',
    phase: 'oop',
    groups: ['AMC'],
    conditionNote: '仅双前腰可用',
    traits: ['保持高位', '防守反击'],
    lockedPIs: [],
    summary: '双 10 号反击利器：留守高位并在抢断瞬间主动向左右边肋拉扯，制造多打少反击走廊。',
    keyAttrs: ['无球跑动', '预判', '决断', '团队合作', '速度', '集中'],
  },

  // ==================== ST (4) ====================
  {
    code: 'CFD',
    nameZh: '中锋',
    nameEn: 'Centre Forward',
    phase: 'oop',
    groups: ['ST'],
    traits: [],
    lockedPIs: [],
    summary: '标准无球中锋（FM26 实机简码 CFD）：按遭遇线引领第一道压迫封锁对手中卫出球。',
    keyAttrs: ['预判', '决断', '工作投入'],
  },
  {
    code: 'TCF',
    nameZh: '回追型中锋',
    nameEn: 'Tracking Centre Forward',
    phase: 'oop',
    groups: ['ST'],
    traits: ['回撤', '支援防守'],
    lockedPIs: [],
    summary: '取代旧 PF 的防守型前锋：积极回撤干扰对手后腰组织并支援中场围抢，体能消耗高。',
    keyAttrs: ['预判', '决断', '团队合作', '工作投入', '耐力', '侵略性'],
  },
  {
    code: 'COCF',
    nameZh: '中路支点中锋',
    nameEn: 'Central Outlet Centre Forward',
    phase: 'oop',
    groups: ['ST'],
    traits: ['保持高位', '防守反击'],
    lockedPIs: [],
    summary: '免除深防任务，紧盯对方中卫留在中路高位，抢断第一时间作为反击支点或单刀终点。',
    keyAttrs: ['无球跑动', '预判', '决断', '平衡', '集中'],
  },
  {
    code: 'SOCF',
    nameZh: '游走支点中锋',
    nameEn: 'Splitting Outlet Centre Forward',
    phase: 'oop',
    groups: ['ST'],
    conditionNote: '仅双前锋可用',
    traits: ['保持高位', '防守反击'],
    lockedPIs: [],
    summary: '双前锋反击角色：留守高位不深防，断球瞬间向边卫身后拉边接应撕裂防线。',
    keyAttrs: ['无球跑动', '预判', '决断', '速度', '集中'],
  },
];

export function getRoleDef(code: string, phase: 'ip' | 'oop'): RoleDefinition | undefined {
  const list = phase === 'ip' ? IP_ROLES : OOP_ROLES;
  return list.find((r) => r.code === code);
}

export function getRolesForGroup(
  group: SlotPositionGroup,
  phase: 'ip' | 'oop'
): RoleDefinition[] {
  const list = phase === 'ip' ? IP_ROLES : OOP_ROLES;
  return list.filter((r) => r.groups.includes(group));
}

// ==================== FM26 OFFICIAL 27 TEAM INSTRUCTION CARDS ====================

export interface TiOption<V = string | number | boolean> {
  value: V;
  label: string;
}

export interface IpTiCardMeta<K extends keyof InPossessionInstructions = keyof InPossessionInstructions> {
  key: K;
  title: string;
  en: string;
  defaultValue: InPossessionInstructions[K];
  options: TiOption<InPossessionInstructions[K]>[];
}

export interface OopTiCardMeta<K extends keyof OutOfPossessionInstructions = keyof OutOfPossessionInstructions> {
  key: K;
  title: string;
  en: string;
  defaultValue: OutOfPossessionInstructions[K];
  options: TiOption<OutOfPossessionInstructions[K]>[];
}

/**
 * Exact 18 In Possession Team Instruction Cards in FM26 exact layout order (3 rows x 6 cards).
 */
export const IP_TI_CARDS: IpTiCardMeta[] = [
  // Row 1
  {
    key: 'passingDirectness',
    title: '直传偏好',
    en: 'Passing Directness',
    defaultValue: 3,
    options: [
      { value: 1, label: '极短传' },
      { value: 2, label: '尽量短传' },
      { value: 3, label: '标准' },
      { value: 4, label: '尽量直传' },
      { value: 5, label: '长传' },
    ],
  },
  {
    key: 'tempo',
    title: '比赛节奏',
    en: 'Tempo',
    defaultValue: 3,
    options: [
      { value: 1, label: '极慢节奏' },
      { value: 2, label: '放慢节奏' },
      { value: 3, label: '标准' },
      { value: 4, label: '加快节奏' },
      { value: 5, label: '极快节奏' },
    ],
  },
  {
    key: 'timeWasting',
    title: '拖延时间',
    en: 'Time Wasting',
    defaultValue: 'standard',
    options: [
      { value: 'less', label: '减少拖延' },
      { value: 'standard', label: '正常频度' },
      { value: 'more', label: '更多拖延' },
    ],
  },
  {
    key: 'attackingTransition',
    title: '进攻转换',
    en: 'Attacking Transition',
    defaultValue: 'standard',
    options: [
      { value: 'hold', label: '保持阵型' },
      { value: 'standard', label: '标准' },
      { value: 'counter', label: '防守反击' },
    ],
  },
  {
    key: 'attackingWidth',
    title: '进攻宽度',
    en: 'Attacking Width',
    defaultValue: 3,
    options: [
      { value: 1, label: '大幅收缩' },
      { value: 2, label: '相对收缩' },
      { value: 3, label: '标准' },
      { value: 4, label: '相对拉开' },
      { value: 5, label: '大幅拉开' },
    ],
  },
  {
    key: 'playForSetPieces',
    title: '造定位球',
    en: 'Play for Set Pieces',
    defaultValue: 'keep',
    options: [
      { value: 'keep', label: '保持球权' },
      { value: 'set-pieces', label: '造定位球' },
    ],
  },
  // Row 2
  {
    key: 'creativeFreedom',
    title: '创造力',
    en: 'Creative Freedom',
    defaultValue: 'balanced',
    options: [
      { value: 'disciplined', label: '严守纪律' },
      { value: 'balanced', label: '平衡' },
      { value: 'expressive', label: '更富表现' },
    ],
  },
  {
    key: 'buildUpStrategy',
    title: '进攻启动战术',
    en: 'Build-Up Strategy',
    defaultValue: 'balanced',
    options: [
      { value: 'play-through', label: '穿透压迫' },
      { value: 'balanced', label: '平衡位' },
      { value: 'bypass', label: '越过压迫' },
    ],
  },
  {
    key: 'goalKicks',
    title: '球门球',
    en: 'Goal Kicks',
    defaultValue: 'mixed',
    options: [
      { value: 'short', label: '短传' },
      { value: 'mixed', label: '混合' },
      { value: 'long', label: '长传' },
    ],
  },
  {
    key: 'gkDistribution',
    title: '门将出球',
    en: 'GK Distribution',
    defaultValue: 'balanced',
    options: [
      { value: 'balanced', label: '平衡' },
      { value: 'cb', label: '中后卫' },
      { value: 'fb', label: '边后卫' },
      { value: 'flanks', label: '两翼' },
      { value: 'playmaker', label: '组织核心' },
      { value: 'tf', label: '站桩中锋' },
      { value: 'over-def', label: '越过防线' },
    ],
  },
  {
    key: 'supportingRuns',
    title: '支援跑动',
    en: 'Supporting Runs',
    defaultValue: 'balanced',
    options: [
      { value: 'balanced', label: '平衡' },
      { value: 'overlap-l', label: '左侧套边' },
      { value: 'overlap-r', label: '右侧套边' },
      { value: 'overlap-both', label: '两侧套边' },
      { value: 'underlap-l', label: '左侧肋部' },
      { value: 'underlap-r', label: '右侧肋部' },
      { value: 'underlap-both', label: '两侧肋部' },
    ],
  },
  {
    key: 'dribbling',
    title: '盘带',
    en: 'Dribbling',
    defaultValue: 'balanced',
    options: [
      { value: 'discourage', label: '劝止' },
      { value: 'balanced', label: '平衡' },
      { value: 'encourage', label: '鼓励' },
    ],
  },
  // Row 3
  {
    key: 'progressThrough',
    title: '向前推进',
    en: 'Progress Through',
    defaultValue: 'balanced',
    options: [
      { value: 'balanced', label: '平衡' },
      { value: 'middle', label: '中路' },
      { value: 'left', label: '左路' },
      { value: 'right', label: '右路' },
      { value: 'flanks', label: '两翼' },
    ],
  },
  {
    key: 'passReception',
    title: '接球',
    en: 'Pass Reception',
    defaultValue: 'balanced',
    options: [
      { value: 'feet', label: '传脚下' },
      { value: 'balanced', label: '平衡' },
      { value: 'space', label: '多传空当' },
    ],
  },
  {
    key: 'patience',
    title: '耐心',
    en: 'Patience',
    defaultValue: 'standard',
    options: [
      { value: 'early-crosses', label: '尽早传中' },
      { value: 'standard', label: '标准' },
      { value: 'work-box', label: '做入禁区' },
    ],
  },
  {
    key: 'shotsFromDistance',
    title: '远程轰门',
    en: 'Shots from Distance',
    defaultValue: 'balanced',
    options: [
      { value: 'discourage', label: '劝止' },
      { value: 'balanced', label: '平衡位' },
      { value: 'encourage', label: '鼓励' },
    ],
  },
  {
    key: 'crossingStyle',
    title: '传中类型',
    en: 'Crossing Style',
    defaultValue: 'balanced',
    options: [
      { value: 'balanced', label: '平衡' },
      { value: 'floated', label: '高球传中' },
      { value: 'whipped', label: '弧线传中' },
      { value: 'low', label: '低平球传中' },
    ],
  },
  {
    key: 'gkDistributionSpeed',
    title: '门将分球(速度)',
    en: 'GK Distribution Speed',
    defaultValue: 'balanced',
    options: [
      { value: 'slow', label: '放慢节奏' },
      { value: 'balanced', label: '平衡位' },
      { value: 'quick', label: '快速分球' },
    ],
  },
];

/**
 * Exact 9 Out of Possession Team Instruction Cards in FM26 exact layout order.
 */
export const OOP_TI_CARDS: OopTiCardMeta[] = [
  {
    key: 'lineOfEngagement',
    title: '遭遇线',
    en: 'Line of Engagement',
    defaultValue: 'mid',
    options: [
      { value: 'low', label: '低位逼抢' },
      { value: 'mid', label: '中位逼抢' },
      { value: 'high', label: '高位逼抢' },
    ],
  },
  {
    key: 'defensiveLine',
    title: '后防线',
    en: 'Defensive Line',
    defaultValue: 3,
    options: [
      { value: 1, label: '大幅退守' },
      { value: 2, label: '更加靠后' },
      { value: 3, label: '标准' },
      { value: 4, label: '更加压上' },
      { value: 5, label: '大幅压上' },
    ],
  },
  {
    key: 'triggerPress',
    title: '触发紧逼',
    en: 'Trigger Press',
    defaultValue: 3,
    options: [
      { value: 1, label: '大幅减少' },
      { value: 2, label: '减少紧逼' },
      { value: 3, label: '标准' },
      { value: 4, label: '更多紧逼' },
      { value: 5, label: '大幅增加' },
    ],
  },
  {
    key: 'defensiveTransition',
    title: '防守转换',
    en: 'Defensive Transition',
    defaultValue: 'standard',
    options: [
      { value: 'regroup', label: '重整阵型' },
      { value: 'standard', label: '标准' },
      { value: 'counter-press', label: '立刻反抢' },
    ],
  },
  {
    key: 'tackling',
    title: '抢断',
    en: 'Tackling',
    defaultValue: 'standard',
    options: [
      { value: 'stay-on-feet', label: '站位防守' },
      { value: 'standard', label: '标准' },
      { value: 'get-stuck-in', label: '凶狠铲断' },
    ],
  },
  {
    key: 'crossEngagement',
    title: '传中防御',
    en: 'Cross Engagement',
    defaultValue: 'balanced',
    options: [
      { value: 'stop', label: '阻止传中' },
      { value: 'balanced', label: '平衡' },
      { value: 'invite', label: '放任传中' },
    ],
  },
  {
    key: 'pressingTrap',
    title: '压迫陷阱',
    en: 'Pressing Trap',
    defaultValue: 'balanced',
    options: [
      { value: 'inside', label: '逼走中路' },
      { value: 'balanced', label: '平衡' },
      { value: 'outside', label: '逼走边路' },
    ],
  },
  {
    key: 'preventShortGk',
    title: '门将短传出球',
    en: 'Short GK Distribution',
    defaultValue: false,
    options: [
      { value: false, label: '否' },
      { value: true, label: '干扰短传' },
    ],
  },
  {
    key: 'defensiveLineBehaviour',
    title: '后防线行为',
    en: 'Defensive Line Behaviour',
    defaultValue: 'balanced',
    options: [
      { value: 'step-up', label: '积极前压' },
      { value: 'balanced', label: '平衡' },
      { value: 'drop-off', label: '收缩更多' },
    ],
  },
];

// ==================== FM26 PLAYER INSTRUCTIONS (PI) CATALOG ====================

export interface PiCatalogItem {
  key: string;
  label: string;
  options: string[];
}

export const IP_PI_CATALOG: PiCatalogItem[] = [
  { key: 'attackingWidth', label: '进攻宽度', options: ['标准', '抱紧边路', '拉回中路', '跑肋部空间接球'] },
  { key: 'forwardRuns', label: '向前插上', options: ['标准', '增加插上', '减少插上'] },
  { key: 'boxDepth', label: '禁区进攻-纵深', options: ['标准', '直击防线', '后插上进攻'] },
  { key: 'freedom', label: '行动自由度', options: ['遵循战术位置', '灵活跑位'] },
  { key: 'passingRisk', label: '传球风险', options: ['标准', '更多冒险传球', '更少冒险传球'] },
  { key: 'passingStrategy', label: '传球策略', options: ['标准', '尽量短传', '更多直传'] },
  { key: 'dribblingFreq', label: '盘带频率', options: ['标准', '增加盘带', '减少带球'] },
  { key: 'dribblingDir', label: '盘带方向', options: ['标准', '内切带球', '沿边路带球'] },
  { key: 'holdUpBall', label: '拿住球', options: ['否', '是'] },
  { key: 'shoot', label: '射门', options: ['标准', '增加射门', '减少射门'] },
  { key: 'crossFrom', label: '传中位置', options: ['标准', '下底传中', '45°提前传中'] },
  { key: 'crossingStrategy', label: '传中落点', options: ['标准', '找站桩中锋', '前点', '中路', '后点'] },
];

export const OOP_PI_CATALOG: PiCatalogItem[] = [
  { key: 'triggerPress', label: '触发紧逼', options: ['标准', '增加频率', '减少频率'] },
  { key: 'tackling', label: '抢断', options: ['标准', '凶狠铲断', '谨慎抢断'] },
  { key: 'marking', label: '盯人松紧', options: ['标准', '贴身紧逼'] },
  { key: 'markingTarget', label: '盯防目标', options: ['标准', '盯防位置', '专人盯防'] },
];

export function getActiveIpSummaries(ip: InPossessionInstructions): { title: string; value: string }[] {
  const out: { title: string; value: string }[] = [];
  for (const card of IP_TI_CARDS) {
    const val = ip[card.key];
    if (val !== card.defaultValue) {
      const opt = card.options.find((o) => o.value === val);
      if (opt) out.push({ title: card.title, value: opt.label });
    }
  }
  return out;
}

export function getActiveOopSummaries(oop: OutOfPossessionInstructions): { title: string; value: string }[] {
  const out: { title: string; value: string }[] = [];
  for (const card of OOP_TI_CARDS) {
    const val = oop[card.key];
    if (val !== card.defaultValue) {
      const opt = card.options.find((o) => o.value === val);
      if (opt) out.push({ title: card.title, value: opt.label });
    }
  }
  return out;
}
