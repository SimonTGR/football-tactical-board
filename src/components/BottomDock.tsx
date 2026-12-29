import React, { useEffect, useRef, useState } from 'react';
import {
  Circle,
  Eraser,
  MousePointer2,
  Pencil,
  PlusCircle,
  Redo2,
  Square,
  Type,
  Undo2,
} from 'lucide-react';
import { DRAWING_COLORS, NEUTRAL_TOKEN_COLORS } from '../data/presets';
import { useBoardStore } from '../store/useBoardStore';
import type { PropKind, ToolType } from '../types';
import { useToolbarFocusgroupFallback } from '../utils/focusgroupFallback';

/* Custom crisp 18x18 tactical stroke icons so every arrow style is unmistakable */
const SolidArrowIcon = () => (
  <svg viewBox="0 0 20 20" className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="3.5" y1="16.5" x2="15.5" y2="4.5" />
    <polyline points="8.5 4.5 15.5 4.5 15.5 11.5" />
  </svg>
);

const DashedArrowIcon = () => (
  <svg viewBox="0 0 20 20" className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="3.5" y1="16.5" x2="15.5" y2="4.5" strokeDasharray="3 3" />
    <polyline points="9 4.5 15.5 4.5 15.5 11" />
  </svg>
);

const CurvedArrowIcon = () => (
  <svg viewBox="0 0 20 20" className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M 4 16 Q 4 5 15.5 5" />
    <polyline points="11 2.2 15.8 5 11.8 8.6" />
  </svg>
);

const WavyArrowIcon = () => (
  <svg viewBox="0 0 20 20" className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M 3 15.5 C 5 11 7 15 9 11 C 11 7 12.5 10.5 15.2 5.5" />
    <polyline points="10.5 4.8 15.6 4.8 15.8 9.8" />
  </svg>
);

const SoccerBallMiniIcon = () => (
  <svg viewBox="0 0 20 20" className="w-[18px] h-[18px]" aria-hidden="true">
    <circle cx="10" cy="10" r="8" fill="#ffffff" stroke="#0f172a" strokeWidth="1.4" />
    <polygon points="10,6.2 13.5,8.7 12.2,12.8 7.8,12.8 6.5,8.7" fill="#0f172a" />
    <line x1="10" y1="6.2" x2="10" y2="2" stroke="#0f172a" strokeWidth="1.1" />
    <line x1="13.5" y1="8.7" x2="17.5" y2="7.2" stroke="#0f172a" strokeWidth="1.1" />
    <line x1="12.2" y1="12.8" x2="14.8" y2="16.4" stroke="#0f172a" strokeWidth="1.1" />
    <line x1="7.8" y1="12.8" x2="5.2" y2="16.4" stroke="#0f172a" strokeWidth="1.1" />
    <line x1="6.5" y1="8.7" x2="2.5" y2="7.2" stroke="#0f172a" strokeWidth="1.1" />
  </svg>
);

const TOOLS: { id: ToolType; label: string; shortcut: string; icon: React.ReactNode }[] = [
  { id: 'select', label: '选择与拖拽', shortcut: 'V', icon: <MousePointer2 className="w-[17px] h-[17px]" aria-hidden="true" /> },
  { id: 'arrow', label: '传球实线箭头', shortcut: '1', icon: <SolidArrowIcon /> },
  { id: 'dashed-arrow', label: '跑位虚线箭头', shortcut: '2', icon: <DashedArrowIcon /> },
  { id: 'curved-arrow', label: '弧线传中箭头', shortcut: '3', icon: <CurvedArrowIcon /> },
  { id: 'wavy-arrow', label: '带球波浪箭头', shortcut: '4', icon: <WavyArrowIcon /> },
  { id: 'zone-rect', label: '矩形战术区', shortcut: '5', icon: <Square className="w-[16px] h-[16px]" aria-hidden="true" /> },
  { id: 'zone-ellipse', label: '椭圆战术区', shortcut: '6', icon: <Circle className="w-[16px] h-[16px]" aria-hidden="true" /> },
  { id: 'freehand', label: '自由画笔', shortcut: '7', icon: <Pencil className="w-[16px] h-[16px]" aria-hidden="true" /> },
  { id: 'text', label: '文字批注', shortcut: 'T', icon: <Type className="w-[17px] h-[17px]" aria-hidden="true" /> },
];

const STROKE_WIDTHS = [3, 4.5, 6.5];

