import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpDown,
  Download,
  FolderOpen,
  Grid3X3,
  Maximize2,
  Minimize2,
  Palette,
  RotateCcw,
  Users,
} from 'lucide-react';
import { getFormationsByFormat } from '../data/formations';
import { KIT_PRESETS, MATCH_FORMAT_LABELS, PITCH_THEMES } from '../data/presets';
import { useBoardStore } from '../store/useBoardStore';
import type { MatchFormat, PitchTheme, PitchView, TeamVisibility } from '../types';

interface TopBarProps {
  onOpenLibrary: () => void;
  onExportPng: () => void;
  isExporting: boolean;
}

type OpenMenu = 'formation' | 'style' | null;

export const TopBar: React.FC<TopBarProps> = ({ onOpenLibrary, onExportPng, isExporting }) => {
  const title = useBoardStore((s) => s.title);
  const matchFormat = useBoardStore((s) => s.matchFormat);
  const homeFormation = useBoardStore((s) => s.homeFormation);
  const awayFormation = useBoardStore((s) => s.awayFormation);
  const pitchView = useBoardStore((s) => s.pitchView);
  const pitchTheme = useBoardStore((s) => s.pitchTheme);
  const teamVisibility = useBoardStore((s) => s.teamVisibility);
  const showZones = useBoardStore((s) => s.showZones);
  const showRoles = useBoardStore((s) => s.showRoles);
  const homeKit = useBoardStore((s) => s.homeKit);
  const awayKit = useBoardStore((s) => s.awayKit);
  const savedCount = useBoardStore((s) => s.savedTactics.length);

  const setTitle = useBoardStore((s) => s.setTitle);
  const setPitchView = useBoardStore((s) => s.setPitchView);
  const setPitchTheme = useBoardStore((s) => s.setPitchTheme);
  const setTeamVisibility = useBoardStore((s) => s.setTeamVisibility);
  const toggleZones = useBoardStore((s) => s.toggleZones);
  const toggleRoles = useBoardStore((s) => s.toggleRoles);
  const setHomeKit = useBoardStore((s) => s.setHomeKit);
  const setAwayKit = useBoardStore((s) => s.setAwayKit);
  const setMatchFormat = useBoardStore((s) => s.setMatchFormat);
  const applyFormation = useBoardStore((s) => s.applyFormation);
  const flipVertical = useBoardStore((s) => s.flipVertical);
  const resetBoard = useBoardStore((s) => s.resetBoard);

  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (e: PointerEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openMenu]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen permission errors
    }
  };

  const formations = getFormationsByFormat(matchFormat);

  const views: { id: PitchView; label: string }[] = [
    { id: 'full', label: '全场' },
    { id: 'top-half', label: '上半' },
    { id: 'bottom-half', label: '下半' },
  ];

  const visOptions: { id: TeamVisibility; label: string }[] = [
    { id: 'both', label: '双队对抗' },
    { id: 'home', label: '仅主队(下)' },
    { id: 'away', label: '仅客队(上)' },
  ];

  return (
    <header
      ref={menuContainerRef}
      className="relative z-30 shrink-0 w-full px-2 sm:px-4 pt-2 pb-1 flex justify-center"
    >
      <div className="glass-bar w-full max-w-[1160px] rounded-2xl px-2.5 sm:px-3.5 py-1.5 flex items-center justify-between gap-2">
        {/* Left: Brand + Editable Title + Tactics Library */}
        <div className="flex items-center gap-2 min-w-0">
          <div
            className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-green-700 flex items-center justify-center shadow-inner ring-1 ring-emerald-300/35 shrink-0"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="4" y="2.5" width="16" height="19" rx="2" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <circle cx="12" cy="12" r="2.8" />
            </svg>
          </div>

          {editingTitle ? (
            <input
              type="text"
              value={title}
              autoFocus
              maxLength={30}
              aria-label="编辑战术标题"
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => setEditingTitle(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === 'Escape') setEditingTitle(false);
              }}
              className="bg-white/10 border border-emerald-400/60 rounded-lg px-2 py-1 text-sm font-semibold text-white w-36 sm:w-44 focus:outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => setEditingTitle(true)}
              title="点击修改战术标题"
              className="text-left text-sm font-semibold text-white hover:text-emerald-300 transition-colors truncate max-w-[100px] sm:max-w-[170px] cursor-pointer px-1 py-0.5 rounded"
            >
              {title || '默认战术板'}
            </button>
          )}

          <button
            type="button"
            onClick={onOpenLibrary}
            aria-label="打开战术存档库"
            title="本地战术存档与导入导出"
            className="tb-btn px-2 text-xs bg-white/6 border border-white/10"
          >
            <FolderOpen className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span className="hidden md:inline">存档</span>
            {savedCount > 0 && (
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-500/25 text-emerald-200 font-semibold">
                {savedCount}
              </span>
            )}
          </button>
        </div>

        {/* Center: Pitch View + Formations + Flip + Reset */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Full / Top Half / Bottom Half segmented toggle */}
          <div
            role="group"
            aria-label="球场视角切换"
            className="flex items-center bg-black/25 p-0.5 rounded-xl border border-white/8 shrink-0"
          >
            {views.map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={pitchView === v.id}
                onClick={() => setPitchView(v.id)}
                className={`px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  pitchView === v.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>

          {/* Formations popover trigger */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === 'formation'}
              onClick={() => setOpenMenu((m) => (m === 'formation' ? null : 'formation'))}
              className={`tb-btn px-2 sm:px-2.5 bg-white/6 border border-white/10 ${
                openMenu === 'formation' ? 'bg-emerald-600/30 border-emerald-400/50 text-white' : ''
              }`}
              title="切换阵型、赛制与主客队显示"
            >
              <Users className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span className="hidden sm:inline text-xs">阵型</span>
            </button>

            {openMenu === 'formation' && (
              <div
                className="glass-popover animate-pop-down fixed sm:absolute left-3 right-3 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 top-16 sm:top-[calc(100%+10px)] sm:w-[360px] p-4 rounded-2xl text-xs space-y-3.5 z-40"
                role="region"
                aria-label="阵型与赛制设置"
              >
                {/* Format switcher */}
                <div>
                  <div className="text-[11px] text-slate-400 mb-1.5 font-medium">比赛赛制</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['11v11', '7v7', '5v5'] as MatchFormat[]).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        aria-pressed={matchFormat === fmt}
                        onClick={() => setMatchFormat(fmt)}
                        className={`py-1.5 rounded-xl font-semibold cursor-pointer border transition-colors ${
                          matchFormat === fmt
                            ? 'bg-emerald-600 border-emerald-400/50 text-white'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {MATCH_FORMAT_LABELS[fmt]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Team Visibility */}
                <div>
                  <div className="text-[11px] text-slate-400 mb-1.5 font-medium">场上球队显示</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {visOptions.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={teamVisibility === opt.id}
                        onClick={() => setTeamVisibility(opt.id)}
                        className={`py-1.5 rounded-xl font-medium cursor-pointer border transition-colors ${
                          teamVisibility === opt.id
                            ? 'bg-emerald-600/85 border-emerald-400/50 text-white'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Home Team Formations */}
                {teamVisibility !== 'away' && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] text-emerald-200 font-semibold">
                        主队阵型（下半场 ↑）
                      </span>
                      <span className="text-[11px] text-slate-400">
                        当前 {homeFormation.replace(/^[57]-/, '')}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {formations.map((f) => (
                        <button
                          key={`h-${f.id}`}
                          type="button"
                          onClick={() => applyFormation('home', f.id)}
                          className={`py-1.5 px-1 rounded-lg font-medium cursor-pointer border transition-colors ${
                            homeFormation === f.id
                              ? 'bg-emerald-600 border-emerald-300/60 text-white'
                              : 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/12'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Away Team Formations */}
                {teamVisibility !== 'home' && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] text-slate-200 font-semibold">
                        客队阵型（上半场 ↓）
                      </span>
                      <span className="text-[11px] text-slate-400">
                        当前 {awayFormation.replace(/^[57]-/, '')}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {formations.map((f) => (
                        <button
                          key={`a-${f.id}`}
                          type="button"
                          onClick={() => applyFormation('away', f.id)}
                          className={`py-1.5 px-1 rounded-lg font-medium cursor-pointer border transition-colors ${
                            awayFormation === f.id
                              ? 'bg-slate-200 border-white text-slate-900 font-semibold'
                              : 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/12'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleZones}
            aria-pressed={showZones}
            aria-label="切换 5 通道肋部战术网格"
            title="5 通道肋部 / 三区辅助网格"
            className="tb-btn hidden sm:inline-flex"
          >
            <Grid3X3 className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={flipVertical}
            aria-label="上下镜像翻转攻防方向"
            title="上下镜像翻转"
            className="tb-btn hidden md:inline-flex"
          >
            <ArrowUpDown className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={resetBoard}
            aria-label="重置球场与阵型"
            title="一键重置球场"
            className="tb-btn hidden md:inline-flex"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Right: Appearance/Kits + Export PNG + Fullscreen */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === 'style'}
              aria-label="外观、草坪皮肤与球衣配色"
              title="草坪皮肤与球衣配色"
              onClick={() => setOpenMenu((m) => (m === 'style' ? null : 'style'))}
              className={`tb-btn px-2 bg-white/6 border border-white/10 ${
                openMenu === 'style' ? 'bg-emerald-600/30 border-emerald-400/50 text-white' : ''
              }`}
            >
              <Palette className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span className="hidden lg:inline text-xs">皮肤配色</span>
            </button>

            {openMenu === 'style' && (
              <div
                className="glass-popover animate-pop-down fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-16 sm:top-[calc(100%+10px)] sm:w-[330px] p-4 rounded-2xl text-xs space-y-3.5 z-40"
                role="region"
                aria-label="球场皮肤与球衣配色"
              >
                {/* Turf Skins */}
                <div>
                  <div className="text-[11px] text-slate-400 mb-1.5 font-medium">球场草坪风格</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['classic', 'night', 'whiteboard'] as PitchTheme[]).map((t) => {
                      const pal = PITCH_THEMES[t];
                      const active = pitchTheme === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setPitchTheme(t)}
                          className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border cursor-pointer transition-colors ${
                            active
                              ? 'border-emerald-400 bg-emerald-500/15 text-white'
                              : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          <span
                            className="w-full h-5 rounded-md border border-white/20"
                            style={{
                              background: `repeating-linear-gradient(180deg, ${pal.turfLight} 0 5px, ${pal.turfDark} 5px 10px)`,
                            }}
                          />
                          <span className="font-medium">{pal.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Display toggles */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={showZones}
                    onClick={toggleZones}
                    className={`flex-1 py-1.5 px-2 rounded-xl border text-center cursor-pointer transition-colors ${
                      showZones
                        ? 'bg-emerald-600/30 border-emerald-400/60 text-emerald-200'
                        : 'bg-white/5 border-white/10 text-slate-300'
                    }`}
                  >
                    5通道网格：{showZones ? '开' : '关'}
                  </button>
                  <button
                    type="button"
                    aria-pressed={showRoles}
                    onClick={toggleRoles}
                    className={`flex-1 py-1.5 px-2 rounded-xl border text-center cursor-pointer transition-colors ${
                      showRoles
                        ? 'bg-emerald-600/30 border-emerald-400/60 text-emerald-200'
                        : 'bg-white/5 border-white/10 text-slate-300'
                    }`}
                  >
                    位置标签：{showRoles ? '显' : '隐'}
                  </button>
                </div>

                {/* Mobile quick actions */}
                <div className="flex items-center gap-2 md:hidden">
                  <button
                    type="button"
                    onClick={() => {
                      flipVertical();
                      setOpenMenu(null);
                    }}
                    className="flex-1 py-1.5 rounded-xl bg-white/8 text-slate-200 cursor-pointer"
                  >
                    上下翻转
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetBoard();
                      setOpenMenu(null);
                    }}
                    className="flex-1 py-1.5 rounded-xl bg-white/8 text-slate-200 cursor-pointer"
                  >
                    重置球场
                  </button>
                </div>

                {/* Home kit selector */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] text-slate-300 font-medium">主队球衣（下）</span>
                    <span className="text-[11px] text-emerald-300">{homeKit.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {KIT_PRESETS.map((kit) => {
                      const active = homeKit.name === kit.name;
                      return (
                        <button
                          key={`hk-${kit.name}`}
                          type="button"
                          title={kit.name}
                          aria-label={`主队球衣：${kit.name}`}
                          onClick={() => setHomeKit(kit)}
                          className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                            active ? 'ring-2 ring-emerald-400 ring-offset-2 ring-offset-[#0e251a] scale-110' : 'hover:scale-105'
                          }`}
                          style={{ backgroundColor: kit.fill, borderColor: kit.stroke }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Away kit selector */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] text-slate-300 font-medium">客队球衣（上）</span>
                    <span className="text-[11px] text-emerald-300">{awayKit.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {KIT_PRESETS.map((kit) => {
                      const active = awayKit.name === kit.name;
                      return (
                        <button
                          key={`ak-${kit.name}`}
                          type="button"
                          title={kit.name}
                          aria-label={`客队球衣：${kit.name}`}
                          onClick={() => setAwayKit(kit)}
                          className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                            active ? 'ring-2 ring-emerald-400 ring-offset-2 ring-offset-[#0e251a] scale-110' : 'hover:scale-105'
                          }`}
                          style={{ backgroundColor: kit.fill, borderColor: kit.stroke }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onExportPng}
            aria-disabled={isExporting}
            title="导出 2x 高清竖版 PNG 战术图"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.97] text-white text-xs font-semibold whitespace-nowrap shrink-0 shadow-[0_2px_12px_rgba(16,185,129,0.35)] border border-emerald-300/30 cursor-pointer transition-all"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">{isExporting ? '导出中...' : '导出PNG'}</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? '退出全屏' : '全屏演示'}
            title={isFullscreen ? '退出全屏' : '全屏演示'}
            className="tb-btn hidden sm:inline-flex"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
