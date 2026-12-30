import { OPPONENT_FORMATIONS } from '../data/opponents';
import type {
  OpponentFormationId,
  Point,
  SimFrame,
  SimPhaseId,
  TacticConfig,
} from '../types/fm26';
import { clamp01, easeInOutCubic, lerpPoint } from './pitchCoords';

export const SIM_PHASES: { id: SimPhaseId; label: string; short: string }[] = [
  { id: 'buildup', label: '① 后场 3-2 破逼抢出球', short: '① 后场出球' },
  { id: 'progression', label: '② 翼卫狂压 & 双10肋部推进', short: '② 翼卫推进' },
  { id: 'finishing', label: '③ 五走廊禁区渗透终结', short: '③ 禁区终结' },
  { id: 'oop-transition', label: '④ 丢球 → 无球五后卫落位', short: '④ 无球落位' },
];

/**
 * Applies live Mentality, Attacking Width, Supporting Runs & FM26 Role Movement Vectors
 * so every role & TI change visibly transforms the 2D pitch shape!
 */
export function getAdjustedHomeIpPositions(tactic: TacticConfig): Point[] {
  const { attackingWidth, supportingRuns } = tactic.instructions.inPossession;
  const widthScale = 1 + (attackingWidth - 3) * 0.075;
  const mentalityShift = (tactic.mentality - 4) * 0.02;

  return tactic.slots.map((slot) => {
    let cx = 0.5 + (slot.ipPos.x - 0.5) * widthScale;
    let cy = slot.ipPos.y + (slot.ipPosGroup === 'GK' ? mentalityShift * 0.3 : mentalityShift);

    // Authentic FM26 IP Role Movement Modifiers
    const r = slot.ipRole;
    if (r === 'BGK') cy += 0.025;
    else if (r === 'NGK') cy -= 0.015;
    else if (r === 'OCB') {
      cy += 0.065;
      cx += slot.ipPos.x < 0.5 ? -0.04 : 0.04;
    } else if (r === 'ACB') {
      cy += 0.095;
    } else if (r === 'WCB') {
      cx += slot.ipPos.x < 0.5 ? -0.025 : 0.025;
    } else if (r === 'AWB') {
      cy += 0.035;
      cx = slot.ipPos.x < 0.5 ? Math.min(cx, 0.11) : Math.max(cx, 0.89);
    } else if (r === 'IWB' || r === 'PWB') {
      cx = slot.ipPos.x < 0.5 ? cx + 0.16 : cx - 0.16;
      cy -= 0.015;
    } else if (r === 'IFB') {
      cx = slot.ipPos.x < 0.5 ? cx + 0.11 : cx - 0.11;
      cy -= 0.12;
    } else if (r === 'HB') {
      cy -= 0.095;
    } else if (r === 'BBM') {
      cy += 0.03;
    } else if (r === 'BBP') {
      cy += 0.025;
    } else if (r === 'SS') {
      cy += 0.025;
    } else if (r === 'CHM') {
      cx += slot.ipPos.x < 0.5 ? -0.035 : 0.035;
      cy += 0.02;
    } else if (r === 'DLF') {
      cy -= 0.02;
    } else if (r === 'F9') {
      cy -= 0.05;
    } else if (r === 'P' || r === 'CHF' || r === 'TF') {
      cy += 0.025;
    }

    if (supportingRuns.startsWith('overlap') && (slot.ipPosGroup === 'WB' || slot.ipRole === 'OCB')) {
      cy += 0.025;
    }
    if (supportingRuns.startsWith('underlap') && slot.ipPosGroup === 'AMC') {
      cy += 0.02;
    }

    return {
      x: clamp01(cx, 0.06, 0.94),
      y: clamp01(cy, 0.045, 0.87),
    };
  });
}

