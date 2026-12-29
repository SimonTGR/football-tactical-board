import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Trash2, Edit3 } from 'lucide-react';
import { PITCH_THEMES } from '../data/presets';
import { useBoardStore } from '../store/useBoardStore';
import type { BoardSnapshot, DrawingItem, PitchProp, PlayerToken, Point } from '../types';
import {
  clampToBoard,
  clientToSvgPoint,
  computeDefaultCurveControl,
  dist,
  getViewBox,
} from '../utils/geometry';
import { BallNode, PropNode } from './BallAndProps';
import { DrawingLayer, type HandleKind } from './DrawingLayer';
import { PitchMarkings } from './PitchMarkings';
import { PlayerTokenNode } from './PlayerTokenNode';

interface PitchCanvasProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
  onRequestNewText: (point: Point) => void;
}

type DragSession =
  | {
      kind: 'player';
      id: string;
      offsetX: number;
      offsetY: number;
      startPt: Point;
      moved: boolean;
      prevSnapshot: BoardSnapshot;
    }
  | {
      kind: 'ball';
      offsetX: number;
      offsetY: number;
      startPt: Point;
      moved: boolean;
      prevSnapshot: BoardSnapshot;
    }
  | {
      kind: 'prop';
      id: string;
      offsetX: number;
      offsetY: number;
      startPt: Point;
      moved: boolean;
      prevSnapshot: BoardSnapshot;
    }
  | {
      kind: 'drawing-edit';
      id: string;
      handle: HandleKind;
      startPt: Point;
      initialDrawing: DrawingItem;
      moved: boolean;
      prevSnapshot: BoardSnapshot;
    }
  | {
      kind: 'drawing-new';
      startPt: Point;
    };

