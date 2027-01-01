import type { OpponentFormationId, TacticConfig } from '../types/fm26';

export interface TacticAuditIssue {
  id: string;
  severity: 'error' | 'warn';
  category: '组织拥挤' | '纵深撞车' | '余防风险' | '无球失衡' | '指令冲突';
  title: string;
  detail: string;
}

const IP_PLAYMAKERS = new Set(['DLP', 'BBP', 'MP', 'AP', 'PWB', 'PW', 'FR']);
const OPP_BACK_THREES = new Set<OpponentFormationId>([
  '5-2-3',
  '5-2-2-1',
  '5-3-2',
  '5-4-1',
  '3-4-2-1',
  '3-5-2',
]);
const IP_HOLDERS = new Set(['DM', 'DLP', 'HB']);
const IP_SURGERS = new Set(['BBM', 'BBP']);
const IP_DROPPERS = new Set(['DLF', 'F9']);
const IP_PINNERS = new Set(['P', 'TF', 'CHF', 'CFD']);
const OOP_PRESSERS = new Set(['PDM', 'PCM']);
const OOP_SCREENS = new Set(['SDM', 'SCM']);
const OOP_COVERS = new Set(['CCB', 'CWCB', 'HWB', 'HFB']);

/**
 * Authentic FM26 Match Engine & Positional-Play Tactical Auditor.
 * Runs live on ANY preset, auto-adapted matchup, or user-customized tactic to flag
 * real spacing, playmaker-overload, rest-defence, OOP-balance, and TI-conflict issues.
 */
