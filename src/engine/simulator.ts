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
  { id: 'progression', label: '② 魔方中场与肋部推进', short: '② 中场推进' },
  { id: 'finishing', label: '③ 禁区渗透终结', short: '③ 禁区终结' },
  { id: 'oop-transition', label: '④ 丢球 → 无球 OOP 落位', short: '④ 无球防守' },
];

/**
 * Applies live Mentality, Width, Defensive Line & Engagement Line adjustments
 * to a base normalized home position array so instruction edits visibly alter the 2D pitch.
 */
export function getAdjustedHomeIpPositions(tactic: TacticConfig): Point[] {
  const { width, overlapWings } = tactic.instructions.inPossession;
  const widthScale = 1 + (width - 3) * 0.08;
  const mentalityShift = (tactic.mentality - 4) * 0.022;

  return tactic.slots.map((slot) => {
    const cx = 0.5 + (slot.ipPos.x - 0.5) * widthScale;
    let cy = slot.ipPos.y + (slot.group === 'GK' ? mentalityShift * 0.35 : mentalityShift);
    if (overlapWings && slot.group === 'WCB') {
      cy += 0.045;
    }
    return {
      x: clamp01(cx, 0.06, 0.94),
      y: clamp01(cy, 0.045, 0.88),
    };
  });
}