export function getAdjustedHomeOopPositions(tactic: TacticConfig): Point[] {
  const { defensiveLine, lineOfEngagement, defensiveLineBehaviour } =
    tactic.instructions.outOfPossession;
  const defShift = (defensiveLine - 3) * 0.042;
  const engShift = lineOfEngagement === 'high' ? 0.055 : lineOfEngagement === 'low' ? -0.06 : 0;
  const behShift =
    defensiveLineBehaviour === 'step-up' ? 0.02 : defensiveLineBehaviour === 'drop-off' ? -0.025 : 0;

  return tactic.slots.map((slot) => {
    let cx = slot.oopPos.x;
    let dy = 0;

    if (slot.oopPosGroup === 'GK') {
      dy = defShift * 0.35 + (slot.oopRole === 'SK' ? 0.025 : slot.oopRole === 'LGK' ? -0.02 : 0);
    } else if (slot.oopPosGroup === 'DC' || slot.oopPosGroup === 'FB' || slot.oopPosGroup === 'WB') {
      dy = defShift + behShift;
      if (slot.oopRole === 'SCB' || slot.oopRole === 'SWCB' || slot.oopRole === 'PFB' || slot.oopRole === 'PWB') {
        dy += 0.035;
      } else if (
        slot.oopRole === 'CCB' ||
        slot.oopRole === 'CWCB' ||
        slot.oopRole === 'HFB' ||
        slot.oopRole === 'HWB'
      ) {
        dy -= 0.022;
      }
    } else if (slot.oopPosGroup === 'DM') {
      dy = (defShift + engShift) * 0.5;
      if (slot.oopRole === 'DDM') dy -= 0.08;
      else if (slot.oopRole === 'PDM') dy += 0.035;
      else if (slot.oopRole === 'SDM') dy -= 0.02;
    } else {
      dy = engShift;
      if (
        slot.oopRole === 'TW' ||
        slot.oopRole === 'TWM' ||
        slot.oopRole === 'TAM' ||
        slot.oopRole === 'TCF'
      ) {
        dy -= 0.055;
      } else if (
        slot.oopRole === 'COCF' ||
        slot.oopRole === 'SOCF' ||
        slot.oopRole === 'COAM' ||
        slot.oopRole === 'SOAM' ||
        slot.oopRole === 'IOW' ||
        slot.oopRole === 'WOW' ||
        slot.oopRole === 'WOWM'
      ) {
        dy += 0.065;
      }
    }

    if (slot.oopRole === 'WCDM' || slot.oopRole === 'WCM') {
      cx += slot.oopPos.x < 0.5 ? -0.03 : 0.03;
    }

    return {
      x: clamp01(cx, 0.07, 0.93),
      y: clamp01(slot.oopPos.y + dy, 0.045, 0.84),
    };
  });
}

function shiftPositions(
  pts: Point[],
  dx: number,
  dy: number,
  perIndex?: Record<number, { dx?: number; dy?: number; x?: number; y?: number }>
): Point[] {
  return pts.map((p, i) => {
    const ov = perIndex?.[i];
    const nx = ov?.x !== undefined ? ov.x : p.x + dx + (ov?.dx ?? 0);
    const ny = ov?.y !== undefined ? ov.y : p.y + dy + (ov?.dy ?? 0);
    return { x: clamp01(nx, 0.05, 0.95), y: clamp01(ny, 0.04, 0.96) };
  });
}

/**
 * Generates an 11-frame choreographed 2D match simulation sequence showcasing
 * Preston's Wing-Back 3-2-4-1 in possession and Back-5 OOP morphing.
 */