export function auditTactic(
  tactic: TacticConfig,
  opponentId?: OpponentFormationId
): TacticAuditIssue[] {
  const issues: TacticAuditIssue[] = [];
  const slots = tactic.slots;
  const r = slots.map((s) => s.ipRole);
  const ro = slots.map((s) => s.oopRole);
  const ip = tactic.instructions.inPossession;
  const oop = tactic.instructions.outOfPossession;

  const lcb = r[1];
  const ccb = r[2];
  const rcb = r[3];
  const ldm = r[4];
  const rdm = r[5];
  const lwb = r[6];
  const lam = r[7];
  const ram = r[8];
  const rwb = r[9];
  const st = r[10];

  // 1. Playmaker Density Check (avoid 3+ ball-magnets fighting for possession)
  const playmakers = slots.filter((s) => IP_PLAYMAKERS.has(s.ipRole));
  if (playmakers.length >= 3) {
    issues.push({
      id: 'triple-playmaker',
      severity: 'error',
      category: '组织拥挤',
      title: `组织核过剩（${playmakers.map((p) => p.ipRole).join(' + ')}）`,
      detail: 'FM26 中 3 个及以上发牌型角色会争夺球权与站位空间，建议保留「1 深层 DLP + 1 前场 AP」最多 2 核，把 BBP 换 BBM/DM 或把 AP 换 CHM/AM。',
    });
  }

  // 2. Vertical Arc Congestion (BBP/BBM + AP + DLF/F9 crowding the 10 pocket)
  const hasHighCreator =
    lam === 'AP' || ram === 'AP' || lam === 'FR' || ram === 'FR' || ldm === 'BBP' || rdm === 'BBP';
  const hasArcSurger = IP_SURGERS.has(ldm) || IP_SURGERS.has(rdm);
  const hasDroppingSt = IP_DROPPERS.has(st);

  if ((ldm === 'BBP' || rdm === 'BBP') && (lam === 'AP' || ram === 'AP' || lam === 'FR' || ram === 'FR')) {
    issues.push({
      id: 'bbp-ap-overlap',
      severity: 'error',
      category: '纵深撞车',
      title: 'BBP 与 AP 同时滞留弧顶要球',
      detail: 'BBP 锁定「后插上进攻」且偏好冒险直塞，与 AP 重叠在禁区弧顶区域；建议保留 AP 时将后腰改为冲禁区的 BBM 或稳守 DM。',
    });
  }

  if (hasDroppingSt && hasHighCreator && (ldm === 'BBP' || rdm === 'BBP')) {
    issues.push({
      id: 'arc-traffic-jam',
      severity: 'error',
      category: '纵深撞车',
      title: `10号位严重堵车（${st} + BBP + AP）`,
      detail: '前锋回撤、后腰前插、前腰滞留三线聚在同一点！改用 CHF / P / TF 钉住对方防线并释放弧顶空间。',
    });
  } else if (hasDroppingSt && hasHighCreator && hasArcSurger) {
    issues.push({
      id: 'arc-traffic-jam-bbm',
      severity: 'warn',
      category: '纵深撞车',
      title: `弧顶纵深偏挤（${st} + BBM + AP）`,
      detail: `前锋 ${st} 回撤后与 AP、前插 BBM 同时挤在防线身前，无人钉退对方中卫！建议将 ST 改为 CHF / P 钉深防线，或将右腰拉回 DM 保留 3-2-4-1。`,
    });
  } else if (
    hasDroppingSt &&
    opponentId &&
    OPP_BACK_THREES.has(opponentId) &&
    !IP_PINNERS.has(st)
  ) {
    issues.push({
      id: 'dlf-vs-back3',
      severity: 'warn',
      category: '纵深撞车',
      title: `对阵三中卫 ${opponentId} 使用 ${st} 易被吃掉纵深`,
      detail: `对手有三名中卫站底，${st} 回撤最多带出 1 人，其余 2 人仍能夹防 SS；改用 CHF 斜插或 P / TF 钉退三中卫效果更好。`,
    });
  }

  // 3. Double Pivot & OCB Rest-Defence Check (IP)
  if (IP_SURGERS.has(ldm) && IP_SURGERS.has(rdm)) {
    issues.push({
      id: 'no-dm-holder',
      severity: 'error',
      category: '余防风险',
      title: '双后腰无人留守（双 BBM/BBP）',
      detail: '两名后腰全部锁定前提到前腰线，推进后三中卫身前彻底真空，极易被反击直穿透。',
    });
  }

  if (rcb === 'OCB' && IP_SURGERS.has(rdm)) {
    issues.push({
      id: 'ocb-right-vacuum',
      severity: 'error',
      category: '余防风险',
      title: '右侧边中卫 OCB 与右腰前插同时失位',
      detail: '同侧 CB 套边 + 同侧 DM 前插会让右肋彻底真空！使用 D(CR) OCB 时，右后腰必须改为留守 DM，且最好配 IWB(R) 内收保护。',
    });
  }
  if (lcb === 'OCB' && IP_SURGERS.has(ldm)) {
    issues.push({
      id: 'ocb-left-vacuum',
      severity: 'error',
      category: '余防风险',
      title: '左侧边中卫 OCB 与左腰前插同时失位',
      detail: '同侧 CB 套边 + 同侧 DM 前插会让左肋彻底真空！使用 D(CL) OCB 时，左后腰必须改为留守 DM。',
    });
  }

  // Same-channel OCB + AWB warning unless wing-back inverts
  if (rcb === 'OCB' && rwb === 'AWB') {
    issues.push({
      id: 'ocb-awb-same-lane',
      severity: 'warn',
      category: '纵深撞车',
      title: '右侧 OCB 与 AWB 同占边线走廊',
      detail: '两人同时强攻右边线易重叠挤兑；建议把 WB(R) 改为 IWB(R) 内收腰位补位，让 OCB 独占边路套上。',
    });
  }

  // Total rest-defence count behind ball (CBs not OCB + holding DMs + inverted WBs)
  let restDefCount = 0;
  if (lcb !== 'OCB') restDefCount += 1;
  if (ccb !== 'OCB') restDefCount += 1;
  if (rcb !== 'OCB') restDefCount += 1;
  if (IP_HOLDERS.has(ldm)) restDefCount += 1;
  if (IP_HOLDERS.has(rdm)) restDefCount += 1;
  if (lwb === 'IWB' || lwb === 'PWB') restDefCount += 1;
  if (rwb === 'IWB' || rwb === 'PWB') restDefCount += 1;

  if (restDefCount < 3) {
    issues.push({
      id: 'rest-defence-low',
      severity: 'error',
      category: '余防风险',
      title: `余防人数不足（仅 ${restDefCount} 人）`,
      detail: '进攻推进时后场至少需保留 3 名留守球员（建议 3+1 或 2+2 四人底座），否则极易被打反击。',
    });
  }

  // 4. Out-of-Possession Balance Check (DM pair + Back 3 cover)
  if (OOP_SCREENS.has(ro[4]) && OOP_SCREENS.has(ro[5])) {
    issues.push({
      id: 'oop-double-screen',
      severity: 'warn',
      category: '无球失衡',
      title: '双后腰无球均为屏障型（SDM + SDM）',
      detail: '两人都不主动上抢，对手前腰可在弧顶从容转身远射；建议保留一名 SDM 封堵 + 一名 PDM/WCDM 施压或补边。',
    });
  }
  if (OOP_PRESSERS.has(ro[4]) && OOP_PRESSERS.has(ro[5])) {
    issues.push({
      id: 'oop-double-presser',
      severity: 'warn',
      category: '无球失衡',
      title: '双后腰无球均为压迫型（PDM + PDM）',
      detail: '两人同时扑抢易让中卫身前弧顶门户大开，建议改成「1 压迫 PDM + 1 屏障 SDM」。',
    });
  }

  const hasOopStopper = ro[1] === 'SWCB' || ro[2] === 'SCB' || ro[3] === 'SWCB';
  const hasOopCover =
    OOP_COVERS.has(ro[1]) || OOP_COVERS.has(ro[2]) || OOP_COVERS.has(ro[3]);
  if (hasOopStopper && !hasOopCover) {
    issues.push({
      id: 'oop-no-cb-cover',
      severity: 'warn',
      category: '无球失衡',
      title: '三中卫有阻截上抢（SCB/SWCB）但无人补位',
      detail: 'FM26 防线原则：有人前提阻截，必须配至少 1 名 CCB 或 CWCB 兜底保护身后直塞球。',
    });
  }
  const allThreeCbCovering =
    (ro[1] === 'CWCB' || ro[1] === 'CCB') &&
    (ro[2] === 'CCB' || ro[2] === 'CWCB') &&
    (ro[3] === 'CWCB' || ro[3] === 'CCB');
  if (allThreeCbCovering) {
    issues.push({
      id: 'oop-triple-cover-cb',
      severity: 'warn',
      category: '无球失衡',
      title: '三中卫全员退防补位（无正面顶防点）',
      detail: '三名中卫全设补位（CWCB+CCB+CWCB）会让对手中锋在禁区前沿从容转身，建议至少将中路改为标准 CB 或 SCB。',
    });
  }

  // 5. Team Instruction Synergy / Conflict Check
  if (ip.passingDirectness >= 4 && ip.patience === 'work-box') {
    issues.push({
      id: 'ti-direct-workbox',
      severity: 'error',
      category: '指令冲突',
      title: '尽量直传/长传 与 尝试做入禁区 冲突',
      detail: '直传要求尽快纵深打穿，做入禁区要求耐心倒脚，两者互相抵消。',
    });
  }
  if (ip.passingDirectness <= 2 && ip.tempo === 5) {
    issues.push({
      id: 'ti-short-maxtempo',
      severity: 'warn',
      category: '指令冲突',
      title: '极/尽量短传 叠加 极快节奏 易仓促失误',
      detail: '短传配合需要合理决策时间，除非球员技术/决断极高，否则建议节奏降为「标准(3)」或「加快(4)」。',
    });
  }
  if (st === 'TF' && ip.crossingStyle === 'low') {
    issues.push({
      id: 'ti-tf-lowcross',
      severity: 'warn',
      category: '指令冲突',
      title: '站桩中锋 TF 搭配 低平球传中 浪费高空优势',
      detail: 'TF 核心价值在争顶摆渡，建议改用「弧线传中」或「高球传中」且耐心设为「标准」。',
    });
  }
  if (st === 'TF' && ip.patience === 'work-box') {
    issues.push({
      id: 'ti-tf-workbox',
      severity: 'warn',
      category: '指令冲突',
      title: '站桩中锋 TF 搭配 做入禁区 限制传中喂球',
      detail: '尝试做入禁区会大幅减少传中起球频率，建议改为「标准」或「尽早传中」。',
    });
  }
  if (oop.lineOfEngagement === 'high' && oop.defensiveLine <= 2) {
    issues.push({
      id: 'ti-highpress-deepline',
      severity: 'error',
      category: '指令冲突',
      title: '高位逼抢 + 退守防线 导致阵型严重脱节',
      detail: '前场压上、后场深缩会让中场出现 30 米真空带，对手一脚破逼抢即可直面门将。',
    });
  }
  if (oop.lineOfEngagement === 'low' && oop.defensiveTransition === 'counter-press') {
    issues.push({
      id: 'ti-lowblock-counterpress',
      severity: 'error',
      category: '指令冲突',
      title: '低位逼抢 与 立刻反抢 逻辑冲突',
      detail: '低位铁桶强调保护禁区空间，丢球立刻扑抢会打乱防守链条，建议改为「重组队形」。',
    });
  }
  if (oop.lineOfEngagement === 'low' && oop.defensiveLine >= 4) {
    issues.push({
      id: 'ti-lowblock-highline',
      severity: 'error',
      category: '指令冲突',
      title: '低位遭遇线 + 高位防线 互相矛盾',
      detail: '低位逼抢应搭配「更加靠后(2)」或「标准(3)」防线以压缩纵深。',
    });
  }

  // Silence unused variable warning when hasArcSurger is purely documentary
  void hasArcSurger;

  return issues;
}
