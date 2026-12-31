import { HIGH_PRESS_SCHEMES, isBackFiveOpponent, resolveOpponentOiBadges } from '../data/modernPressing';
import { OPPONENT_FORMATIONS } from '../data/opponents';
import type {
  CoverShadowOverlay,
  HighPressSchemeId,
  OpponentBlockHeight,
  OpponentFormationId,
  Point,
  SimFrame,
  SimLoopMode,
  SimPhaseId,
  SpaceZoneOverlay,
  TacticConfig,
} from '../types/fm26';
import { clamp01, easeInOutCubic, lerpPoint } from './pitchCoords';

export const SIM_PHASES: { id: SimPhaseId; label: string; short: string; topic: string }[] = [
  { id: 'buildup', label: '① 后场破逼抢', short: '①出球', topic: '① 后场破逼抢：破解第一道逼抢与制造自由人' },
  { id: 'progression', label: '② 中场变阵推进', short: '②推进', topic: '② 中场变阵推进：角色驱动动态阵型演化与破中场' },
  { id: 'finishing', label: '③ 进攻三区破阵地', short: '③破阵', topic: '③ 进攻三区破阵地：五走廊渗透、牵制与门前终结' },
  { id: 'oop-transition', label: '④ 丢球转换防守', short: '④转换', topic: '④ 丢球转换防守：反抢/重整、五后卫落位与陷阱' },
  { id: 'our-high-press', label: '⑤ 我方高压逼抢', short: '⑤高压', topic: '⑤ 我方 OOP 高压逼抢：演练 5-2-3 怎么逼抢对手门球、诱入陷阱与 OI 生效' },
];

/**
 * Guarantees zero visual overlap between same-team tokens while keeping pitch bounds clean.
 * Uses aspect-weighted distance (pitch is 800w x 956h, so y spans slightly more pixels).
 */
function separateTokens(pts: Point[], minDist = 0.118, lockedIndices: number[] = [0]): Point[] {
  const out = pts.map((p) => ({ ...p }));
  const yWeight = 956 / 800; // ~1.195

  for (let iter = 0; iter < 5; iter++) {
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const dx = out[j].x - out[i].x;
        const dy = (out[j].y - out[i].y) * yWeight;
        const dist = Math.hypot(dx, dy);
        if (dist < minDist) {
          const safeDist = dist < 0.001 ? 0.001 : dist;
          const push = (minDist - safeDist) * 0.55;
          const ux = dx / safeDist;
          const uy = dy / safeDist / yWeight;

          const lockI = lockedIndices.includes(i);
          const lockJ = lockedIndices.includes(j);
          if (!lockI && !lockJ) {
            out[i].x = clamp01(out[i].x - ux * push, 0.075, 0.925);
            out[i].y = clamp01(out[i].y - uy * push, 0.06, 0.915);
            out[j].x = clamp01(out[j].x + ux * push, 0.075, 0.925);
            out[j].y = clamp01(out[j].y + uy * push, 0.06, 0.915);
          } else if (lockI && !lockJ) {
            out[j].x = clamp01(out[j].x + ux * push * 2, 0.075, 0.925);
            out[j].y = clamp01(out[j].y + uy * push * 2, 0.06, 0.915);
          } else if (!lockI && lockJ) {
            out[i].x = clamp01(out[i].x - ux * push * 2, 0.075, 0.925);
            out[i].y = clamp01(out[i].y - uy * push * 2, 0.06, 0.915);
          }
        }
      }
    }
  }
  return out;
}

/**
 * Guarantees NO away token can ever sit underneath or overlap a home token
 * (specifically prevents 4-3-3 lone striker CFD or pressers from disappearing behind BCB/DLP).
 * Keeps home tokens anchored on their exact FM26 tactical lanes while offsetting colliding away players
 * slightly toward the realistic front-side pressing posture.
 */
export function separateAwayFromHome(awayPts: Point[], homePts: Point[], minDist = 0.068): Point[] {
  const out = awayPts.map((p) => ({ ...p }));
  const yWeight = 956 / 800;

  for (let iter = 0; iter < 5; iter++) {
    for (let a = 1; a < out.length; a++) {
      for (let h = 0; h < homePts.length; h++) {
        const dx = out[a].x - homePts[h].x;
        const dy = (out[a].y - homePts[h].y) * yWeight;
        const dist = Math.hypot(dx, dy);
        if (dist < minDist) {
          // If nearly identical (e.g. central striker vs central CB), push presser cleanly in front (+y)
          let ux = 0;
          let uy = 1;
          if (dist > 0.008) {
            ux = dx / dist;
            uy = dy / dist;
          } else {
            ux = a % 2 === 0 ? 0.25 : -0.25;
            uy = 0.96;
          }
          const push = minDist - dist + 0.008;
          out[a].x = clamp01(out[a].x + ux * push, 0.075, 0.925);
          out[a].y = clamp01(out[a].y + (uy * push) / yWeight, 0.14, 0.92);
        }
      }
    }
  }
  return separateTokens(out, 0.072, [0]);
}

/**
 * Classifies the live dynamic attacking shape formed by the 10 outfield players
 * based on actual chosen FM26 roles so the user immediately sees 3-1-5-1 vs 3-2-5 vs 2-2-5-1!
 */
export function describeDynamicAttackShape(tactic: TacticConfig): {
  attackShape: string;
  buildupShape: string;
  restDefence: string;
  keyMechanism: string;
} {
  const lcb = tactic.slots[1].ipRole;
  const ccb = tactic.slots[2].ipRole;
  const rcb = tactic.slots[3].ipRole;
  const ldm = tactic.slots[4].ipRole;
  const rdm = tactic.slots[5].ipRole;
  const lwb = tactic.slots[6].ipRole;
  const rwb = tactic.slots[9].ipRole;
  const st = tactic.slots[10].ipRole;

  const hasOcb = lcb === 'OCB' || rcb === 'OCB';
  const hasAcb = lcb === 'ACB' || ccb === 'ACB' || rcb === 'ACB';
  const hasHb = ldm === 'HB' || rdm === 'HB';
  const surgingDms = [ldm, rdm].filter((r) => r === 'BBM' || r === 'BBP').length;
  const invertedWbs = [lwb, rwb].filter((r) => r === 'IWB' || r === 'PWB').length;

  const buildupShape = hasHb
    ? '4-1-4-1 出球（HB 沉入三中卫）'
    : hasAcb
      ? '2-3-4-1 出球（ACB 前提腰位）'
      : '3-2 底座（+BGK 6人出球）';

    if (hasOcb && surgingDms >= 1) {
    return {
      attackShape: '2-1-6-1 极限围攻',
      buildupShape,
      restDefence: '余防 2+1（极激进，建议把同侧后腰改为留守 DM）',
      keyMechanism: 'OCB 套边叠加后腰前插导致通道风险偏高，仅限最后时刻搏命使用',
    };
  }
  if (hasOcb && invertedWbs >= 1) {
    return {
      attackShape: '2-2-5-1 错位围攻',
      buildupShape,
      restDefence: '余防 2+2（IWB 内收保护右肋，4–5 人兜底）',
      keyMechanism: 'OCB 独占边线套上，同侧 IWB 内收补腰位 + DM 兜底，五走廊各占 1 人零重叠！',
    };
  }
  if (hasOcb) {
    return {
      attackShape: '2-2-5-1',
      buildupShape,
      restDefence: '余防 2+2（双中卫 + 双后腰兜底）',
      keyMechanism: '套边中卫 OCB 压入进攻三区制造边路 2v1，双后腰留守稳固转换',
    };
  }
  if (surgingDms >= 1 && invertedWbs === 0) {
    const pivot = ldm === 'BBM' || ldm === 'BBP' ? rdm : ldm;
    const surger = ldm === 'BBM' || ldm === 'BBP' ? ldm : rdm;
    return {
      attackShape: '3-1-5-1',
      buildupShape,
      restDefence: `余防 3+1（${pivot} 自动收拢单枢轴）`,
      keyMechanism: `${surger} 纵深前插占领肋部，${pivot} 横移居中单腰兜底，双翼卫+三内线形成五人压迫线`,
    };
  }
  if (invertedWbs >= 1) {
    return {
      attackShape: '3-2-4-1 内收控场',
      buildupShape,
      restDefence: '余防 3+2（边翼卫内收加固中路）',
      keyMechanism: '边翼卫内收腰位控制中路二次球，解放同侧前腰拉开边肋',
    };
  }
  if (st === 'F9' || st === 'DLF') {
    return {
      attackShape: '3-2-4-1',
      buildupShape,
      restDefence: '余防 3+2（双后腰五人魔方底座）',
      keyMechanism: `正统 3-2-4-1 魔方中场：双后腰稳守余防，${st} 回撤吸中卫，双翼卫 + 双 10 号占满五走廊`,
    };
  }
  return {
    attackShape: '3-2-5',
    buildupShape,
    restDefence: '余防 3+2（双后腰五人稳固底座）',
    keyMechanism: '双后腰留守稳控转换，双翼卫沿边线套上与双 10 号 + 中锋合围五走廊',
  };
}

/**
 * Static IP tactical board shape (FM26 5-strata base layout adjusted by live Mentality & Width).
 */
export function getAdjustedHomeIpPositions(tactic: TacticConfig): Point[] {
  const { attackingWidth, supportingRuns } = tactic.instructions.inPossession;
  const widthScale = 1 + (attackingWidth - 3) * 0.07;
  const mentalityShift = (tactic.mentality - 4) * 0.018;

  const raw = tactic.slots.map((slot) => {
    let cx = 0.5 + (slot.ipPos.x - 0.5) * widthScale;
    let cy = slot.ipPos.y + (slot.ipPosGroup === 'GK' ? mentalityShift * 0.3 : mentalityShift);

    const r = slot.ipRole;
    if (r === 'BGK') cy += 0.022;
    else if (r === 'NGK') cy -= 0.015;
    else if (r === 'OCB') {
      cy += 0.045;
      cx += slot.ipPos.x < 0.5 ? -0.03 : 0.03;
    } else if (r === 'ACB') {
      cy += 0.065;
    } else if (r === 'WCB') {
      cx += slot.ipPos.x < 0.5 ? -0.02 : 0.02;
    } else if (r === 'AWB') {
      cy += 0.032;
      cx = slot.ipPos.x < 0.5 ? Math.min(cx, 0.11) : Math.max(cx, 0.89);
    } else if (r === 'IWB' || r === 'PWB') {
      cx = slot.ipPos.x < 0.5 ? cx + 0.14 : cx - 0.14;
    } else if (r === 'HB') {
      cy -= 0.07;
    } else if (r === 'BBM' || r === 'BBP') {
      cy += 0.025;
    } else if (r === 'SS') {
      cy += 0.025;
    } else if (r === 'DLF') {
      cy -= 0.018;
    } else if (r === 'F9') {
      cy -= 0.042;
    } else if (r === 'P' || r === 'CHF' || r === 'TF') {
      cy += 0.025;
    }

    if (supportingRuns.startsWith('overlap') && slot.ipPosGroup === 'WB') cy += 0.02;
    if (supportingRuns.startsWith('underlap') && slot.ipPosGroup === 'AMC') cy += 0.015;

    return {
      x: clamp01(cx, 0.075, 0.925),
      y: clamp01(cy, 0.055, 0.86),
    };
  });

  return separateTokens(raw, 0.115);
}

/**
 * Static OOP tactical shape driven by FM26 OOP roles, Defensive Line, Line of Engagement & Line Behaviour.
 */
export function getAdjustedHomeOopPositions(tactic: TacticConfig): Point[] {
  const { defensiveLine, lineOfEngagement, defensiveLineBehaviour } =
    tactic.instructions.outOfPossession;
  const defShift = (defensiveLine - 3) * 0.04;
  const engShift = lineOfEngagement === 'high' ? 0.05 : lineOfEngagement === 'low' ? -0.055 : 0;
  const behShift =
    defensiveLineBehaviour === 'step-up' ? 0.018 : defensiveLineBehaviour === 'drop-off' ? -0.022 : 0;

  const raw = tactic.slots.map((slot) => {
    let cx = slot.oopPos.x;
    let dy = 0;

    if (slot.oopPosGroup === 'GK') {
      dy = defShift * 0.35 + (slot.oopRole === 'SK' ? 0.022 : slot.oopRole === 'LGK' ? -0.018 : 0);
    } else if (slot.oopPosGroup === 'DC' || slot.oopPosGroup === 'FB' || slot.oopPosGroup === 'WB') {
      dy = defShift + behShift;
      if (slot.oopRole === 'SCB' || slot.oopRole === 'SWCB' || slot.oopRole === 'PFB' || slot.oopRole === 'PWB') {
        dy += 0.032;
      } else if (
        slot.oopRole === 'CCB' ||
        slot.oopRole === 'CWCB' ||
        slot.oopRole === 'HFB' ||
        slot.oopRole === 'HWB'
      ) {
        dy -= 0.02;
      }
    } else if (slot.oopPosGroup === 'DM') {
      dy = (defShift + engShift) * 0.5;
      if (slot.oopRole === 'DDM') dy -= 0.08;
      else if (slot.oopRole === 'PDM') dy += 0.032;
      else if (slot.oopRole === 'SDM') dy -= 0.02;
    } else {
      dy = engShift;
      if (
        slot.oopRole === 'TW' ||
        slot.oopRole === 'TWM' ||
        slot.oopRole === 'TAM' ||
        slot.oopRole === 'TCF'
      ) {
        dy -= 0.05;
      } else if (
        slot.oopRole === 'COCF' ||
        slot.oopRole === 'SOCF' ||
        slot.oopRole === 'COAM' ||
        slot.oopRole === 'SOAM' ||
        slot.oopRole === 'IOW' ||
        slot.oopRole === 'WOW' ||
        slot.oopRole === 'WOWM'
      ) {
        dy += 0.06;
      }
    }

    if (slot.oopRole === 'WCDM' || slot.oopRole === 'WCM') {
      cx += slot.oopPos.x < 0.5 ? -0.03 : 0.03;
    }

    return {
      x: clamp01(cx, 0.075, 0.925),
      y: clamp01(slot.oopPos.y + dy, 0.05, 0.84),
    };
  });

  return separateTokens(raw, 0.115);
}

/**
 * True FM26 Role-Driven Phase Shape Synthesizer:
 * Computes authentic 11-player coordinates for Build-up, Midfield Progression, and Final Third
 * dynamically from the ACTUAL selected FM26 roles — including teammate compensatory shifts
 * (e.g., BBM surge -> DLP slides centrally to x=0.50 forming 3-1-5-1, AP shifts left-central to clear right lane!).
 */
function synthesizeInPossessionShape(
  tactic: TacticConfig,
  stage: 'buildup-1' | 'buildup-2' | 'buildup-3' | 'prog-1' | 'prog-2' | 'prog-3' | 'fin-1' | 'fin-2' | 'fin-3',
  ballSideBias: number // -1 left, 0 center, +1 right
): Point[] {
  const { attackingWidth } = tactic.instructions.inPossession;
  const widthFactor = 1 + (attackingWidth - 3) * 0.055;
  const r = tactic.slots.map((s) => s.ipRole);

  // Detect key FM26 tactical triggers
  const rdmSurges = r[5] === 'BBM' || r[5] === 'BBP';
  const ldmSurges = r[4] === 'BBM' || r[4] === 'BBP';
  const rcbOverlaps = r[3] === 'OCB';
  const lcbOverlaps = r[1] === 'OCB';
  const ccbStepsUp = r[2] === 'ACB';
  const lcbStepsUp = r[1] === 'ACB';
  const rcbStepsUp = r[3] === 'ACB';
  const ldmDropsHb = r[4] === 'HB';
  const rdmDropsHb = r[5] === 'HB';
  const lwbInverts = r[6] === 'IWB' || r[6] === 'PWB';
  const rwbInverts = r[9] === 'IWB' || r[9] === 'PWB';
  const stDrops = r[10] === 'DLF' || r[10] === 'F9';
  const stChannel = r[10] === 'CHF';

  // Stage vertical push & lateral shift
  const stageCfg: Record<
    typeof stage,
    { lineY: number; progAmt: number; finAmt: number; latShift: number }
  > = {
    'buildup-1': { lineY: 0.0, progAmt: 0.05, finAmt: 0.0, latShift: 0.0 },
    'buildup-2': { lineY: 0.03, progAmt: 0.22, finAmt: 0.0, latShift: -0.025 },
    'buildup-3': { lineY: 0.08, progAmt: 0.48, finAmt: 0.0, latShift: -0.01 },
    'prog-1': { lineY: 0.14, progAmt: 0.78, finAmt: 0.1, latShift: 0.01 * ballSideBias },
    'prog-2': { lineY: 0.19, progAmt: 1.0, finAmt: 0.35, latShift: 0.025 * ballSideBias },
    'prog-3': { lineY: 0.22, progAmt: 1.0, finAmt: 0.62, latShift: 0.035 * ballSideBias },
    'fin-1': { lineY: 0.25, progAmt: 1.0, finAmt: 0.82, latShift: 0.02 * ballSideBias },
    'fin-2': { lineY: 0.27, progAmt: 1.0, finAmt: 0.96, latShift: 0.015 * ballSideBias },
    'fin-3': { lineY: 0.28, progAmt: 1.0, finAmt: 1.0, latShift: 0.01 * ballSideBias },
  };
  const cfg = stageCfg[stage];
  const p = cfg.progAmt;
  const f = cfg.finAmt;

  const pts: Point[] = new Array(11);

  // 0: GK
  pts[0] = {
    x: 0.5 + cfg.latShift * 0.4,
    y: r[0] === 'BGK' ? 0.095 + cfg.lineY * 0.45 : r[0] === 'NGK' ? 0.055 + cfg.lineY * 0.2 : 0.075 + cfg.lineY * 0.3,
  };

  // 1, 2, 3: Back 3 (with real OCB / ACB / HB compensatory shifts!)
  const cbBaseY = 0.165 + cfg.lineY;
  let lcbX = 0.24 - (r[1] === 'WCB' ? 0.02 : 0) + (ldmDropsHb ? -0.05 : 0);
  let ccbX = 0.50;
  let rcbX = 0.76 + (r[3] === 'WCB' ? 0.02 : 0) + (rdmDropsHb ? 0.05 : 0);
  let lcbY = cbBaseY + (r[1] === 'WCB' ? 0.025 * p : 0);
  let ccbY = cbBaseY - 0.02;
  let rcbY = cbBaseY + (r[3] === 'WCB' ? 0.025 * p : 0);

  if (rcbOverlaps) {
    // OCB storms up the right touchline -> CCB & LCB shift right to form balanced Back 2!
    rcbX = 0.87;
    rcbY = cbBaseY + 0.24 * p + 0.14 * f;
    ccbX = 0.61;
    lcbX = 0.33;
  } else if (lcbOverlaps) {
    lcbX = 0.13;
    lcbY = cbBaseY + 0.24 * p + 0.14 * f;
    ccbX = 0.39;
    rcbX = 0.67;
  }
  if (ccbStepsUp) {
    ccbY = cbBaseY + 0.13 * p;
    lcbX = 0.33;
    rcbX = 0.67;
  } else if (lcbStepsUp) {
    lcbX = 0.36;
    lcbY = cbBaseY + 0.13 * p;
  } else if (rcbStepsUp) {
    rcbX = 0.64;
    rcbY = cbBaseY + 0.13 * p;
  }

  pts[1] = { x: lcbX, y: lcbY };
  pts[2] = { x: ccbX, y: ccbY };
  pts[3] = { x: rcbX, y: rcbY };

  // 4, 5: Double Pivot (THE HEART OF REAL FM26 3-1-5-1 vs 3-2-5!)
  const dmBaseY = 0.31 + cfg.lineY;
  let ldmX = 0.37;
  let ldmY = dmBaseY;
  let rdmX = 0.63;
  let rdmY = dmBaseY;

  if (ldmDropsHb) {
    ldmX = 0.43;
    ldmY = cbBaseY + 0.015;
    rdmX = 0.54;
  } else if (rdmDropsHb) {
    rdmX = 0.57;
    rdmY = cbBaseY + 0.015;
    ldmX = 0.46;
  }

  if (rdmSurges && !ldmSurges) {
    // REAL 3-1-5-1 MORPH:
    // BBM/BBP surges into right half-space attacking line; DLP/DM slides cleanly to central lone pivot (x=0.50)!
    ldmX = 0.37 + 0.125 * p; // smoothly slides to x = 0.495 lone pivot!
    ldmY = dmBaseY - 0.01 * p;
    rdmX = 0.68; // occupies right half-space lane
    rdmY = dmBaseY + (r[5] === 'BBM' ? 0.24 * p + 0.12 * f : 0.19 * p + 0.06 * f);
  } else if (ldmSurges && !rdmSurges) {
    rdmX = 0.63 - 0.125 * p;
    rdmY = dmBaseY - 0.01 * p;
    ldmX = 0.32;
    ldmY = dmBaseY + (r[4] === 'BBM' ? 0.24 * p + 0.12 * f : 0.19 * p + 0.06 * f);
  } else if (ldmSurges && rdmSurges) {
    ldmX = 0.34;
    ldmY = dmBaseY + 0.19 * p + 0.08 * f;
    rdmX = 0.66;
    rdmY = dmBaseY + 0.19 * p + 0.08 * f;
  } else {
    // Pure double pivot (DLP + DM): holds rock-solid 3-2 rest defence!
    ldmX = 0.39;
    rdmX = 0.61;
    if (rcbOverlaps) rdmY = dmBaseY - 0.03 * p; // DM covers slightly deeper for overlapping CB
    if (lcbOverlaps) ldmY = dmBaseY - 0.03 * p;
  }

  pts[4] = { x: ldmX, y: ldmY };
  pts[5] = { x: rdmX, y: rdmY };

  // 6, 9: Wing-Backs (Start at DM/WB stratum in build-up, storm up touchlines in progression/final third — OR invert if IWB/PWB!)
  const wbBaseY = 0.35 + cfg.lineY;
  let lwbX = 0.5 - 0.395 * widthFactor;
  let lwbY = wbBaseY + (r[6] === 'AWB' ? 0.24 * p + 0.15 * f : 0.18 * p + 0.11 * f);
  let rwbX = 0.5 + 0.395 * widthFactor;
  let rwbY = wbBaseY + (r[9] === 'AWB' ? 0.24 * p + 0.15 * f : 0.18 * p + 0.11 * f);

  if (lwbInverts) {
    lwbX = 0.34;
    lwbY = dmBaseY + 0.05 * p;
  }
  if (rwbInverts) {
    rwbX = 0.66;
    rwbY = dmBaseY + 0.05 * p;
  }
  // If OCB overlaps on right, RWB tucks slightly inward or high corner to create clean 2v1 triangle
  if (rcbOverlaps && !rwbInverts) {
    rwbX = 0.78;
    rwbY = Math.min(0.86, rwbY + 0.04 * f);
  } else if (rcbOverlaps && rwbInverts) {
    // True positional-play symmetry: OCB owns touchline, IWB tucks into right-DM pocket providing rock-solid rest defence!
    rwbX = 0.65;
    rwbY = dmBaseY + 0.06 * p;
  }

  pts[6] = { x: lwbX, y: lwbY };
  pts[9] = { x: rwbX, y: rwbY };

  // 7, 8: Dual 10s (SS / AP / AM / CHM / FR) — AUTOMATICALLY COMPENSATE FOR BBM/BBP & DLF/F9!
  const amBaseY = 0.53 + cfg.lineY * 0.88;
  let lamX = lwbInverts ? 0.16 : 0.32;
  let lamY = amBaseY;
  let ramX = rwbInverts ? 0.84 : 0.68;
  let ramY = amBaseY;

  // When Right DM surges (BBM/BBP -> 3-1-5-1), Right AM (AP) smoothly shifts toward central pocket (x=0.52)
  // so the 5-man attacking line is evenly spaced: LWB(0.10) - LAM(0.30) - RAM(0.51) - BBM(0.71) - RWB(0.90) — ZERO COLLISION!
  if (rdmSurges && !ldmSurges && !rwbInverts) {
    lamX = 0.30;
    ramX = 0.52;
    pts[5].x = 0.72; // BBM clearly owns the right half-space corridor!
  } else if (ldmSurges && !rdmSurges && !lwbInverts) {
    ramX = 0.70;
    lamX = 0.48;
    pts[4].x = 0.28;
  }

  // Individual AM role depth vectors
  if (r[7] === 'SS') {
    lamY = amBaseY + 0.06 * p + (stDrops ? 0.14 * f : 0.08 * f);
    if (stDrops && f > 0.5) lamX = 0.41; // SS darts straight into box vacuum vacated by DLF!
  } else if (r[7] === 'CHM') {
    lamX -= 0.04 * p;
    lamY = amBaseY + 0.08 * p + 0.06 * f;
  } else if (r[7] === 'AM') {
    lamY = amBaseY + 0.035 * p + 0.05 * f;
  } else if (r[7] === 'FR') {
    lamX += 0.06 * ballSideBias * p;
    lamY = amBaseY + 0.015 * p;
  } else if (r[7] === 'AP') {
    lamY = amBaseY - 0.01 * p + 0.02 * f; // arrives late, never crowds box
  }

  if (r[8] === 'SS') {
    ramY = amBaseY + 0.06 * p + (stDrops ? 0.14 * f : 0.08 * f);
    if (stDrops && f > 0.5) ramX = 0.59;
  } else if (r[8] === 'CHM') {
    ramX += 0.04 * p;
    ramY = amBaseY + 0.08 * p + 0.06 * f;
  } else if (r[8] === 'AM') {
    ramY = amBaseY + 0.035 * p + 0.05 * f;
  } else if (r[8] === 'FR') {
    ramX += 0.06 * ballSideBias * p;
    ramY = amBaseY + 0.015 * p;
  } else if (r[8] === 'AP') {
    ramY = amBaseY - 0.015 * p + 0.015 * f; // stays cleanly at edge of box / D
  }

  pts[7] = { x: lamX, y: lamY };
  pts[8] = { x: ramX, y: ramY };

  // 10: Striker (DLF / F9 drop to drag CB vs CHF diagonal channel run vs P / TF pin last line!)
  let stX = 0.50;
  let stY = 0.67 + cfg.lineY * 0.85;

  if (stDrops) {
    // DLF / F9 drops toward pocket in progression & box build-up, pulling defender out!
    stY = (r[10] === 'F9' ? 0.61 : 0.64) + cfg.lineY * 0.55;
    stX = rdmSurges ? 0.46 : 0.50;
    if (f > 0.7 && r[7] === 'SS') {
      // Hold top of D / right-center so SS cleanly owns left-center penalty spot!
      stX = 0.55;
      stY = 0.79;
    }
  } else if (stChannel) {
    // CHF makes aggressive diagonal run into the CB-FB channel!
    stX = ballSideBias >= 0 ? 0.63 : 0.37;
    stY = 0.71 + cfg.lineY * 0.76 + 0.04 * f;
  } else {
    // P / TF / CFD pins the last defensive line centrally
    stX = 0.50;
    stY = 0.72 + cfg.lineY * 0.76 + 0.03 * f;
  }
  pts[10] = { x: stX, y: stY };

  // Apply gentle ball-side shift & clamp + anti-overlap solver
  const shifted = pts.map((pt, i) => ({
    x: clamp01(pt.x + (i === 0 ? 0 : cfg.latShift), 0.075, 0.925),
    y: clamp01(pt.y, 0.055, 0.915),
  }));

  return separateTokens(shifted, 0.122, [0]);
}