export const BottomDock: React.FC = () => {
  const activeTool = useBoardStore((s) => s.activeTool);
  const strokeColor = useBoardStore((s) => s.strokeColor);
  const strokeWidth = useBoardStore((s) => s.strokeWidth);
  const pastLen = useBoardStore((s) => s.past.length);
  const futureLen = useBoardStore((s) => s.future.length);
  const drawingsLen = useBoardStore((s) => s.drawings.length);
  const homeKit = useBoardStore((s) => s.homeKit);
  const awayKit = useBoardStore((s) => s.awayKit);

  const setActiveTool = useBoardStore((s) => s.setActiveTool);
  const setStrokeColor = useBoardStore((s) => s.setStrokeColor);
  const setStrokeWidth = useBoardStore((s) => s.setStrokeWidth);
  const undo = useBoardStore((s) => s.undo);
  const redo = useBoardStore((s) => s.redo);
  const clearDrawings = useBoardStore((s) => s.clearDrawings);
  const centerBall = useBoardStore((s) => s.centerBall);
  const addExtraPlayer = useBoardStore((s) => s.addExtraPlayer);
  const addProp = useBoardStore((s) => s.addProp);

  const [trayOpen, setTrayOpen] = useState(false);
  const trayRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  useToolbarFocusgroupFallback(toolbarRef);

  // Close equipment tray on outside click or Escape
  useEffect(() => {
    if (!trayOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (trayRef.current && !trayRef.current.contains(e.target as Node)) {
        setTrayOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTrayOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [trayOpen]);

  const cycleStrokeWidth = () => {
    const idx = STROKE_WIDTHS.findIndex((w) => Math.abs(w - strokeWidth) < 0.6);
    const next = STROKE_WIDTHS[(idx + 1) % STROKE_WIDTHS.length];
    setStrokeWidth(next);
  };

  const propItems: { kind: PropKind; label: string; color: string }[] = [
    { kind: 'cone-yellow', label: '黄桶', color: '#FACC15' },
    { kind: 'cone-red', label: '红桶', color: '#EF4444' },
    { kind: 'cone-blue', label: '蓝桶', color: '#3B82F6' },
    { kind: 'wall', label: '人墙', color: '#F59E0B' },
  ];

  return (
    <footer className="relative z-30 shrink-0 w-full flex justify-center px-2 sm:px-4 pb-2.5 pt-1">
      <div className="relative max-w-full" ref={trayRef}>
        {/* Floating Props & Extra Players Tray Popover */}
        {trayOpen && (
          <div
            className="glass-popover animate-pop-up absolute bottom-[calc(100%+10px)] right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 w-[310px] sm:w-[348px] p-3.5 rounded-2xl text-xs"
            role="region"
            aria-label="添加棋子与训练器材"
          >
            <div className="flex items-center justify-between mb-2.5">
              <span className="font-semibold text-emerald-200 tracking-wide">
                添加球员棋子与器材
              </span>
              <span className="text-[11px] text-slate-400">点击即可放到球场</span>
            </div>

            {/* Extra team players */}
            <div className="grid grid-cols-2 gap-2 mb-3">
              <button
                type="button"
                onClick={() => {
                  addExtraPlayer('home');
                  setTrayOpen(false);
                }}
                className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-slate-100 cursor-pointer transition-colors"
              >
                <span
                  className="w-5 h-5 rounded-full shrink-0 border-2 flex items-center justify-center text-[10px] font-bold"
                  style={{
                    backgroundColor: homeKit.fill,
                    borderColor: homeKit.stroke,
                    color: homeKit.text,
                  }}
                >
                  +
                </span>
                <span>主队替补 (下)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  addExtraPlayer('away');
                  setTrayOpen(false);
                }}
                className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-slate-100 cursor-pointer transition-colors"
              >
                <span
                  className="w-5 h-5 rounded-full shrink-0 border-2 flex items-center justify-center text-[10px] font-bold"
                  style={{
                    backgroundColor: awayKit.fill,
                    borderColor: awayKit.stroke,
                    color: awayKit.text,
                  }}
                >
                  +
                </span>
                <span>客队替补 (上)</span>
              </button>
            </div>

            {/* Neutral colored bib tokens */}
            <div className="mb-3">
              <div className="text-[11px] text-slate-400 mb-1.5">多色分队背心 / 自由人</div>
              <div className="flex items-center gap-2 flex-wrap">
                {NEUTRAL_TOKEN_COLORS.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => {
                      addExtraPlayer('neutral', c.fill, c.text);
                      setTrayOpen(false);
                    }}
                    title={`添加${c.name}棋子`}
                    aria-label={`添加${c.name}棋子`}
                    className="w-8 h-8 rounded-full border-2 border-white/80 font-bold text-[11px] cursor-pointer hover:scale-110 transition-transform shadow-sm"
                    style={{ backgroundColor: c.fill, color: c.text }}
                  >
                    +
                  </button>
                ))}
              </div>
            </div>

            {/* Training cones & wall */}
            <div>
              <div className="text-[11px] text-slate-400 mb-1.5">训练器材与定位球道具</div>
              <div className="grid grid-cols-4 gap-1.5">
                {propItems.map((item) => (
                  <button
                    key={item.kind}
                    type="button"
                    onClick={() => {
                      addProp(item.kind);
                      setTrayOpen(false);
                    }}
                    className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl bg-white/6 hover:bg-white/14 border border-white/10 text-slate-200 cursor-pointer transition-colors"
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full ring-2 ring-white/30"
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Main Floating Glass Tool Dock */}
        <div
          ref={toolbarRef}
          role="toolbar"
          {...({ focusgroup: 'toolbar wrap' } as Record<string, string>)}
          aria-label="战术绘图与棋子工具栏"
          className="glass-bar rounded-2xl px-2 py-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar max-w-[calc(100vw-16px)]"
        >
          {/* Drawing tools group */}
          <div role="group" aria-label="绘图工具" className="flex items-center gap-0.5 shrink-0">
            {TOOLS.map((tool) => (
              <button
                key={tool.id}
                type="button"
                aria-pressed={activeTool === tool.id}
                aria-label={`${tool.label} (${tool.shortcut})`}
                title={`${tool.label} (${tool.shortcut})`}
                onClick={() => setActiveTool(tool.id)}
                className="tb-btn"
              >
                {tool.icon}
              </button>
            ))}
          </div>

          <span
            role="separator"
            aria-orientation="vertical"
            className="w-px h-6 mx-1 border-l border-white/15 shrink-0"
          />

          {/* Stroke color & width group */}
          <div role="group" aria-label="线条颜色与粗细" className="flex items-center gap-1 shrink-0 px-0.5">
            {DRAWING_COLORS.map((c) => {
              const active = strokeColor === c.value;
              return (
                <button
                  key={c.value}
                  type="button"
                  aria-pressed={active}
                  aria-label={`线条颜色：${c.name}`}
                  title={c.name}
                  onClick={() => setStrokeColor(c.value)}
                  className={`w-6 h-6 rounded-full cursor-pointer transition-transform flex items-center justify-center ${
                    active ? 'ring-2 ring-emerald-400 ring-offset-2 ring-offset-[#0b1c14] scale-110' : 'opacity-85 hover:opacity-100 hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.value }}
                />
              );
            })}

            <button
              type="button"
              onClick={cycleStrokeWidth}
              aria-label={`切换线宽，当前${strokeWidth < 4 ? '细' : strokeWidth < 6 ? '中' : '粗'}`}
              title={`线宽：${strokeWidth < 4 ? '细' : strokeWidth < 6 ? '中' : '粗'}（点击切换）`}
              className="tb-btn ml-0.5"
            >
              <span
                className="w-4 rounded-full bg-current block"
                style={{ height: `${Math.max(2, Math.round(strokeWidth * 0.85))}px` }}
              />
            </button>
          </div>

          <span
            role="separator"
            aria-orientation="vertical"
            className="w-px h-6 mx-1 border-l border-white/15 shrink-0"
          />

          {/* Ball & Extra Props group */}
          <div role="group" aria-label="足球与道具" className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={centerBall}
              aria-label="重置或显示足球到球场中央"
              title="足球归中 / 显示足球"
              className="tb-btn"
            >
              <SoccerBallMiniIcon />
            </button>

            <button
              type="button"
              aria-expanded={trayOpen}
              aria-label="添加额外棋子与训练器材"
              title="添加棋子 / 标志桶 / 人墙"
              onClick={() => setTrayOpen((v) => !v)}
              className={`tb-btn px-2.5 ${trayOpen ? 'bg-white/14 text-white' : ''}`}
            >
              <PlusCircle className="w-[16px] h-[16px] text-emerald-400" aria-hidden="true" />
              <span className="hidden md:inline text-xs">棋子/器材</span>
            </button>
          </div>

          <span
            role="separator"
            aria-orientation="vertical"
            className="w-px h-6 mx-1 border-l border-white/15 shrink-0"
          />

          {/* History & Clear group */}
          <div role="group" aria-label="撤销重做与清理" className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              aria-disabled={pastLen === 0}
              aria-label="撤销 (Ctrl+Z)"
              title="撤销 (Ctrl+Z)"
              onClick={() => {
                if (pastLen > 0) undo();
              }}
              className="tb-btn"
            >
              <Undo2 className="w-[17px] h-[17px]" aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-disabled={futureLen === 0}
              aria-label="重做 (Ctrl+Y)"
              title="重做 (Ctrl+Y)"
              onClick={() => {
                if (futureLen > 0) redo();
              }}
              className="tb-btn"
            >
              <Redo2 className="w-[17px] h-[17px]" aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-disabled={drawingsLen === 0}
              aria-label="清空全部线条与文字标注"
              title="清空绘图（保留球员）"
              onClick={() => {
                if (drawingsLen > 0) clearDrawings();
              }}
              className="tb-btn hover:text-amber-300"
            >
              <Eraser className="w-[17px] h-[17px]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
