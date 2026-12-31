import React, { useEffect, useState } from 'react';
import { GitCompareArrows, Play, PlaySquare, Sliders, Swords } from 'lucide-react';
import { MatchupPanel } from './components/MatchupPanel';
import { RoleEditDialog } from './components/RoleEditDialog';
import { SimulatorPitch } from './components/SimulatorPitch';
import { StaticBoardWorkspace } from './components/StaticBoardWorkspace';
import { DefenseLineIcon, FootballIcon } from './components/TacticPhaseIcons';
import { TacticsControlPanel } from './components/TacticsControlPanel';
import { TopHeader } from './components/TopHeader';
import { useSimulatorStore } from './store/useSimulatorStore';
import type { BoardMode } from './types/fm26';

type MobileTab = 'pitch' | 'tactics' | 'matchup';

const MOBILE_MODES: { id: BoardMode; label: string; icon: React.ReactNode }[] = [
  { id: 'simulate', label: '2D 演练', icon: <Play className="w-3 h-3" aria-hidden="true" /> },
  { id: 'ip', label: '持球 IP', icon: <FootballIcon className="w-3 h-3" /> },
  { id: 'oop', label: '无球 OOP', icon: <DefenseLineIcon className="w-3 h-3" /> },
  { id: 'morph', label: '变形', icon: <GitCompareArrows className="w-3 h-3" aria-hidden="true" /> },
];

export const App: React.FC = () => {
  const [mobileTab, setMobileTab] = useState<MobileTab>('pitch');
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);

  const appMode = useSimulatorStore((s) => s.appMode);
  const boardMode = useSimulatorStore((s) => s.boardMode);
  const setBoardMode = useSimulatorStore((s) => s.setBoardMode);
  const toast = useSimulatorStore((s) => s.toast);
  const statusMessage = useSimulatorStore((s) => s.statusMessage);
  const togglePlaying = useSimulatorStore((s) => s.togglePlaying);
  const jumpToPhase = useSimulatorStore((s) => s.jumpToPhase);

  const stepFrame = useSimulatorStore((s) => s.stepFrame);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (appMode !== 'fm26') return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.closest('dialog[open]'))
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlaying();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepFrame(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepFrame(1);
      } else if (e.key === '1') {
        jumpToPhase('buildup');
      } else if (e.key === '2') {
        jumpToPhase('progression');
      } else if (e.key === '3') {
        jumpToPhase('finishing');
      } else if (e.key === '4') {
        jumpToPhase('oop-transition');
      } else if (e.key === '5') {
        jumpToPhase('our-high-press');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appMode, jumpToPhase, stepFrame, togglePlaying]);

  return (
    <div className="h-[100dvh] w-full flex flex-col overflow-hidden bg-[#dddad1]">
      {/* Preston Deep Navy Broadcast Top Studio Bar */}
      <TopHeader
        leftOpen={leftOpen}
        rightOpen={rightOpen}
        onToggleLeft={() => setLeftOpen((v) => !v)}
        onToggleRight={() => setRightOpen((v) => !v)}
      />

      {appMode === 'fm26' ? (
        <>
          {/* Mobile Compact Mode Strip (< md) */}
          <div className="md:hidden shrink-0 px-3 pt-1.5 pb-0.5 flex justify-center bg-[#dddad1]">
            <div className="flex items-center gap-1 bg-[#cfcac0] p-0.5 rounded-lg">
              {MOBILE_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={boardMode === m.id}
                  onClick={() => setBoardMode(m.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    boardMode === m.id
                      ? m.id === 'oop'
                        ? 'bg-[#1d4ed8] text-white'
                        : 'bg-[#059669] text-white'
                      : 'text-[#3d4d63]'
                  }`}
                >
                  {m.icon}
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Seamless Edge-to-Edge Pro Studio Workspace */}
          <main className="flex-1 min-h-0 w-full flex overflow-hidden">
            {/* Left Sidebar: High-Contrast Single-Column FM26 Instructions & 11 Dual-Phase Roles */}
            <div
              className={`${
                mobileTab === 'tactics' ? 'flex w-full' : 'hidden'
              } ${leftOpen ? 'lg:flex' : 'lg:hidden'} lg:w-[324px] xl:w-[346px] shrink-0 h-full min-h-0 flex-col`}
            >
              <TacticsControlPanel />
            </div>

            {/* Center Main Stage: Oversized Fresh-Green Vertical Pitch */}
            <div
              className={`${
                mobileTab === 'pitch' ? 'flex' : 'hidden'
              } lg:flex flex-1 min-w-0 h-full min-h-0 flex-col`}
            >
              <SimulatorPitch />
            </div>

            {/* Right Sidebar: Broadcast Matchup & Counter Studio */}
            <div
              className={`${
                mobileTab === 'matchup' ? 'flex w-full' : 'hidden'
              } ${rightOpen ? 'lg:flex' : 'lg:hidden'} lg:w-[322px] xl:w-[360px] shrink-0 h-full min-h-0 flex-col`}
            >
              <MatchupPanel />
            </div>
          </main>

          {/* Mobile Bottom Navigation (< 1024px) */}
          <nav aria-label="移动端视图切换" className="lg:hidden shrink-0 px-3 pb-2 pt-1 bg-[#dddad1]">
            <div className="glass-dock rounded-xl p-1 grid grid-cols-3 gap-1">
              <button
                type="button"
                aria-pressed={mobileTab === 'pitch'}
                onClick={() => setMobileTab('pitch')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                  mobileTab === 'pitch' ? 'bg-[#14243e] text-white' : 'text-[#4e5d73]'
                }`}
              >
                <PlaySquare className="w-4 h-4" aria-hidden="true" />
                2D 球场
              </button>
              <button
                type="button"
                aria-pressed={mobileTab === 'tactics'}
                onClick={() => setMobileTab('tactics')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                  mobileTab === 'tactics' ? 'bg-[#14243e] text-white' : 'text-[#4e5d73]'
                }`}
              >
                <Sliders className="w-4 h-4" aria-hidden="true" />
                总览/指令
              </button>
              <button
                type="button"
                aria-pressed={mobileTab === 'matchup'}
                onClick={() => setMobileTab('matchup')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                  mobileTab === 'matchup' ? 'bg-[#14243e] text-white' : 'text-[#4e5d73]'
                }`}
              >
                <Swords className="w-4 h-4" aria-hidden="true" />
                对位破局
              </button>
            </div>
          </nav>
        </>
      ) : (
        /* Pure Static Free Draggable Tactical Board Mode */
        <main className="flex-1 min-h-0 w-full flex overflow-hidden">
          <StaticBoardWorkspace leftOpen={leftOpen} />
        </main>
      )}

      {/* Subtle Toast Positioned Above Bottom Bar */}
      {toast && (
        <div
          aria-hidden="true"
          className="animate-fade-slide pointer-events-none fixed bottom-24 lg:bottom-[92px] left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#14243e] text-[#f7f5f0] border border-white/15 text-xs font-bold shadow-xl"
        >
          {toast}
        </div>
      )}

      {/* Accessible Live Region */}
      <p role="status" aria-live="polite" className="sr-only">
        {statusMessage}
      </p>

      {/* FM26 Dual-Phase 79-Role & PI Modal */}
      <RoleEditDialog />
    </div>
  );
};

export default App;