function shiftAway(
  pts: Point[],
  dx: number,
  dy: number,
  overrides?: Record<number, { x: number; y: number }>
): Point[] {
  return pts.map((p, i) => {
    const ov = overrides?.[i];
    if (ov) return { x: clamp01(ov.x, 0.06, 0.94), y: clamp01(ov.y, 0.06, 0.96) };
    return {
      x: clamp01(p.x + dx, 0.06, 0.94),
      y: clamp01(p.y + dy, 0.06, 0.96),
    };
  });
}

function findClosestAwayIdx(
  pts: Point[],
  targetX: number,
  targetY: number,
  exclude: number[] = [0]
): number {
  let best = 1;
  let bestD = Infinity;
  for (let i = 1; i < pts.length; i++) {
    if (exclude.includes(i)) continue;
    const d = Math.hypot(pts[i].x - targetX, (pts[i].y - targetY) * 1.2);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best;
}

/**
 * Authentic 2024-2026 Goal-Kick Staggered Back-3 Buildup & Exact 1v1 High-Press Matchups
 * Grounded in real match analysis (Amorim / Glasner / Nagelsmann / Arteta / Gasperini / Inzaghi):
 * - Our back 3 NEVER stand in a flat horizontal row during a goal kick!
 *   • Vs front-3 (4-3-3, 5-2-3, 3-4-2-1): Staggered triangle around GK (WCBs deep on box corners, central CB pushed to penalty arc).
 *   • Vs front-2 / 4-2-3-1 (Amorim / Nagelsmann): Staggered 2+1 where central CB steps UP into the DM zone (y≈0.28)!
 * - Opponent pressers match exact real-world assignments (curved winger/ST press covering wide CB while forcing play to target side).
 */
function buildStaggeredGoalKickSetup(
  opponentId: OpponentFormationId,
  awayPressFallback: Point[]
): {
  homeGk: Point[];
  awayGk: Point[];
  curverIdx: number;
  shadowTargetIdx: number;
  targetSideCbIdx: number;
  steppedUpCentralCb: boolean;
  startingNote: string;
} {
  // Base staggered back-3 shapes:
  const triangleHome: Point[] = [
    { x: 0.50, y: 0.085 }, // 0 BGK (ball at feet on 6-yard line)
    { x: 0.25, y: 0.145 }, // 1 BCB (wide-left corner of box)
    { x: 0.50, y: 0.21 },  // 2 CB  (staggered UP on penalty arc!)
    { x: 0.74, y: 0.16 },  // 3 WCB (wide-right edge of box)
    { x: 0.36, y: 0.345 }, // 4 DLP
    { x: 0.64, y: 0.355 }, // 5 DM / BBM
    { x: 0.13, y: 0.365 }, // 6 AWB
    { x: 0.36, y: 0.56 },  // 7 SS
    { x: 0.64, y: 0.57 },  // 8 AP
    { x: 0.87, y: 0.365 }, // 9 WB
    { x: 0.50, y: 0.69 },  // 10 ST (DLF/CHF)
  ];

  // Amorim / Nagelsmann staggered 2+1: central CB steps UP into DM zone!
  const stepUpHome: Point[] = [
    { x: 0.50, y: 0.085 }, // 0 BGK
    { x: 0.25, y: 0.165 }, // 1 BCB (wide-left box corner)
    { x: 0.55, y: 0.285 }, // 2 CB  (stepped UP into DM zone!)
    { x: 0.74, y: 0.205 }, // 3 WCB (staggered higher right edge)
    { x: 0.35, y: 0.325 }, // 4 DLP
    { x: 0.63, y: 0.395 }, // 5 DM / BBM
    { x: 0.13, y: 0.335 }, // 6 AWB
    { x: 0.33, y: 0.59 },  // 7 SS
    { x: 0.62, y: 0.66 },  // 8 AP
    { x: 0.87, y: 0.355 }, // 9 WB
    { x: 0.49, y: 0.75 },  // 10 ST
  ];

  if (opponentId === '4-3-3') {
    // Exact 10v10 M2M goal-kick press: RW (o8) curves onto BGK covering BCB -> forces BGK → WCB!
    const away: Point[] = [
      { x: 0.50, y: 0.91 },  // o0 GK
      { x: 0.13, y: 0.44 },  // o1 RB -> AWB(L)
      { x: 0.50, y: 0.76 },  // o2 RCB -> ST
      { x: 0.64, y: 0.64 },  // o3 LCB -> AP
      { x: 0.87, y: 0.44 },  // o4 LB -> WB(R)
      { x: 0.36, y: 0.63 },  // o5 DM -> SS
      { x: 0.36, y: 0.42 },  // o6 RCM -> DLP
      { x: 0.64, y: 0.43 },  // o7 LCM -> DM/BBM
      { x: 0.39, y: 0.125 }, // o8 RW -> curves BGK, shadow covers BCB!
      { x: 0.74, y: 0.24 },  // o9 LW -> poised in front of WCB
      { x: 0.50, y: 0.28 },  // o10 ST -> central CB
    ];
    return {
      homeGk: triangleHome,
      awayGk: separateAwayFromHome(away, triangleHome, 0.068),
      curverIdx: 8,
      shadowTargetIdx: 1,
      targetSideCbIdx: 3,
      steppedUpCentralCb: false,
      startingNote: '4-3-3 全场 1v1 门球逼抢：右边锋斜线压门将并影子封左中卫，逼球走向右侧；其余 9 人全部对位锁人',
    };
  }

  if (opponentId === '4-2-3-1') {
    // Amorim central-CB step-up vs 4-2-3-1: ST (o10) curves BGK covering WCB, RW (o7) poised on BCB, AM (o8) locks stepped-up CB!
    const away: Point[] = [
      { x: 0.50, y: 0.91 },  // o0 GK
      { x: 0.13, y: 0.41 },  // o1 RB -> AWB(L)
      { x: 0.33, y: 0.665 }, // o2 RCB -> SS
      { x: 0.49, y: 0.82 },  // o3 LCB -> ST
      { x: 0.68, y: 0.725 }, // o4 LB -> tucks inside onto AP
      { x: 0.40, y: 0.405 }, // o5 RDM -> DLP
      { x: 0.56, y: 0.49 },  // o6 LDM -> tracks DM/BBM & screens pocket
      { x: 0.22, y: 0.245 }, // o7 RW -> angles between BCB & AWB
      { x: 0.48, y: 0.315 }, // o8 AM -> jumps onto stepped-up CB!
      { x: 0.86, y: 0.43 },  // o9 LW -> pushes onto WB(R)
      { x: 0.60, y: 0.125 }, // o10 ST -> curves BGK, shadow covers WCB!
    ];
    return {
      homeGk: stepUpHome,
      awayGk: separateAwayFromHome(away, stepUpHome, 0.068),
      curverIdx: 10,
      shadowTargetIdx: 3,
      targetSideCbIdx: 1,
      steppedUpCentralCb: true,
      startingNote: '4-2-3-1 错位门球出球：中卫前提至后腰线带走前腰，对手中锋斜线压门将封死右中卫，迫使球向左侧发起',
    };
  }

  if (opponentId === '4-4-2' || opponentId === '4-2-2-2' || opponentId === '4-4-2-diamond') {
    // 6-man front press vs Amorim staggered 2+1
    const away: Point[] = [
      { x: 0.50, y: 0.91 },
      { x: 0.16, y: 0.415 }, // RB / tuck
      { x: 0.46, y: 0.78 },  // RCB -> ST
      { x: 0.66, y: 0.70 },  // LCB -> AP
      { x: 0.82, y: 0.52 },  // LB
      { x: 0.18, y: 0.265 }, // RM / RAM -> ready to jump BCB
      { x: 0.38, y: 0.41 },  // RCM -> DLP
      { x: 0.61, y: 0.45 },  // LCM -> DM/BBM
      { x: 0.84, y: 0.42 },  // LM / LAM -> WB(R)
      { x: 0.39, y: 0.135 }, // RST -> curves BGK, shadow BCB
      { x: 0.64, y: 0.26 },  // LST -> faces stepped-up CB / WCB
    ];
    if (opponentId === '4-2-2-2') {
      away[1] = { x: 0.16, y: 0.56 };
      away[5] = { x: 0.36, y: 0.42 }; // RDM
      away[6] = { x: 0.62, y: 0.45 }; // LDM
      away[7] = { x: 0.22, y: 0.26 }; // RAM jumps BCB
      away[8] = { x: 0.83, y: 0.39 }; // LAM jumps WB
    }
    return {
      homeGk: stepUpHome,
      awayGk: separateAwayFromHome(away, stepUpHome, 0.068),
      curverIdx: 9,
      shadowTargetIdx: 1,
      targetSideCbIdx: 3,
      steppedUpCentralCb: true,
      startingNote: `${opponentId} 前场 6 人高压：双锋一曲压 BGK 一盯前压 CB，中场线同步锁死双腰与翼卫`,
    };
  }

  if (opponentId === '5-2-3' || opponentId === '3-4-2-1') {
    // Back-5 / 3-4-2-1 high press vs staggered back-3 triangle:
    // Front 3 (RW/RAM o8, LW/LAM o9, ST o10) match 3v3; WBs jump onto AWB/WB; double pivot locks DLP/DM!
    const is523 = opponentId === '5-2-3';
    const away: Point[] = is523
      ? [
          { x: 0.50, y: 0.91 },  // o0 GK
          { x: 0.13, y: 0.44 },  // o1 RWB -> jumps AWB(L)
          { x: 0.36, y: 0.635 }, // o2 RCB -> SS
          { x: 0.50, y: 0.76 },  // o3 CCB -> ST
          { x: 0.64, y: 0.645 }, // o4 LCB -> AP
          { x: 0.87, y: 0.44 },  // o5 LWB -> jumps WB(R)
          { x: 0.36, y: 0.425 }, // o6 RDM -> DLP
          { x: 0.64, y: 0.435 }, // o7 LDM -> DM/BBM
          { x: 0.38, y: 0.125 }, // o8 RW -> curves BGK, shadow BCB
          { x: 0.74, y: 0.24 },  // o9 LW -> WCB
          { x: 0.50, y: 0.285 }, // o10 ST -> central CB
        ]
      : [
          { x: 0.50, y: 0.91 },  // o0 GK
          { x: 0.36, y: 0.635 }, // o1 RCB -> SS
          { x: 0.50, y: 0.76 },  // o2 CCB -> ST
          { x: 0.64, y: 0.645 }, // o3 LCB -> AP
          { x: 0.13, y: 0.44 },  // o4 RWB -> AWB(L)
          { x: 0.36, y: 0.425 }, // o5 RDM -> DLP
          { x: 0.64, y: 0.435 }, // o6 LDM -> DM/BBM
          { x: 0.87, y: 0.44 },  // o7 LWB -> WB(R)
          { x: 0.38, y: 0.13 },  // o8 RAM -> curves BGK, shadow BCB
          { x: 0.74, y: 0.24 },  // o9 LAM -> WCB
          { x: 0.50, y: 0.285 }, // o10 ST -> central CB
        ];
    return {
      homeGk: triangleHome,
      awayGk: separateAwayFromHome(away, triangleHome, 0.068),
      curverIdx: 8,
      shadowTargetIdx: 1,
      targetSideCbIdx: 3,
      steppedUpCentralCb: false,
      startingNote: `${opponentId} 镜像三叉戟门球逼抢：前场 3v3 贴防错位三中卫、双翼卫跳防边线、双后腰锁死中路`,
    };
  }

  if (opponentId === '5-3-2' || opponentId === '3-5-2') {
    // Inzaghi 5-3-2 / 3-5-2 vs staggered 2+1
    const is532 = opponentId === '5-3-2';
    const away: Point[] = is532
      ? [
          { x: 0.50, y: 0.91 },
          { x: 0.13, y: 0.43 },  // o1 RWB -> AWB
          { x: 0.34, y: 0.66 },  // o2 RCB -> SS
          { x: 0.49, y: 0.81 },  // o3 CCB -> ST
          { x: 0.64, y: 0.72 },  // o4 LCB -> AP
          { x: 0.87, y: 0.44 },  // o5 LWB -> WB
          { x: 0.36, y: 0.40 },  // o6 RCM -> DLP
          { x: 0.54, y: 0.49 },  // o7 DM -> screens pocket
          { x: 0.64, y: 0.46 },  // o8 LCM -> DM/BBM
          { x: 0.40, y: 0.155 }, // o9 RST -> curves BGK/shadow BCB
          { x: 0.63, y: 0.24 },  // o10 LST -> screens stepped-up CB/WCB
        ]
      : [
          { x: 0.50, y: 0.91 },
          { x: 0.34, y: 0.66 },
          { x: 0.49, y: 0.81 },
          { x: 0.64, y: 0.72 },
          { x: 0.13, y: 0.43 },  // o4 RWB
          { x: 0.54, y: 0.49 },  // o5 DM
          { x: 0.36, y: 0.40 },  // o6 RCM
          { x: 0.64, y: 0.46 },  // o7 LCM
          { x: 0.87, y: 0.44 },  // o8 LWB
          { x: 0.40, y: 0.155 },
          { x: 0.63, y: 0.24 },
        ];
    return {
      homeGk: stepUpHome,
      awayGk: separateAwayFromHome(away, stepUpHome, 0.068),
      curverIdx: 9,
      shadowTargetIdx: 1,
      targetSideCbIdx: 3,
      steppedUpCentralCb: true,
      startingNote: `${opponentId} 双锋封腰 + 三中场轮转：中卫前提破坏双锋拦截线，双翼卫拉宽牵制对方边翼卫`,
    };
  }

  // Fallback (4-1-4-1, 5-2-2-1, 5-4-1 when manually switched to High Press)
  const fallback = separateAwayFromHome(awayPressFallback, triangleHome, 0.068);
  const curverIdx = findClosestAwayIdx(fallback, 0.45, 0.34, [0]);
  return {
    homeGk: triangleHome,
    awayGk: fallback,
    curverIdx,
    shadowTargetIdx: 1,
    targetSideCbIdx: 3,
    steppedUpCentralCb: false,
    startingNote: `${opponentId} 错位门球起始站位：三中卫呈三角错开围绕门将，诱导第一道逼抢线倾斜出球`,
  };
}

/**
 * Generates 12 deeply choreographed, role-driven 2D frames (4 independent chapters x 3 crisp steps)
 * reflecting BOTH Preston's real FM26 roles AND the opponent's live Defensive Block (High/Mid/Low)
 * + 6 Modern 2026 High-Press Schemes (Cover Shadow, 6-man M2M, FB Jump, Back-5 WB Jump, WCB Jump, Inzaghi Rotate)!
 */
export function buildSimulationFrames(
  tactic: TacticConfig,
  opponentId: OpponentFormationId,
  blockHeight: OpponentBlockHeight = 'high',
  highPressScheme: HighPressSchemeId = 'box-shadow'
): SimFrame[] {
  const opp = OPPONENT_FORMATIONS[opponentId];
  const oopBase = getAdjustedHomeOopPositions(tactic);
  const shapeInfo = describeDynamicAttackShape(tactic);

  const awayBase = opp.players.map((p) => p.basePos);
  const awayPress = opp.players.map((p) => p.pressPos);
  const awayDefend = opp.players.map((p) => p.defendPos);

  const tempoFactor = 1.26 - tactic.instructions.inPossession.tempo * 0.08;
  const dur = (ms: number) => Math.round(ms * tempoFactor);

  const isWideSwitch =
    opponentId === '3-5-2' ||
    opponentId === '5-3-2' ||
    (blockHeight === 'high' && (highPressScheme === 'inzaghi-rotate' || highPressScheme === 'wb-jump')) ||
    tactic.instructions.inPossession.progressThrough === 'flanks';
  const sideBias = isWideSwitch ? 1 : -1;

  const r = tactic.slots.map((s) => s.ipRole);
  const ro = tactic.slots.map((s) => s.oopRole);
  const rdmSurges = r[5] === 'BBM' || r[5] === 'BBP';
  const rcbOverlaps = r[3] === 'OCB';
  const stDrops = r[10] === 'DLF' || r[10] === 'F9';
  const schemeMeta = HIGH_PRESS_SCHEMES[highPressScheme];

  // ==================== CHAPTER 1: MODERN BUILD-UP & PRESS-BREAKING (3 STEPS) ====================
  let b1Home = synthesizeInPossessionShape(tactic, 'buildup-1', sideBias);
  let b2Home = synthesizeInPossessionShape(tactic, 'buildup-2', -1);
  let b3Home = synthesizeInPossessionShape(tactic, 'buildup-3', sideBias);

  let b1Away = separateAwayFromHome(shiftAway(awayPress, 0, -0.01), b1Home);
  let b2Away = separateAwayFromHome(shiftAway(awayPress, -0.05, -0.015), b2Home);
  let b3Away = separateAwayFromHome(shiftAway(awayBase, -0.03, -0.03), b3Home);

  let b1Frame: SimFrame;
  let b2Frame: SimFrame;
  let b3Frame: SimFrame;

  if (blockHeight === 'low') {
    // Low Block: Opponent retreats into deep 30m shell; Preston steps directly past halfway uncontested
    b1Home = synthesizeInPossessionShape(tactic, 'buildup-2', sideBias);
    b2Home = synthesizeInPossessionShape(tactic, 'buildup-3', sideBias);
    b3Home = synthesizeInPossessionShape(tactic, 'prog-1', sideBias);

    b1Away = separateAwayFromHome(shiftAway(awayDefend, 0, 0.02), b1Home);
    b2Away = separateAwayFromHome(shiftAway(awayDefend, sideBias * 0.03, 0.025), b2Home);
    b3Away = separateAwayFromHome(shiftAway(awayDefend, sideBias * 0.04, 0.03), b3Home);

    b1Frame = {
      id: 'b1',
      phase: 'buildup',
      phaseLabel: '① 后场推进',
      stepInPhase: 1,
      phaseTotalSteps: 3,
      liveShapeBadge: `低位破大巴 · 零压推进`,
      restDefenceNote: '对手全员退守 30 米铁桶',
      durationMs: dur(1600),
      commentary: `第 1 步（无压推进）：对手 ${opp.label} 全员缩回本方 30 米区，${r[2]} 与 ${r[1]} 直接带球压过中线接管控球权`,
      subHint: `面对低位大巴无需后场倒脚浪费时间，双中卫+双腰直接把阵地前推到对方弧顶外围`,
      isOopPhase: false,
      homePos: b1Home,
      awayPos: b1Away,
      ball: b1Home[2],
      passArrow: { from: b1Home[0], to: b1Home[2] },
      runArrows: [
        { from: b1Home[6], to: b2Home[6] },
        { from: b1Home[rcbOverlaps ? 3 : 9], to: b2Home[rcbOverlaps ? 3 : 9] },
      ],
      highlightBoxIndices: [1, 2, 3, 4, 5],
    };
    b2Frame = {
      id: 'b2',
      phase: 'buildup',
      phaseLabel: '① 后场推进',
      stepInPhase: 2,
      phaseTotalSteps: 3,
      liveShapeBadge: `错位铺开 · ${shapeInfo.attackShape}`,
      restDefenceNote: shapeInfo.restDefence,
      durationMs: dur(1650),
      commentary: rcbOverlaps
        ? `第 2 步（边中卫套上）：右中卫 ${r[3]} 压过中线独占右边线，右翼卫 ${r[9]} 内收后腰线锁定解围二点`
        : `第 2 步（拉宽防线）：${r[2]} 分球 ${r[4]} 梳理节奏，双翼卫 ${r[6]}/${r[9]} 压满边线迫使低位防线横向拉扯`,
      subHint: `球后稳留 5 名余防球员，彻底扼杀铁桶阵偷鸡长传反击的可能`,
      isOopPhase: false,
      homePos: b2Home,
      awayPos: b2Away,
      ball: b2Home[4],
      passArrow: { from: b2Home[2], to: b2Home[4] },
      runArrows: rcbOverlaps
        ? [
            { from: b2Home[3], to: b3Home[3] },
            { from: b2Home[6], to: b3Home[6] },
          ]
        : [{ from: b2Home[6], to: b3Home[6] }],
      spaceZones: [
        { center: { x: 0.87, y: 0.64 }, rx: 0.08, ry: 0.11, label: '右路套边通道', tone: 'emerald' },
      ],
    };
    b3Frame = {
      id: 'b3',
      phase: 'buildup',
      phaseLabel: '① 后场推进',
      stepInPhase: 3,
      phaseTotalSteps: 3,
      liveShapeBadge: `半场围城就绪 · ${shapeInfo.attackShape}`,
      restDefenceNote: shapeInfo.restDefence,
      durationMs: dur(1700),
      commentary: `第 3 步（围城合围）：${r[4]} 横移调度撕开低位铁桶第一道横移缝隙，五走廊满编正式发起阵地总攻！`,
      subHint: `接下来进入「② 中场变阵推进」，细看五走廊错位如何拉扯五后卫间距`,
      isOopPhase: false,
      homePos: b3Home,
      awayPos: b3Away,
      ball: b3Home[4],
      passArrow: { from: b2Home[4], to: b3Home[4] },
      runArrows: [{ from: b3Home[10], to: { x: b3Home[10].x, y: Math.min(0.86, b3Home[10].y + 0.06) } }],
    };
  } else if (blockHeight === 'mid') {
    // Mid Block: Opponent holds compact 35-65m block; Preston drives to invite CM out & unleash 3-1-5-1!
    b1Away = separateAwayFromHome(shiftAway(awayBase, 0, -0.02), b1Home);
    b2Away = separateAwayFromHome(shiftAway(awayBase, -0.03, -0.04), b2Home);
    b3Away = separateAwayFromHome(shiftAway(awayBase, -0.02, -0.02), b3Home);

    b1Frame = {
      id: 'b1',
      phase: 'buildup',
      phaseLabel: '① 破中位封锁',
      stepInPhase: 1,
      phaseTotalSteps: 3,
      liveShapeBadge: `中位诱敌 · 3-2 稳步推进`,
      restDefenceNote: '对手收在中圈摆出紧凑中位墙',
      durationMs: dur(1600),
      commentary: `第 1 步（中位起手）：对手 ${opp.label} 放弃禁区疯抢、退守中圈封锁腰位，${r[0]} 短传中卫 ${r[2]} 从容启动`,
      subHint: `中位封锁的命门在中场线身后的 10 号位夹缝，三中卫先带球压上把对手第一道防线诱出`,
      isOopPhase: false,
      homePos: b1Home,
      awayPos: b1Away,
      ball: b1Home[2],
      passArrow: { from: b1Home[0], to: b1Home[2] },
      runArrows: [
        { from: b1Home[1], to: b2Home[1] },
        { from: b1Home[6], to: b2Home[6] },
      ],
      highlightBoxIndices: [1, 2, 3, 4, 5],
    };
    b2Frame = {
      id: 'b2',
      phase: 'buildup',
      phaseLabel: '① 破中位封锁',
      stepInPhase: 2,
      phaseTotalSteps: 3,
      liveShapeBadge: `诱出中场 · 撕开 10 号夹缝`,
      restDefenceNote: '对手双锋贴腰，中卫持球吸引出击',
      durationMs: dur(1650),
      commentary: `第 2 步（持球诱敌）：左中卫 ${r[1]} 主动带球前推逼迫对手边前卫/中场扑出，瞬间撕开斜向穿线角度！`,
      subHint: rdmSurges
        ? `对手前场未留反击群，右腰 ${r[5]} 准备启动前插演化 3-1-5-1 碾压中路！`
        : `保持 3-2 底座稳控中圈，耐心寻找双 10 号线间转身机会`,
      isOopPhase: false,
      homePos: b2Home,
      awayPos: b2Away,
      ball: b2Home[1],
      passArrow: { from: b2Home[2], to: b2Home[1] },
      runArrows: [
        { from: b2Home[4], to: b3Home[4] },
        { from: b2Home[8], to: b3Home[8] },
      ],
      spaceZones: [
        { center: { x: 0.56, y: 0.54 }, rx: 0.13, ry: 0.08, label: '中场线身后夹缝', tone: 'emerald' },
      ],
    };
    b3Frame = {
      id: 'b3',
      phase: 'buildup',
      phaseLabel: '① 破中位封锁',
      stepInPhase: 3,
      phaseTotalSteps: 3,
      liveShapeBadge: `穿透中位 · 进入 ${shapeInfo.attackShape}`,
      restDefenceNote: shapeInfo.restDefence,
      durationMs: dur(1700),
      commentary: `第 3 步（打穿第一道线）：${r[1]} 一脚贴地斜塞交给摆脱盯防的 ${r[4]}，正式启动 ${shapeInfo.attackShape} 推进！`,
      subHint: `下一步进入「② 变阵推进」，细看 ${rdmSurges ? r[5] + ' 前插拆散对手中场' : '双翼卫拉扯防线'} 的实时演变`,
      isOopPhase: false,
      homePos: b3Home,
      awayPos: b3Away,
      ball: b3Home[4],
      passArrow: { from: b2Home[1], to: b3Home[4] },
      runArrows: rdmSurges
        ? [{ from: b3Home[5], to: { x: 0.70, y: 0.56 } }]
        : [{ from: b3Home[9], to: { x: 0.89, y: 0.62 } }],
      highlightBoxIndices: [4, 5, 7, 8],
    };
  } else {
    // ==================== HIGH PRESS: AUTHENTIC 4-BACK (A/B/C/D) & 5-BACK (P4/P5/P6) — ZERO TELEPORT, EXACT BALL TARGETS ====================
    const gkSetup = buildStaggeredGoalKickSetup(opponentId, awayPress);
    const {
      homeGk,
      awayGk,
      curverIdx,
      shadowTargetIdx,
      targetSideCbIdx,
      startingNote,
    } = gkSetup;

    const is4231 = opponentId === '4-2-3-1';
    const curverRole = opp.players[curverIdx]?.roleZh ?? opp.players[curverIdx]?.role ?? '前锋';
    const shadowCbCode = r[shadowTargetIdx];
    const targetCbCode = r[targetSideCbIdx];

    // Helper: create smooth, continuous positional drift without ever teleporting back to awayBase/awayPress
    const moveAwaySmooth = (base: Point[], homeRef: Point[], overrides: Record<number, Point>): Point[] =>
      separateAwayFromHome(
        base.map((p, idx) => overrides[idx] ?? p),
        homeRef,
        0.056
      );

    // Helper: always compute Cover Shadow strictly from THIS frame's exact away & home positions
    const shadowNow = (
      aPts: Point[],
      hPts: Point[],
      awayIdx: number,
      homeTargetIdx: number,
      label?: string,
      length = 0.17,
      halfAngleDeg = 18
    ): CoverShadowOverlay => ({
      from: aPts[awayIdx],
      toward: hPts[homeTargetIdx],
      length,
      halfAngleDeg,
      label,
    });

    const buildupFrames: SimFrame[] = [];

    // Resolve exact role indices for 4-2-3-1 vs generic 4-back / 5-back
    const presserCenterIdx = is4231 ? 10 : findClosestAwayIdx(awayPress, 0.50, 0.34, [0]);
    const presserAmIdx = is4231 ? 8 : findClosestAwayIdx(awayPress, 0.48, 0.44, [0, presserCenterIdx]);
    const rightFlankPresserIdx = is4231 ? 7 : findClosestAwayIdx(awayPress, 0.20, 0.42, [0, presserCenterIdx, presserAmIdx]);
    const rightDefJumpIdx = is4231 ? 1 : findClosestAwayIdx(awayPress, 0.16, 0.66, [0, presserCenterIdx, presserAmIdx, rightFlankPresserIdx]);
    const leftCbJumpIdx = findClosestAwayIdx(awayPress, 0.68, 0.72, [0, presserCenterIdx, presserAmIdx, rightDefJumpIdx]);

    if (highPressScheme === 'box-shadow') {
      // ==================== 逼法 A：中锋引流 + AM 弧线真扑 BCB（影子封死 DLP）+ 双 DM 一上一下 ====================
      const s1Home: Point[] = is4231
        ? [
            { x: 0.50, y: 0.085 }, // 0 BGK
            { x: 0.24, y: 0.165 }, // 1 BCB
            { x: 0.54, y: 0.285 }, // 2 CB (staggered UP into DM zone)
            { x: 0.76, y: 0.195 }, // 3 WCB
            { x: 0.36, y: 0.345 }, // 4 DLP
            { x: 0.64, y: 0.395 }, // 5 DM
            { x: 0.12, y: 0.355 }, // 6 AWB
            { x: 0.34, y: 0.59 },  // 7 SS
            { x: 0.61, y: 0.63 },  // 8 AP
            { x: 0.88, y: 0.375 }, // 9 WB
            { x: 0.50, y: 0.74 },  // 10 DLF/CHF
          ]
        : homeGk;

      const s1Away: Point[] = is4231
        ? separateAwayFromHome(
            [
              { x: 0.50, y: 0.91 },  // 0 GK
              { x: 0.15, y: 0.53 },  // 1 RB (covers AWB side depth)
              { x: 0.34, y: 0.67 },  // 2 RCB
              { x: 0.50, y: 0.81 },  // 3 LCB (marks ST)
              { x: 0.72, y: 0.70 },  // 4 LB (tucks inside toward AP)
              { x: 0.42, y: 0.45 },  // 5 RDM (strong-side slightly up)
              { x: 0.61, y: 0.585 }, // 6 LDM (weak-side HOLDS deep protecting box arc!)
              { x: 0.15, y: 0.285 }, // 7 RW (pins AWB)
              { x: 0.46, y: 0.305 }, // 8 AM (poised centrally between CB & DLP, ready to arc onto BCB!)
              { x: 0.77, y: 0.39 },  // 9 LW (tucks slightly inside)
              { x: 0.60, y: 0.125 }, // 10 CFD (curves onto BGK, shadow seals WCB)
            ],
            s1Home,
            0.056
          )
        : awayGk;

      // Step 2: Ball arrives at BCB (1); AM genuinely sprints along an arc RIGHT IN FRONT of BCB, shadow sealing DLP!
      const s2Home: Point[] = s1Home.map((pt, i) =>
        i === 2
          ? { x: 0.52, y: 0.26 }
          : i === 8
            ? { x: 0.58, y: 0.58 }
            : pt
      );
      const s2Away = moveAwaySmooth(
        s1Away,
        s2Home,
        is4231
          ? {
              10: { x: 0.52, y: 0.17 }, // CFD holds central pass lane
              8: { x: 0.30, y: 0.235 }, // AM ACTUALLY presses BCB (0.24,0.165), casting shadow straight through DLP (0.36,0.345)!
              7: { x: 0.13, y: 0.295 }, // RW locks AWB wide lane
              5: { x: 0.39, y: 0.445 }, // RDM checks CB/DLP space
              6: { x: 0.62, y: 0.595 }, // LDM STILL holds deep in front of backline!
              9: { x: 0.73, y: 0.415 }, // LW tucks inward leaving weak-side WB free
              4: { x: 0.69, y: 0.70 },
              2: { x: 0.33, y: 0.66 },
            }
          : {
              [curverIdx]: { x: 0.52, y: 0.17 },
              [presserAmIdx]: { x: 0.30, y: 0.235 },
              [rightFlankPresserIdx]: { x: 0.13, y: 0.31 },
            }
      );

      // Step 3: BCB bypasses shadowed DLP -> ball ACTUALLY lands at feet of dropping AP (8)!
      const s3Home: Point[] = s2Home.map((pt, i) =>
        i === 8
          ? { x: 0.59, y: 0.485 } // AP drops cleanly into pocket right of DLP so arrow ① clearly bypasses DLP!
          : i === 4
            ? { x: 0.37, y: 0.365 } // DLP shifts ready for third-man bounce
            : i === 2
              ? { x: 0.52, y: 0.22 } // Central CB begins dropping back to back-3
              : i === 9
                ? { x: 0.89, y: 0.43 }
                : pt
      );
      const s3Away = moveAwaySmooth(
        s2Away,
        s3Home,
        is4231
          ? {
              8: { x: 0.29, y: 0.225 },  // AM stays near BCB (NO teleport!)
              5: { x: 0.44, y: 0.47 },   // RDM reacts slightly toward AP
              6: { x: 0.63, y: 0.605 },  // LDM stays deep protecting box arc!
              10: { x: 0.50, y: 0.185 },
              4: { x: 0.68, y: 0.695 },
            }
          : {
              [presserAmIdx]: { x: 0.29, y: 0.225 },
            }
      );

      // Step 4: AP one-touch bounce -> ball ACTUALLY lands at feet of free DLP (4)!
      const s4Home: Point[] = s3Home.map((pt, i) =>
        i === 2
          ? { x: 0.50, y: 0.19 } // Central CB completes drop back to standard 3-2!
          : i === 4
            ? { x: 0.39, y: 0.365 } // DLP receives facing forward!
            : i === 6
              ? { x: 0.11, y: 0.43 }
              : i === 9
                ? { x: 0.89, y: 0.48 }
                : pt
      );
      const s4Away = moveAwaySmooth(
        s3Away,
        s4Home,
        is4231
          ? {
              8: { x: 0.32, y: 0.275 },  // AM starts tracking back too late
              5: { x: 0.46, y: 0.49 },   // RDM drawn toward AP
              6: { x: 0.64, y: 0.615 },  // LDM holds deep
              10: { x: 0.49, y: 0.21 },
            }
          : {
              [presserAmIdx]: { x: 0.32, y: 0.275 },
            }
      );

      b1Home = s1Home; b1Away = s1Away;
      b2Home = s2Home; b2Away = s2Away;
      b3Home = s4Home; b3Away = s4Away;

      buildupFrames.push(
        {
          id: 'b1',
          phase: 'buildup',
          phaseLabel: '① 逼法 A · AM扑中卫',
          stepInPhase: 1,
          phaseTotalSteps: 4,
          liveShapeBadge: `门球起手 · 中卫前提 2+1`,
          restDefenceNote: '弱侧 DM 深留弧顶 · 一上一下',
          durationMs: dur(1700),
          commentary: `第 1 步（门球起始）：对手中锋斜压 ${r[0]} 影子封死 ${shadowCbCode}，迫使球分左路 ${targetCbCode}；对手双后腰一上一下，弱侧 DM 稳守后方弧顶`,
          subHint: startingNote,
          isOopPhase: false,
          homePos: s1Home,
          awayPos: s1Away,
          ball: s1Home[0],
          passArrow: { from: s1Home[0], to: s1Home[targetSideCbIdx] },
          pressVectors: [{ from: s1Away[curverIdx], to: s1Home[0] }],
          coverShadows: [shadowNow(s1Away, s1Home, curverIdx, shadowTargetIdx, `封 ${shadowCbCode}`, 0.16, 17)],
        },
        {
          id: 'b2',
          phase: 'buildup',
          phaseLabel: '① 逼法 A · AM扑中卫',
          stepInPhase: 2,
          phaseTotalSteps: 4,
          liveShapeBadge: `AM 弧线扑 ${targetCbCode} · 影子封 ${r[4]}`,
          restDefenceNote: '弱侧 DM 留守弧顶不盲目上抢',
          durationMs: dur(1800),
          commentary: `第 2 步（触发逼抢）：球到 ${targetCbCode}，对手 AM 沿弧线冲到 ${targetCbCode} 身前逼抢，并用身体影子封死 ${r[4]}；RW 锁住 ${r[6]} 边路出口！`,
          subHint: `红虚线 = AM 弧线扑抢路径；AM 离位后中场线前出现「遮挡身后盲区」，${r[8]} 回撤准备接应`,
          isOopPhase: false,
          homePos: s2Home,
          awayPos: s2Away,
          ball: s2Home[targetSideCbIdx],
          pressVectors: [{ from: s1Away[presserAmIdx], to: s2Away[presserAmIdx] }],
          coverShadows: [shadowNow(s2Away, s2Home, presserAmIdx, 4, `遮挡 ${r[4]}`, 0.19, 19)],
          spaceZones: [
            { center: { x: 0.56, y: 0.48 }, rx: 0.10, ry: 0.065, label: '遮挡身后盲区', tone: 'amber' },
            { center: { x: 0.86, y: 0.49 }, rx: 0.085, ry: 0.11, label: '弱侧无人区', tone: 'emerald' },
          ],
          runArrows: [{ from: s2Home[8], to: s3Home[8] }],
        },
        {
          id: 'b3',
          phase: 'buildup',
          phaseLabel: '① 逼法 A · AM扑中卫',
          stepInPhase: 3,
          phaseTotalSteps: 4,
          liveShapeBadge: `第三人 ① · 直塞回撤 ${r[8]}`,
          restDefenceNote: '球真到 AP 脚下 · 对手零瞬移',
          durationMs: dur(1800),
          commentary: `第 3 步（跳过影子找第二人）：${targetCbCode} 不硬传被遮死的 ${r[4]}，贴地直塞穿透防线找到回撤至盲区的 ${r[8]} 脚下！`,
          subHint: `AM 身后影子仍锁定 ${r[4]}；${r[8]} 背身不停球，准备一脚横向弹给解套的 ${r[4]}`,
          isOopPhase: false,
          homePos: s3Home,
          awayPos: s3Away,
          ball: s3Home[8], // EXACT match with passArrow.to!
          passArrow: { from: s2Home[targetSideCbIdx], to: s3Home[8], stepBadge: '①' },
          coverShadows: [shadowNow(s3Away, s3Home, presserAmIdx, 4, `遮挡 ${r[4]}`, 0.19, 19)],
          runArrows: [{ from: s3Home[4], to: s4Home[4] }],
        },
        {
          id: 'b4',
          phase: 'buildup',
          phaseLabel: '① 逼法 A · AM扑中卫',
          stepInPhase: 4,
          phaseTotalSteps: 4,
          liveShapeBadge: `第三人 ② · 一脚回做 ${r[4]}`,
          restDefenceNote: '冲出第一道线 · 落回标准 3-2',
          durationMs: dur(1850),
          commentary: `第 4 步（第三人解套破压）：${r[8]} 一脚回敲给正面朝前的 ${r[4]}！对手 AM 逼抢被彻底打穿，前提中卫顺势落回标准 3-2`,
          subHint: `完整第三人配合（${targetCbCode}→${r[8]}→${r[4]}）：球权顺畅进入中场推进阶段`,
          isOopPhase: false,
          homePos: s4Home,
          awayPos: s4Away,
          ball: s4Home[4], // EXACT match with passArrow.to!
          passArrow: { from: s3Home[8], to: s4Home[4], stepBadge: '②' },
          runArrows: [{ from: s4Home[9], to: { x: 0.89, y: 0.62 } }],
        }
      );
    } else if (highPressScheme === 'winger-press') {
      // ==================== 逼法 B：RW 外向内弧线扑 BCB（影子封 AWB）+ AM 盯 DLP + 回敲 BGK 转移弱侧 ====================
      const s1Home: Point[] = is4231
        ? [
            { x: 0.50, y: 0.085 },
            { x: 0.24, y: 0.165 },
            { x: 0.54, y: 0.285 },
            { x: 0.76, y: 0.195 },
            { x: 0.36, y: 0.345 },
            { x: 0.64, y: 0.395 },
            { x: 0.12, y: 0.355 },
            { x: 0.34, y: 0.59 },
            { x: 0.61, y: 0.63 },
            { x: 0.88, y: 0.375 },
            { x: 0.50, y: 0.74 },
          ]
        : homeGk;

      const s1Away: Point[] = is4231
        ? separateAwayFromHome(
            [
              { x: 0.50, y: 0.91 },  // 0 GK
              { x: 0.17, y: 0.54 },  // 1 RB
              { x: 0.35, y: 0.67 },  // 2 RCB
              { x: 0.50, y: 0.81 },  // 3 LCB
              { x: 0.72, y: 0.70 },  // 4 LB
              { x: 0.50, y: 0.445 }, // 5 RDM (tracks stepped-up CB / pivot)
              { x: 0.62, y: 0.585 }, // 6 LDM (holds deep!)
              { x: 0.15, y: 0.27 },  // 7 RW (starts wide between BCB & AWB ready to arc inside!)
              { x: 0.39, y: 0.305 }, // 8 AM (STAYS central marking DLP — does NOT jump BCB!)
              { x: 0.74, y: 0.43 },  // 9 LW (tucks inside to protect center)
              { x: 0.58, y: 0.13 },  // 10 CFD (screens WCB)
            ],
            s1Home,
            0.056
          )
        : awayGk;

      const s2Home = s1Home.map((pt, i) =>
        i === 3 ? { x: 0.78, y: 0.21 } : i === 9 ? { x: 0.89, y: 0.41 } : pt
      );
      const s2Away = moveAwaySmooth(
        s1Away,
        s2Home,
        is4231
          ? {
              7: { x: 0.185, y: 0.215 }, // RW curves OUTSIDE-IN onto BCB, casting shadow onto AWB!
              8: { x: 0.37, y: 0.31 },   // AM locks DLP (NOT pressing BCB!)
              10: { x: 0.55, y: 0.16 },  // CFD screens switch lane
              5: { x: 0.49, y: 0.445 },
              6: { x: 0.60, y: 0.585 },  // LDM stays deep!
              9: { x: 0.70, y: 0.45 },   // LW pinches even tighter inside -> right flank wide open!
            }
          : {
              [rightFlankPresserIdx]: { x: 0.185, y: 0.215 },
              [presserAmIdx]: { x: 0.37, y: 0.31 },
            }
      );

      // Step 3: BCB refuses blocked AWB sideline -> calmly bounces back to FREE BGK!
      const s3Home = s2Home.map((pt, i) =>
        i === 3 ? { x: 0.80, y: 0.25 } : i === 9 ? { x: 0.89, y: 0.46 } : i === 2 ? { x: 0.52, y: 0.24 } : pt
      );
      const s3Away = moveAwaySmooth(
        s2Away,
        s3Home,
        is4231
          ? {
              7: { x: 0.20, y: 0.195 },
              10: { x: 0.53, y: 0.15 },
              9: { x: 0.69, y: 0.46 },
              6: { x: 0.60, y: 0.585 },
            }
          : { [rightFlankPresserIdx]: { x: 0.20, y: 0.195 } }
      );

      // Step 4: BGK curls diagonal switch to totally FREE weak-side WCB (3)!
      const s4Home = s3Home.map((pt, i) =>
        i === 3 ? { x: 0.80, y: 0.31 } : i === 2 ? { x: 0.50, y: 0.20 } : pt
      );
      const s4Away = moveAwaySmooth(
        s3Away,
        s4Home,
        is4231
          ? {
              7: { x: 0.23, y: 0.23 },
              9: { x: 0.72, y: 0.43 }, // LW tries to scramble out wide too late!
              10: { x: 0.55, y: 0.20 },
            }
          : {}
      );

      b1Home = s1Home; b1Away = s1Away;
      b2Home = s2Home; b2Away = s2Away;
      b3Home = s4Home; b3Away = s4Away;

      buildupFrames.push(
        {
          id: 'b1',
          phase: 'buildup',
          phaseLabel: '① 逼法 B · 边锋压中卫',
          stepInPhase: 1,
          phaseTotalSteps: 4,
          liveShapeBadge: `门球起手 · RW外压 / AM盯腰`,
          restDefenceNote: '弱侧 DM 稳守弧顶 · 分工清晰',
          durationMs: dur(1700),
          commentary: `第 1 步（门球起始）：对手中锋压 ${r[0]} 封 ${shadowCbCode}，RW 站在 ${targetCbCode} 与 ${r[6]} 之间准备外向内扑抢，AM 专注盯死 ${r[4]}`,
          subHint: `与逼法 A 最大区别：这次由边锋 RW 扑边中卫封死边线，AM 留在中路锁死 DLP`,
          isOopPhase: false,
          homePos: s1Home,
          awayPos: s1Away,
          ball: s1Home[0],
          passArrow: { from: s1Home[0], to: s1Home[targetSideCbIdx] },
          pressVectors: [{ from: s1Away[curverIdx], to: s1Home[0] }],
          coverShadows: [shadowNow(s1Away, s1Home, curverIdx, shadowTargetIdx, `封 ${shadowCbCode}`, 0.16, 17)],
        },
        {
          id: 'b2',
          phase: 'buildup',
          phaseLabel: '① 逼法 B · 边锋压中卫',
          stepInPhase: 2,
          phaseTotalSteps: 4,
          liveShapeBadge: `RW 外向内扑 ${targetCbCode} · 封死 ${r[6]}`,
          restDefenceNote: 'AM 贴死 DLP · 弱侧大空敞开',
          durationMs: dur(1800),
          commentary: `第 2 步（封死边线出口）：球到 ${targetCbCode}，对手 RW 外向内弧线扑抢并用影子封死 ${r[6]}，AM 紧贴 ${r[4]}，左翼 LW 大幅内收！`,
          subHint: `红虚线 = RW 外向内扑抢路径；不要硬往被封死的边线塞，冷静准备回敲自由人 ${r[0]}`,
          isOopPhase: false,
          homePos: s2Home,
          awayPos: s2Away,
          ball: s2Home[targetSideCbIdx],
          pressVectors: [{ from: s1Away[rightFlankPresserIdx], to: s2Away[rightFlankPresserIdx] }],
          coverShadows: [shadowNow(s2Away, s2Home, rightFlankPresserIdx, 6, `封 ${r[6]}`, 0.18, 19)],
          spaceZones: [
            { center: { x: 0.85, y: 0.34 }, rx: 0.095, ry: 0.12, label: '弱侧无人区', tone: 'emerald' },
          ],
          runArrows: [{ from: s2Home[3], to: s3Home[3] }],
        },
        {
          id: 'b3',
          phase: 'buildup',
          phaseLabel: '① 逼法 B · 边锋压中卫',
          stepInPhase: 3,
          phaseTotalSteps: 4,
          liveShapeBadge: `换边 ① · 回敲自由门将 ${r[0]}`,
          restDefenceNote: '球真回到 BGK 脚下 · 对手倾轧左移',
          durationMs: dur(1750),
          commentary: `第 3 步（冷静回敲）：${targetCbCode} 拒绝往边线送礼，果断回敲给中路无人紧贴的自由人 ${r[0]}，彻底避开 RW 与 AM 的包围圈`,
          subHint: `对手弱侧 LW 已经大幅内收，右侧 ${r[3]} 与 ${r[9]} 面前是一整片无人防守的大走廊`,
          isOopPhase: false,
          homePos: s3Home,
          awayPos: s3Away,
          ball: s3Home[0], // EXACT match with passArrow.to!
          passArrow: { from: s2Home[targetSideCbIdx], to: s3Home[0], stepBadge: '①' },
          coverShadows: [shadowNow(s3Away, s3Home, rightFlankPresserIdx, 6, `封 ${r[6]}`, 0.17, 18)],
          spaceZones: [
            { center: { x: 0.85, y: 0.36 }, rx: 0.095, ry: 0.12, label: '弱侧无人区', tone: 'emerald' },
          ],
          runArrows: [{ from: s3Home[3], to: s4Home[3] }],
        },
        {
          id: 'b4',
          phase: 'buildup',
          phaseLabel: '① 逼法 B · 边锋压中卫',
          stepInPhase: 4,
          phaseTotalSteps: 4,
          liveShapeBadge: `换边 ② · 顺足斜传弱侧 ${r[3]}`,
          restDefenceNote: '一脚打破单侧倾轧 · 长驱直入',
          durationMs: dur(1850),
          commentary: `第 4 步（斜长传打爆弱侧）：${r[0]} 抬头送出精准斜长传找到弱侧无人看防的 ${r[3]}，对手整支球队被甩在另一侧！`,
          subHint: `成功化解边锋外向内压迫，${r[3]} 直接持球带过中线连接 ${r[4]}/${r[9]}`,
          isOopPhase: false,
          homePos: s4Home,
          awayPos: s4Away,
          ball: s4Home[3], // EXACT match with passArrow.to!
          passArrow: { from: s3Home[0], to: s4Home[3], stepBadge: '②', curved: true },
          spaceZones: [
            { center: { x: 0.85, y: 0.39 }, rx: 0.09, ry: 0.11, label: '弱侧无人区', tone: 'emerald' },
          ],
          runArrows: [{ from: s4Home[9], to: { x: 0.89, y: 0.62 } }],
        }
      );
    } else if (highPressScheme === 'fb-jump') {
      // ==================== 逼法 C：RW 内压 BCB + RB 长距跳防 AWB + 强侧 DM 外补/弱侧 DM 留守 ====================
      const s1Home: Point[] = is4231
        ? [
            { x: 0.50, y: 0.085 },
            { x: 0.24, y: 0.165 },
            { x: 0.54, y: 0.285 },
            { x: 0.76, y: 0.195 },
            { x: 0.36, y: 0.345 },
            { x: 0.64, y: 0.395 },
            { x: 0.12, y: 0.365 },
            { x: 0.33, y: 0.58 },
            { x: 0.61, y: 0.63 },
            { x: 0.88, y: 0.375 },
            { x: 0.50, y: 0.74 },
          ]
        : homeGk;

      const s1Away: Point[] = is4231
        ? separateAwayFromHome(
            [
              { x: 0.50, y: 0.91 },  // 0 GK
              { x: 0.15, y: 0.57 },  // 1 RB (poised to jump 25m onto AWB!)
              { x: 0.36, y: 0.67 },  // 2 RCB
              { x: 0.50, y: 0.81 },  // 3 LCB
              { x: 0.72, y: 0.72 },  // 4 LB
              { x: 0.38, y: 0.455 }, // 5 RDM (will shade slightly wide to cover RB channel)
              { x: 0.58, y: 0.595 }, // 6 LDM (holds deep centrally!)
              { x: 0.20, y: 0.265 }, // 7 RW (ready to press BCB)
              { x: 0.48, y: 0.32 },  // 8 AM (screens central CB/DLP)
              { x: 0.75, y: 0.42 },  // 9 LW (tucks inside)
              { x: 0.60, y: 0.125 }, // 10 CFD (curves BGK sealing WCB)
            ],
            s1Home,
            0.056
          )
        : awayGk;

      const s2Home = s1Home.map((pt, i) =>
        i === 6 ? { x: 0.11, y: 0.365 } : i === 7 ? { x: 0.29, y: 0.57 } : pt
      );
      const s2Away = moveAwaySmooth(
        s1Away,
        s2Home,
        is4231
          ? {
              7: { x: 0.25, y: 0.215 }, // RW presses BCB
              1: { x: 0.13, y: 0.415 }, // RB JUMPS 25m onto AWB!
              5: { x: 0.32, y: 0.49 },  // RDM slides slightly out to cover behind RB
              6: { x: 0.56, y: 0.605 }, // LDM holds deep centrally!
              2: { x: 0.33, y: 0.68 },
              3: { x: 0.47, y: 0.81 },
              4: { x: 0.68, y: 0.73 },  // LB tucks in to make temp back-3
              10: { x: 0.52, y: 0.165 },
            }
          : {
              [rightFlankPresserIdx]: { x: 0.25, y: 0.22 },
              [rightDefJumpIdx]: { x: 0.13, y: 0.41 },
            }
      );

      // Step 3: SS darts diagonally into the vacated RB corridor -> ball ACTUALLY lands at SS (7)!
      const s3Home = s2Home.map((pt, i) =>
        i === 7 ? { x: 0.21, y: 0.60 } : i === 2 ? { x: 0.52, y: 0.23 } : pt
      );
      const s3Away = moveAwaySmooth(
        s2Away,
        s3Home,
        is4231
          ? {
              2: { x: 0.32, y: 0.67 },
              1: { x: 0.14, y: 0.435 }, // RB caught too high!
              5: { x: 0.31, y: 0.515 },
              6: { x: 0.55, y: 0.605 },
            }
          : {}
      );

      // Step 4: SS drives forward into the half-space pulling RCB out!
      const s4Home = s3Home.map((pt, i) =>
        i === 7 ? { x: 0.25, y: 0.665 } : i === 10 ? { x: 0.54, y: 0.78 } : i === 2 ? { x: 0.50, y: 0.19 } : pt
      );
      const s4Away = moveAwaySmooth(
        s3Away,
        s4Home,
        is4231
          ? {
              2: { x: 0.31, y: 0.70 },
              1: { x: 0.18, y: 0.49 },
              5: { x: 0.35, y: 0.55 },
              6: { x: 0.56, y: 0.62 },
            }
          : {}
      );

      b1Home = s1Home; b1Away = s1Away;
      b2Home = s2Home; b2Away = s2Away;
      b3Home = s4Home; b3Away = s4Away;

      buildupFrames.push(
        {
          id: 'b1',
          phase: 'buildup',
          phaseLabel: '① 逼法 C · 边卫跳防',
          stepInPhase: 1,
          phaseTotalSteps: 4,
          liveShapeBadge: `门球起手 · 准备边路跳防`,
          restDefenceNote: '强侧 DM 外护 / 弱侧 DM 稳守',
          durationMs: dur(1700),
          commentary: `第 1 步（门球起始）：对手中锋压 ${r[0]} 封 ${shadowCbCode}，球向左侧 ${targetCbCode} 发起；RW 准备内压，右后卫 RB 蓄势跳防 ${r[6]}`,
          subHint: startingNote,
          isOopPhase: false,
          homePos: s1Home,
          awayPos: s1Away,
          ball: s1Home[0],
          passArrow: { from: s1Home[0], to: s1Home[targetSideCbIdx] },
          pressVectors: [{ from: s1Away[curverIdx], to: s1Home[0] }],
          coverShadows: [shadowNow(s1Away, s1Home, curverIdx, shadowTargetIdx, `封 ${shadowCbCode}`, 0.16, 17)],
        },
        {
          id: 'b2',
          phase: 'buildup',
          phaseLabel: '① 逼法 C · 边卫跳防',
          stepInPhase: 2,
          phaseTotalSteps: 4,
          liveShapeBadge: `RB 弃位跳防 ${r[6]} · 身后洞开！`,
          restDefenceNote: `${r[7]} 锁定边卫留下的边肋真空`,
          durationMs: dur(1800),
          commentary: `第 2 步（跳防暴露空当）：RW 扑向 ${targetCbCode}，RB 长距前冲贴死 ${r[6]}！对手其余三后卫左移成临时三中卫，边肋身后瞬间真空`,
          subHint: `红虚线 = RB 长距跳防轨迹；左侧 ${r[6]} 原地钉住跳防边卫，${r[7]} 反斜插真空接直塞`,
          isOopPhase: false,
          homePos: s2Home,
          awayPos: s2Away,
          ball: s2Home[targetSideCbIdx],
          pressVectors: [
            { from: s1Away[rightDefJumpIdx], to: s2Away[rightDefJumpIdx], label: 'RB 跳防' },
            { from: s1Away[rightFlankPresserIdx], to: s2Away[rightFlankPresserIdx] },
          ],
          spaceZones: [
            { center: { x: 0.21, y: 0.61 }, rx: 0.10, ry: 0.09, label: '跳防边卫身后真空', tone: 'amber' },
          ],
          runArrows: [{ from: s2Home[7], to: s3Home[7] }],
        },
        {
          id: 'b3',
          phase: 'buildup',
          phaseLabel: '① 逼法 C · 边卫跳防',
          stepInPhase: 3,
          phaseTotalSteps: 4,
          liveShapeBadge: `反打真空 ① · 直塞 ${r[7]}`,
          restDefenceNote: '球真到 SS 脚下 · RB 被打穿在身后',
          durationMs: dur(1800),
          commentary: `第 3 步（直塞边卫身后）：${targetCbCode} 一脚斜塞越过 RW 与前冲的 RB，精准落到反斜插真空的 ${r[7]} 脚下！`,
          subHint: `对手边锋与边后卫双双被越过，我方在边肋形成高速推进优势`,
          isOopPhase: false,
          homePos: s3Home,
          awayPos: s3Away,
          ball: s3Home[7], // EXACT match!
          passArrow: { from: s2Home[targetSideCbIdx], to: s3Home[7], curved: true, stepBadge: '①' },
          spaceZones: [
            { center: { x: 0.21, y: 0.61 }, rx: 0.10, ry: 0.09, label: '跳防边卫身后真空', tone: 'amber' },
          ],
          runArrows: [{ from: s3Home[7], to: s4Home[7] }],
        },
        {
          id: 'b4',
          phase: 'buildup',
          phaseLabel: '① 逼法 C · 边卫跳防',
          stepInPhase: 4,
          phaseTotalSteps: 4,
          liveShapeBadge: `人造转换 ② · 突击对手中卫`,
          restDefenceNote: '前提中卫落回标准 3-2 底座',
          durationMs: dur(1800),
          commentary: `第 4 步（高速冲击防线）：${r[7]} 顺势带球杀入肋部吸引中卫上抢，${r[10]} 横向牵制拉开防线，无缝进入进攻三区！`,
          subHint: `连续平滑位移直击防线，没有多余中场回传拖节奏`,
          isOopPhase: false,
          homePos: s4Home,
          awayPos: s4Away,
          ball: s4Home[7],
          passArrow: { from: s3Home[7], to: s4Home[7], stepBadge: '②' },
          runArrows: [{ from: s4Home[10], to: { x: 0.56, y: 0.80 } }],
        }
      );
    } else if (highPressScheme === 'm2m-6') {
      // ==================== 逼法 D：全场 10v10 激进人盯人（唯一双 DM 同步贴人！） ====================
      const s1Home = homeGk;
      const s1Away = is4231
        ? separateAwayFromHome(
            [
              { x: 0.50, y: 0.91 },  // 0 GK
              { x: 0.13, y: 0.41 },  // 1 RB -> AWB(L)
              { x: 0.34, y: 0.65 },  // 2 RCB -> SS
              { x: 0.50, y: 0.80 },  // 3 LCB -> DLF/CHF
              { x: 0.64, y: 0.69 },  // 4 LB -> AP
              { x: 0.36, y: 0.38 },  // 5 RDM -> MAN-MARKS DLP (unique to M2M!)
              { x: 0.64, y: 0.44 },  // 6 LDM -> MAN-MARKS DM (unique to M2M!)
              { x: 0.22, y: 0.22 },  // 7 RW -> BCB
              { x: 0.53, y: 0.34 },  // 8 AM -> central stepped-up CB
              { x: 0.85, y: 0.42 },  // 9 LW -> WB(R) (plus LB tucked on AP)
              { x: 0.61, y: 0.13 },  // 10 CFD -> curves BGK sealing WCB!
            ],
            s1Home,
            0.056
          )
        : awayGk;

      const s2Home = s1Home;
      const s2Away = moveAwaySmooth(s1Away, s2Home, {
        [curverIdx]: lerpPoint(s1Away[curverIdx], s1Home[0], 0.45),
      });

      const s3Home = s1Home.map((pt, i) =>
        i === 10
          ? { x: 0.57, y: 0.78 } // CHF/DLF spins behind high line!
          : i === 7
            ? { x: 0.35, y: 0.69 }
            : i === 2
              ? { x: 0.50, y: 0.24 }
              : pt
      );
      const s3Away = moveAwaySmooth(s2Away, s3Home, {
        [curverIdx]: lerpPoint(s2Away[curverIdx], s1Home[0], 0.3),
      });

      b1Home = s1Home; b1Away = s1Away;
      b2Home = s2Home; b2Away = s2Away;
      b3Home = s3Home; b3Away = s3Away;

      const void40m: SpaceZoneOverlay[] = [
        { center: { x: 0.50, y: 0.81 }, rx: 0.30, ry: 0.08, label: '高位防线身后真空区', tone: 'amber' },
      ];

      buildupFrames.push(
        {
          id: 'b1',
          phase: 'buildup',
          phaseLabel: '① 逼法 D · 全员人盯人',
          stepInPhase: 1,
          phaseTotalSteps: 3,
          liveShapeBadge: `门球 10v10 · 双腰同步贴人`,
          restDefenceNote: '唯一双 DM 同时前顶的高压',
          durationMs: dur(1750),
          commentary: `第 1 步（全场 1v1 贴防）：${curverRole} 斜压 ${r[0]} 并影子封死 ${shadowCbCode}；唯一一种对手双腰同步上提贴死我方 ${r[4]} 与 ${r[5]} 的激进逼法`,
          subHint: startingNote,
          isOopPhase: false,
          homePos: s1Home,
          awayPos: s1Away,
          ball: s1Home[0],
          pressVectors: [{ from: s1Away[curverIdx], to: s1Home[0] }],
          coverShadows: [shadowNow(s1Away, s1Home, curverIdx, shadowTargetIdx, `封 ${shadowCbCode}`, 0.16, 17)],
        },
        {
          id: 'b2',
          phase: 'buildup',
          phaseLabel: '① 逼法 D · 全员人盯人',
          stepInPhase: 2,
          phaseTotalSteps: 3,
          liveShapeBadge: `BGK 变唯一 +1 自由人诱压`,
          restDefenceNote: `${r[10]} 与 ${r[7]} 压肩准备反越位`,
          durationMs: dur(1800),
          commentary: `第 2 步（诱压释放 40m 空当）：拒绝硬传被贴死的双腰！${r[0]} 脚下控球吸住 ${curverRole}，前场 ${r[10]} 紧贴高位中卫准备反越位冲刺`,
          subHint: `放弃 +1 自由中卫的人盯人逼抢，身后大片草皮完全没有补防`,
          isOopPhase: false,
          homePos: s2Home,
          awayPos: s2Away,
          ball: s2Home[0],
          pressVectors: [{ from: s1Away[curverIdx], to: s2Away[curverIdx], label: '扑抢门将' }],
          spaceZones: void40m,
          runArrows: [
            { from: s2Home[10], to: s3Home[10] },
            { from: s2Home[7], to: s3Home[7] },
          ],
        },
        {
          id: 'b3',
          phase: 'buildup',
          phaseLabel: '① 逼法 D · 全员人盯人',
          stepInPhase: 3,
          phaseTotalSteps: 3,
          liveShapeBadge: `越过人盯人 · 直击 40m 身后`,
          restDefenceNote: '一脚击穿全场 1v1 · 零瞬移',
          durationMs: dur(1850),
          commentary: `第 3 步（越线精准制导）：${r[0]} 直接起脚越过 10 人贴防圈，精准落到反越位斜插的 ${r[10]} 脚下！`,
          subHint: `球直接越过第一道贴防线，前场形成无保护冲刺局面`,
          isOopPhase: false,
          homePos: s3Home,
          awayPos: s3Away,
          ball: s3Home[10], // EXACT match!
          passArrow: { from: s2Home[0], to: s3Home[10], curved: true },
          spaceZones: void40m,
          runArrows: [{ from: s3Home[7], to: { x: 0.40, y: 0.80 } }],
        }
      );
    } else if (highPressScheme === 'wb-jump') {
      // ==================== 五后卫 P4：翼卫弹簧跳防 + 三中卫侧滑（4 步连贯无瞬移） ====================
      const slideCbIdx = findClosestAwayIdx(awayGk, 0.34, 0.65, [0, rightDefJumpIdx, presserCenterIdx]);
      const s1Home = homeGk;
      const s1Away = awayGk;
      const s2Home = s1Home;
      const s2Away = moveAwaySmooth(s1Away, s2Home, {
        [rightDefJumpIdx]: { x: 0.13, y: 0.40 },
        [slideCbIdx]: { x: 0.21, y: 0.65 },
      });
      const s3Home = s2Home.map((pt, i) => (i === 9 ? { x: 0.89, y: 0.42 } : pt));
      const s3Away = moveAwaySmooth(s2Away, s3Home, {});
      const s4Home = s3Home.map((pt, i) => (i === 9 ? { x: 0.89, y: 0.50 } : pt));
      const s4Away = moveAwaySmooth(s3Away, s4Home, {});

      b1Home = s1Home; b1Away = s1Away;
      b2Home = s2Home; b2Away = s2Away;
      b3Home = s4Home; b3Away = s4Away;

      const wbZones: SpaceZoneOverlay[] = [
        { center: { x: 0.37, y: 0.69 }, rx: 0.10, ry: 0.085, label: '侧滑肋部裂口', tone: 'amber' },
        { center: { x: 0.87, y: 0.54 }, rx: 0.085, ry: 0.12, label: '弱侧边路真空', tone: 'emerald' },
      ];

      buildupFrames.push(
        {
          id: 'b1',
          phase: 'buildup',
          phaseLabel: '① 破五后卫跳防',
          stepInPhase: 1,
          phaseTotalSteps: 4,
          liveShapeBadge: `五后卫门球高压 · 3v3 锁错位三中卫`,
          restDefenceNote: '翼卫跳防 · 门球起始',
          durationMs: dur(1700),
          commentary: `第 1 步（门球起手）：${curverRole} 斜压 ${r[0]} 并封死 ${shadowCbCode}，迫使球分左路诱发对方五后卫边翼卫跳防！`,
          subHint: startingNote,
          isOopPhase: false,
          homePos: s1Home,
          awayPos: s1Away,
          ball: s1Home[0],
          passArrow: { from: s1Home[0], to: s1Home[1] },
          coverShadows: [shadowNow(s1Away, s1Home, curverIdx, shadowTargetIdx, `封 ${shadowCbCode}`, 0.16, 17)],
        },
        {
          id: 'b2',
          phase: 'buildup',
          phaseLabel: '① 破五后卫跳防',
          stepInPhase: 2,
          phaseTotalSteps: 4,
          liveShapeBadge: `翼卫跳防 + 三中卫集体侧滑`,
          restDefenceNote: '侧滑瞬间暴露肋部裂口与弱侧大空',
          durationMs: dur(1800),
          commentary: `第 2 步（捕捉侧滑漏洞）：对手右翼卫前扑 ${r[6]}，右中卫被迫外扩补边——同时撕开中肋裂口与远端弱侧大空！`,
          subHint: `红虚线 = 五后卫边翼卫跳防与中卫侧滑；准备经由 ${r[4]} 迅速大范围换边`,
          isOopPhase: false,
          homePos: s2Home,
          awayPos: s2Away,
          ball: s2Home[1],
          pressVectors: [
            { from: s1Away[rightDefJumpIdx], to: s2Away[rightDefJumpIdx], label: '翼卫跳防' },
            { from: s1Away[slideCbIdx], to: s2Away[slideCbIdx], label: '中卫侧滑' },
          ],
          spaceZones: wbZones,
          runArrows: [{ from: s2Home[9], to: s3Home[9] }],
        },
        {
          id: 'b3',
          phase: 'buildup',
          phaseLabel: '① 破五后卫跳防',
          stepInPhase: 3,
          phaseTotalSteps: 4,
          liveShapeBadge: `换边 ① · 回敲中路 ${r[4]}`,
          restDefenceNote: '球真到 DLP 脚下 · 对手零瞬移',
          durationMs: dur(1750),
          commentary: `第 3 步（回敲中路枢纽）：${r[1]} 避开边线包围，把球回敲给正面朝前的节拍器 ${r[4]}！`,
          subHint: `${r[4]} 抬头瞄向弱侧空无一人的 ${r[9]}，准备大范围斜长传换边`,
          isOopPhase: false,
          homePos: s3Home,
          awayPos: s3Away,
          ball: s3Home[4],
          passArrow: { from: s2Home[1], to: s3Home[4], stepBadge: '①' },
          spaceZones: wbZones,
          runArrows: [{ from: s3Home[9], to: s4Home[9] }],
        },
        {
          id: 'b4',
          phase: 'buildup',
          phaseLabel: '① 破五后卫跳防',
          stepInPhase: 4,
          phaseTotalSteps: 4,
          liveShapeBadge: `换边 ② · 弱侧大转移 ${r[9]}`,
          restDefenceNote: '五后卫来不及二次横移，弱侧形成 1v1',
          durationMs: dur(1850),
          commentary: `第 4 步（强弱侧换边破局）：${r[4]} 顺足斜长传直接砸向右翼无人盯防的 ${r[9]}！`,
          subHint: `连续两脚横向转移彻底拉断对方防线补位链`,
          isOopPhase: false,
          homePos: s4Home,
          awayPos: s4Away,
          ball: s4Home[9],
          passArrow: { from: s3Home[4], to: s4Home[9], stepBadge: '②', curved: true },
          spaceZones: wbZones,
          runArrows: [{ from: s4Home[10], to: { x: 0.42, y: 0.72 } }],
        }
      );
    } else if (highPressScheme === 'wcb-jump') {
      // ==================== 五后卫 P5：外侧边中卫跨线跳防（4 步连贯无瞬移） ====================
      const s1Home = homeGk;
      const s1Away = awayGk;
      const s2Home = s1Home.map((pt, i) => (i === 8 ? { x: 0.63, y: 0.50 } : pt));
      const s2Away = moveAwaySmooth(s1Away, s2Home, {
        [leftCbJumpIdx]: { x: 0.64, y: 0.54 },
      });
      const s3Home = s2Home.map((pt, i) => (i === 10 ? { x: 0.66, y: 0.73 } : pt));
      const s3Away = moveAwaySmooth(s2Away, s3Home, {});
      const s4Home = s3Home;
      const s4Away = moveAwaySmooth(s3Away, s4Home, {});

      b1Home = s1Home; b1Away = s1Away;
      b2Home = s2Home; b2Away = s2Away;
      b3Home = s4Home; b3Away = s4Away;

      const wcbVoid: SpaceZoneOverlay[] = [
        { center: { x: 0.68, y: 0.74 }, rx: 0.12, ry: 0.10, label: 'SWCB 离位空门', tone: 'amber' },
      ];

      buildupFrames.push(
        {
          id: 'b1',
          phase: 'buildup',
          phaseLabel: '① 破边中卫跳防',
          stepInPhase: 1,
          phaseTotalSteps: 4,
          liveShapeBadge: `外侧中卫跨线 · 门球 1v1 盯人跳防`,
          restDefenceNote: 'WCB 盯人 · 门球起始',
          durationMs: dur(1700),
          commentary: `第 1 步（设饵钓中卫）：${r[0]} 分球 ${r[3]}，右肋 ${r[8]} 回撤中圈钓出对方左中卫跨线贴防！`,
          subHint: startingNote,
          isOopPhase: false,
          homePos: s1Home,
          awayPos: s1Away,
          ball: s1Home[0],
          passArrow: { from: s1Home[0], to: s1Home[3] },
          runArrows: [{ from: s1Home[8], to: s2Home[8] }],
        },
        {
          id: 'b2',
          phase: 'buildup',
          phaseLabel: '① 破边中卫跳防',
          stepInPhase: 2,
          phaseTotalSteps: 4,
          liveShapeBadge: `边中卫跨线扑防 · 禁区右肋门洞大开`,
          restDefenceNote: `${r[10]} 准备反向冲刺打穿空门`,
          durationMs: dur(1800),
          commentary: `第 2 步（边中卫上钩）：${r[3]} 直塞回撤的 ${r[8]}，对方边中卫跨线死贴——禁区右肋瞬间空门大开！`,
          subHint: `${r[8]} 绝不背身缠斗，准备一脚弹回给正面朝前的 ${r[5]}`,
          isOopPhase: false,
          homePos: s2Home,
          awayPos: s2Away,
          ball: s2Home[8],
          passArrow: { from: s1Home[3], to: s2Home[8] },
          pressVectors: [{ from: s1Away[leftCbJumpIdx], to: s2Away[leftCbJumpIdx], label: 'WCB 跳防' }],
          spaceZones: wcbVoid,
          runArrows: [{ from: s2Home[10], to: s3Home[10] }],
        },
        {
          id: 'b3',
          phase: 'buildup',
          phaseLabel: '① 破边中卫跳防',
          stepInPhase: 3,
          phaseTotalSteps: 4,
          liveShapeBadge: `第三人 ① · 背身弹回 ${r[5]}`,
          restDefenceNote: '球真到 DM 脚下 · 对手零瞬移',
          durationMs: dur(1750),
          commentary: `第 3 步（一脚回做）：${r[8]} 不停球直接弹回给正面朝前的 ${r[5]}，把跟防中卫死死甩在中圈！`,
          subHint: `下一步 ${r[5]} 直接送出手术刀直塞打入空门`,
          isOopPhase: false,
          homePos: s3Home,
          awayPos: s3Away,
          ball: s3Home[5],
          passArrow: { from: s2Home[8], to: s3Home[5], stepBadge: '①' },
          spaceZones: wcbVoid,
          runArrows: [{ from: s3Home[10], to: { x: 0.67, y: 0.78 } }],
        },
        {
          id: 'b4',
          phase: 'buildup',
          phaseLabel: '① 破边中卫跳防',
          stepInPhase: 4,
          phaseTotalSteps: 4,
          liveShapeBadge: `第三人 ② · 直插 SWCB 空门`,
          restDefenceNote: '一击摧毁极致人盯人，单刀直插禁区',
          durationMs: dur(1850),
          commentary: `第 4 步（反杀空门）：${r[5]} 迎球送出手术刀直塞，${r[10]} 无人看防直插 SWCB 留下的门洞！`,
          subHint: `专治跨线跟防中卫：把他带出防区，再由第三人直接刺穿其身后`,
          isOopPhase: false,
          homePos: s4Home,
          awayPos: s4Away,
          ball: s4Home[10],
          passArrow: { from: s3Home[5], to: s4Home[10], stepBadge: '②' },
          spaceZones: wcbVoid,
          runArrows: [{ from: s4Home[7], to: { x: 0.42, y: 0.78 } }],
        }
      );
    } else {
      // ==================== 五后卫 P6：双锋封腰 + 三中场区域挤压（4 步连贯无瞬移） ====================
      const s1Home = homeGk;
      const s1Away = awayGk;
      const s2Home = s1Home;
      const s2Away = moveAwaySmooth(s1Away, s2Home, {});
      const s3Home = s2Home.map((pt, i) => (i === 9 ? { x: 0.89, y: 0.44 } : pt));
      const s3Away = moveAwaySmooth(
        s2Away.map((p, i) => (i === 0 ? p : { x: clamp01(p.x - 0.045, 0.08, 0.92), y: p.y })),
        s3Home,
        {}
      );
      const s4Home = s3Home.map((pt, i) => (i === 9 ? { x: 0.89, y: 0.52 } : pt));
      const s4Away = moveAwaySmooth(s3Away, s4Home, {});

      b1Home = s1Home; b1Away = s1Away;
      b2Home = s2Home; b2Away = s2Away;
      b3Home = s4Home; b3Away = s4Away;

      const weakSideZone: SpaceZoneOverlay[] = [
        { center: { x: 0.87, y: 0.56 }, rx: 0.09, ry: 0.13, label: '弱侧单翼卫 1v2', tone: 'emerald' },
      ];

      buildupFrames.push(
        {
          id: 'b1',
          phase: 'buildup',
          phaseLabel: '① 破三中场轮转',
          stepInPhase: 1,
          phaseTotalSteps: 4,
          liveShapeBadge: `双锋封腰 + 三中场区域挤压`,
          restDefenceNote: '双锋封腰 · 门球起始',
          durationMs: dur(1750),
          commentary: `第 1 步（门球起始）：对手双锋用影子卡死我方双后腰，我方错位 2+1 起球先向左侧 ${r[1]} 启动横移调动！`,
          subHint: startingNote,
          isOopPhase: false,
          homePos: s1Home,
          awayPos: s1Away,
          ball: s1Home[0],
          passArrow: { from: s1Home[0], to: s1Home[1] },
          coverShadows: [shadowNow(s1Away, s1Home, curverIdx, 4, '双锋封腰', 0.17, 17)],
        },
        {
          id: 'b2',
          phase: 'buildup',
          phaseLabel: '① 破三中场轮转',
          stepInPhase: 2,
          phaseTotalSteps: 4,
          liveShapeBadge: `向左吸引 · 拉扯三中场横移极限`,
          restDefenceNote: '弱侧单翼卫彻底孤立无援',
          durationMs: dur(1750),
          commentary: `第 2 步（调虎离山）：左中卫 ${r[1]} 分球左翼卫 ${r[6]} 吸引对手三中场集体向左倾轧！`,
          subHint: `远端单翼卫防守面积崩盘，准备经由 ${r[4]} 迅速换边`,
          isOopPhase: false,
          homePos: s2Home,
          awayPos: s2Away,
          ball: s2Home[6],
          passArrow: { from: s1Home[1], to: s2Home[6] },
          spaceZones: weakSideZone,
          runArrows: [{ from: s2Home[9], to: s3Home[9] }],
        },
        {
          id: 'b3',
          phase: 'buildup',
          phaseLabel: '① 破三中场轮转',
          stepInPhase: 3,
          phaseTotalSteps: 4,
          liveShapeBadge: `换边 ① · 回敲中路 ${r[4]}`,
          restDefenceNote: '球真到 DLP 脚下 · 对手左倾',
          durationMs: dur(1750),
          commentary: `第 3 步（回敲中路）：${r[6]} 冷静回敲给 ${r[4]}，对方三中场已被全部吸引到左侧！`,
          subHint: `下一步一脚斜长传直接打爆弱侧单翼卫`,
          isOopPhase: false,
          homePos: s3Home,
          awayPos: s3Away,
          ball: s3Home[4],
          passArrow: { from: s2Home[6], to: s3Home[4], stepBadge: '①' },
          spaceZones: weakSideZone,
          runArrows: [{ from: s3Home[9], to: s4Home[9] }],
        },
        {
          id: 'b4',
          phase: 'buildup',
          phaseLabel: '① 破三中场轮转',
          stepInPhase: 4,
          phaseTotalSteps: 4,
          liveShapeBadge: `换边 ② · 跨场大转移 ${r[9]}`,
          restDefenceNote: '三中场横移不及，右翼形成局部 2v1',
          durationMs: dur(1850),
          commentary: `第 4 步（精准大转移）：${r[4]} 大范围斜长传找到弱侧高速套上的 ${r[9]}！`,
          subHint: `彻底绕开 5-3-2/3-5-2 拥挤中路，下一步看两翼 2v1 渗透三区`,
          isOopPhase: false,
          homePos: s4Home,
          awayPos: s4Away,
          ball: s4Home[9],
          passArrow: { from: s3Home[4], to: s4Home[9], stepBadge: '②', curved: true },
          spaceZones: weakSideZone,
        }
      );
    }

    const lastBuildupBall = buildupFrames[buildupFrames.length - 1].ball;

    // ==================== CHAPTER 2: PROGRESSION & DYNAMIC SHAPE MORPH (3 STEPS) ====================
    const p1Home = synthesizeInPossessionShape(tactic, 'prog-1', sideBias);
    const p1Away = separateAwayFromHome(shiftAway(awayBase, sideBias * 0.02, 0.02), p1Home);
    const p2Home = synthesizeInPossessionShape(tactic, 'prog-2', sideBias);
    const p2Away = separateAwayFromHome(shiftAway(awayDefend, sideBias * 0.04, -0.04), p2Home);
    const p3Home = synthesizeInPossessionShape(tactic, 'prog-3', sideBias);
    const p3Away = separateAwayFromHome(shiftAway(awayDefend, sideBias * 0.055, -0.01), p3Home);

    const morphDetail = rdmSurges
      ? `${r[5]} 从后腰线前插杀入右肋，${r[4]} 自动横移收至中路单枢轴，${r[8]} 顺势内收避让，实时演化为 ${shapeInfo.attackShape}！`
      : rcbOverlaps
        ? `右中卫 ${r[3]} 果断套边压过中线，右翼卫 ${r[9]} 内收补腰位，阵型动态演化为 ${shapeInfo.attackShape}！`
        : `双后腰 ${r[4]}/${r[5]} 稳守 3-2 魔方底座，双翼卫 ${r[6]}/${r[9]} 压满边线形成 ${shapeInfo.attackShape} 五走廊推进！`;

    const f1Home = synthesizeInPossessionShape(tactic, 'fin-1', sideBias);
    const f1Away = separateAwayFromHome(shiftAway(awayDefend, sideBias * 0.05, 0.02), f1Home);
    const f2Home = synthesizeInPossessionShape(tactic, 'fin-2', sideBias);
    const f2Away = separateAwayFromHome(shiftAway(awayDefend, sideBias * 0.06, 0.035), f2Home);
    const f3Home = synthesizeInPossessionShape(tactic, 'fin-3', sideBias);
    const f3Away = separateAwayFromHome(
      shiftAway(awayDefend, sideBias * 0.055, 0.04, {
        0: { x: isWideSwitch ? 0.52 : 0.48, y: 0.96 },
      }),
      f3Home
    );

    const flankRunnerIdx = rcbOverlaps && isWideSwitch ? 3 : isWideSwitch ? 9 : 6;
    const finisherIdx = stDrops && r[7] === 'SS' ? 7 : rdmSurges && isWideSwitch ? 5 : 10;
    const shotFrom = f2Home[finisherIdx];
    const shotTarget: Point = isWideSwitch ? { x: 0.46, y: 0.99 } : { x: 0.54, y: 0.99 };

    const oopMidBall: Point = { x: 0.68, y: 0.54 };
    const d1Home = separateTokens(
      oopBase.map((oop, i) => lerpPoint(p2Home[i], oop, 0.62)),
      0.115,
      [0]
    );
    const d1Away = separateAwayFromHome(shiftAway(awayBase, 0.04, -0.14), d1Home);
    const d2Home = separateTokens(
      oopBase.map((p, i) => ({
        x: clamp01(p.x + (i === 0 ? 0 : 0.05), 0.075, 0.925),
        y: clamp01(p.y + (i === 0 ? 0 : 0.02), 0.055, 0.86),
      })),
      0.115,
      [0]
    );
    const d2Away = separateAwayFromHome(shiftAway(awayBase, 0.07, -0.22), d2Home);
    const trapBall: Point = { x: 0.85, y: 0.42 };
    const d3Home = separateTokens(
      oopBase.map((p, i) => {
        if (i === 9) return { x: clamp01(p.x + 0.02, 0.075, 0.925), y: clamp01(p.y + 0.08, 0.055, 0.86) };
        if (i === 5) return { x: clamp01(p.x + 0.08, 0.075, 0.925), y: clamp01(p.y + 0.04, 0.055, 0.86) };
        return {
          x: clamp01(p.x + (i === 0 ? 0 : 0.075), 0.075, 0.925),
          y: clamp01(p.y + (i === 0 ? 0 : 0.025), 0.055, 0.86),
        };
      }),
      0.115,
      [0]
    );
    const d3Away = separateAwayFromHome(shiftAway(awayBase, 0.09, -0.26), d3Home);
    const isCounterPress = tactic.instructions.outOfPossession.defensiveTransition === 'counter-press';
    void schemeMeta;

    return [
      ...buildupFrames,
      {
        id: 'p1',
        phase: 'progression',
        phaseLabel: '② 中场变阵推进',
        stepInPhase: 1,
        phaseTotalSteps: 3,
        liveShapeBadge: `实时进攻态 · ${shapeInfo.attackShape}`,
        restDefenceNote: shapeInfo.restDefence,
        durationMs: dur(1750),
        commentary: `第 1 步（变阵启动）：${morphDetail}`,
        subHint: shapeInfo.keyMechanism,
        isOopPhase: false,
        homePos: p1Home,
        awayPos: p1Away,
        ball: p1Home[4],
        passArrow: { from: lastBuildupBall, to: p1Home[4] },
        runArrows: rdmSurges
          ? [
              { from: p1Home[5], to: p2Home[5] },
              { from: p1Home[6], to: p2Home[6] },
            ]
          : [
              { from: p1Home[6], to: p2Home[6] },
              { from: p1Home[rcbOverlaps ? 3 : 9], to: p2Home[rcbOverlaps ? 3 : 9] },
            ],
        highlightBoxIndices: rdmSurges ? [4, 7, 8, 5] : [4, 5, 7, 8],
      },
      {
        id: 'p2',
        phase: 'progression',
        phaseLabel: '② 中场变阵推进',
        stepInPhase: 2,
        phaseTotalSteps: 3,
        liveShapeBadge: `实时进攻态 · ${shapeInfo.attackShape}`,
        restDefenceNote: shapeInfo.restDefence,
        durationMs: dur(1750),
        commentary: isWideSwitch
          ? `第 2 步（弱侧调度）：${r[4]} 抬头送出大范围斜长传，精准找到右侧拉开极致宽度的 ${r[9]} 形成 1v1！`
          : `第 2 步（肋部穿透）：${r[4]} 贴地直塞穿透对手中场线交给夹缝中的 ${r[8]}，对手后腰陷入两难！`,
        subHint: rdmSurges
          ? `注意观察：${r[4]} 已稳居中路单后腰兜底，前方 5 人占满球场 5 条纵向走廊，零重叠！`
          : `双后腰稳守余防，双翼卫拉爆边线迫使对手防线横向拉伸`,
        isOopPhase: false,
        homePos: p2Home,
        awayPos: p2Away,
        ball: isWideSwitch ? p2Home[9] : p2Home[8],
        passArrow: {
          from: p2Home[4],
          to: isWideSwitch ? p2Home[9] : p2Home[8],
          curved: isWideSwitch,
        },
        runArrows: isWideSwitch
          ? [
              { from: p2Home[rcbOverlaps ? 3 : 5], to: p3Home[rcbOverlaps ? 3 : 5] },
              { from: p2Home[7], to: p3Home[7] },
            ]
          : [
              { from: p2Home[6], to: p3Home[6] },
              { from: p2Home[7], to: p3Home[7] },
            ],
        highlightBoxIndices: rdmSurges ? [6, 7, 8, 5, 9] : [4, 5, 7, 8],
      },
      {
        id: 'p3',
        phase: 'progression',
        phaseLabel: '② 中场变阵推进',
        stepInPhase: 3,
        phaseTotalSteps: 3,
        liveShapeBadge: `实时进攻态 · ${shapeInfo.attackShape}`,
        restDefenceNote: shapeInfo.restDefence,
        durationMs: dur(1750),
        commentary: isWideSwitch
          ? `第 3 步（推进三区）：${r[9]} 接球突进并吸引边卫协防，${rcbOverlaps ? r[3] + ' 外线套上' : r[5] + ' 肋部接应'}撕开进入进攻三区的大门`
          : `第 3 步（推进三区）：${r[8]} 转身推进吸引中卫前顶，左翼卫 ${r[6]} 与 ${r[7]} 同步插入对手防线肋部结合部`,
        subHint: `下一步点击「③ 三区破阵地」专门查看进入对方 30 米区域后如何撕破密集防线`,
        isOopPhase: false,
        homePos: p3Home,
        awayPos: p3Away,
        ball: isWideSwitch ? p3Home[9] : p3Home[8],
        passArrow: {
          from: isWideSwitch ? p2Home[9] : p2Home[8],
          to: isWideSwitch ? p3Home[9] : p3Home[8],
        },
        runArrows: [
          { from: p3Home[flankRunnerIdx], to: f1Home[flankRunnerIdx] },
          { from: p3Home[finisherIdx], to: f1Home[finisherIdx] },
        ],
      },
      {
        id: 'f1',
        phase: 'finishing',
        phaseLabel: '③ 进攻三区破阵地',
        stepInPhase: 1,
        phaseTotalSteps: 3,
        liveShapeBadge: `三区阵地 · ${shapeInfo.attackShape}`,
        restDefenceNote: shapeInfo.restDefence,
        durationMs: dur(1750),
        commentary: stDrops
          ? `第 1 步（牵制撕扯）：${r[10]} 主动回撤弧顶拿球做墙吸出对方一名中卫，${r[8]} 顺势斜传分给套上的边翼卫 ${r[flankRunnerIdx]}！`
          : `第 1 步（牵制撕扯）：${r[10]} 强行拉扯对方中卫防线，${r[8]} 送出斜塞打穿边卫身后交给 ${r[flankRunnerIdx]}！`,
        subHint: rcbOverlaps
          ? `破铁桶核心：${r[3]} 套边牵制对方左翼卫，彻底摧毁 5 后卫局部人数平衡`
          : `五走廊饱和占领：对手四后卫根本无法同时盯防我方 5 名攻击点`,
        isOopPhase: false,
        homePos: f1Home,
        awayPos: f1Away,
        ball: f1Home[flankRunnerIdx],
        passArrow: { from: f1Home[8], to: f1Home[flankRunnerIdx] },
        runArrows: [
          { from: f1Home[finisherIdx], to: f2Home[finisherIdx] },
          { from: f1Home[10], to: f2Home[10] },
        ],
      },
      {
        id: 'f2',
        phase: 'finishing',
        phaseLabel: '③ 进攻三区破阵地',
        stepInPhase: 2,
        phaseTotalSteps: 3,
        liveShapeBadge: `三区阵地 · 低平球倒三角`,
        restDefenceNote: shapeInfo.restDefence,
        durationMs: dur(1700),
        commentary: `第 2 步（致命倒三角）：${r[flankRunnerIdx]} 底线送出低平球横传，${r[finisherIdx]} 精准插进真空区迎球推射！`,
        subHint: `同步留意后场：${shapeInfo.restDefence} 牢牢卡住反击通道，解围球也能立刻二次围抢`,
        isOopPhase: false,
        homePos: f2Home,
        awayPos: f2Away,
        ball: shotFrom,
        passArrow: { from: f2Home[flankRunnerIdx], to: shotFrom },
      },
      {
        id: 'f3',
        phase: 'finishing',
        phaseLabel: '③ 进攻三区破阵地',
        stepInPhase: 3,
        phaseTotalSteps: 3,
        liveShapeBadge: `阵地破局 · 推射远角`,
        restDefenceNote: shapeInfo.restDefence,
        durationMs: dur(1800),
        commentary: `第 3 步（终结破门）：${r[finisherIdx]} 冷静推射远角入网！完整呈现 3-4-2-1 演化 ${shapeInfo.attackShape} 破阵地全套杀招`,
        subHint: `点击「④ 转换防守」可切换剖析：万一在三区丢球，11 人如何零错位切回无球 ${tactic.oopFormationName}`,
        isOopPhase: false,
        homePos: f3Home,
        awayPos: f3Away,
        ball: shotTarget,
        passArrow: { from: shotFrom, to: shotTarget },
        isShot: true,
      },
      {
        id: 'd1',
        phase: 'oop-transition',
        phaseLabel: '④ 丢球转换防守',
        stepInPhase: 1,
        phaseTotalSteps: 3,
        liveShapeBadge: `丢球转换 · 切 ${tactic.oopFormationName.split(' ')[0]}`,
        restDefenceNote: isCounterPress ? '防守转换：立刻反抢' : '防守转换：重整阵型',
        durationMs: dur(1750),
        commentary: `第 1 步（转换瞬间）：全员自动切入 FM26 无球角色，双翼卫（${ro[6]}/${ro[9]}）原位深撤回落五后卫！`,
        subHint: isCounterPress
          ? `已开启「立刻反抢」：近球点 ${ro[5]} 与 ${ro[8]} 前 5 秒就地围抢，迫使对手仓促出球`
          : `已开启「重整阵型」：优先封死中路直塞走廊，确保五后卫链条完整不失位`,
        isOopPhase: true,
        homePos: d1Home,
        awayPos: d1Away,
        ball: oopMidBall,
        pressTarget: oopMidBall,
      },
      {
        id: 'd2',
        phase: 'oop-transition',
        phaseLabel: '④ 丢球转换防守',
        stepInPhase: 2,
        phaseTotalSteps: 3,
        liveShapeBadge: `无球落位 · ${tactic.oopFormationName}`,
        restDefenceNote: `${ro[4]} 锁死禁区弧顶通道`,
        durationMs: dur(1750),
        commentary: `第 2 步（整体紧缩）：${tactic.oopFormationName} 防线完全成型！${ro[4]} 卡死中路，全队向有球侧紧凑横移`,
        subHint:
          tactic.instructions.outOfPossession.pressingTrap === 'outside'
            ? `压迫陷阱「逼走边路」生效：封锁中路迫使对手把球导向边线绞杀区`
            : `维持紧凑纵向间距，严密封锁对手肋部直塞与远射`,
        isOopPhase: true,
        homePos: d2Home,
        awayPos: d2Away,
        ball: { x: 0.78, y: 0.46 },
        passArrow: { from: oopMidBall, to: { x: 0.78, y: 0.46 }, dashed: true },
        pressTarget: { x: 0.78, y: 0.46 },
        spaceZones:
          ro[8] === 'W' && (ro[9] === 'PFB' || ro[9] === 'PWB')
            ? [{ center: { x: 0.86, y: 0.31 }, rx: 0.09, ry: 0.075, label: '右 W+PFB 警戒', tone: 'amber' }]
            : undefined,
        oiBadges: resolveOpponentOiBadges(opponentId),
      },
      {
        id: 'd3',
        phase: 'oop-transition',
        phaseLabel: '④ 丢球转换防守',
        stepInPhase: 3,
        phaseTotalSteps: 3,
        liveShapeBadge: `陷阱关门 · 断球反击就绪`,
        restDefenceNote: `前场 ${ro[10]} 随时接应快反`,
        durationMs: dur(1850),
        commentary: `第 3 步（抢断转攻）：右侧 ${ro[9]} 与 ${ro[5]} 边路夹击夺回球权，前场 ${ro[10]} 即刻触发下一波攻势！`,
        subHint: `点击「⑤ 高压」可切换演练我方 OOP 阵型如何主动高位逼抢 ${opp.label} 门球出球`,
        isOopPhase: true,
        homePos: d3Home,
        awayPos: d3Away,
        ball: trapBall,
        pressTarget: trapBall,
        oiBadges: resolveOpponentOiBadges(opponentId),
      },
      ...buildOurHighPressFrames(tactic, opponentId, dur),
    ];
  }

  // ==================== CHAPTER 2: PROGRESSION & DYNAMIC SHAPE MORPH (3 STEPS) ====================
  const awayProgRef = blockHeight === 'low' ? awayDefend : awayBase;
  const p1Home = synthesizeInPossessionShape(tactic, 'prog-1', sideBias);
  const p1Away = separateAwayFromHome(shiftAway(awayProgRef, sideBias * 0.02, blockHeight === 'low' ? 0.03 : 0.02), p1Home);

  const p2Home = synthesizeInPossessionShape(tactic, 'prog-2', sideBias);
  const p2Away = separateAwayFromHome(shiftAway(awayDefend, sideBias * 0.04, blockHeight === 'low' ? 0.02 : -0.04), p2Home);

  const p3Home = synthesizeInPossessionShape(tactic, 'prog-3', sideBias);
  const p3Away = separateAwayFromHome(shiftAway(awayDefend, sideBias * 0.055, blockHeight === 'low' ? 0.02 : -0.01), p3Home);

  const morphDetail = rdmSurges
    ? `${r[5]} 从后腰线前插杀入右肋，${r[4]} 自动横移收至中路单枢轴，${r[8]} 顺势内收避让，实时演化为 ${shapeInfo.attackShape}！`
    : rcbOverlaps
      ? `右中卫 ${r[3]} 果断套边压过中线，右翼卫 ${r[9]} 内收补腰位，阵型动态演化为 ${shapeInfo.attackShape}！`
      : `双后腰 ${r[4]}/${r[5]} 稳守 3-2 魔方底座，双翼卫 ${r[6]}/${r[9]} 压满边线形成 ${shapeInfo.attackShape} 五走廊推进！`;

  // ==================== CHAPTER 3: FINAL THIRD & BREAKING LOW BLOCK (3 STEPS) ====================
  const f1Home = synthesizeInPossessionShape(tactic, 'fin-1', sideBias);
  const f1Away = separateAwayFromHome(shiftAway(awayDefend, sideBias * 0.05, 0.02), f1Home);

  const f2Home = synthesizeInPossessionShape(tactic, 'fin-2', sideBias);
  const f2Away = separateAwayFromHome(shiftAway(awayDefend, sideBias * 0.06, 0.035), f2Home);

  const f3Home = synthesizeInPossessionShape(tactic, 'fin-3', sideBias);
  const f3Away = separateAwayFromHome(
    shiftAway(awayDefend, sideBias * 0.055, 0.04, {
      0: { x: isWideSwitch ? 0.52 : 0.48, y: 0.96 },
    }),
    f3Home
  );

  // Pick realistic creator -> flank -> finisher chain based on actual roles!
  const flankRunnerIdx = rcbOverlaps && isWideSwitch ? 3 : isWideSwitch ? 9 : 6;
  const finisherIdx =
    stDrops && r[7] === 'SS'
      ? 7
      : rdmSurges && isWideSwitch
        ? 5
        : 10;
  const shotFrom = f2Home[finisherIdx];
  const shotTarget: Point = isWideSwitch ? { x: 0.46, y: 0.99 } : { x: 0.54, y: 0.99 };

  // ==================== CHAPTER 4: DEFENSIVE TRANSITION & OOP (3 STEPS) ====================
  const oopMidBall: Point = { x: 0.68, y: 0.54 };
  const d1Home = separateTokens(
    oopBase.map((oop, i) => lerpPoint(p2Home[i], oop, 0.62)),
    0.115,
    [0]
  );
  const d1Away = separateAwayFromHome(shiftAway(awayBase, 0.04, -0.14), d1Home);

  const d2Home = separateTokens(
    oopBase.map((p, i) => ({
      x: clamp01(p.x + (i === 0 ? 0 : 0.05), 0.075, 0.925),
      y: clamp01(p.y + (i === 0 ? 0 : 0.02), 0.055, 0.86),
    })),
    0.115,
    [0]
  );
  const d2Away = separateAwayFromHome(shiftAway(awayBase, 0.07, -0.22), d2Home);

  const trapBall: Point = { x: 0.85, y: 0.42 };
  const d3Home = separateTokens(
    oopBase.map((p, i) => {
      if (i === 9) return { x: clamp01(p.x + 0.02, 0.075, 0.925), y: clamp01(p.y + 0.08, 0.055, 0.86) };
      if (i === 5) return { x: clamp01(p.x + 0.08, 0.075, 0.925), y: clamp01(p.y + 0.04, 0.055, 0.86) };
      return {
        x: clamp01(p.x + (i === 0 ? 0 : 0.075), 0.075, 0.925),
        y: clamp01(p.y + (i === 0 ? 0 : 0.025), 0.055, 0.86),
      };
    }),
    0.115,
    [0]
  );
  const d3Away = separateAwayFromHome(shiftAway(awayBase, 0.09, -0.26), d3Home);

  const isCounterPress = tactic.instructions.outOfPossession.defensiveTransition === 'counter-press';

  // Keep reference to schemeMeta so unused warning never happens
  void schemeMeta;

  return [
    b1Frame,
    b2Frame,
    b3Frame,

    // ==================== CHAPTER 2: PROGRESSION & SHAPE MORPH ====================
    {
      id: 'p1',
      phase: 'progression',
      phaseLabel: '② 中场变阵推进',
      stepInPhase: 1,
      phaseTotalSteps: 3,
      liveShapeBadge: `实时进攻态 · ${shapeInfo.attackShape}`,
      restDefenceNote: shapeInfo.restDefence,
      durationMs: dur(1750),
      commentary: `第 1 步（变阵启动）：${morphDetail}`,
      subHint: shapeInfo.keyMechanism,
      isOopPhase: false,
      homePos: p1Home,
      awayPos: p1Away,
      ball: p1Home[4],
      passArrow: { from: b3Home[4], to: p1Home[4] },
      runArrows: rdmSurges
        ? [
            { from: p1Home[5], to: p2Home[5] },
            { from: p1Home[6], to: p2Home[6] },
          ]
        : [
            { from: p1Home[6], to: p2Home[6] },
            { from: p1Home[rcbOverlaps ? 3 : 9], to: p2Home[rcbOverlaps ? 3 : 9] },
          ],
      highlightBoxIndices: rdmSurges ? [4, 7, 8, 5] : [4, 5, 7, 8],
    },
    {
      id: 'p2',
      phase: 'progression',
      phaseLabel: '② 中场变阵推进',
      stepInPhase: 2,
      phaseTotalSteps: 3,
      liveShapeBadge: `实时进攻态 · ${shapeInfo.attackShape}`,
      restDefenceNote: shapeInfo.restDefence,
      durationMs: dur(1750),
      commentary: isWideSwitch
        ? `第 2 步（弱侧调度）：${r[4]} 抬头送出大范围斜长传，精准找到右侧拉开极致宽度的 ${r[9]} 形成 1v1！`
        : `第 2 步（肋部穿透）：${r[4]} 贴地直塞穿透对手中场线交给夹缝中的 ${r[8]}，对手后腰陷入两难！`,
      subHint: rdmSurges
        ? `注意观察：${r[4]} 已稳居中路单后腰兜底，前方 5 人占满球场 5 条纵向走廊，零重叠！`
        : `双后腰稳守余防，双翼卫拉爆边线迫使对手防线横向拉伸`,
      isOopPhase: false,
      homePos: p2Home,
      awayPos: p2Away,
      ball: isWideSwitch ? p2Home[9] : p2Home[8],
      passArrow: {
        from: p2Home[4],
        to: isWideSwitch ? p2Home[9] : p2Home[8],
        curved: isWideSwitch,
      },
      runArrows: isWideSwitch
        ? [
            { from: p2Home[rcbOverlaps ? 3 : 5], to: p3Home[rcbOverlaps ? 3 : 5] },
            { from: p2Home[7], to: p3Home[7] },
          ]
        : [
            { from: p2Home[6], to: p3Home[6] },
            { from: p2Home[7], to: p3Home[7] },
          ],
      highlightBoxIndices: rdmSurges ? [6, 7, 8, 5, 9] : [4, 5, 7, 8],
    },
    {
      id: 'p3',
      phase: 'progression',
      phaseLabel: '② 中场变阵推进',
      stepInPhase: 3,
      phaseTotalSteps: 3,
      liveShapeBadge: `实时进攻态 · ${shapeInfo.attackShape}`,
      restDefenceNote: shapeInfo.restDefence,
      durationMs: dur(1750),
      commentary: isWideSwitch
        ? `第 3 步（推进三区）：${r[9]} 接球突进并吸引边卫协防，${rcbOverlaps ? r[3] + ' 外线套上' : r[5] + ' 肋部接应'}撕开进入进攻三区的大门`
        : `第 3 步（推进三区）：${r[8]} 转身推进吸引中卫前顶，左翼卫 ${r[6]} 与 ${r[7]} 同步插入对手防线肋部结合部`,
      subHint: `下一步点击「③ 三区破阵地」专门查看进入对方 30 米区域后如何撕破密集防线`,
      isOopPhase: false,
      homePos: p3Home,
      awayPos: p3Away,
      ball: isWideSwitch ? p3Home[9] : p3Home[8],
      passArrow: {
        from: isWideSwitch ? p2Home[9] : p2Home[8],
        to: isWideSwitch ? p3Home[9] : p3Home[8],
      },
      runArrows: [
        { from: p3Home[flankRunnerIdx], to: f1Home[flankRunnerIdx] },
        { from: p3Home[finisherIdx], to: f1Home[finisherIdx] },
      ],
    },

    // ==================== CHAPTER 3: FINAL THIRD BREAKDOWN ====================
    {
      id: 'f1',
      phase: 'finishing',
      phaseLabel: '③ 进攻三区破阵地',
      stepInPhase: 1,
      phaseTotalSteps: 3,
      liveShapeBadge: `三区阵地 · ${shapeInfo.attackShape}`,
      restDefenceNote: shapeInfo.restDefence,
      durationMs: dur(1750),
      commentary: stDrops
        ? `第 1 步（牵制撕扯）：${r[10]} 主动回撤弧顶拿球做墙吸出对方一名中卫，${r[8]} 顺势斜传分给套上的边翼卫 ${r[flankRunnerIdx]}！`
        : `第 1 步（牵制撕扯）：${r[10]} 强行拉扯对方中卫防线，${r[8]} 送出斜塞打穿边卫身后交给 ${r[flankRunnerIdx]}！`,
      subHint: rcbOverlaps
        ? `破铁桶核心：${r[3]} 套边牵制对方左翼卫，彻底摧毁 5 后卫局部人数平衡`
        : `五走廊饱和占领：对手四后卫根本无法同时盯防我方 5 名攻击点`,
      isOopPhase: false,
      homePos: f1Home,
      awayPos: f1Away,
      ball: f1Home[flankRunnerIdx],
      passArrow: { from: f1Home[8], to: f1Home[flankRunnerIdx] },
      runArrows: [
        { from: f1Home[finisherIdx], to: f2Home[finisherIdx] },
        { from: f1Home[10], to: f2Home[10] },
      ],
    },
    {
      id: 'f2',
      phase: 'finishing',
      phaseLabel: '③ 进攻三区破阵地',
      stepInPhase: 2,
      phaseTotalSteps: 3,
      liveShapeBadge: `三区阵地 · 低平球倒三角`,
      restDefenceNote: shapeInfo.restDefence,
      durationMs: dur(1700),
      commentary: `第 2 步（致命倒三角）：${r[flankRunnerIdx]} 底线送出低平球横传，${r[finisherIdx]} 精准插进真空区迎球推射！`,
      subHint: `同步留意后场：${shapeInfo.restDefence} 牢牢卡住反击通道，解围球也能立刻二次围抢`,
      isOopPhase: false,
      homePos: f2Home,
      awayPos: f2Away,
      ball: shotFrom,
      passArrow: { from: f2Home[flankRunnerIdx], to: shotFrom },
    },
    {
      id: 'f3',
      phase: 'finishing',
      phaseLabel: '③ 进攻三区破阵地',
      stepInPhase: 3,
      phaseTotalSteps: 3,
      liveShapeBadge: `阵地破局 · 推射远角`,
      restDefenceNote: shapeInfo.restDefence,
      durationMs: dur(1800),
      commentary: `第 3 步（终结破门）：${r[finisherIdx]} 冷静推射远角入网！完整呈现 3-4-2-1 演化 ${shapeInfo.attackShape} 破阵地全套杀招`,
      subHint: `点击「④ 转换防守」可切换剖析：万一在三区丢球，11 人如何零错位切回无球 ${tactic.oopFormationName}`,
      isOopPhase: false,
      homePos: f3Home,
      awayPos: f3Away,
      ball: shotTarget,
      passArrow: { from: shotFrom, to: shotTarget },
      isShot: true,
    },

    // ==================== CHAPTER 4: DEFENSIVE TRANSITION & OOP ====================
    {
      id: 'd1',
      phase: 'oop-transition',
      phaseLabel: '④ 丢球转换防守',
      stepInPhase: 1,
      phaseTotalSteps: 3,
      liveShapeBadge: `丢球转换 · 切 ${tactic.oopFormationName.split(' ')[0]}`,
      restDefenceNote: isCounterPress ? '防守转换：立刻反抢' : '防守转换：重整阵型',
      durationMs: dur(1750),
      commentary: `第 1 步（转换瞬间）：全员自动切入 FM26 无球角色，双翼卫（${ro[6]}/${ro[9]}）原位深撤回落五后卫！`,
      subHint: isCounterPress
        ? `已开启「立刻反抢」：近球点 ${ro[5]} 与 ${ro[8]} 前 5 秒就地围抢，迫使对手仓促出球`
        : `已开启「重整阵型」：优先封死中路直塞走廊，确保五后卫链条完整不失位`,
      isOopPhase: true,
      homePos: d1Home,
      awayPos: d1Away,
      ball: oopMidBall,
      pressTarget: oopMidBall,
    },
    {
      id: 'd2',
      phase: 'oop-transition',
      phaseLabel: '④ 丢球转换防守',
      stepInPhase: 2,
      phaseTotalSteps: 3,
      liveShapeBadge: `无球落位 · ${tactic.oopFormationName}`,
      restDefenceNote: `${ro[4]} 锁死禁区弧顶通道`,
      durationMs: dur(1750),
      commentary: `第 2 步（整体紧缩）：${tactic.oopFormationName} 防线完全成型！${ro[4]} 卡死中路，全队向有球侧紧凑横移`,
      subHint:
        tactic.instructions.outOfPossession.pressingTrap === 'outside'
          ? `压迫陷阱「逼走边路」生效：封锁中路迫使对手把球导向边线绞杀区`
          : `维持紧凑纵向间距，严密封锁对手肋部直塞与远射`,
      isOopPhase: true,
      homePos: d2Home,
      awayPos: d2Away,
      ball: { x: 0.78, y: 0.46 },
      passArrow: { from: oopMidBall, to: { x: 0.78, y: 0.46 }, dashed: true },
      pressTarget: { x: 0.78, y: 0.46 },
    },
    {
      id: 'd3',
      phase: 'oop-transition',
      phaseLabel: '④ 丢球转换防守',
      stepInPhase: 3,
      phaseTotalSteps: 3,
      liveShapeBadge: `陷阱关门 · 断球反击就绪`,
      restDefenceNote: `前场 ${ro[10]} 随时接应快反`,
      durationMs: dur(1850),
      commentary: `第 3 步（抢断转攻）：右侧 ${ro[9]} 与 ${ro[5]} 边路夹击夺回球权，前场 ${ro[10]} 即刻触发下一波攻势！`,
      subHint: `点击「⑤ 高压」可切换演练我方 OOP 阵型如何主动高位逼抢 ${opp.label} 门球出球`,
      isOopPhase: true,
      homePos: d3Home,
      awayPos: d3Away,
      ball: trapBall,
      pressTarget: trapBall,
      oiBadges: resolveOpponentOiBadges(opponentId),
    },
    ...buildOurHighPressFrames(tactic, opponentId, dur),
  ];
}

/**
 * Builds 4 smooth, zero-teleport, exact-ball-target 2D frames choreographing
 * OUR OOP 5-2-3 / 5-2-2-1 / 5-4-1 High Press against ALL 12 opponent formations' goal-kick buildup!
 * Uses sky-blue home Cover Shadows (tone: 'home'), live OI badges, and honest vulnerability overlays
 * (e.g., 2v3 central midfield risk vs 4-3-3, W+PFB right-flank exposure).
 */
function buildOurHighPressFrames(
  tactic: TacticConfig,
  opponentId: OpponentFormationId,
  dur: (ms: number) => number
): SimFrame[] {
  const opp = OPPONENT_FORMATIONS[opponentId];
  const ro = tactic.slots.map((s) => s.oopRole);
  const fCode = tactic.oopFormationName.split(' ')[0];
  const oiBadges = resolveOpponentOiBadges(opponentId);
  const isBack5 = isBackFiveOpponent(opponentId);
  const isSinglePivot4 = opponentId === '4-3-3' || opponentId === '4-1-4-1';
  const isDualFront4 =
    opponentId === '4-4-2' || opponentId === '4-4-2-diamond' || opponentId === '4-2-2-2';
  const isThreeMid =
    opponentId === '4-3-3' ||
    opponentId === '4-4-2-diamond' ||
    opponentId === '3-5-2' ||
    opponentId === '5-3-2';
  const rightExposure = fCode === '5-2-3' && ro[8] === 'W' && (ro[9] === 'PFB' || ro[9] === 'PWB');

  const movePts = (base: Point[], overrides: Record<number, Point>): Point[] =>
    base.map((pt, idx) => overrides[idx] ?? pt);

  const blueShadow = (
    hPts: Point[],
    aPts: Point[],
    homeIdx: number,
    awayTargetIdx: number,
    label: string,
    length = 0.165,
    halfAngleDeg = 18
  ): CoverShadowOverlay => ({
    from: hPts[homeIdx],
    toward: aPts[awayTargetIdx],
    length,
    halfAngleDeg,
    label,
    tone: 'home',
  });

  // Base Opponent Buildup Positions (top of pitch, y=0.92 own goal down to y=0.35 strikers)
  const buildAway = (overrides: Record<number, Point>): Point[] =>
    movePts(
      opp.players.map((p) => p.basePos),
      overrides
    );

  if (isBack5) {
    // ==================== ARCHETYPE 4: VS 3-BACK / 5-BACK (MIRROR 3v3 HIGH PRESS!) ====================
    const rcbIdx = opponentId === '3-4-2-1' || opponentId === '3-5-2' ? 1 : 2;
    const ccbIdx = opponentId === '3-4-2-1' || opponentId === '3-5-2' ? 2 : 3;
    const lcbIdx = opponentId === '3-4-2-1' || opponentId === '3-5-2' ? 3 : 4;
    const rwbIdx = opponentId === '3-4-2-1' || opponentId === '3-5-2' ? 4 : 1;
    const lwbIdx =
      opponentId === '3-4-2-1' ? 7 : opponentId === '3-5-2' ? 8 : 5;
    const rdmIdx = opponentId === '3-4-2-1' ? 5 : opponentId === '5-3-2' ? 6 : opponentId === '3-5-2' ? 6 : opponentId === '5-4-1' ? 7 : 6;
    const ldmIdx = opponentId === '3-4-2-1' ? 6 : opponentId === '5-3-2' ? 8 : opponentId === '3-5-2' ? 7 : opponentId === '5-4-1' ? 8 : 7;

    const a1 = buildAway({
      0: { x: 0.50, y: 0.925 },
      [rcbIdx]: { x: 0.25, y: 0.82 },
      [ccbIdx]: { x: 0.50, y: 0.805 },
      [lcbIdx]: { x: 0.75, y: 0.82 },
      [rwbIdx]: { x: 0.12, y: 0.66 },
      [lwbIdx]: { x: 0.88, y: 0.66 },
      [rdmIdx]: { x: 0.38, y: 0.66 },
      [ldmIdx]: { x: 0.62, y: 0.66 },
    });
    const h1: Point[] = [
      { x: 0.50, y: 0.14 }, // 0 SK
      { x: 0.30, y: 0.36 }, // 1 CWCB
      { x: 0.50, y: 0.33 }, // 2 SCB
      { x: 0.70, y: 0.36 }, // 3 CWCB
      { x: 0.38, y: 0.57 }, // 4 SDM
      { x: 0.62, y: 0.57 }, // 5 PDM
      { x: 0.11, y: 0.49 }, // 6 HFB (matches opponent RWB cleanly with breathing room)
      { x: 0.29, y: 0.73 }, // 7 TW (ready to arc onto RCB!)
      { x: 0.71, y: 0.73 }, // 8 W (pins LCB)
      { x: 0.89, y: 0.49 }, // 9 PFB (matches opponent LWB cleanly with breathing room)
      { x: 0.56, y: 0.845 }, // 10 CFD curves GK sealing LCB!
    ];

    const a2 = movePts(a1, { [rwbIdx]: { x: 0.11, y: 0.64 }, [rdmIdx]: { x: 0.39, y: 0.65 } });
    const h2 = movePts(h1, {
      7: { x: 0.30, y: 0.77 },  // TW curves inside-out onto RCB, shadow seals RDM!
      10: { x: 0.50, y: 0.815 }, // CFD holds central pass back to GK/CCB
      4: { x: 0.37, y: 0.60 },   // SDM steps up onto RDM
      6: { x: 0.13, y: 0.59 },   // HFB closes RWB gap
    });

    const a3 = movePts(a2, { [rwbIdx]: { x: 0.12, y: 0.61 }, [rcbIdx]: { x: 0.23, y: 0.81 } });
    const h3 = movePts(h2, {
      6: { x: 0.15, y: 0.565 },  // HFB jumps right onto RWB touchline trap!
      7: { x: 0.22, y: 0.70 },   // TW closes back from above (sandwich!)
      4: { x: 0.32, y: 0.585 },  // SDM seals inside pass!
      1: { x: 0.23, y: 0.40 },   // CWCB slides left protecting flank!
    });

    const a4 = movePts(a3, { [rwbIdx]: { x: 0.14, y: 0.60 } });
    const h4 = movePts(h3, {
      7: { x: 0.18, y: 0.655 },  // TW steals ball in sandwich!
      10: { x: 0.44, y: 0.84 },  // CFD darts behind RCB/CCB gap!
      8: { x: 0.67, y: 0.80 },   // W sprints into weak-side box channel!
    });

    return [
      {
        id: 'ohp1',
        phase: 'our-high-press',
        phaseLabel: `⑤ 我方 ${fCode} 高压逼抢`,
        stepInPhase: 1,
        phaseTotalSteps: 4,
        liveShapeBadge: `镜像 3v3 起手 · 诱导分右路`,
        restDefenceNote: `${ro[10]} 斜压封左中卫`,
        durationMs: dur(1750),
        commentary: `第 1 步（镜像对位起手）：我方前场三叉戟（${ro[7]}/${ro[10]}/${ro[8]}）天然 3v3 贴防对手三中卫！${ro[10]} 斜压 GK 并影子封死左中卫，逼球发向右中卫`,
        subHint: `蓝色扇形 = 我方逼抢影子（区别于对手红影）；小徽章 = 针对性 OI 实时生效位置`,
        isOopPhase: true,
        homePos: h1,
        awayPos: a1,
        ball: a1[0],
        passArrow: { from: a1[0], to: a1[rcbIdx] },
        pressVectors: [{ from: h1[10], to: a1[0], tone: 'home' }],
        coverShadows: [blueShadow(h1, a1, 10, lcbIdx, '封 LCB', 0.16, 17)],
        oiBadges,
      },
      {
        id: 'ohp2',
        phase: 'our-high-press',
        phaseLabel: `⑤ 我方 ${fCode} 高压逼抢`,
        stepInPhase: 2,
        phaseTotalSteps: 4,
        liveShapeBadge: `${ro[7]} 弧线内压 · 封死中路出球`,
        restDefenceNote: isThreeMid ? '注意：中场 2v3 警戒弧顶' : '双腰 1v1 贴死出球点',
        durationMs: dur(1800),
        commentary: `第 2 步（封死中路诱入边线）：球到对手右中卫，我方 ${ro[7]} 从内侧弧线扑抢并用影子切断回传后腰路线，逼对手只能塞给边线翼卫！`,
        subHint: `OI「触发紧逼 + 逼走弱脚」已把对手出球角度锁死在边线通道`,
        isOopPhase: true,
        homePos: h2,
        awayPos: a2,
        ball: a2[rcbIdx],
        pressVectors: [{ from: h1[7], to: h2[7], tone: 'home' }],
        coverShadows: [blueShadow(h2, a2, 7, rdmIdx, '封中路腰', 0.16, 18)],
        spaceZones: [
          { center: { x: 0.13, y: 0.62 }, rx: 0.08, ry: 0.095, label: '边线压迫陷阱', tone: 'sky', labelPos: 'bottom' },
          ...(isThreeMid
            ? [{ center: { x: 0.50, y: 0.62 }, rx: 0.085, ry: 0.06, label: '2v3 中场警戒', tone: 'amber' as const, labelPos: 'bottom' as const }]
            : []),
        ],
        oiBadges,
      },
      {
        id: 'ohp3',
        phase: 'our-high-press',
        phaseLabel: `⑤ 我方 ${fCode} 高压逼抢`,
        stepInPhase: 3,
        phaseTotalSteps: 4,
        liveShapeBadge: `边线陷阱关门 · 三人围猎翼卫`,
        restDefenceNote: `${ro[1]} 横滑兜底防直塞`,
        durationMs: dur(1800),
        commentary: `第 3 步（陷阱触发）：对手被迫分球边翼卫瞬间，${ro[6]} 正面上顶贴死、${ro[7]} 回撤关门、${ro[4]} 封死横传，三名我方球员形成窒息三角包夹！`,
        subHint: `压迫陷阱「逼走边路」核心精髓：边线就是我方的第 12 名防守队员`,
        isOopPhase: true,
        homePos: h3,
        awayPos: a3,
        ball: a3[rwbIdx],
        passArrow: { from: a2[rcbIdx], to: a3[rwbIdx], stepBadge: '①' },
        pressVectors: [
          { from: h2[6], to: h3[6], tone: 'home' },
          { from: h2[7], to: h3[7], tone: 'home' },
        ],
        coverShadows: [blueShadow(h3, a3, 4, rdmIdx, '断横传', 0.14, 17)],
        spaceZones: [
          { center: { x: 0.13, y: 0.62 }, rx: 0.085, ry: 0.095, label: '边线绞杀圈', tone: 'emerald', labelPos: 'bottom' },
        ],
        oiBadges,
      },
      {
        id: 'ohp4',
        phase: 'our-high-press',
        phaseLabel: `⑤ 我方 ${fCode} 高压逼抢`,
        stepInPhase: 4,
        phaseTotalSteps: 4,
        liveShapeBadge: `前场断球 · 3 秒直击三中卫身后`,
        restDefenceNote: `球距对手球门仅 28 米！`,
        durationMs: dur(1850),
        commentary: `第 4 步（断球即杀招）：${ro[7]} 在边线夹击抢断成功！球瞬间落在我方脚下，${ro[10]} 与 ${ro[8]} 同步冲刺对手被打散的三中卫空当！`,
        subHint: `这就是 5-2-3 高位逼抢对阵三中卫的最大红利：Mirror 3v3 让对手毫无 +1 自由人`,
        isOopPhase: true,
        homePos: h4,
        awayPos: a4,
        ball: h4[7],
        passArrow: { from: a3[rwbIdx], to: h4[7], stepBadge: '断' },
        runArrows: [
          { from: h4[10], to: { x: 0.44, y: 0.89 } },
          { from: h4[8], to: { x: 0.66, y: 0.88 } },
        ],
        spaceZones: [
          { center: { x: 0.50, y: 0.84 }, rx: 0.16, ry: 0.06, label: '前场偷袭真空', tone: 'emerald' },
        ],
      },
    ];
  }

  if (isSinglePivot4) {
    // ==================== ARCHETYPE 2: VS 4-3-3 / 4-1-4-1 (SEAL SINGLE DM, EXPOSE 2v3 HONESTLY!) ====================
    const rcbIdx = 2;
    const lcbIdx = 3;
    const rbIdx = 1;
    const dmIdx = 5;
    const rcmIdx = opponentId === '4-3-3' ? 6 : 7;
    const lcmIdx = opponentId === '4-3-3' ? 7 : 8;

    const a1 = buildAway({
      0: { x: 0.50, y: 0.925 },
      [rbIdx]: { x: 0.13, y: 0.72 },
      [rcbIdx]: { x: 0.35, y: 0.82 },
      [lcbIdx]: { x: 0.65, y: 0.82 },
      4: { x: 0.87, y: 0.72 },
      [dmIdx]: { x: 0.50, y: 0.68 },
      [rcmIdx]: { x: 0.31, y: 0.58 },
      [lcmIdx]: { x: 0.69, y: 0.58 },
    });
    const h1: Point[] = [
      { x: 0.50, y: 0.14 },
      { x: 0.30, y: 0.36 },
      { x: 0.50, y: 0.34 },
      { x: 0.70, y: 0.36 },
      { x: 0.36, y: 0.52 }, // 4 SDM tracks RCM
      { x: 0.61, y: 0.51 }, // 5 PDM covers central pocket (2v3!)
      { x: 0.12, y: 0.52 }, // 6 HFB monitors RB & RW
      { x: 0.25, y: 0.72 }, // 7 TW ready to press RCB
      { x: 0.73, y: 0.74 }, // 8 W watches LCB
      { x: 0.88, y: 0.52 }, // 9 PFB monitors LB & LW
      { x: 0.50, y: 0.76 }, // 10 CFD anchors right in front of single DM!
    ];

    const a2 = movePts(a1, { [rbIdx]: { x: 0.12, y: 0.68 } });
    const h2 = movePts(h1, {
      7: { x: 0.29, y: 0.79 },   // TW curves outside-in onto RCB blocking RB lane or forcing sideline
      10: { x: 0.48, y: 0.77 },  // CFD strictly sits in front of DM casting blue shadow!
      4: { x: 0.32, y: 0.54 },   // SDM jumps slightly onto RCM
      5: { x: 0.57, y: 0.53 },   // PDM stays cautious centrally!
      6: { x: 0.13, y: 0.58 },
    });

    const a3 = movePts(a2, { [rbIdx]: { x: 0.12, y: 0.65 } });
    const h3 = movePts(h2, {
      6: { x: 0.15, y: 0.61 },   // HFB jumps RB trap!
      7: { x: 0.21, y: 0.73 },   // TW sandwiches RB!
      4: { x: 0.29, y: 0.55 },
      1: { x: 0.23, y: 0.40 },   // CWCB slides left
      5: { x: 0.55, y: 0.52 },
    });

    const a4 = movePts(a3, { [rbIdx]: { x: 0.13, y: 0.64 } });
    const h4 = movePts(h3, {
      7: { x: 0.17, y: 0.68 },   // TW wins possession!
      10: { x: 0.42, y: 0.84 },
      8: { x: 0.69, y: 0.81 },
    });

    return [
      {
        id: 'ohp1',
        phase: 'our-high-press',
        phaseLabel: `⑤ 我方 ${fCode} 高压逼抢`,
        stepInPhase: 1,
        phaseTotalSteps: 4,
        liveShapeBadge: `死锁单后腰 · 诱球走边`,
        restDefenceNote: '2v3 中场少 1 人 · 必须封死 DM',
        durationMs: dur(1750),
        commentary: `第 1 步（切中要害）：对 ${opp.label} 绝不能盲目扑门将！${ro[10]} 站在单后腰 DM 身前用影子彻底掐死总开关，诱迫门将分球边中卫`,
        subHint: `注意右侧琥珀区：5-2-3 只有双后腰，天然面临对手三中场 2v3 少一人的结构压力`,
        isOopPhase: true,
        homePos: h1,
        awayPos: a1,
        ball: a1[0],
        passArrow: { from: a1[0], to: a1[rcbIdx] },
        pressVectors: [{ from: h1[10], to: a1[dmIdx], tone: 'home' }],
        coverShadows: [blueShadow(h1, a1, 10, dmIdx, '锁单后腰', 0.15, 18)],
        spaceZones: [
          { center: { x: 0.69, y: 0.57 }, rx: 0.08, ry: 0.065, label: '弱侧 2v3 空位', tone: 'amber' },
        ],
        oiBadges,
      },
      {
        id: 'ohp2',
        phase: 'our-high-press',
        phaseLabel: `⑤ 我方 ${fCode} 高压逼抢`,
        stepInPhase: 2,
        phaseTotalSteps: 4,
        liveShapeBadge: `${ro[7]} 扑抢 · ${ro[10]} 影子死封 DM`,
        restDefenceNote: 'OI 触发：单后腰「贴·逼·弱」',
        durationMs: dur(1800),
        commentary: `第 2 步（锁死中枢逼走边路）：球到右中卫，${ro[7]} 扑抢封死横传，${ro[10]} 继续影子遮死单后腰 DM！${ro[4]} 上顶右侧中场，逼球强行塞向边线 RB`,
        subHint: rightExposure
          ? '阵地诚实提醒：右路 W+PFB 组合防守偏激进，弱侧一旦转移必须靠 CWCB 补位'
          : '双翼卫保持高度警惕，防对手跳过边线直接长传内锋',
        isOopPhase: true,
        homePos: h2,
        awayPos: a2,
        ball: a2[rcbIdx],
        pressVectors: [{ from: h1[7], to: h2[7], tone: 'home' }],
        coverShadows: [blueShadow(h2, a2, 10, dmIdx, '锁单后腰', 0.16, 18)],
        spaceZones: [
          { center: { x: 0.12, y: 0.66 }, rx: 0.075, ry: 0.085, label: '边线压迫陷阱', tone: 'sky', labelPos: 'top' },
          { center: { x: 0.69, y: 0.57 }, rx: 0.08, ry: 0.065, label: '弱侧 2v3 警戒', tone: 'amber', labelPos: 'bottom' },
        ],
        oiBadges,
      },
      {
        id: 'ohp3',
        phase: 'our-high-press',
        phaseLabel: `⑤ 我方 ${fCode} 高压逼抢`,
        stepInPhase: 3,
        phaseTotalSteps: 4,
        liveShapeBadge: `边路包夹 RB · 严防反击内锋`,
        restDefenceNote: `${ro[1]} 内收补住肋部`,
        durationMs: dur(1800),
        commentary: `第 3 步（陷阱触发）：RB 接球落入边线，${ro[6]} 前冲贴死、${ro[7]} 回夹封死回传，迫使其只能仓促大脚或丢球！`,
        subHint: `OI 对边锋「禁贴·逼弱」发挥作用：即使被迫长传边锋，我方 CWCB 也有身位不吃生吃`,
        isOopPhase: true,
        homePos: h3,
        awayPos: a3,
        ball: a3[rbIdx],
        passArrow: { from: a2[rcbIdx], to: a3[rbIdx], stepBadge: '①' },
        pressVectors: [
          { from: h2[6], to: h3[6], tone: 'home' },
          { from: h2[7], to: h3[7], tone: 'home' },
        ],
        coverShadows: [blueShadow(h3, a3, 4, rcmIdx, '断肋塞', 0.14, 17)],
        spaceZones: [
          { center: { x: 0.13, y: 0.65 }, rx: 0.08, ry: 0.085, label: '边线绞杀圈', tone: 'emerald', labelPos: 'bottom' },
        ],
        oiBadges,
      },
      {
        id: 'ohp4',
        phase: 'our-high-press',
        phaseLabel: `⑤ 我方 ${fCode} 高压逼抢`,
        stepInPhase: 4,
        phaseTotalSteps: 4,
        liveShapeBadge: `前场夺球 · 直插边卫身后真空`,
        restDefenceNote: '一击打穿强队出球线！',
        durationMs: dur(1850),
        commentary: `第 4 步（断球快反）：${ro[7]} 在边线夹击抢断成功！此时对手右中卫与单后腰全被拉开，${ro[10]} 与 ${ro[8]} 直接冲刺大门！`,
        subHint: `若阵地战长时间被对手破掉逼抢，请及时切「务实抗强（5-2-2-1）」补齐中场人数`,
        isOopPhase: true,
        homePos: h4,
        awayPos: a4,
        ball: h4[7],
        passArrow: { from: a3[rbIdx], to: h4[7], stepBadge: '断' },
        runArrows: [
          { from: h4[10], to: { x: 0.42, y: 0.89 } },
          { from: h4[8], to: { x: 0.66, y: 0.87 } },
        ],
        spaceZones: [
          { center: { x: 0.35, y: 0.82 }, rx: 0.13, ry: 0.06, label: '边卫身后真空', tone: 'emerald' },
        ],
      },
    ];
  }

  if (isDualFront4) {
    // ==================== ARCHETYPE 3: VS 4-4-2 / 4-4-2-DIAMOND / 4-2-2-2 (3v2 AT BACK!) ====================
    const rcbIdx = 2;
    const lcbIdx = 3;
    const rbIdx = 1;
    const rcmIdx = opponentId === '4-2-2-2' ? 5 : 6;

    const a1 = buildAway({
      0: { x: 0.50, y: 0.925 },
      [rbIdx]: { x: 0.14, y: 0.74 },
      [rcbIdx]: { x: 0.35, y: 0.82 },
      [lcbIdx]: { x: 0.65, y: 0.82 },
      4: { x: 0.86, y: 0.74 },
    });
    const h1: Point[] = [
      { x: 0.50, y: 0.14 },
      { x: 0.31, y: 0.38 },
      { x: 0.50, y: 0.34 }, // SCB + 2 CWCB = 3v2 against dual strikers!
      { x: 0.69, y: 0.38 },
      { x: 0.38, y: 0.56 },
      { x: 0.62, y: 0.56 },
      { x: 0.13, y: 0.54 },
      { x: 0.28, y: 0.73 },
      { x: 0.72, y: 0.73 },
      { x: 0.87, y: 0.54 },
      { x: 0.56, y: 0.845 },
    ];

    const a2 = movePts(a1, { [rbIdx]: { x: 0.12, y: 0.70 } });
    const h2 = movePts(h1, {
      7: { x: 0.30, y: 0.79 },   // TW presses RCB blocking center pass
      10: { x: 0.50, y: 0.815 }, // CFD cuts switch to LCB
      4: { x: 0.38, y: 0.60 },
      6: { x: 0.14, y: 0.59 },
    });

    const a3 = movePts(a2, { [rbIdx]: { x: 0.12, y: 0.66 } });
    const h3 = movePts(h2, {
      6: { x: 0.15, y: 0.61 },
      7: { x: 0.21, y: 0.73 },
      4: { x: 0.33, y: 0.58 },
      1: { x: 0.25, y: 0.41 },
    });

    const a4 = movePts(a3, { [rbIdx]: { x: 0.14, y: 0.64 } });
    const h4 = movePts(h3, {
      7: { x: 0.17, y: 0.68 },
      10: { x: 0.45, y: 0.84 },
      8: { x: 0.68, y: 0.81 },
    });

    return [
      {
        id: 'ohp1',
        phase: 'our-high-press',
        phaseLabel: `⑤ 我方 ${fCode} 高压逼抢`,
        stepInPhase: 1,
        phaseTotalSteps: 4,
        liveShapeBadge: `后场 3v2 稳兜 · 放心高位逼`,
        restDefenceNote: '三中卫天然多 1 名自由人！',
        durationMs: dur(1750),
        commentary: `第 1 步（最大结构红利）：对手 ${opp.label} 双锋只牵制我方两人，后场三中卫始终坐拥 3v2 +1 优势，前场 ${ro[10]} 放心斜压门将封死左中卫！`,
        subHint: opponentId === '4-4-2-diamond' ? 'OI 死锁顶端前腰 AM，切断菱形唯一供弹点' : '双中场锁死对手中路传球点，逼球走边线',
        isOopPhase: true,
        homePos: h1,
        awayPos: a1,
        ball: a1[0],
        passArrow: { from: a1[0], to: a1[rcbIdx] },
        pressVectors: [{ from: h1[10], to: a1[0], tone: 'home' }],
        coverShadows: [blueShadow(h1, a1, 10, lcbIdx, '封 LCB', 0.16, 17)],
        spaceZones: [
          { center: { x: 0.50, y: 0.36 }, rx: 0.24, ry: 0.06, label: '后场 3v2 安全优势', tone: 'sky' },
        ],
        oiBadges,
      },
      {
        id: 'ohp2',
        phase: 'our-high-press',
        phaseLabel: `⑤ 我方 ${fCode} 高压逼抢`,
        stepInPhase: 2,
        phaseTotalSteps: 4,
        liveShapeBadge: `${ro[7]} 扑压 · 逼迫对手长传或走边`,
        restDefenceNote: isThreeMid ? '注意菱形中路人数密度' : '中路对位紧凑',
        durationMs: dur(1800),
        commentary: `第 2 步（封死中路出球）：球到右中卫，${ro[7]} 弧线扑抢用影子封死向中场塞球路线，逼其要么塞边线落入陷阱，要么盲目开大脚送我方三中卫！`,
        subHint: `即使对手直接起高球找双锋，我方居中 ${ro[2]} + 双侧 ${ro[1]}/${ro[3]} 制空稳吃落点`,
        isOopPhase: true,
        homePos: h2,
        awayPos: a2,
        ball: a2[rcbIdx],
        pressVectors: [{ from: h1[7], to: h2[7], tone: 'home' }],
        coverShadows: [blueShadow(h2, a2, 7, rcmIdx, '封中场', 0.16, 18)],
        spaceZones: [
          { center: { x: 0.12, y: 0.66 }, rx: 0.08, ry: 0.09, label: '边线压迫陷阱', tone: 'sky', labelPos: 'bottom' },
        ],
        oiBadges,
      },
      {
        id: 'ohp3',
        phase: 'our-high-press',
        phaseLabel: `⑤ 我方 ${fCode} 高压逼抢`,
        stepInPhase: 3,
        phaseTotalSteps: 4,
        liveShapeBadge: `边路陷阱关门 · 双人夹击断球`,
        restDefenceNote: `${ro[1]} 贴防外扩 · 居中 ${ro[2]} 兜底`,
        durationMs: dur(1800),
        commentary: `第 3 步（陷阱关门）：球被迫塞给边后卫，${ro[6]} 前冲贴死、${ro[7]} 回撤夹击，对手传球线路彻底归零！`,
        subHint: `5-2-3 打双锋阵型的高压容错率远高于打 4-3-3`,
        isOopPhase: true,
        homePos: h3,
        awayPos: a3,
        ball: a3[rbIdx],
        passArrow: { from: a2[rcbIdx], to: a3[rbIdx], stepBadge: '①' },
        pressVectors: [
          { from: h2[6], to: h3[6], tone: 'home' },
          { from: h2[7], to: h3[7], tone: 'home' },
        ],
        coverShadows: [blueShadow(h3, a3, 4, rcmIdx, '断回敲', 0.14, 17)],
        spaceZones: [
          { center: { x: 0.13, y: 0.66 }, rx: 0.085, ry: 0.09, label: '边线绞杀圈', tone: 'emerald', labelPos: 'bottom' },
        ],
        oiBadges,
      },
      {
        id: 'ohp4',
        phase: 'our-high-press',
        phaseLabel: `⑤ 我方 ${fCode} 高压逼抢`,
        stepInPhase: 4,
        phaseTotalSteps: 4,
        liveShapeBadge: `前场断球 · 直击双中卫身后`,
        restDefenceNote: '后场 3v2 稳如磐石',
        durationMs: dur(1850),
        commentary: `第 4 步（就地转化得分机会）：${ro[7]} 断球瞬间，${ro[10]} 与 ${ro[8]} 立刻冲进对方仅剩双中卫的大禁区！`,
        subHint: `如需更极致的防空与二点保护，中场可把 PDM 改为 SDM 守死弧顶`,
        isOopPhase: true,
        homePos: h4,
        awayPos: a4,
        ball: h4[7],
        passArrow: { from: a3[rbIdx], to: h4[7], stepBadge: '断' },
        runArrows: [
          { from: h4[10], to: { x: 0.45, y: 0.89 } },
          { from: h4[8], to: { x: 0.66, y: 0.88 } },
        ],
        spaceZones: [
          { center: { x: 0.50, y: 0.83 }, rx: 0.15, ry: 0.06, label: '快速终结真空', tone: 'emerald' },
        ],
      },
    ];
  }

  // ==================== ARCHETYPE 1: VS 4-2-3-1 (OUR DEFAULT FLAGSHIP HIGH-PRESS TRAP!) ====================
  const a1 = buildAway({
    0: { x: 0.50, y: 0.925 }, // GK
    1: { x: 0.13, y: 0.72 },  // RB
    2: { x: 0.34, y: 0.82 },  // RCB
    3: { x: 0.66, y: 0.82 },  // LCB
    4: { x: 0.87, y: 0.72 },  // LB
    5: { x: 0.38, y: 0.66 },  // RDM
    6: { x: 0.62, y: 0.66 },  // LDM
    7: { x: 0.21, y: 0.50 },  // RW
    8: { x: 0.50, y: 0.55 },  // AM (clean gap above SDM!)
    9: { x: 0.79, y: 0.50 },  // LW
    10: { x: 0.50, y: 0.41 }, // CFD
  });
  const h1: Point[] = [
    { x: 0.50, y: 0.14 },  // 0 SK
    { x: 0.30, y: 0.37 },  // 1 CWCB
    { x: 0.50, y: 0.335 }, // 2 SCB (marks opponent CFD)
    { x: 0.70, y: 0.37 },  // 3 CWCB
    { x: 0.44, y: 0.465 }, // 4 SDM (tracks AM cleanly below!)
    { x: 0.58, y: 0.58 },  // 5 PDM (tracks opponent RDM/LDM)
    { x: 0.11, y: 0.56 },  // 6 HFB (ready on RB/RW flank)
    { x: 0.27, y: 0.73 },  // 7 TW (ready to press RCB!)
    { x: 0.73, y: 0.74 },  // 8 W (screens LCB)
    { x: 0.89, y: 0.56 },  // 9 PFB (locks LW)
    { x: 0.56, y: 0.845 }, // 10 CFD curves GK sealing LCB!
  ];

  const a2 = movePts(a1, { 1: { x: 0.12, y: 0.69 }, 5: { x: 0.37, y: 0.65 } });
  const h2 = movePts(h1, {
    7: { x: 0.30, y: 0.785 },  // TW curves inside-out onto RCB, blue shadow cuts off RDM!
    10: { x: 0.50, y: 0.815 }, // CFD blocks switch back to GK/LCB
    5: { x: 0.42, y: 0.61 },   // PDM steps up closing RDM!
    4: { x: 0.49, y: 0.47 },   // SDM stays tight goal-side below AM (clean gap!)
    6: { x: 0.13, y: 0.60 },   // HFB closes angle toward RB
  });

  const a3 = movePts(a2, { 1: { x: 0.12, y: 0.66 }, 7: { x: 0.20, y: 0.49 } });
  const h3 = movePts(h2, {
    6: { x: 0.15, y: 0.615 },  // HFB jumps RB inside touchline trap!
    7: { x: 0.21, y: 0.725 },  // TW folds down to sandwich RB!
    5: { x: 0.34, y: 0.605 },  // PDM blocks square pass into RDM!
    1: { x: 0.23, y: 0.41 },   // CWCB slides left covering HFB channel!
  });

  const a4 = movePts(a3, { 1: { x: 0.13, y: 0.64 } });
  const h4 = movePts(h3, {
    7: { x: 0.17, y: 0.675 },  // TW wins possession in trap!
    10: { x: 0.44, y: 0.845 }, // CFD breaks behind dual CBs!
    8: { x: 0.69, y: 0.805 },  // W darts toward far post!
  });

  return [
    {
      id: 'ohp1',
      phase: 'our-high-press',
      phaseLabel: `⑤ 我方 ${fCode} 高压逼抢`,
      stepInPhase: 1,
      phaseTotalSteps: 4,
      liveShapeBadge: `门球诱压 · ${ro[10]} 斜压封 LCB`,
      restDefenceNote: `${ro[4]} 锁死 AM · ${ro[2]} 盯 CFD`,
      durationMs: dur(1750),
      commentary: `第 1 步（我方主动布网）：${ro[10]} 斜线逼向对手 GK 并用蓝色影子封死左中卫 LCB，故意把对手引导向我方左翼 ${ro[7]}+${ro[6]} 强侧陷阱！`,
      subHint: `小徽章显示正在生效的 OI：AM(贴·逼·弱)、RDM(紧逼·弱)、双边锋(逼·弱脚)`,
      isOopPhase: true,
      homePos: h1,
      awayPos: a1,
      ball: a1[0],
      passArrow: { from: a1[0], to: a1[2] },
      pressVectors: [{ from: h1[10], to: a1[0], tone: 'home' }],
      coverShadows: [blueShadow(h1, a1, 10, 3, '封 LCB', 0.16, 17)],
      oiBadges,
    },
    {
      id: 'ohp2',
      phase: 'our-high-press',
      phaseLabel: `⑤ 我方 ${fCode} 高压逼抢`,
      stepInPhase: 2,
      phaseTotalSteps: 4,
      liveShapeBadge: `${ro[7]} 内外弧压 · 封死 RDM`,
      restDefenceNote: rightExposure ? '右路 W+PFB 警戒转移' : '中路防线完整',
      durationMs: dur(1800),
      commentary: `第 2 步（封死中路逼向边线）：球到 RCB，我方 ${ro[7]} 弧线扑抢并用影子封死后腰 RDM！${ro[4]} 紧贴 AM 让他转不了身，RCB 被迫向边线 RB 分球！`,
      subHint: `这就是 4-2-3-1 怕 5-2-3 的原因：前腰 AM 被 SDM 贴死，双后腰之一被 TW 影子切断`,
      isOopPhase: true,
      homePos: h2,
      awayPos: a2,
      ball: a2[2],
      pressVectors: [{ from: h1[7], to: h2[7], tone: 'home' }],
      coverShadows: [blueShadow(h2, a2, 7, 5, '封 RDM', 0.165, 18)],
      spaceZones: [
        { center: { x: 0.12, y: 0.67 }, rx: 0.08, ry: 0.09, label: '边线压迫陷阱', tone: 'sky', labelPos: 'bottom' },
        ...(rightExposure
          ? [{ center: { x: 0.85, y: 0.44 }, rx: 0.085, ry: 0.08, label: '右路 W+PFB 警戒', tone: 'amber' as const, labelPos: 'bottom' as const }]
          : []),
      ],
      oiBadges,
    },
    {
      id: 'ohp3',
      phase: 'our-high-press',
      phaseLabel: `⑤ 我方 ${fCode} 高压逼抢`,
      stepInPhase: 3,
      phaseTotalSteps: 4,
      liveShapeBadge: `边线陷阱关门 · 三人包夹 RB`,
      restDefenceNote: `${ro[1]} 左滑兜底 · ${ro[4]} 锁 AM`,
      durationMs: dur(1800),
      commentary: `第 3 步（陷阱关门）：RB 接球踩进边线陷阱瞬间，${ro[6]} 前冲贴防、${ro[7]} 回撤夹击、${ro[5]} 横移切断向中路回敲线路！`,
      subHint: `左翼 TW（回追型边锋）+ HFB（固守型边卫）是我方最稳的逼抢黄金一侧`,
      isOopPhase: true,
      homePos: h3,
      awayPos: a3,
      ball: a3[1],
      passArrow: { from: a2[2], to: a3[1], stepBadge: '①' },
      pressVectors: [
        { from: h2[6], to: h3[6], tone: 'home' },
        { from: h2[7], to: h3[7], tone: 'home' },
      ],
      coverShadows: [blueShadow(h3, a3, 5, 5, '断回敲', 0.14, 17)],
      spaceZones: [
        { center: { x: 0.13, y: 0.66 }, rx: 0.085, ry: 0.09, label: '边线绞杀圈', tone: 'emerald', labelPos: 'bottom' },
      ],
      oiBadges,
    },
    {
      id: 'ohp4',
      phase: 'our-high-press',
      phaseLabel: `⑤ 我方 ${fCode} 高压逼抢`,
      stepInPhase: 4,
      phaseTotalSteps: 4,
      liveShapeBadge: `前场断球 · 2 秒直击双中卫`,
      restDefenceNote: '我方前场形成 3v2 冲击！',
      durationMs: dur(1850),
      commentary: `第 4 步（就地转化致命反击）：${ro[7]} 与 ${ro[6]} 夹击夺球成功！球直接停在对手禁区肋部，${ro[10]} 与 ${ro[8]} 瞬间反跑冲击只剩双中卫的大门！`,
      subHint: `对比「① 出球」看双方视角：高位逼抢的成败全在于「封死中枢 + 逼走边线陷阱」`,
      isOopPhase: true,
      homePos: h4,
      awayPos: a4,
      ball: h4[7],
      passArrow: { from: a3[1], to: h4[7], stepBadge: '断' },
      runArrows: [
        { from: h4[10], to: { x: 0.44, y: 0.89 } },
        { from: h4[8], to: { x: 0.66, y: 0.87 } },
      ],
      spaceZones: [
        { center: { x: 0.50, y: 0.83 }, rx: 0.15, ry: 0.06, label: '前场偷袭真空', tone: 'emerald' },
      ],
    },
  ];
}

export interface InterpolatedState {
  frameIndex: number;
  frame: SimFrame;
  homePos: Point[];
  awayPos: Point[];
  ball: Point;
  isOopPhase: boolean;
  progress01: number;
}

export function getPhaseFramesRange(frames: SimFrame[], phase: SimPhaseId): { startIdx: number; endIdx: number } {
  let startIdx = 0;
  let endIdx = frames.length - 1;
  let found = false;
  for (let i = 0; i < frames.length; i++) {
    if (frames[i].phase === phase) {
      if (!found) {
        startIdx = i;
        found = true;
      }
      endIdx = i;
    }
  }
  return { startIdx, endIdx };
}

export function getScopeRange(
  frames: SimFrame[],
  loopMode: SimLoopMode,
  activePhase: SimPhaseId
): { startIdx: number; endIdx: number } {
  if (loopMode === 'phase') {
    return getPhaseFramesRange(frames, activePhase);
  }
  if (loopMode === 'attack') {
    // Full uninterrupted attacking progression: ① Build-up -> ② Morph Progression -> ③ Final-Third Goal
    let endIdx = frames.length - 1;
    for (let i = 0; i < frames.length; i++) {
      if (frames[i].isOopPhase) {
        endIdx = Math.max(0, i - 1);
        break;
      }
    }
    return { startIdx: 0, endIdx };
  }
  // 'full' loop plays ① Build-up -> ② Progression -> ③ Finishing -> ④ OOP Transition (excluding separate ⑤ opponent goal-kick drill!)
  const { endIdx: oopEnd } = getPhaseFramesRange(frames, 'oop-transition');
  return { startIdx: 0, endIdx: oopEnd };
}

export function sampleSimulationAt(
  frames: SimFrame[],
  elapsedMs: number,
  loopMode: SimLoopMode,
  activePhase: SimPhaseId
): InterpolatedState {
  const { startIdx, endIdx } = getScopeRange(frames, loopMode, activePhase);

  const slice = frames.slice(startIdx, endIdx + 1);
  const totalMs = slice.reduce((s, f) => s + f.durationMs, 0) || 1;
  const wrapped = ((elapsedMs % totalMs) + totalMs) % totalMs;

  let acc = 0;
  let localIdx = 0;
  for (let i = 0; i < slice.length; i++) {
    if (wrapped < acc + slice[i].durationMs || i === slice.length - 1) {
      localIdx = i;
      break;
    }
    acc += slice[i].durationMs;
  }

  const cur = slice[localIdx];
  const prev = slice[localIdx === 0 ? 0 : localIdx - 1];
  const rawT = Math.min(1, Math.max(0, (wrapped - acc) / Math.max(1, cur.durationMs)));
  const moveT = easeInOutCubic(Math.min(1, rawT / 0.68));

  const isFreshOopStart = cur.phase === 'oop-transition' && prev.phase !== 'oop-transition';
  const homePos = cur.homePos.map((p, i) =>
    lerpPoint(prev.homePos[i], p, localIdx === 0 ? 1 : moveT)
  );
  const awayPos = cur.awayPos.map((p, i) =>
    lerpPoint(prev.awayPos[i], p, localIdx === 0 ? 1 : moveT)
  );
  const ball = isFreshOopStart
    ? cur.ball
    : lerpPoint(prev.ball, cur.ball, localIdx === 0 ? 1 : moveT);

  return {
    frameIndex: startIdx + localIdx,
    frame: cur,
    homePos,
    awayPos,
    ball,
    isOopPhase: cur.isOopPhase,
    progress01: wrapped / totalMs,
  };
}

export function getLocalDurationMs(
  frames: SimFrame[],
  loopMode: SimLoopMode,
  activePhase: SimPhaseId
): number {
  const { startIdx, endIdx } = getScopeRange(frames, loopMode, activePhase);
  let sum = 0;
  for (let i = startIdx; i <= endIdx; i++) sum += frames[i].durationMs;
  return sum || 1;
}

export function getFrameStartMsInScope(
  frames: SimFrame[],
  targetFrameIndex: number,
  loopMode: SimLoopMode,
  activePhase: SimPhaseId
): number {
  const { startIdx, endIdx } = getScopeRange(frames, loopMode, activePhase);
  const clamped = Math.max(startIdx, Math.min(endIdx, targetFrameIndex));
  let acc = 0;
  for (let i = startIdx; i < clamped; i++) acc += frames[i].durationMs;
  return acc;
}