export const PitchCanvas: React.FC<PitchCanvasProps> = ({ svgRef, onRequestNewText }) => {
  const pitchView = useBoardStore((s) => s.pitchView);
  const pitchTheme = useBoardStore((s) => s.pitchTheme);
  const showZones = useBoardStore((s) => s.showZones);
  const showRoles = useBoardStore((s) => s.showRoles);
  const teamVisibility = useBoardStore((s) => s.teamVisibility);
  const homeKit = useBoardStore((s) => s.homeKit);
  const awayKit = useBoardStore((s) => s.awayKit);
  const players = useBoardStore((s) => s.players);
  const ball = useBoardStore((s) => s.ball);
  const showBall = useBoardStore((s) => s.showBall);
  const props = useBoardStore((s) => s.props);
  const drawings = useBoardStore((s) => s.drawings);
  const activeTool = useBoardStore((s) => s.activeTool);
  const strokeColor = useBoardStore((s) => s.strokeColor);
  const strokeWidth = useBoardStore((s) => s.strokeWidth);
  const selected = useBoardStore((s) => s.selected);

  const setSelected = useBoardStore((s) => s.setSelected);
  const setEditingPlayerId = useBoardStore((s) => s.setEditingPlayerId);
  const setEditingTextId = useBoardStore((s) => s.setEditingTextId);
  const getSnapshot = useBoardStore((s) => s.getSnapshot);
  const commitHistory = useBoardStore((s) => s.commitHistory);
  const movePlayer = useBoardStore((s) => s.movePlayer);
  const moveBall = useBoardStore((s) => s.moveBall);
  const moveProp = useBoardStore((s) => s.moveProp);
  const addDrawing = useBoardStore((s) => s.addDrawing);
  const updateDrawingLive = useBoardStore((s) => s.updateDrawingLive);
  const deleteSelected = useBoardStore((s) => s.deleteSelected);

  const [draft, setDraft] = useState<DrawingItem | null>(null);
  const draftRef = useRef<DrawingItem | null>(null);
  const dragRef = useRef<DragSession | null>(null);
  const capturedPointerRef = useRef<number | null>(null);
  const lastPlayerTapRef = useRef<{ id: string; time: number } | null>(null);
  const lastTextTapRef = useRef<{ id: string; time: number } | null>(null);

  const vb = useMemo(() => getViewBox(pitchView), [pitchView]);
  const palette = PITCH_THEMES[pitchTheme];
  const isSelectTool = activeTool === 'select';

  const visiblePlayers = useMemo(() => {
    if (teamVisibility === 'home') return players.filter((p) => p.team !== 'away');
    if (teamVisibility === 'away') return players.filter((p) => p.team !== 'home');
    return players;
  }, [players, teamVisibility]);

  const setDraftSynced = (next: DrawingItem | null) => {
    draftRef.current = next;
    setDraft(next);
  };

  const capturePointer = (pointerId: number) => {
    if (capturedPointerRef.current === pointerId) return;
    try {
      svgRef.current?.setPointerCapture(pointerId);
      capturedPointerRef.current = pointerId;
    } catch {
      // Ignore synthetic events
    }
  };

  const releasePointer = (pointerId: number) => {
    try {
      if (svgRef.current?.hasPointerCapture(pointerId)) {
        svgRef.current.releasePointerCapture(pointerId);
      }
    } catch {
      // Ignore
    }
    if (capturedPointerRef.current === pointerId) {
      capturedPointerRef.current = null;
    }
  };

  const handlePlayerPointerDown = useCallback(
    (e: React.PointerEvent<SVGGElement>, player: PlayerToken) => {
      if (!isSelectTool || !svgRef.current) return;
      e.stopPropagation();

      // Reliable double-click / double-tap detection (works on both mouse and touch)
      const now = Date.now();
      const prevTap = lastPlayerTapRef.current;
      if (prevTap && prevTap.id === player.id && now - prevTap.time < 340) {
        lastPlayerTapRef.current = null;
        dragRef.current = null;
        setSelected({ kind: 'player', id: player.id });
        setEditingPlayerId(player.id);
        return;
      }
      lastPlayerTapRef.current = { id: player.id, time: now };

      const pt = clientToSvgPoint(svgRef.current, e.clientX, e.clientY);
      setSelected({ kind: 'player', id: player.id });
      dragRef.current = {
        kind: 'player',
        id: player.id,
        offsetX: player.x - pt.x,
        offsetY: player.y - pt.y,
        startPt: pt,
        moved: false,
        prevSnapshot: getSnapshot(),
      };
    },
    [getSnapshot, isSelectTool, setEditingPlayerId, setSelected, svgRef]
  );

  const handleBallPointerDown = useCallback(
    (e: React.PointerEvent<SVGGElement>) => {
      if (!isSelectTool || !svgRef.current) return;
      e.stopPropagation();
      const pt = clientToSvgPoint(svgRef.current, e.clientX, e.clientY);
      setSelected({ kind: 'ball' });
      dragRef.current = {
        kind: 'ball',
        offsetX: ball.x - pt.x,
        offsetY: ball.y - pt.y,
        startPt: pt,
        moved: false,
        prevSnapshot: getSnapshot(),
      };
    },
    [ball.x, ball.y, getSnapshot, isSelectTool, setSelected, svgRef]
  );

  const handlePropPointerDown = useCallback(
    (e: React.PointerEvent<SVGGElement>, prop: PitchProp) => {
      if (!isSelectTool || !svgRef.current) return;
      e.stopPropagation();
      const pt = clientToSvgPoint(svgRef.current, e.clientX, e.clientY);
      setSelected({ kind: 'prop', id: prop.id });
      dragRef.current = {
        kind: 'prop',
        id: prop.id,
        offsetX: prop.x - pt.x,
        offsetY: prop.y - pt.y,
        startPt: pt,
        moved: false,
        prevSnapshot: getSnapshot(),
      };
    },
    [getSnapshot, isSelectTool, setSelected, svgRef]
  );

  const handleDrawingPointerDown = useCallback(
    (e: React.PointerEvent<SVGElement>, drawing: DrawingItem, handle: HandleKind) => {
      if (!isSelectTool || !svgRef.current) return;
      e.stopPropagation();

      if (drawing.type === 'text' && handle === 'body') {
        const now = Date.now();
        const prevTap = lastTextTapRef.current;
        if (prevTap && prevTap.id === drawing.id && now - prevTap.time < 340) {
          lastTextTapRef.current = null;
          dragRef.current = null;
          setSelected({ kind: 'drawing', id: drawing.id });
          setEditingTextId(drawing.id);
          return;
        }
        lastTextTapRef.current = { id: drawing.id, time: now };
      }

      const pt = clientToSvgPoint(svgRef.current, e.clientX, e.clientY);
      setSelected({ kind: 'drawing', id: drawing.id });
      dragRef.current = {
        kind: 'drawing-edit',
        id: drawing.id,
        handle,
        startPt: pt,
        initialDrawing:
          drawing.type === 'freehand'
            ? { ...drawing, points: drawing.points.map((p) => ({ ...p })) }
            : { ...drawing },
        moved: false,
        prevSnapshot: getSnapshot(),
      };
    },
    [getSnapshot, isSelectTool, setEditingTextId, setSelected, svgRef]
  );

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const pt = clampToBoard(clientToSvgPoint(svgRef.current, e.clientX, e.clientY), 8);

    if (isSelectTool) {
      setSelected(null);
      return;
    }

    if (activeTool === 'text') {
      onRequestNewText(pt);
      return;
    }

    const id = `drw-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    dragRef.current = { kind: 'drawing-new', startPt: pt };
    capturePointer(e.pointerId);

    if (activeTool === 'arrow' || activeTool === 'dashed-arrow' || activeTool === 'wavy-arrow') {
      setDraftSynced({
        id,
        type: activeTool,
        x1: pt.x,
        y1: pt.y,
        x2: pt.x,
        y2: pt.y,
        color: strokeColor,
        strokeWidth,
      });
    } else if (activeTool === 'curved-arrow') {
      setDraftSynced({
        id,
        type: 'curved-arrow',
        x1: pt.x,
        y1: pt.y,
        cx: pt.x,
        cy: pt.y,
        x2: pt.x,
        y2: pt.y,
        color: strokeColor,
        strokeWidth,
      });
    } else if (activeTool === 'zone-rect' || activeTool === 'zone-ellipse') {
      setDraftSynced({
        id,
        type: activeTool,
        x: pt.x,
        y: pt.y,
        width: 0,
        height: 0,
        color: strokeColor,
        strokeWidth,
      });
    } else if (activeTool === 'freehand') {
      setDraftSynced({
        id,
        type: 'freehand',
        points: [pt],
        color: strokeColor,
        strokeWidth,
      });
    }
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const session = dragRef.current;
    if (!session || !svgRef.current) return;
    const pt = clientToSvgPoint(svgRef.current, e.clientX, e.clientY);

    if (session.kind === 'player') {
      if (dist(session.startPt, pt) > 3) {
        session.moved = true;
        capturePointer(e.pointerId);
      }
      if (!session.moved) return;
      const clamped = clampToBoard({ x: pt.x + session.offsetX, y: pt.y + session.offsetY }, 22);
      movePlayer(session.id, Math.round(clamped.x), Math.round(clamped.y));
      return;
    }

    if (session.kind === 'ball') {
      if (dist(session.startPt, pt) > 3) {
        session.moved = true;
        capturePointer(e.pointerId);
      }
      if (!session.moved) return;
      const clamped = clampToBoard({ x: pt.x + session.offsetX, y: pt.y + session.offsetY }, 14);
      moveBall(Math.round(clamped.x), Math.round(clamped.y));
      return;
    }

    if (session.kind === 'prop') {
      if (dist(session.startPt, pt) > 3) {
        session.moved = true;
        capturePointer(e.pointerId);
      }
      if (!session.moved) return;
      const clamped = clampToBoard({ x: pt.x + session.offsetX, y: pt.y + session.offsetY }, 16);
      moveProp(session.id, Math.round(clamped.x), Math.round(clamped.y));
      return;
    }

    if (session.kind === 'drawing-edit') {
      if (dist(session.startPt, pt) > 3) {
        session.moved = true;
        capturePointer(e.pointerId);
      }
      if (!session.moved) return;
      const dx = pt.x - session.startPt.x;
      const dy = pt.y - session.startPt.y;
      const init = session.initialDrawing;

      updateDrawingLive(session.id, () => {
        if (init.type === 'arrow' || init.type === 'dashed-arrow' || init.type === 'wavy-arrow') {
          if (session.handle === 'start') return { ...init, x1: pt.x, y1: pt.y };
          if (session.handle === 'end') return { ...init, x2: pt.x, y2: pt.y };
          return {
            ...init,
            x1: init.x1 + dx,
            y1: init.y1 + dy,
            x2: init.x2 + dx,
            y2: init.y2 + dy,
          };
        }
        if (init.type === 'curved-arrow') {
          if (session.handle === 'start') return { ...init, x1: pt.x, y1: pt.y };
          if (session.handle === 'end') return { ...init, x2: pt.x, y2: pt.y };
          if (session.handle === 'control') {
            // Make curve midpoint pass directly through user's cursor!
            const cx = 2 * pt.x - 0.5 * (init.x1 + init.x2);
            const cy = 2 * pt.y - 0.5 * (init.y1 + init.y2);
            return { ...init, cx, cy };
          }
          return {
            ...init,
            x1: init.x1 + dx,
            y1: init.y1 + dy,
            cx: init.cx + dx,
            cy: init.cy + dy,
            x2: init.x2 + dx,
            y2: init.y2 + dy,
          };
        }
        if (init.type === 'zone-rect' || init.type === 'zone-ellipse') {
          if (session.handle === 'resize') {
            const x = Math.min(init.x, init.x + init.width);
            const y = Math.min(init.y, init.y + init.height);
            return {
              ...init,
              x,
              y,
              width: Math.max(24, pt.x - x),
              height: Math.max(24, pt.y - y),
            };
          }
          return { ...init, x: init.x + dx, y: init.y + dy };
        }
        if (init.type === 'freehand') {
          return {
            ...init,
            points: init.points.map((p) => ({ x: p.x + dx, y: p.y + dy })),
          };
        }
        if (init.type === 'text') {
          return { ...init, x: init.x + dx, y: init.y + dy };
        }
        return init;
      });
      return;
    }

    if (session.kind === 'drawing-new' && draftRef.current) {
      const clamped = clampToBoard(pt, 8);
      const cur = draftRef.current;
      if (cur.type === 'arrow' || cur.type === 'dashed-arrow' || cur.type === 'wavy-arrow') {
        setDraftSynced({ ...cur, x2: clamped.x, y2: clamped.y });
      } else if (cur.type === 'curved-arrow') {
        const ctrl = computeDefaultCurveControl(cur.x1, cur.y1, clamped.x, clamped.y);
        setDraftSynced({ ...cur, x2: clamped.x, y2: clamped.y, cx: ctrl.x, cy: ctrl.y });
      } else if (cur.type === 'zone-rect' || cur.type === 'zone-ellipse') {
        setDraftSynced({
          ...cur,
          width: clamped.x - cur.x,
          height: clamped.y - cur.y,
        });
      } else if (cur.type === 'freehand') {
        const last = cur.points[cur.points.length - 1];
        if (!last || dist(last, clamped) >= 4) {
          setDraftSynced({ ...cur, points: [...cur.points, clamped] });
        }
      }
    }
  };

  const handleSvgPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    const session = dragRef.current;
    if (!session) return;
    releasePointer(e.pointerId);
    dragRef.current = null;

    if (
      session.kind === 'player' ||
      session.kind === 'ball' ||
      session.kind === 'prop' ||
      session.kind === 'drawing-edit'
    ) {
      if (session.moved) {
        commitHistory(session.prevSnapshot);
      }
      return;
    }

    if (session.kind === 'drawing-new' && draftRef.current) {
      const d = draftRef.current;
      setDraftSynced(null);

      let valid = false;
      if (d.type === 'arrow' || d.type === 'dashed-arrow' || d.type === 'wavy-arrow' || d.type === 'curved-arrow') {
        valid = Math.hypot(d.x2 - d.x1, d.y2 - d.y1) >= 14;
      } else if (d.type === 'zone-rect' || d.type === 'zone-ellipse') {
        valid = Math.abs(d.width) >= 14 && Math.abs(d.height) >= 14;
        if (valid) {
          // Normalize rect/ellipse to positive width & height
          const nx = Math.min(d.x, d.x + d.width);
          const ny = Math.min(d.y, d.y + d.height);
          addDrawing({
            ...d,
            x: nx,
            y: ny,
            width: Math.abs(d.width),
            height: Math.abs(d.height),
          });
          return;
        }
      } else if (d.type === 'freehand') {
        valid = d.points.length >= 3;
      }

      if (valid) {
        addDrawing(d);
      }
    }
  };

  // Keyboard accessibility for tokens (WCAG 2.5.7 single-pointer / keyboard alternative to drag)
  const handlePlayerKeyDown = useCallback(
    (e: React.KeyboardEvent<SVGGElement>, player: PlayerToken) => {
      const step = e.shiftKey ? 24 : 8;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setEditingPlayerId(player.id);
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        setSelected({ kind: 'player', id: player.id });
        deleteSelected();
        return;
      }
      const deltas: Record<string, [number, number]> = {
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
      };
      if (deltas[e.key]) {
        e.preventDefault();
        const prev = getSnapshot();
        const [dx, dy] = deltas[e.key];
        const next = clampToBoard({ x: player.x + dx, y: player.y + dy }, 22);
        commitHistory(prev);
        movePlayer(player.id, Math.round(next.x), Math.round(next.y));
        setSelected({ kind: 'player', id: player.id });
      }
    },
    [commitHistory, deleteSelected, getSnapshot, movePlayer, setEditingPlayerId, setSelected]
  );

  const handleBallKeyDown = useCallback(
    (e: React.KeyboardEvent<SVGGElement>) => {
      const step = e.shiftKey ? 24 : 8;
      const deltas: Record<string, [number, number]> = {
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
      };
      if (deltas[e.key]) {
        e.preventDefault();
        const prev = getSnapshot();
        const [dx, dy] = deltas[e.key];
        const next = clampToBoard({ x: ball.x + dx, y: ball.y + dy }, 14);
        commitHistory(prev);
        moveBall(Math.round(next.x), Math.round(next.y));
        setSelected({ kind: 'ball' });
      }
    },
    [ball.x, ball.y, commitHistory, getSnapshot, moveBall, setSelected]
  );

  const handlePropKeyDown = useCallback(
    (e: React.KeyboardEvent<SVGGElement>, prop: PitchProp) => {
      const step = e.shiftKey ? 24 : 8;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        setSelected({ kind: 'prop', id: prop.id });
        deleteSelected();
        return;
      }
      const deltas: Record<string, [number, number]> = {
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
      };
      if (deltas[e.key]) {
        e.preventDefault();
        const prev = getSnapshot();
        const [dx, dy] = deltas[e.key];
        const next = clampToBoard({ x: prop.x + dx, y: prop.y + dy }, 16);
        commitHistory(prev);
        moveProp(prop.id, Math.round(next.x), Math.round(next.y));
        setSelected({ kind: 'prop', id: prop.id });
      }
    },
    [commitHistory, deleteSelected, getSnapshot, moveProp, setSelected]
  );

  const selectedPlayer =
    selected?.kind === 'player' ? players.find((p) => p.id === selected.id) : null;
  const selectedDrawing =
    selected?.kind === 'drawing' ? drawings.find((d) => d.id === selected.id) : null;

  return (
    <div className="relative flex-1 min-h-0 w-full flex items-center justify-center px-2 sm:px-4 py-2 overflow-hidden">
      {/* Contextual mini action pill when something is selected */}
      {selected && isSelectTool && (
        <div
          className="glass-popover animate-pop-down absolute top-3 right-3 sm:right-5 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs text-slate-200"
          role="region"
          aria-label="已选中元素操作"
        >
          <span className="text-emerald-300 font-semibold max-w-[130px] truncate">
            {selectedPlayer
              ? `${selectedPlayer.number}号 ${selectedPlayer.role}${selectedPlayer.name ? ` · ${selectedPlayer.name}` : ''}`
              : selected.kind === 'ball'
                ? '足球'
                : selected.kind === 'prop'
                  ? '训练道具'
                  : selectedDrawing?.type === 'text'
                    ? '文字批注'
                    : '战术线条/区域'}
          </span>

          {selectedPlayer && (
            <button
              type="button"
              onClick={() => setEditingPlayerId(selectedPlayer.id)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              title="编辑球员信息"
            >
              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
              编辑
            </button>
          )}

          {selectedDrawing?.type === 'text' && (
            <button
              type="button"
              onClick={() => setEditingTextId(selectedDrawing.id)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              title="修改文字内容"
            >
              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
              修改
            </button>
          )}

          <button
            type="button"
            onClick={deleteSelected}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/35 text-red-200 cursor-pointer"
            title="删除选中项 (Delete)"
            aria-label="删除选中项"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            {selected.kind === 'ball' ? '隐藏' : '删除'}
          </button>
        </div>
      )}

      {/* Mode hint pill when actively drawing */}
      {!isSelectTool && (
        <div className="glass-popover animate-pop-down pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3 py-1 rounded-full text-xs text-emerald-200/95 flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full ring-1 ring-white/40"
            style={{ backgroundColor: strokeColor }}
          />
          <span>
            {activeTool === 'text'
              ? '点击球场任意位置添加文字标注'
              : activeTool === 'curved-arrow'
                ? '拖拽绘制弧线箭头（切回选择工具可拖动中点调弧度）'
                : '在球场上按住拖拽即可绘制，按 Esc 返回选择工具'}
          </span>
        </div>
      )}

      {/* Responsive Vertical Pitch SVG Frame */}
      <div
        className="relative h-full max-w-full flex items-center justify-center rounded-2xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.55)] ring-1 ring-white/15"
        style={{
          aspectRatio: `${vb.width} / ${vb.height}`,
          backgroundColor: palette.apronBg,
        }}
      >
        <svg
          ref={svgRef}
          viewBox={vb.str}
          className={`w-full h-full block touch-none ${
            isSelectTool ? 'cursor-default' : activeTool === 'text' ? 'cursor-text' : 'cursor-crosshair'
          }`}
          onPointerDown={handleSvgPointerDown}
          onPointerMove={handleSvgPointerMove}
          onPointerUp={handleSvgPointerUp}
          onPointerCancel={handleSvgPointerUp}
          role="application"
          aria-label="竖版足球战术板画布"
        >
          <defs>
            {/* Token elevation shadow */}
            <filter id="token-shadow" x="-35%" y="-35%" width="170%" height="170%">
              <feDropShadow dx="0" dy="2.5" stdDeviation="3" floodColor="#000000" floodOpacity="0.42" />
            </filter>

            {/* Subtle shadow for tactical arrows so white/yellow pop cleanly */}
            <filter id="line-shadow" x="-25%" y="-25%" width="150%" height="150%">
              <feDropShadow dx="0" dy="1.5" stdDeviation="1.8" floodColor="#000000" floodOpacity="0.38" />
            </filter>

            {/* Soft broadcast stadium turf vignette */}
            <radialGradient id="turf-vignette" cx="50%" cy="48%" r="68%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.06" />
              <stop offset="68%" stopColor="#000000" stopOpacity="0" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.16" />
            </radialGradient>

            {/* Realistic crosshatch goal net mesh */}
            <pattern
              id="goal-net-pattern"
              width="7"
              height="7"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 7 0 L 0 0 0 7"
                fill="none"
                stroke={palette.netColor}
                strokeWidth="0.9"
              />
            </pattern>
          </defs>

          {/* Layer 1: Pitch turf, lines, goals & optional 5-channel grid */}
          <PitchMarkings
            theme={pitchTheme}
            showZones={showZones}
            teamVisibility={teamVisibility}
          />

          {/* Layer 2: Semi-transparent tactical zones (under players) */}
          <DrawingLayer
            drawings={drawings}
            draft={draft}
            layer="zones"
            selectedDrawingId={selected?.kind === 'drawing' ? selected.id : null}
            isSelectTool={isSelectTool}
            onDrawingPointerDown={handleDrawingPointerDown}
            onTextDoubleClick={setEditingTextId}
          />

          {/* Layer 3: Tactical arrows & freehand strokes */}
          <DrawingLayer
            drawings={drawings}
            draft={draft}
            layer="strokes"
            selectedDrawingId={selected?.kind === 'drawing' ? selected.id : null}
            isSelectTool={isSelectTool}
            onDrawingPointerDown={handleDrawingPointerDown}
            onTextDoubleClick={setEditingTextId}
          />

          {/* Layer 4: Training props (cones & free-kick wall) */}
          <g>
            {props.map((pr) => (
              <PropNode
                key={pr.id}
                prop={pr}
                isSelected={selected?.kind === 'prop' && selected.id === pr.id}
                isSelectTool={isSelectTool}
                onPointerDown={handlePropPointerDown}
                onKeyDown={handlePropKeyDown}
              />
            ))}
          </g>

          {/* Layer 5: Players */}
          <g>
            {visiblePlayers.map((player) => (
              <PlayerTokenNode
                key={player.id}
                player={player}
                homeKit={homeKit}
                awayKit={awayKit}
                showRoles={showRoles}
                isSelected={selected?.kind === 'player' && selected.id === player.id}
                isSelectTool={isSelectTool}
                onPointerDown={handlePlayerPointerDown}
                onDoubleClick={(p) => setEditingPlayerId(p.id)}
                onKeyDown={handlePlayerKeyDown}
              />
            ))}
          </g>

          {/* Layer 6: Soccer Ball */}
          {showBall && (
            <BallNode
              position={ball}
              isSelected={selected?.kind === 'ball'}
              isSelectTool={isSelectTool}
              onPointerDown={handleBallPointerDown}
              onKeyDown={handleBallKeyDown}
            />
          )}

          {/* Layer 7: Text badges on top */}
          <DrawingLayer
            drawings={drawings}
            draft={draft}
            layer="text"
            selectedDrawingId={selected?.kind === 'drawing' ? selected.id : null}
            isSelectTool={isSelectTool}
            onDrawingPointerDown={handleDrawingPointerDown}
            onTextDoubleClick={setEditingTextId}
          />
        </svg>
      </div>
    </div>
  );
};