export function getAdjustedHomeOopPositions(tactic: TacticConfig): Point[] {
  const { defensiveLine, lineOfEngagement } = tactic.instructions.outOfPossession;
  const defShift = (defensiveLine - 2) * 0.045;
  const engShift = (lineOfEngagement - 2) * 0.055;

  return tactic.slots.map((slot) => {
    let dy = 0;
    if (slot.group === 'GK') dy = defShift * 0.3;
    else if (slot.group === 'CB' || slot.group === 'WCB') dy = defShift;
    else if (slot.group === 'DM') dy = (defShift + engShift) * 0.5;
    else dy = engShift;

    return {
      x: clamp01(slot.oopPos.x, 0.07, 0.93),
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
 * Generates a full 12-frame choreographed 2D match simulation sequence tailored to
 * the CURRENT Preston tactic (roles + instructions + mentality) AND opponent formation.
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

  const tempoFactor = 1.24 - tactic.instructions.inPossession.tempo * 0.08; // 1.16 (slow) -> 0.84 (fast)
  const dur = (ms: number) => Math.round(ms * tempoFactor);

  const isDirectCounter =
    tactic.id === 'pne-counter' || tactic.instructions.inPossession.passingDirectness >= 4;
  const isWideSwitchOpp = opponentId === '3-5-2' || opponentId === '5-3-2';

  const rGk = tactic.slots[0].ipRole;
  const rLcb = tactic.slots[1].ipRole;
  const rCcb = tactic.slots[2].ipRole;
  const rRcb = tactic.slots[3].ipRole;
  const rLdm = tactic.slots[4].ipRole;
  const rRdm = tactic.slots[5].ipRole;
  const rLw = tactic.slots[6].ipRole;
  const rLam = tactic.slots[7].ipRole;
  const rRam = tactic.slots[8].ipRole;
  const rRw = tactic.slots[9].ipRole;
  const rSt = tactic.slots[10].ipRole;

  const oopSt = tactic.slots[10].oopRole;
  const oopLdm = tactic.slots[4].oopRole;
  const oopLw = tactic.slots[6].oopRole;

  // ===================== PHASE 1: BUILD-UP =====================
  const f1Home = shiftPositions(ipBase, 0, -0.05, {
    0: { x: 0.5, y: 0.075 },
    1: { x: 0.21, y: 0.17 },
    2: { x: 0.5, y: 0.155 },
    3: { x: 0.79, y: 0.17 },
    4: { x: 0.36, y: 0.30 },
    5: { x: 0.64, y: 0.30 },
  });
  const f1Away = shiftPositions(awayPress, 0, -0.02);

  const f2Home = shiftPositions(ipBase, -0.02, -0.02, {
    0: { x: 0.46, y: 0.08 },
    1: { x: 0.18, y: 0.22 },
    2: { x: 0.47, y: 0.17 },
    3: { x: 0.76, y: 0.20 },
    4: { x: 0.34, y: 0.34 },
    5: { x: 0.61, y: 0.33 },
    6: { x: 0.10, y: 0.54 },
    7: { x: 0.33, y: 0.51 },
  });
  const f2Away = shiftPositions(awayPress, -0.05, -0.03);

  const f3Home = shiftPositions(ipBase, 0, 0.03, {
    1: { x: 0.20, y: 0.28 },
    2: { x: 0.49, y: 0.23 },
    3: { x: 0.77, y: 0.27 },
    4: { x: 0.37, y: 0.39 },
    5: { x: 0.63, y: 0.39 },
    7: { x: 0.34, y: 0.56 },
    8: { x: 0.66, y: 0.56 },
    10: { x: 0.52, y: 0.71 },
  });
  const f3Away = shiftPositions(awayBase, -0.03, -0.06);

  // ===================== PHASE 2: PROGRESSION =====================
  const f4Home = shiftPositions(ipBase, 0.01, 0.09, {
    1: { x: 0.24, y: 0.36 },
    2: { x: 0.50, y: 0.32 },
    3: { x: 0.78, y: 0.37 },
    4: { x: 0.38, y: 0.47 },
    5: { x: 0.63, y: 0.48 },
    6: { x: 0.10, y: 0.64 },
    7: { x: 0.34, y: 0.63 },
    8: { x: 0.66, y: 0.64 },
    9: { x: 0.90, y: 0.65 },
    10: { x: 0.50, y: 0.79 },
  });
  const f4Away = shiftPositions(awayBase, -0.03, 0.02);

  const f5Home = isWideSwitchOpp
    ? shiftPositions(ipBase, 0.04, 0.14, {
        1: { x: 0.27, y: 0.43 },
        2: { x: 0.52, y: 0.39 },
        3: { x: 0.82, y: 0.48 },
        4: { x: 0.42, y: 0.53 },
        5: { x: 0.66, y: 0.56 },
        6: { x: 0.11, y: 0.71 },
        7: { x: 0.35, y: 0.69 },
        8: { x: 0.68, y: 0.72 },
        9: { x: 0.91, y: 0.76 },
        10: { x: 0.53, y: 0.84 },
      })
    : shiftPositions(ipBase, -0.02, 0.14, {
        1: { x: 0.22, y: 0.45 },
        2: { x: 0.49, y: 0.40 },
        3: { x: 0.76, y: 0.43 },
        4: { x: 0.39, y: 0.53 },
        5: { x: 0.62, y: 0.54 },
        6: { x: 0.10, y: 0.73 },
        7: { x: 0.33, y: 0.71 },
        8: { x: 0.64, y: 0.72 },
        9: { x: 0.89, y: 0.74 },
        10: { x: 0.48, y: 0.84 },
      });
  const f5Away = shiftPositions(awayDefend, isWideSwitchOpp ? 0.04 : -0.04, -0.03);

  const f6Home = isWideSwitchOpp
    ? shiftPositions(f5Home, 0.02, 0.04, {
        3: { x: 0.87, y: 0.63 },
        8: { x: 0.66, y: 0.81 },
        9: { x: 0.89, y: 0.84 },
        10: { x: 0.48, y: 0.88 },
      })
    : shiftPositions(f5Home, -0.01, 0.04, {
        6: { x: 0.13, y: 0.83 },
        7: { x: 0.31, y: 0.77 },
        8: { x: 0.58, y: 0.82 },
        9: { x: 0.81, y: 0.83 },
        10: { x: 0.45, y: 0.89 },
      });
  const f6Away = shiftPositions(awayDefend, isWideSwitchOpp ? 0.06 : -0.06, 0.02);

  // ===================== PHASE 3: FINISHING =====================
  const f7Home = isWideSwitchOpp
    ? shiftPositions(f6Home, 0, 0.02, {
        9: { x: 0.86, y: 0.90 },
        8: { x: 0.62, y: 0.86 },
        10: { x: 0.47, y: 0.90 },
        6: { x: 0.24, y: 0.86 },
      })
    : shiftPositions(f6Home, 0, 0.02, {
        6: { x: 0.16, y: 0.90 },
        7: { x: 0.34, y: 0.80 },
        8: { x: 0.54, y: 0.87 },
        10: { x: 0.44, y: 0.91 },
        9: { x: 0.74, y: 0.87 },
      });
  const f7Away = shiftPositions(awayDefend, isWideSwitchOpp ? 0.05 : -0.05, 0.03);

  const shotFrom = isWideSwitchOpp ? f7Home[8] : f7Home[10];
  const shotTarget: Point = isWideSwitchOpp ? { x: 0.46, y: 0.99 } : { x: 0.54, y: 0.99 };

  const f8Home = shiftPositions(f7Home, 0, 0.01, {
    8: isWideSwitchOpp ? { x: 0.60, y: 0.88 } : { x: 0.55, y: 0.89 },
    10: isWideSwitchOpp ? { x: 0.47, y: 0.92 } : { x: 0.45, y: 0.92 },
  });
  const f8Away = shiftPositions(f7Away, 0, 0.01, {
    0: { x: isWideSwitchOpp ? 0.52 : 0.48, y: 0.96 },
  });

  // ===================== PHASE 4: DEFENSIVE TRANSITION -> OOP =====================
  const oopMidBall: Point = { x: 0.68, y: 0.52 };
  const f9Home = oopBase.map((oop, i) => lerpPoint(ipBase[i], oop, 0.62));
  const f9Away = shiftPositions(awayBase, 0.04, -0.14);

  // Compact ball-side horizontal shift when defending right flank
  const f10Home = shiftPositions(oopBase, 0.06, 0.02);
  const f10Away = shiftPositions(awayBase, 0.07, -0.22);

  const trapBall: Point = { x: 0.84, y: 0.42 };
  const f11Home = shiftPositions(oopBase, 0.09, 0.03, {
    // Ball-side presser steps out slightly toward touchline trap
    9: { x: clamp01(oopBase[9].x + 0.04), y: clamp01(oopBase[9].y + 0.06) },
    5: { x: clamp01(oopBase[5].x + 0.08), y: clamp01(oopBase[5].y + 0.03) },
  });
  const f11Away = shiftPositions(awayBase, 0.09, -0.26);

  // Opponent-specific build-up & midfield commentary
  const buildupOppNote: Record<OpponentFormationId, string> = {
    '4-2-3-1': `对手 4-2-3-1 前腰顶防我方双后腰，左路 ${rLcb} 成为自由人轻松带球破线`,
    '4-3-3': `对手 4-3-3 三叉戟一对一盯防三中卫，${rGk} 与 ${rLdm} 形成 4v3 破解前场紧逼`,
    '4-4-2': `三中卫天然 3v2 稳吃对手双前锋逼抢，${rCcb} 吸引压迫后分球 ${rLcb}`,
    '3-5-2': `三中卫宽度拉满破双前锋围抢，${rLdm} 回撤接应吸引对方中场前顶`,
    '5-3-2': `对手 5-3-2 退守中低位不主动压迫，三中卫直接压过半场接管球权`,
  };

  const progOppNote: Record<OpponentFormationId, string> = {
    '4-2-3-1': `魔方中场 4v2 锁死对方双后腰！${rLam} 在肋部盲区接 ${rLdm} 直塞转身面向球门`,
    '4-3-3': `双 10 号（${rLam}+${rRam}）夹击对方唯一单后腰，制造 4v3 肋部绝对人数优势`,
    '4-4-2': `中路 4v2 彻底打穿平行双中场！双边锋 ${rLw}/${rRw} 拉满宽度牵制边前卫`,
    '3-5-2': `先在左侧魔方短传吸引对方翼卫上抢，随即由 ${rLdm} 大范围转移打右侧空当！`,
    '5-3-2': `利用极宽站位拉散五后卫，${rRcb} 压上与 ${rRw} 形成边路 2v1 强行撬开铁桶`,
  };

  const oopStyleDesc =
    tactic.instructions.transition.onLoss === 'counter-press'
      ? `丢球触发「立即反抢」：全队就地压缩切换 ${tactic.oopFormationName}，逼对手回传失误`
      : `丢球触发「重整阵型」：双边翼（${oopLw}）深撤落成 ${tactic.oopFormationName}，${oopLdm} 死守弧顶，${oopSt} 随时待命反击`;

  return [
    // Frame 0: Build-up 1
    {
      id: 'f-buildup-1',
      phase: 'buildup',
      phaseLabel: '① 后场 3-2 破逼抢出球',
      durationMs: dur(1350),
      commentary: `${rGk} 短传交给中路 ${rCcb}，三中卫拉开宽度与双后腰组成稳固 3-2 出球底座`,
      subHint: buildupOppNote[opponentId],
      isOopPhase: false,
      homePos: f1Home,
      awayPos: f1Away,
      ball: f1Home[2],
      passArrow: { from: f1Home[0], to: f1Home[2] },
      highlightBoxIndices: [1, 2, 3, 4, 5],
    },
    // Frame 1: Build-up 2
    {
      id: 'f-buildup-2',
      phase: 'buildup',
      phaseLabel: '① 后场 3-2 破逼抢出球',
      durationMs: dur(1350),
      commentary: `${rCcb} 横传左侧自由人 ${rLcb}，主动吸引对方锋线上抢，${rLdm} 顺势接应`,
      subHint: buildupOppNote[opponentId],
      isOopPhase: false,
      homePos: f2Home,
      awayPos: f2Away,
      ball: f2Home[1],
      passArrow: { from: f2Home[2], to: f2Home[1] },
      runArrows: [{ from: f2Home[4], to: f3Home[4] }],
      highlightBoxIndices: [1, 2, 3, 4, 5],
    },
    // Frame 2: Build-up 3
    {
      id: 'f-buildup-3',
      phase: 'buildup',
      phaseLabel: '① 后场 3-2 破逼抢出球',
      durationMs: dur(1450),
      commentary: `${rLcb} 斜塞穿透第一道逼抢交给节拍器 ${rLdm}，成功把球送入中场魔方区`,
      subHint: isDirectCounter
        ? `快速纵深模式：${rLdm} 抬头准备一脚直传打穿对手高位防线！`
        : `后场 3-2 破解逼抢完成，中路 4 人魔方中场全面接管节奏`,
      isOopPhase: false,
      homePos: f3Home,
      awayPos: f3Away,
      ball: f3Home[4],
      passArrow: { from: f2Home[1], to: f3Home[4] },
      highlightBoxIndices: [4, 5, 7, 8],
    },

    // Frame 3: Progression 1
    {
      id: 'f-prog-1',
      phase: 'progression',
      phaseLabel: '② 魔方中场与肋部推进',
      durationMs: dur(1450),
      commentary: isDirectCounter
        ? `${rLdm} 不粘球直接斜长传寻找前插肋部的 ${rRam}，抓对手攻防转换空当！`
        : `${rLdm} 与 ${rRdm} 连续倒脚调动对手中场横移，为双 10 号（${rLam}/${rRam}）扯开直塞线路`,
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
      highlightBoxIndices: [4, 5, 7, 8],
    },
    // Frame 4: Progression 2
    {
      id: 'f-prog-2',
      phase: 'progression',
      phaseLabel: '② 魔方中场与肋部推进',
      durationMs: dur(1550),
      commentary: isWideSwitchOpp
        ? `${rRdm} 送出大范围转移找到弱侧右路 ${rRw}，${rRcb} 同步前压支援形成边路 2v1！`
        : `致命贴地直塞！${rLam} 在左肋部盲区轻松转身接球，对手边后卫陷入两难`,
      subHint: progOppNote[opponentId],
      isOopPhase: false,
      homePos: f5Home,
      awayPos: f5Away,
      ball: isWideSwitchOpp ? f5Home[9] : f5Home[7],
      passArrow: {
        from: f5Home[5],
        to: isWideSwitchOpp ? f5Home[9] : f5Home[7],
        curved: isWideSwitchOpp,
      },
      runArrows: isWideSwitchOpp
        ? [
            { from: f5Home[3], to: f6Home[3] },
            { from: f5Home[8], to: f6Home[8] },
          ]
        : [
            { from: f5Home[6], to: f6Home[6] },
            { from: f5Home[10], to: f6Home[10] },
          ],
      highlightBoxIndices: [4, 5, 7, 8],
    },
    // Frame 5: Progression 3
    {
      id: 'f-prog-3',
      phase: 'progression',
      phaseLabel: '② 魔方中场与肋部推进',
      durationMs: dur(1400),
      commentary: isWideSwitchOpp
        ? `${rRw} 下底吸引对方翼卫与边中卫双人包夹，${rRam} 与 ${rSt} 抢占禁区双点！`
        : `${rLam} 假射真传直塞左路底线空当，${rLw} 反越位插上准备低平球倒三角！`,
      subHint: `拉边边锋牵制边卫 + 双 10 号斜插肋部 = 3-2-4-1 最经典的绝杀三角`,
      isOopPhase: false,
      homePos: f6Home,
      awayPos: f6Away,
      ball: isWideSwitchOpp ? f6Home[9] : f6Home[6],
      passArrow: {
        from: isWideSwitchOpp ? f5Home[9] : f6Home[7],
        to: isWideSwitchOpp ? f6Home[9] : f6Home[6],
      },
      runArrows: [
        { from: f6Home[8], to: f7Home[8] },
        { from: f6Home[10], to: f7Home[10] },
      ],
    },

    // Frame 6: Finishing 1 (Cutback)
    {
      id: 'f-finish-1',
      phase: 'finishing',
      phaseLabel: '③ 禁区渗透终结',
      durationMs: dur(1350),
      commentary: isWideSwitchOpp
        ? `${rRw} 贴地倒三角回传点球点附近，后插上的 ${rRam} 迎球怒射！`
        : `${rLw} 低平球倒三角横传门前，${rSt} 抢在前点摆脱中卫直接起脚！`,
      subHint: `后场 3 中卫 + ${rLdm}/${rRdm} 保持 3+2 剩余防守站位，随时防对方解围反击`,
      isOopPhase: false,
      homePos: f7Home,
      awayPos: f7Away,
      ball: shotFrom,
      passArrow: {
        from: isWideSwitchOpp ? f7Home[9] : f7Home[6],
        to: shotFrom,
      },
    },
    // Frame 7: Finishing 2 (Goal Shot!)
    {
      id: 'f-finish-2',
      phase: 'finishing',
      phaseLabel: '③ 禁区渗透终结',
      durationMs: dur(1550),
      commentary: `冷静推射远角入网！完整呈现 3-2-4-1 从后场出球到肋部撕裂的美丽足球终结`,
      subHint: `接下来演示：若中前场丢球，全队如何按 FM26 无球设置瞬间切换为 ${tactic.oopFormationName}`,
      isOopPhase: false,
      homePos: f8Home,
      awayPos: f8Away,
      ball: shotTarget,
      passArrow: { from: shotFrom, to: shotTarget },
      isShot: true,
    },

    // Frame 8: OOP Transition 1 (Morph begins!)
    {
      id: 'f-oop-1',
      phase: 'oop-transition',
      phaseLabel: '④ 丢球 → 无球 OOP 落位',
      durationMs: dur(1650),
      commentary: `丢球转换瞬间！场上角色自动切换为 FM26 无球角色，全队高速落位 ${tactic.oopFormationName}`,
      subHint: oopStyleDesc,
      isOopPhase: true,
      homePos: f9Home,
      awayPos: f9Away,
      ball: oopMidBall,
      pressTarget: oopMidBall,
    },
    // Frame 9: OOP Transition 2 (Compact defensive block)
    {
      id: 'f-oop-2',
      phase: 'oop-transition',
      phaseLabel: '④ 丢球 → 无球 OOP 落位',
      durationMs: dur(1650),
      commentary: `${tactic.oopFormationName} 防守阵型成型！中路 ${oopLdm} 封死直塞线，整体向有球侧紧凑横移`,
      subHint: tactic.instructions.outOfPossession.trapOutside
        ? `已开启「引导向边路」：故意放空边线通道，把对手赶进边路压迫陷阱`
        : `保持防线整体高度与紧凑间距，随时准备反抢断球`,
      isOopPhase: true,
      homePos: f10Home,
      awayPos: f10Away,
      ball: { x: 0.78, y: 0.46 },
      passArrow: { from: oopMidBall, to: { x: 0.78, y: 0.46 }, dashed: true },
      pressTarget: { x: 0.78, y: 0.46 },
    },
    // Frame 10: OOP Transition 3 (Pressing trap & counter launch ready)
    {
      id: 'f-oop-3',
      phase: 'oop-transition',
      phaseLabel: '④ 丢球 → 无球 OOP 落位',
      durationMs: dur(1800),
      commentary: `边路压迫陷阱成功关门！对手被迫回传或失误，前场 ${oopSt} 已就位随时发动下一波攻势`,
      subHint: `这就是 FM26 双阶段战术的核心威力：有球美丽传控 3-2-4-1，无球务实铁血 ${tactic.oopFormationName}`,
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
  progress01: number; // 0..1 across entire simulation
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
  // Move smoothly during first 72% of each frame, then brief crisp tactical beat hold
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
