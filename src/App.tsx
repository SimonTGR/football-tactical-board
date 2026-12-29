import React, { useEffect, useState } from 'react';
import { PlaySquare, Sliders, Swords } from 'lucide-react';
import { MatchupPanel } from './components/MatchupPanel';
import { RoleEditDialog } from './components/RoleEditDialog';
import { SimulatorPitch } from './components/SimulatorPitch';
import { TacticsControlPanel } from './components/TacticsControlPanel';
import { TopHeader } from './components/TopHeader';
import { useSimulatorStore } from './store/useSimulatorStore';

type MobileTab = 'pitch' | 'tactics' | 'matchup';

export const App: React.FC = () => {
  const [mobileTab, setMobileTab] = useState<MobileTab>('pitch');
  const toast = useSimulatorStore((s) => s.toast);
  const statusMessage = useSimulatorStore((s) => s.statusMessage);
  const togglePlaying = useSimulatorStore((s) => s.togglePlaying);
  const jumpToPhase = useSimulatorStore((s) => s.jumpToPhase);

  // Global keyboard shortcuts (Space = Play/Pause, 1-4 = Jump Simulation Phases)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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
      } else if (e.key === '1') {
        jumpToPhase('buildup');
      } else if (e.key === '2') {
        jumpToPhase('progression');
      } else if (e.key === '3') {
        jumpToPhase('finishing');
      } else if (e.key === '4') {
        jumpToPhase('oop-transition');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [jumpToPhase, togglePlaying]);

  return (
    <div className="h-[100dvh] w-full flex flex-col overflow-hidden">
      {/* Top Command Header */}
      <TopHeader />

      {/* Main 3-Column Desktop Tactical Cockpit / Tabbed Mobile View */}
      <main className="flex-1 min-h-0 w-full px-2.5 sm:px-4 pb-2.5 pt-1 flex gap-3 overflow-hidden">
        {/* Left Column: FM26 Mentality, Instructions & 11-Man IP/OOP Role Roster */}
        <div
          className={`${
            mobileTab === 'tactics' ? 'flex w-full' : 'hidden'
          } lg:flex lg:w-[318px] xl:w-[336px] shrink-0 h-full min-h-0 flex-col`}
        >
          <TacticsControlPanel />
        </div>

        {/* Center Column: Sunlit Fresh-Green Vertical 2D Pitch & Simulator */}
        <div
          className={`${
            mobileTab === 'pitch' ? 'flex' : 'hidden'
          } lg:flex flex-1 min-w-0 h-full min-h-0 flex-col`}
        >
          <SimulatorPitch />
        </div>

        {/* Right Column: Opponent Matchup Breakdown & 1-Click Counter Advice */}
        <div
          className={`${
            mobileTab === 'matchup' ? 'flex w-full' : 'hidden'
          } lg:flex lg:w-[318px] xl:w-[336px] shrink-0 h-full min-h-0 flex-col`}
        >
          <MatchupPanel />
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar (< 1024px) */}
      <nav
        aria-label="移动端视图切换"
        className="lg:hidden shrink-0 px-3 pb-2 pt-1"
      >
        <div className="studio-pill rounded-2xl p-1 grid grid-cols-3 gap-1">
          <button
            type="button"
            aria-pressed={mobileTab === 'pitch'}
            onClick={() => setMobileTab('pitch')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              mobileTab === 'pitch' ? 'bg-[#0f2557] text-white' : 'text-slate-600'
            }`}
          >
            <PlaySquare className="w-4 h-4" aria-hidden="true" />
            2D 球场
          </button>
          <button
            type="button"
            aria-pressed={mobileTab === 'tactics'}
            onClick={() => setMobileTab('tactics')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              mobileTab === 'tactics' ? 'bg-[#0f2557] text-white' : 'text-slate-600'
            }`}
          >
            <Sliders className="w-4 h-4" aria-hidden="true" />
            指令/角色
          </button>
          <button
            type="button"
            aria-pressed={mobileTab === 'matchup'}
            onClick={() => setMobileTab('matchup')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              mobileTab === 'matchup' ? 'bg-[#0f2557] text-white' : 'text-slate-600'
            }`}
          >
            <Swords className="w-4 h-4" aria-hidden="true" />
            对位破局
          </button>
        </div>
      </nav>

      {/* Floating Toast Notification */}
      {toast && (
        <div
          aria-hidden="true"
          className="animate-fade-slide pointer-events-none fixed bottom-24 lg:bottom-[88px] left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#0f2557] text-white text-xs font-semibold shadow-lg ring-1 ring-white/15"
        >
          {toast}
        </div>
      )}

      {/* Accessible Screen Reader Live Region */}
      <p role="status" aria-live="polite" className="sr-only">
        {statusMessage}
      </p>

      {/* Native FM26 Dual-Phase Role Editor Modal */}
      <RoleEditDialog />
    </div>
  );
};

export default App;