export function buildSimulationFrames(
  tactic: TacticConfig,
  opponentId: OpponentFormationId
): SimFrame[] {
  const opp = OPPONENT_FORMATIONS[opponentId];
  const ipBase = getAdjustedHomeIpPositions(tactic);
  const oopBase = getAdjustedHomeOopPositions(tactic);

  const awayBase = opp.players.map((p) => p.basePos);
  const awayPress = opp.players.map((p) => p.pressPos);
  const awayDefend = opp.players.map((p) => p.defendPos);

  const tempoFactor = 1.24 - tactic.instructions.inPossession.tempo * 0.08;
  const dur = (ms: number) => Math.round(ms * tempoFactor);

  const isDirectCounter =
    tactic.id === 'pne-counter' || tactic.instructions.inPossession.passingDirectness >= 4;
  const isWideSwitchOpp =
    opponentId === '3-5-2' ||
    opponentId === '5-3-2' ||
    tactic.instructions.inPossession.progressThrough === 'flanks';

  const rGk = tactic.slots[0].ipRole;
  const rLcb = tactic.slots[1].ipRole;
  const rCcb = tactic.slots[2].ipRole;
  const rRcb = tactic.slots[3].ipRole;
  const rLdm = tactic.slots[4].ipRole;
  const rRdm = tactic.slots[5].ipRole;
  const rLwb = tactic.slots[6].ipRole;
  const rLam = tactic.slots[7].ipRole;
  const rRam = tactic.slots[8].ipRole;
  const rRwb = tactic.slots[9].ipRole;
  const rSt = tactic.slots[10].ipRole;

  const oopLwb = tactic.slots[6].oopRole;
  const oopLdm = tactic.slots[4].oopRole;
  const oopSt = tactic.slots[10].oopRole;

  // ===================== PHASE 1: BUILD-UP (Wing-Backs start mid-low, push up!) =====================
  const f1Home = shiftPositions(ipBase, 0, -0.05, {
    0: { x: 0.5, y: 0.08 },
    1: { x: 0.23, y: 0.175 },
    2: { x: 0.5, y: 0.155 },
    3: { x: 0.77, y: 0.175 },
    4: { x: 0.37, y: 0.30 },
    5: { x: 0.63, y: 0.30 },
    6: { x: 0.11, y: 0.38 }, // Wing-Back starts deeper in build-up!
    9: { x: 0.89, y: 0.37 },
  });
  const f1Away = shiftPositions(awayPress, 0, -0.02);

  const f2Home = shiftPositions(ipBase, -0.02, -0.02, {
    0: { x: 0.46, y: 0.085 },
    1: { x: 0.20, y: 0.23 },
    2: { x: 0.48, y: 0.175 },
    3: { x: 0.76, y: 0.21 },
    4: { x: 0.35, y: 0.34 },
    5: { x: 0.62, y: 0.34 },
    6: { x: 0.09, y: 0.49 }, // LWB (AWB) surges up the touchline!
    7: { x: 0.33, y: 0.54 },
    9: { x: 0.90, y: 0.47 },
  });
  const f2Away = shiftPositions(awayPress, -0.05, -0.03);

  const f3Home = shiftPositions(ipBase, 0, 0.03, {
    1: { x: 0.22, y: 0.28 },
    2: { x: 0.49, y: 0.23 },
    3: { x: 0.77, y: 0.27 },
    4: { x: 0.38, y: 0.39 },
    5: { x: 0.63, y: rRdm === 'BBM' || rRdm === 'BBP' ? 0.46 : 0.39 },
    6: { x: 0.09, y: 0.59 }, // Full Wing-Back 3-2-4-1 shape achieved!
    7: { x: 0.35, y: 0.60 },
    8: { x: 0.65, y: 0.58 },
    9: { x: 0.91, y: 0.57 },
    10: { x: 0.51, y: rSt === 'DLF' || rSt === 'F9' ? 0.67 : 0.73 },
  });
  const f3Away = shiftPositions(awayBase, -0.03, -0.06);

  // ===================== PHASE 2: PROGRESSION (5-Channel Occupation) =====================
  const f4Home = shiftPositions(ipBase, 0.01, 0.09, {
    1: { x: 0.25, y: 0.36 },
    2: { x: 0.50, y: 0.32 },
    3: { x: 0.77, y: 0.37 },
    4: { x: 0.39, y: 0.47 },
    5: { x: 0.64, y: rRdm === 'BBM' || rRdm === 'BBP' ? 0.57 : 0.47 },
    6: { x: 0.09, y: 0.68 },
    7: { x: 0.35, y: rLam === 'SS' ? 0.71 : 0.64 },
    8: { x: 0.65, y: 0.64 },
    9: { x: 0.91, y: 0.66 },
    10: { x: 0.50, y: rSt === 'DLF' || rSt === 'F9' ? 0.71 : 0.80 },
  });
  const f4Away = shiftPositions(awayBase, -0.03, 0.02);

  const f5Home = isWideSwitchOpp
    ? shiftPositions(ipBase, 0.04, 0.14, {
        1: { x: 0.27, y: 0.43 },
        2: { x: 0.52, y: 0.39 },
        3: { x: 0.82, y: rRcb === 'OCB' ? 0.56 : 0.46 },
        4: { x: 0.42, y: 0.52 },
        5: { x: 0.65, y: rRdm === 'BBM' || rRdm === 'BBP' ? 0.64 : 0.53 },
        6: { x: 0.10, y: 0.74 },
        7: { x: 0.38, y: 0.77 },
        8: { x: 0.66, y: 0.71 },
        9: { x: 0.91, y: 0.77 },
        10: { x: 0.52, y: 0.83 },
      })
    : shiftPositions(ipBase, -0.02, 0.14, {
        1: { x: 0.23, y: 0.44 },
        2: { x: 0.49, y: 0.40 },
        3: { x: 0.75, y: 0.43 },
        4: { x: 0.39, y: 0.52 },
        5: { x: 0.62, y: rRdm === 'BBM' || rRdm === 'BBP' ? 0.63 : 0.53 },
        6: { x: 0.09, y: 0.76 },
        7: { x: 0.39, y: rLam === 'SS' ? 0.81 : 0.73 },
        8: { x: 0.64, y: 0.71 },
        9: { x: 0.90, y: 0.74 },
        10: { x: 0.49, y: rSt === 'DLF' ? 0.75 : 0.85 },
      });
  const f5Away = shiftPositions(awayDefend, isWideSwitchOpp ? 0.04 : -0.04, -0.03);

  const f6Home = isWideSwitchOpp
    ? shiftPositions(f5Home, 0.02, 0.04, {
        3: { x: 0.86, y: rRcb === 'OCB' ? 0.68 : 0.54 },
        7: { x: 0.42, y: 0.87 },
        8: { x: 0.64, y: 0.80 },
        9: { x: 0.89, y: 0.86 },
        10: { x: 0.51, y: 0.89 },
      })
    : shiftPositions(f5Home, -0.01, 0.04, {
        6: { x: 0.12, y: 0.86 },
        7: { x: 0.42, y: 0.88 }, // SS darts past DLF into penalty spot!
        8: { x: 0.62, y: 0.78 },
        9: { x: 0.82, y: 0.83 },
        10: { x: 0.52, y: rSt === 'DLF' ? 0.79 : 0.90 },
      });
  const f6Away = shiftPositions(awayDefend, isWideSwitchOpp ? 0.06 : -0.06, 0.02);

  // ===================== PHASE 3: FINISHING (Generous non-overlapping spacing!) =====================
  const f7Home = isWideSwitchOpp
    ? shiftPositions(f6Home, 0, 0.02, {
        9: { x: 0.88, y: 0.89 },
        7: { x: 0.37, y: 0.90 },
        8: { x: 0.65, y: 0.83 },
        10: { x: 0.52, y: 0.88 },
        6: { x: 0.18, y: 0.84 },
      })
    : shiftPositions(f6Home, 0, 0.02, {
        6: { x: 0.13, y: 0.89 },
        7: { x: 0.43, y: 0.91 }, // SS darts clearly to left-center of box
        8: { x: 0.67, y: 0.82 }, // AP stays spaciously on right-edge of D (zero overlap with DLF!)
        10: { x: 0.51, y: rSt === 'DLF' ? 0.78 : 0.90 }, // DLF holds cleanly top of D
        9: { x: 0.86, y: 0.84 },
      });
  const f7Away = shiftPositions(awayDefend, isWideSwitchOpp ? 0.05 : -0.05, 0.03);

  const finisherIdx = rLam === 'SS' && !isWideSwitchOpp ? 7 : isWideSwitchOpp ? 8 : 10;
  const shotFrom = f7Home[finisherIdx];
  const shotTarget: Point = isWideSwitchOpp ? { x: 0.46, y: 0.99 } : { x: 0.54, y: 0.99 };

  const f8Home = shiftPositions(f7Home, 0, 0.01, {
    [finisherIdx]: { x: shotFrom.x, y: clamp01(shotFrom.y + 0.012) },
  });
  const f8Away = shiftPositions(f7Away, 0, 0.01, {
    0: { x: isWideSwitchOpp ? 0.52 : 0.48, y: 0.96 },
  });

  // ===================== PHASE 4: DEFENSIVE TRANSITION -> OOP BACK-5 MORPH =====================
  const oopMidBall: Point = { x: 0.69, y: 0.53 };
  const f9Home = oopBase.map((oop, i) => lerpPoint(ipBase[i], oop, 0.65));
  const f9Away = shiftPositions(awayBase, 0.04, -0.14);

  const f10Home = shiftPositions(oopBase, 0.055, 0.02);
  const f10Away = shiftPositions(awayBase, 0.07, -0.22);

  const trapBall: Point = { x: 0.85, y: 0.42 };
  const f11Home = shiftPositions(oopBase, 0.085, 0.025, {
    9: { x: clamp01(oopBase[9].x + 0.03), y: clamp01(oopBase[9].y + 0.07) },
    5: { x: clamp01(oopBase[5].x + 0.07), y: clamp01(oopBase[5].y + 0.04) },
  });
  const f11Away = shiftPositions(awayBase, 0.09, -0.26);

  const buildupOppNote: Record<OpponentFormationId, string> = {
    '4-2-3-1': `对手 4-2-3-1 前腰顶防我方双后腰，左路 ${rLcb} 持球从容推进，左翼卫 ${rLwb} 同步沿边线前提`,
    '4-3-3': `对手 4-3-3 三叉戟盯死三中卫，门将 ${rGk} 充当第 4 出球点与 ${rLdm} 组成 4v3 破解高位紧逼`,
    '4-4-2': `三中卫天然 3v2 稳吃双前锋逼抢，${rCcb} 吸引压迫分球 ${rLcb}，双翼卫直接越过对手边前卫线`,
    '3-5-2': `三中卫拉宽破双锋围抢，${rLdm} 接球调度准备大范围斜传找弱侧翼卫 ${rRwb}`,
    '5-3-2': `对手 5-3-2 收缩退守，三中卫直接压过半场，双翼卫 ${rLwb}/${rRwb} 化身纯边锋拉开铁桶`,
  };

  const progOppNote: Record<OpponentFormationId, string> = {
    '4-2-3-1': `双 10 号（${rLam}+${rRam}）锁死对手双后腰！${rLwb}/${rRwb} 翼卫压满边线彻底撕开肋部`,
    '4-3-3': `双 10 号夹击对手唯一单后腰，制造 4v3 中路绝对人数优势`,
    '4-4-2': `中路魔方 4v2 打穿平行双中场，双翼卫牵制对手边前卫不敢内收`,
    '3-5-2': `先在左侧短传诱出对方翼卫，再由 ${rLdm} 斜长传打弱侧翼卫 ${rRwb} 1v1 爆点！`,
    '5-3-2': `大幅拉开站位扯散五后卫，${rRcb} 前插与翼卫 ${rRwb} 形成边路 2v1 强行撬开铁桶`,
  };

  const oopStyleDesc =
    tactic.instructions.outOfPossession.defensiveTransition === 'counter-press'
      ? `防守转换「立刻反抢」：双翼卫原位落回五后卫（${oopLwb}），全队就地压缩成 ${tactic.oopFormationName}`
      : `防守转换「重整阵型」：双翼卫快速深撤落位 ${tactic.oopFormationName}，${oopLdm} 锁死弧顶，${oopSt} 随时待命反击`;

  return [
    {
      id: 'f-buildup-1',
      phase: 'buildup',
      phaseLabel: '① 后场 3-2 破逼抢出球',
      durationMs: dur(1350),
      commentary: `${rGk} 短传交给中路 ${rCcb}，三中卫与双后腰组成 3-2 出球底座，双翼卫（${rLwb}/${rRwb}）启动前压`,
      subHint: buildupOppNote[opponentId],
      isOopPhase: false,
      homePos: f1Home,
      awayPos: f1Away,
      ball: f1Home[2],
      passArrow: { from: f1Home[0], to: f1Home[2] },
      runArrows: [
        { from: f1Home[6], to: f2Home[6] },
        { from: f1Home[9], to: f2Home[9] },
      ],
      highlightBoxIndices: [1, 2, 3, 4, 5],
    },
    {
      id: 'f-buildup-2',
      phase: 'buildup',
      phaseLabel: '① 后场 3-2 破逼抢出球',
      durationMs: dur(1350),
      commentary: `${rCcb} 分球左中卫 ${rLcb} 吸引对方前锋上抢，左翼卫 ${rLwb} 已冲至中线拉开极致边路宽度`,
      subHint: buildupOppNote[opponentId],
      isOopPhase: false,
      homePos: f2Home,
      awayPos: f2Away,
      ball: f2Home[1],
      passArrow: { from: f2Home[2], to: f2Home[1] },
      runArrows: [
        { from: f2Home[6], to: f3Home[6] },
        { from: f2Home[4], to: f3Home[4] },
      ],
      highlightBoxIndices: [1, 2, 3, 4, 5],
    },
    {
      id: 'f-buildup-3',
      phase: 'buildup',
      phaseLabel: '① 后场 3-2 破逼抢出球',
      durationMs: dur(1450),
      commentary: `${rLcb} 穿透第一道逼抢直传节拍器 ${rLdm}！双翼卫从后腰线狂压上与双 10 号形成 5 走廊攻击`,
      subHint: isDirectCounter
        ? `快速纵深模式：${rLdm} 抬头准备一脚直传打穿对手高位防线！`
        : `后场 3+2 稳健出球完成，中路 4 人魔方区全面接管比赛节奏`,
      isOopPhase: false,
      homePos: f3Home,
      awayPos: f3Away,
      ball: f3Home[4],
      passArrow: { from: f2Home[1], to: f3Home[4] },
      highlightBoxIndices: [4, 5, 7, 8],
    },

    {
      id: 'f-prog-1',
      phase: 'progression',
      phaseLabel: '② 翼卫狂压 & 双10肋部推进',
      durationMs: dur(1450),
      commentary: isDirectCounter
        ? `${rLdm} 不粘球斜长传找肋部高速前插的 ${rRam}，抓对手攻防转换瞬间！`
        : `${rLdm} 传给 ${rRdm} 调动对手中场横移，为前场双 10 号（${rLam}/${rRam}）扯出贴地直塞通道`,
      subHint: progOppNote[opponentId],
      isOopPhase: false,
      homePos: f4Home,
      awayPos: f4Away,
      ball: isDirectCounter ? f4Home[8] : f4Home[5],
      passArrow: {
        from: f4Home[4],
        to: isDirectCounter ? f4Home[8] : f4Home[5],
        curved: isDirectCounter,
      },
      runArrows: [{ from: f4Home[6], to: f5Home[6] }],
      highlightBoxIndices: [4, 5, 7, 8],
    },
    {
      id: 'f-prog-2',
      phase: 'progression',
      phaseLabel: '② 翼卫狂压 & 双10肋部推进',
      durationMs: dur(1550),
      commentary: isWideSwitchOpp
        ? `${rRdm} 送出精准斜长传找到弱侧右翼卫 ${rRwb}，${rRcb} 同步前压支援形成边路 2v1！`
        : `${rRdm} 贴地直塞找到右肋核心 ${rRam}，中锋 ${rSt} 主动回撤吸引中卫，左肋 ${rLam} 伺机前插！`,
      subHint: progOppNote[opponentId],
      isOopPhase: false,
      homePos: f5Home,
      awayPos: f5Away,
      ball: isWideSwitchOpp ? f5Home[9] : f5Home[8],
      passArrow: {
        from: f5Home[5],
        to: isWideSwitchOpp ? f5Home[9] : f5Home[8],
        curved: isWideSwitchOpp,
      },
      runArrows: isWideSwitchOpp
        ? [
            { from: f5Home[3], to: f6Home[3] },
            { from: f5Home[7], to: f6Home[7] },
          ]
        : [
            { from: f5Home[6], to: f6Home[6] },
            { from: f5Home[7], to: f6Home[7] },
          ],
      highlightBoxIndices: [4, 5, 7, 8],
    },
    {
      id: 'f-prog-3',
      phase: 'progression',
      phaseLabel: '② 翼卫狂压 & 双10肋部推进',
      durationMs: dur(1400),
      commentary: isWideSwitchOpp
        ? `右翼卫 ${rRwb} 沿边线突入底线吸引双人包夹，${rLam} 与 ${rSt} 抢占禁区双点！`
        : `${rRam} 斜传分到左路底线，左靠前翼卫 ${rLwb} 无人盯防高速套上准备低平球倒三角！`,
      subHint: `五走廊完美占领：3-4-2-1 翼卫狂压拉满边线 + 双 10 号一发牌一穿插 + 中锋牵制`,
      isOopPhase: false,
      homePos: f6Home,
      awayPos: f6Away,
      ball: isWideSwitchOpp ? f6Home[9] : f6Home[6],
      passArrow: {
        from: isWideSwitchOpp ? f5Home[9] : f5Home[8],
        to: isWideSwitchOpp ? f6Home[9] : f6Home[6],
      },
      runArrows: [
        { from: f6Home[7], to: f7Home[7] },
        { from: f6Home[10], to: f7Home[10] },
      ],
    },

    {
      id: 'f-finish-1',
      phase: 'finishing',
      phaseLabel: '③ 五走廊禁区渗透终结',
      durationMs: dur(1350),
      commentary: isWideSwitchOpp
        ? `右翼卫 ${rRwb} 低平球倒三角回敲点球点，前插的 ${rRam} 迎球怒射！`
        : `左翼卫 ${rLwb} 低平球扫向门前，趁 ${rSt} 带走中卫的真空，${tactic.slots[finisherIdx].ipRole} 抢点推射！`,
      subHint: `后场三中卫 + ${rLdm} 稳守 3+1/3+2 剩余防线，随时化解对手解围反击`,
      isOopPhase: false,
      homePos: f7Home,
      awayPos: f7Away,
      ball: shotFrom,
      passArrow: {
        from: isWideSwitchOpp ? f7Home[9] : f7Home[6],
        to: shotFrom,
      },
    },
    {
      id: 'f-finish-2',
      phase: 'finishing',
      phaseLabel: '③ 五走廊禁区渗透终结',
      durationMs: dur(1550),
      commentary: `洞穿远角！完整呈现普雷斯顿 3-4-2-1 从后场 3-2 出球到五走廊合围的美丽足球`,
      subHint: `接下来演示：失球瞬间双翼卫如何原位回撤，11 人零错位变为无球 ${tactic.oopFormationName}`,
      isOopPhase: false,
      homePos: f8Home,
      awayPos: f8Away,
      ball: shotTarget,
      passArrow: { from: shotFrom, to: shotTarget },
      isShot: true,
    },

    {
      id: 'f-oop-1',
      phase: 'oop-transition',
      phaseLabel: '④ 丢球 → 无球五后卫落位',
      durationMs: dur(1650),
      commentary: `丢球转换瞬间！11 人自动切换为 FM26 无球角色，双翼卫原位深撤变五后卫 ${tactic.oopFormationName}`,
      subHint: oopStyleDesc,
      isOopPhase: true,
      homePos: f9Home,
      awayPos: f9Away,
      ball: oopMidBall,
      pressTarget: oopMidBall,
    },
    {
      id: 'f-oop-2',
      phase: 'oop-transition',
      phaseLabel: '④ 丢球 → 无球五后卫落位',
      durationMs: dur(1650),
      commentary: `${tactic.oopFormationName} 防线成型！后场 5 人零缺口，${oopLdm} 封死中路直塞，全队向有球侧紧缩`,
      subHint:
        tactic.instructions.outOfPossession.pressingTrap === 'outside'
          ? `压迫陷阱「逼走边路」生效：封锁中路迫使对手把球导向边线围抢区`
          : `维持紧凑防线间距与站位纪律，静待断球反击时机`,
      isOopPhase: true,
      homePos: f10Home,
      awayPos: f10Away,
      ball: { x: 0.78, y: 0.46 },
      passArrow: { from: oopMidBall, to: { x: 0.78, y: 0.46 }, dashed: true },
      pressTarget: { x: 0.78, y: 0.46 },
    },
    {
      id: 'f-oop-3',
      phase: 'oop-transition',
      phaseLabel: '④ 丢球 → 无球五后卫落位',
      durationMs: dur(1800),
      commentary: `边路压迫陷阱成功关门！右路 ${tactic.slots[9].oopRole} 上抢夺回球权，前场 ${oopSt} 即刻发动反击`,
      subHint: `FM26 双阶段精髓：有球 3-4-2-1 翼卫狂压传控，无球原位回撤铁壁 ${tactic.oopFormationName}`,
      isOopPhase: true,
      homePos: f11Home,
      awayPos: f11Away,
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

export function sampleSimulationAt(frames: SimFrame[], elapsedMs: number): InterpolatedState {
  const totalMs = frames.reduce((s, f) => s + f.durationMs, 0) || 1;
  const wrapped = ((elapsedMs % totalMs) + totalMs) % totalMs;

  let acc = 0;
  let idx = 0;
  for (let i = 0; i < frames.length; i++) {
    if (wrapped < acc + frames[i].durationMs || i === frames.length - 1) {
      idx = i;
      break;
    }
    acc += frames[i].durationMs;
  }

  const cur = frames[idx];
  const prev = frames[idx === 0 ? 0 : idx - 1];
  const rawT = Math.min(1, Math.max(0, (wrapped - acc) / Math.max(1, cur.durationMs)));
  const moveT = easeInOutCubic(Math.min(1, rawT / 0.72));

  const isFreshOopStart = cur.phase === 'oop-transition' && prev.phase !== 'oop-transition';
  const homePos = cur.homePos.map((p, i) => lerpPoint(prev.homePos[i], p, idx === 0 ? 1 : moveT));
  const awayPos = cur.awayPos.map((p, i) => lerpPoint(prev.awayPos[i], p, idx === 0 ? 1 : moveT));
  const ball = isFreshOopStart ? cur.ball : lerpPoint(prev.ball, cur.ball, idx === 0 ? 1 : moveT);

  return {
    frameIndex: idx,
    frame: cur,
    homePos,
    awayPos,
    ball,
    isOopPhase: cur.isOopPhase,
    progress01: wrapped / totalMs,
  };
}

export function getPhaseStartMs(frames: SimFrame[], phase: SimPhaseId): number {
  let acc = 0;
  for (const f of frames) {
    if (f.phase === phase) return acc;
    acc += f.durationMs;
  }
  return 0;
}

export function getTotalDurationMs(frames: SimFrame[]): number {
  return frames.reduce((s, f) => s + f.durationMs, 0);
}
