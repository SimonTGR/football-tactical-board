import { HIGH_PRESS_SCHEMES } from '../data/modernPressing';
import { OPPONENT_FORMATIONS } from '../data/opponents';
import type {
  CoverShadowOverlay,
  HighPressSchemeId,
  OpponentBlockHeight,
  OpponentFormationId,
  Point,
  SecondaryPassArrow,
  SimFrame,
  SimLoopMode,
  SimPhaseId,
  SpaceZoneOverlay,
  TacticConfig,
} from '../types/fm26';
import { clamp01, easeInOutCubic, lerpPoint } from './pitchCoords';

export const SIM_PHASES: { id: SimPhaseId; label: string; short: string; topic: string }[] = [
  { id: 'buildup', label: '① 后场破逼抢', short: '① 出球', topic: '① 后场破逼抢：破解第一道逼抢与制造自由人' },
  { id: 'progression', label: '② 中场变阵推进', short: '② 推进', topic: '② 中场变阵推进：角色驱动动态阵型演化与破中场' },
  { id: 'finishing', label: '③ 进攻三区破阵地', short: '③ 破阵', topic: '③ 进攻三区破阵地：五走廊渗透、牵制与门前终结' },
  { id: 'oop-transition', label: '④ 丢球转换防守', short: '④ 转换', topic: '④ 丢球转换防守：反抢/重整、五后卫落位与陷阱' },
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
export function separateAwayFromHome(awayPts: Point[], homePts: Point[], minDist = 0.088): Point[] {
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
  return separateTokens(out, 0.09, [0]);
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
    // ==================== HIGH PRESS: ALL 6 MODERN 2026 PRESSING MECHANICS! ====================
    const presserCenterIdx = findClosestAwayIdx(awayPress, 0.50, 0.34, [0]);
    const presserAmIdx = findClosestAwayIdx(awayPress, 0.48, 0.44, [0, presserCenterIdx]);
    const rightFlankPresserIdx = findClosestAwayIdx(awayPress, 0.20, 0.42, [0, presserCenterIdx, presserAmIdx]);
    const rightDefJumpIdx = findClosestAwayIdx(awayPress, 0.16, 0.66, [0, presserCenterIdx, presserAmIdx, rightFlankPresserIdx]);
    const leftCbJumpIdx = findClosestAwayIdx(awayPress, 0.68, 0.72, [0, presserCenterIdx, presserAmIdx, rightDefJumpIdx]);

    if (highPressScheme === 'box-shadow') {
      // P2: 4-man Box Press + Cover Shadow + Ball-Side Overload + +1 Spare CB -> Solved by A->B->C Third-Man!
      const b1Overrides: Record<number, Point> = {
        [presserCenterIdx]: { x: 0.48, y: 0.30 },
        [presserAmIdx]: { x: 0.42, y: 0.41 },
      };
      b1Away = separateAwayFromHome(shiftAway(awayPress, 0, -0.01, b1Overrides), b1Home);

      // Ball shifts to left BCB -> Entire red team shifts aggressively left! AM curves to BCB casting Cover Shadow onto DLP!
      const b2Overrides: Record<number, Point> = {
        [presserAmIdx]: { x: 0.30, y: 0.27 }, // Curves cleanly between BCB and DLP casting Cover Shadow straight across DLP!
        [presserCenterIdx]: { x: 0.54, y: 0.33 }, // Screens central CB & DM
        [rightFlankPresserIdx]: { x: 0.16, y: 0.45 }, // Traps LWB
      };
      b2Away = separateAwayFromHome(shiftAway(awayPress, -0.07, -0.01, b2Overrides), b2Home);
      b3Away = separateAwayFromHome(shiftAway(awayPress, -0.06, 0.01, b2Overrides), b3Home);

      const shadow1: CoverShadowOverlay[] = [
        { from: b1Away[presserCenterIdx], toward: b1Home[4], length: 0.19, halfAngleDeg: 18, label: '影子封腰' },
      ];
      const shadow2: CoverShadowOverlay[] = [
        { from: b2Away[presserAmIdx], toward: b2Home[4], length: 0.23, halfAngleDeg: 21, label: '影子遮挡' },
        { from: b2Away[presserCenterIdx], toward: b2Home[5], length: 0.18, halfAngleDeg: 17 },
      ];
      const zones2: SpaceZoneOverlay[] = [
        { center: { x: 0.55, y: 0.54 }, rx: 0.12, ry: 0.075, label: '遮挡身后盲区', tone: 'amber' },
        { center: { x: 0.87, y: 0.48 }, rx: 0.085, ry: 0.12, label: '弱侧无人区', tone: 'emerald' },
      ];
      const thirdManSecondary: SecondaryPassArrow[] = [
        { from: b3Home[8], to: b3Home[4], stepBadge: '②' },
      ];

      b1Frame = {
        id: 'b1',
        phase: 'buildup',
        phaseLabel: '① 破影子盒压',
        stepInPhase: 1,
        phaseTotalSteps: 3,
        liveShapeBadge: `P2 盒压 · 4 人封锁双腰`,
        restDefenceNote: '后场留 +1 空闲中卫防长传',
        durationMs: dur(1750),
        commentary: `第 1 步（对手布陷阱）：对手前腰与中场锁死我方双腰，中锋封回传线；我方保 3-2-4-1 双腰底座由 ${r[0]} 短传 ${r[2]} 诱敌`,
        subHint: `红扇区 = Cover Shadow（影子遮挡）：对手故意让出边中卫，诱使我方把球导向边路陷阱`,
        isOopPhase: false,
        homePos: b1Home,
        awayPos: b1Away,
        ball: b1Home[2],
        passArrow: { from: b1Home[0], to: b1Home[2] },
        coverShadows: shadow1,
        highlightBoxIndices: [1, 2, 3, 4, 5],
      };
      b2Frame = {
        id: 'b2',
        phase: 'buildup',
        phaseLabel: '① 破影子盒压',
        stepInPhase: 2,
        phaseTotalSteps: 3,
        liveShapeBadge: `单侧倾轧 · 影子锁死 ${r[4]}`,
        restDefenceNote: '对手整体左移，弱侧与遮挡身后露真空',
        durationMs: dur(1850),
        commentary: `第 2 步（影子遮挡启动）：球分左中卫 ${r[1]} 瞬间，对方前腰弧线扑抢并用身体影子彻底封死传给 ${r[4]} 的路线，全队向左倾轧！`,
        subHint: `看清两个致命漏洞：① 前腰扑出后「遮挡身后盲区」空了；② 全队左倾导致右翼「弱侧无人区」彻底敞开！`,
        isOopPhase: false,
        homePos: b2Home,
        awayPos: b2Away,
        ball: b2Home[1],
        passArrow: { from: b2Home[2], to: b2Home[1] },
        pressVectors: [{ from: b1Away[presserAmIdx], to: b2Away[presserAmIdx], label: '弧线压迫' }],
        coverShadows: shadow2,
        spaceZones: zones2,
        runArrows: [
          { from: b2Home[8], to: b3Home[8] },
          { from: b2Home[4], to: b3Home[4] },
        ],
      };
      b3Frame = {
        id: 'b3',
        phase: 'buildup',
        phaseLabel: '① 破影子盒压',
        stepInPhase: 3,
        phaseTotalSteps: 3,
        liveShapeBadge: `第三人配合（A→B→C）破线`,
        restDefenceNote: '越过影子遮挡，对手倾轧彻底失效',
        durationMs: dur(1900),
        commentary: `第 3 步（第三人绝杀破压）：${r[1]} 拒绝传被遮死的 ${r[4]}，① 直接越层直塞回撤的 ${r[8]}（第二人）→ ② 一脚回敲给已解套面向球门的 ${r[4]}（第三人）！`,
        subHint: `斯洛特/德泽尔比经典解法：A(${r[1]})→B(${r[8]})→C(${r[4]}) 瞬间击穿影子遮挡，或直接回敲 ${r[0]} 换边砸右路无人区`,
        isOopPhase: false,
        homePos: b3Home,
        awayPos: b3Away,
        ball: b3Home[4],
        passArrow: { from: b2Home[1], to: b3Home[8], stepBadge: '①' },
        secondaryArrows: thirdManSecondary,
        coverShadows: shadow2,
        runArrows: [{ from: b3Home[9], to: { x: 0.89, y: 0.62 } }],
      };
    } else if (highPressScheme === 'm2m-6') {
      // P1: 6-Man Man-to-Man 3-Line Press -> BGK Free Man bypasses 6-man ring into 40m space behind!
      b1Away = separateAwayFromHome(
        awayPress.map((p, idx) =>
          idx === 0 ? p : { x: p.x, y: clamp01(p.y - 0.085, 0.27, 0.66) }
        ),
        b1Home
      );
      b2Away = separateAwayFromHome(
        awayPress.map((p, idx) =>
          idx === 0
            ? p
            : idx === presserCenterIdx
              ? { x: 0.48, y: 0.23 } // Striker jumps onto BGK/CB!
              : { x: p.x, y: clamp01(p.y - 0.10, 0.26, 0.62) }
        ),
        b2Home
      );
      b3Away = separateAwayFromHome(
        awayPress.map((p, idx) =>
          idx === 0 ? p : { x: p.x, y: clamp01(p.y - 0.05, 0.30, 0.72) }
        ),
        b3Home
      );
      // Push CHF/SS directly into the 40m void behind the compressed high line!
      const b3HomeDirect = b3Home.map((pt, i) =>
        i === 10
          ? { x: 0.62, y: 0.74 }
          : i === 7
            ? { x: 0.36, y: 0.68 }
            : pt
      );
      b3Home = separateTokens(b3HomeDirect, 0.115, [0]);

      const void40m: SpaceZoneOverlay[] = [
        { center: { x: 0.50, y: 0.77 }, rx: 0.34, ry: 0.10, label: '防线身后 40m 真空区', tone: 'amber' },
      ];

      b1Frame = {
        id: 'b1',
        phase: 'buildup',
        phaseLabel: '① 破 6 人人盯人',
        stepInPhase: 1,
        phaseTotalSteps: 3,
        liveShapeBadge: `P1 压迫 · 三线 6 人贴身人盯人`,
        restDefenceNote: '对手后卫线压到中线，身后 40m 真空',
        durationMs: dur(1750),
        commentary: `第 1 步（6 人窒息贴防）：对手 ${opp.label} 三条线同步压进我方半场 30 米，6 人压迫小组 1v1 锁死三中卫、双腰与翼卫！`,
        subHint: `硬传被贴死的双腰就是送礼！注意上方黄区：对手全员人盯人导致防线身后留下整整 40 米无保护大草皮`,
        isOopPhase: false,
        homePos: b1Home,
        awayPos: b1Away,
        ball: b1Home[0],
        spaceZones: void40m,
        pressVectors: [
          { from: awayBase[presserCenterIdx], to: b1Away[presserCenterIdx] },
          { from: awayBase[presserAmIdx], to: b1Away[presserAmIdx] },
        ],
      };
      b2Frame = {
        id: 'b2',
        phase: 'buildup',
        phaseLabel: '① 破 6 人人盯人',
        stepInPhase: 2,
        phaseTotalSteps: 3,
        liveShapeBadge: `BGK 变全场唯一 +1 自由人`,
        restDefenceNote: `${r[10]} 与 ${r[7]} 压肩准备反越位`,
        durationMs: dur(1800),
        commentary: `第 2 步（门将诱压）：出球门将 ${r[0]} 主动前提脚底控球充当全场唯一自由人，诱使对方中锋弃位扑来！`,
        subHint: `与此同时前锋 ${r[10]} 与 ${r[7]} 紧贴对方高位中卫肩膀，准备接「多传空当」斜长传冲刺`,
        isOopPhase: false,
        homePos: b2Home,
        awayPos: b2Away,
        ball: b2Home[0],
        pressVectors: [{ from: b1Away[presserCenterIdx], to: b2Away[presserCenterIdx], label: '扑抢门将' }],
        spaceZones: void40m,
        runArrows: [
          { from: b2Home[10], to: b3Home[10] },
          { from: b2Home[7], to: b3Home[7] },
        ],
      };
      b3Frame = {
        id: 'b3',
        phase: 'buildup',
        phaseLabel: '① 破 6 人人盯人',
        stepInPhase: 3,
        phaseTotalSteps: 3,
        liveShapeBadge: `越过 6 人圈 · 人造 3v3 快反`,
        restDefenceNote: '一脚打穿三线压缩，对手 6 人全部失位',
        durationMs: dur(1850),
        commentary: `第 3 步（越线精准制导）：${r[0]} 直接起脚越过 6 人人盯人压迫圈，精准打向 40 米身后找反越位斜插的 ${r[10]}！`,
        subHint: `伊劳拉/孔帕尼式全员人盯人的最大命门：一旦球越过第一道 6 人圈，前场立刻变身毫无补防的 3v3 冲刺`,
        isOopPhase: false,
        homePos: b3Home,
        awayPos: b3Away,
        ball: b3Home[10],
        passArrow: { from: b2Home[0], to: b3Home[10], curved: true },
        spaceZones: void40m,
        runArrows: [{ from: b3Home[7], to: { x: 0.42, y: 0.80 } }],
      };
    } else if (highPressScheme === 'fb-jump') {
      // P3: Asymmetric Winger presses CB + Same-side Full-Back JUMPS 25m onto AWB -> Void behind FB!
      const fbOrig = awayPress[rightDefJumpIdx];
      const b2Overrides: Record<number, Point> = {
        [rightFlankPresserIdx]: { x: 0.28, y: 0.31 }, // Winger curves inside to press BCB
        [rightDefJumpIdx]: { x: 0.14, y: 0.46 }, // Opponent RB JUMPS 25m onto our AWB(L)!
      };
      b1Away = separateAwayFromHome(shiftAway(awayPress, -0.02, -0.01), b1Home);
      b2Away = separateAwayFromHome(shiftAway(awayPress, -0.04, -0.01, b2Overrides), b2Home);
      b3Away = separateAwayFromHome(shiftAway(awayPress, -0.03, 0.01, b2Overrides), b3Home);

      const b3HomeJump = b3Home.map((pt, i) =>
        i === 7 ? { x: 0.21, y: 0.67 } : pt
      );
      b3Home = separateTokens(b3HomeJump, 0.115, [0]);

      const fbVoid: SpaceZoneOverlay[] = [
        { center: { x: 0.19, y: 0.68 }, rx: 0.11, ry: 0.10, label: '跳防边卫身后真空', tone: 'amber' },
      ];

      b1Frame = {
        id: 'b1',
        phase: 'buildup',
        phaseLabel: '① 破边卫跳防',
        stepInPhase: 1,
        phaseTotalSteps: 3,
        liveShapeBadge: `P3 跳防 · 边锋内压 + 边卫扑翼卫`,
        restDefenceNote: '3-2 双腰底座稳控诱发边路跳防',
        durationMs: dur(1700),
        commentary: `第 1 步（引蛇出洞）：${r[0]} 分球左中卫 ${r[1]}，左翼卫 ${r[6]} 贴边线接应，故意引诱对手右边锋与右后卫启动非对称跳防`,
        subHint: `阿尔特塔式非对称逼抢：对方右边锋准备内切压我方边中卫，同侧右后卫蠢蠢欲动准备跨线扑翼卫`,
        isOopPhase: false,
        homePos: b1Home,
        awayPos: b1Away,
        ball: b1Home[1],
        passArrow: { from: b1Home[0], to: b1Home[1] },
        runArrows: [{ from: b1Home[6], to: b2Home[6] }],
      };
      b2Frame = {
        id: 'b2',
        phase: 'buildup',
        phaseLabel: '① 破边卫跳防',
        stepInPhase: 2,
        phaseTotalSteps: 3,
        liveShapeBadge: `边后卫离位 30m · 身后洞开！`,
        restDefenceNote: `${r[7]} 锁定边卫留下的边肋真空`,
        durationMs: dur(1850),
        commentary: `第 2 步（跳防暴露空当）：对手右边锋扑向 ${r[1]}，右后卫果断弃位前冲 30 米死贴 ${r[6]}——他原本镇守的左肋通道瞬间真空！`,
        subHint: `红虚线 = 边后卫长距跳防轨迹；左侧 ${r[6]} 原地钉住对方边卫，左肋 ${r[7]} 立刻反斜插身后真空！`,
        isOopPhase: false,
        homePos: b2Home,
        awayPos: b2Away,
        ball: b2Home[1],
        pressVectors: [
          { from: fbOrig, to: b2Away[rightDefJumpIdx], label: '边卫跳防' },
          { from: b1Away[rightFlankPresserIdx], to: b2Away[rightFlankPresserIdx] },
        ],
        spaceZones: fbVoid,
        runArrows: [{ from: b2Home[7], to: b3Home[7] }],
      };
      b3Frame = {
        id: 'b3',
        phase: 'buildup',
        phaseLabel: '① 破边卫跳防',
        stepInPhase: 3,
        phaseTotalSteps: 3,
        liveShapeBadge: `反打跳防身后 · 直塞穿线`,
        restDefenceNote: '一脚击穿非对称跳防，直面中卫',
        durationMs: dur(1850),
        commentary: `第 3 步（反打真空）：${r[1]} 冷静避开边锋铲抢，一脚贴地/挑传斜塞直接把球送到跳防边卫身后的 ${r[7]} 脚下！`,
        subHint: `对手边锋和边卫双双被一脚打穿，我方前场立刻形成高速人造转换冲击对方剩余中卫`,
        isOopPhase: false,
        homePos: b3Home,
        awayPos: b3Away,
        ball: b3Home[7],
        passArrow: { from: b2Home[1], to: b3Home[7], curved: true },
        spaceZones: fbVoid,
        runArrows: [{ from: b3Home[10], to: { x: 0.56, y: 0.78 } }],
      };
    } else if (highPressScheme === 'wb-jump') {
      // P4: Back-5 Wing-Back Jumping + Back-3 Lateral Slide (Amorim / Glasner)
      const wbJumpOrig = awayPress[rightDefJumpIdx];
      const slideCbIdx = findClosestAwayIdx(awayPress, 0.31, 0.72, [0, rightDefJumpIdx, presserCenterIdx]);
      const b2Overrides: Record<number, Point> = {
        [rightDefJumpIdx]: { x: 0.14, y: 0.45 }, // Opponent RWB JUMPS onto our AWB(L)!
        [slideCbIdx]: { x: 0.21, y: 0.68 }, // Opponent RCB slides wide to cover RB channel!
      };
      b1Away = separateAwayFromHome(shiftAway(awayPress, 0, -0.01), b1Home);
      b2Away = separateAwayFromHome(shiftAway(awayPress, -0.055, -0.01, b2Overrides), b2Home);
      b3Away = separateAwayFromHome(shiftAway(awayPress, -0.05, 0.01, b2Overrides), b3Home);

      const wbZones: SpaceZoneOverlay[] = [
        { center: { x: 0.37, y: 0.69 }, rx: 0.10, ry: 0.085, label: '侧滑肋部裂口', tone: 'amber' },
        { center: { x: 0.87, y: 0.54 }, rx: 0.085, ry: 0.12, label: '弱侧边路真空', tone: 'emerald' },
      ];

      b1Frame = {
        id: 'b1',
        phase: 'buildup',
        phaseLabel: '① 破五后卫跳防',
        stepInPhase: 1,
        phaseTotalSteps: 3,
        liveShapeBadge: `P4 五后卫高压 · 3v3 锁后场`,
        restDefenceNote: '阿莫林/格拉斯纳式弹簧跳防启动',
        durationMs: dur(1700),
        commentary: `第 1 步（诱发翼卫跳防）：对手 ${opp.label} 前场三人 3v3 紧盯三中卫；我方 ${r[0]} 分球左中卫 ${r[1]}，引诱对方翼卫启动弹簧跳防`,
        subHint: `现代五后卫高位逼抢核心是「翼卫前扑 + 三中卫侧滑补边」，必须保双腰（DLP+DM）稳稳接应换边`,
        isOopPhase: false,
        homePos: b1Home,
        awayPos: b1Away,
        ball: b1Home[1],
        passArrow: { from: b1Home[0], to: b1Home[1] },
        runArrows: [{ from: b1Home[6], to: b2Home[6] }],
      };
      b2Frame = {
        id: 'b2',
        phase: 'buildup',
        phaseLabel: '① 破五后卫跳防',
        stepInPhase: 2,
        phaseTotalSteps: 3,
        liveShapeBadge: `翼卫跳防 + 三中卫集体侧滑`,
        restDefenceNote: '侧滑瞬间暴露肋部裂口与弱侧大空',
        durationMs: dur(1850),
        commentary: `第 2 步（捕捉侧滑漏洞）：对手右翼卫大步扑死 ${r[6]}，其右中卫被迫外扩侧滑补边——瞬间撕开中肋裂口与远端弱侧大空当！`,
        subHint: `红虚线 = 五后卫边翼卫跳防与中卫侧滑；我方 ${r[1]} 回敲 ${r[4]}，准备一脚大范围转移砸向弱侧！`,
        isOopPhase: false,
        homePos: b2Home,
        awayPos: b2Away,
        ball: b2Home[1],
        pressVectors: [
          { from: wbJumpOrig, to: b2Away[rightDefJumpIdx], label: '翼卫跳防' },
          { from: awayPress[slideCbIdx], to: b2Away[slideCbIdx], label: '中卫侧滑' },
        ],
        spaceZones: wbZones,
        runArrows: [{ from: b2Home[9], to: b3Home[9] }],
      };
      b3Frame = {
        id: 'b3',
        phase: 'buildup',
        phaseLabel: '① 破五后卫跳防',
        stepInPhase: 3,
        phaseTotalSteps: 3,
        liveShapeBadge: `回做 + 弱侧大换边破侧滑`,
        restDefenceNote: '五后卫来不及二次横移，弱侧形成 1v1',
        durationMs: dur(1850),
        commentary: `第 3 步（强弱侧换边破局）：${r[1]} ① 回敲中路 ${r[4]} → ② 顺足一脚大范围斜长传直接砸向右翼无人盯防的 ${r[9]}！`,
        subHint: `专治五后卫侧滑跳防：连续两脚横向转移让对方三中卫与翼卫疲于奔命，${r[10]} 同步斜刺中肋裂口`,
        isOopPhase: false,
        homePos: b3Home,
        awayPos: b3Away,
        ball: b3Home[9],
        passArrow: { from: b2Home[1], to: b3Home[4], stepBadge: '①' },
        secondaryArrows: [{ from: b3Home[4], to: b3Home[9], stepBadge: '②', curved: true }],
        spaceZones: wbZones,
        runArrows: [{ from: b3Home[10], to: { x: 0.42, y: 0.72 } }],
      };
    } else if (highPressScheme === 'wcb-jump') {
      // P5: Gasperini WCB Cross-Line Jumping onto dropping AP -> Third-Man into vacated CB hole!
      const wcbOrig = awayPress[leftCbJumpIdx];
      const b2Overrides: Record<number, Point> = {
        [leftCbJumpIdx]: { x: 0.65, y: 0.54 }, // Opponent Left CB JUMPS across halfway onto our AP!
      };
      b1Away = separateAwayFromHome(shiftAway(awayPress, 0, -0.02), b1Home);
      b2Away = separateAwayFromHome(shiftAway(awayPress, 0.02, -0.02, b2Overrides), b2Home);
      b3Away = separateAwayFromHome(shiftAway(awayPress, 0.02, -0.01, b2Overrides), b3Home);

      const b3HomeHole = b3Home.map((pt, i) =>
        i === 10 ? { x: 0.66, y: 0.74 } : pt
      );
      b3Home = separateTokens(b3HomeHole, 0.115, [0]);

      const wcbVoid: SpaceZoneOverlay[] = [
        { center: { x: 0.68, y: 0.74 }, rx: 0.12, ry: 0.10, label: 'SWCB 离位空门', tone: 'amber' },
      ];

      b1Frame = {
        id: 'b1',
        phase: 'buildup',
        phaseLabel: '① 破边中卫跳防',
        stepInPhase: 1,
        phaseTotalSteps: 3,
        liveShapeBadge: `P5 亚特兰大式 · 边中卫跨线盯人`,
        restDefenceNote: `${r[8]} 故意深撤中圈钓出对方边中卫`,
        durationMs: dur(1700),
        commentary: `第 1 步（设饵钓中卫）：面对加斯佩里尼式极致人盯人，右肋 ${r[8]} 故意回撤到中圈线要球，把对方左中卫钓离五后卫防线！`,
        subHint: `破边中卫跨线跳防的精髓不是背身硬扛，而是「故意把他带过中线，让队友直插他留下的禁区门洞」`,
        isOopPhase: false,
        homePos: b1Home,
        awayPos: b1Away,
        ball: b1Home[3],
        passArrow: { from: b1Home[0], to: b1Home[3] },
        runArrows: [{ from: b1Home[8], to: b2Home[8] }],
      };
      b2Frame = {
        id: 'b2',
        phase: 'buildup',
        phaseLabel: '① 破边中卫跳防',
        stepInPhase: 2,
        phaseTotalSteps: 3,
        liveShapeBadge: `边中卫跨线扑防 · 禁区右肋门洞大开`,
        restDefenceNote: `${r[10]} 准备反向冲刺打穿空门`,
        durationMs: dur(1850),
        commentary: `第 2 步（边中卫上钩）：${r[3]} 贴地直塞找回撤的 ${r[8]}，对方边中卫立刻跨过中线死贴上来——他身后的禁区右肋瞬间空门大开！`,
        subHint: `红虚线 = 对手 SWCB 跨线跳防轨迹；${r[8]} 绝不贪球转身，准备一脚做给正面朝前的 ${r[5]}（第三人）！`,
        isOopPhase: false,
        homePos: b2Home,
        awayPos: b2Away,
        ball: b2Home[8],
        passArrow: { from: b2Home[3], to: b2Home[8] },
        pressVectors: [{ from: wcbOrig, to: b2Away[leftCbJumpIdx], label: 'WCB 跨线跳防' }],
        spaceZones: wcbVoid,
        runArrows: [{ from: b2Home[10], to: b3Home[10] }],
      };
      b3Frame = {
        id: 'b3',
        phase: 'buildup',
        phaseLabel: '① 破边中卫跳防',
        stepInPhase: 3,
        phaseTotalSteps: 3,
        liveShapeBadge: `一脚弹回 + 直插 SWCB 空门`,
        restDefenceNote: '一击摧毁极致人盯人，单刀直插禁区',
        durationMs: dur(1900),
        commentary: `第 3 步（反杀空门）：${r[8]} ① 一脚背身弹回给 ${r[5]} → ② ${r[5]} 迎球送出手术刀直塞，${r[10]} 无人看防直插 SWCB 留下的门洞！`,
        subHint: `恩里克/阿隆索专治人盯人绝招：把对手盯人中卫带离防区，再由第三人直接打进其身后真空`,
        isOopPhase: false,
        homePos: b3Home,
        awayPos: b3Away,
        ball: b3Home[10],
        passArrow: { from: b2Home[8], to: b3Home[5], stepBadge: '①' },
        secondaryArrows: [{ from: b3Home[5], to: b3Home[10], stepBadge: '②' }],
        spaceZones: wcbVoid,
        runArrows: [{ from: b3Home[7], to: { x: 0.42, y: 0.78 } }],
      };
    } else {
      // P6: Inzaghi 5-3-2 / 3-5-2 Dual-Striker Cover Shadow + 3-Midfield Rotation -> Dual AWB Wide Switch!
      const st2Idx = findClosestAwayIdx(awayPress, 0.39, 0.38, [0, presserCenterIdx]);
      b1Away = separateAwayFromHome(shiftAway(awayPress, 0, -0.01), b1Home);
      b2Away = separateAwayFromHome(shiftAway(awayPress, -0.075, -0.01), b2Home);
      b3Away = separateAwayFromHome(shiftAway(awayPress, -0.06, 0.01), b3Home);

      const inzaghiShadows: CoverShadowOverlay[] = [
        { from: b1Away[st2Idx], toward: b1Home[4], length: 0.18, halfAngleDeg: 17, label: '双锋封腰' },
        { from: b1Away[presserCenterIdx], toward: b1Home[5], length: 0.18, halfAngleDeg: 17 },
      ];
      const weakSideZone: SpaceZoneOverlay[] = [
        { center: { x: 0.87, y: 0.56 }, rx: 0.09, ry: 0.13, label: '弱侧单翼卫 1v2', tone: 'emerald' },
      ];

      b1Frame = {
        id: 'b1',
        phase: 'buildup',
        phaseLabel: '① 破三中场轮转',
        stepInPhase: 1,
        phaseTotalSteps: 3,
        liveShapeBadge: `P6 小因扎吉式 · 双锋封腰 + 三中场挤压`,
        restDefenceNote: '中路极厚，绝不硬走中圈撞墙',
        durationMs: dur(1750),
        commentary: `第 1 步（识别中路陷阱）：对手 ${opp.label} 双前锋用影子卡死我方双后腰，三中场紧凑轮转等待围猎；${r[0]} 分球左中卫 ${r[1]} 启动横移调动`,
        subHint: `红扇区 = 双前锋影子封腰；系统已自动启用「双 AWB + 大幅拉开 + 两翼推进」扯散对方三中场！`,
        isOopPhase: false,
        homePos: b1Home,
        awayPos: b1Away,
        ball: b1Home[1],
        passArrow: { from: b1Home[0], to: b1Home[1] },
        coverShadows: inzaghiShadows,
      };
      b2Frame = {
        id: 'b2',
        phase: 'buildup',
        phaseLabel: '① 破三中场轮转',
        stepInPhase: 2,
        phaseTotalSteps: 3,
        liveShapeBadge: `向左吸引 · 拉扯三中场横移极限`,
        restDefenceNote: '弱侧单翼卫彻底孤立无援',
        durationMs: dur(1800),
        commentary: `第 2 步（调虎离山）：左中卫 ${r[1]} 与左翼卫 ${r[6]} 在左侧连续短传，把对手三中场整体拽向左侧边线——右侧出现整片草原！`,
        subHint: `三中场横移幅度越大，远端单翼卫的防守面积就越崩盘，准备经由 ${r[2]}/${r[4]} 迅速换边`,
        isOopPhase: false,
        homePos: b2Home,
        awayPos: b2Away,
        ball: b2Home[6],
        passArrow: { from: b2Home[1], to: b2Home[6] },
        spaceZones: weakSideZone,
        runArrows: [{ from: b2Home[9], to: b3Home[9] }],
      };
      b3Frame = {
        id: 'b3',
        phase: 'buildup',
        phaseLabel: '① 破三中场轮转',
        stepInPhase: 3,
        phaseTotalSteps: 3,
        liveShapeBadge: `跨场大转移 · 弱侧强吃单翼卫`,
        restDefenceNote: '三中场横移不及，右翼形成局部 2v1',
        durationMs: dur(1850),
        commentary: `第 3 步（精准大转移）：${r[6]} ① 回敲中路 ${r[4]} → ② 一脚大范围斜长传找到弱侧高速套上的 ${r[9]}，直接打爆单翼卫！`,
        subHint: `彻底绕开 5-3-2/3-5-2 拥挤中路，下一步进入「② 变阵推进」看两翼 2v1 渗透三区`,
        isOopPhase: false,
        homePos: b3Home,
        awayPos: b3Away,
        ball: b3Home[9],
        passArrow: { from: b2Home[6], to: b3Home[4], stepBadge: '①' },
        secondaryArrows: [{ from: b3Home[4], to: b3Home[9], stepBadge: '②', curved: true }],
        spaceZones: weakSideZone,
      };
    }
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
      subHint: `单章精研模式会持续循环当前章节，或点左下角切「全程连播」连贯观看 12 步全流程`,
      isOopPhase: true,
      homePos: d3Home,
      awayPos: d3Away,
      ball: trapBall,
      pressTarget: trapBall,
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
    // Full uninterrupted attacking progression: ① Build-up -> ② Morph Progression -> ③ Final-Third Goal (frames 0..8)
    let endIdx = frames.length - 1;
    for (let i = 0; i < frames.length; i++) {
      if (frames[i].isOopPhase) {
        endIdx = Math.max(0, i - 1);
        break;
      }
    }
    return { startIdx: 0, endIdx };
  }
  return { startIdx: 0, endIdx: frames.length - 1 };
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
