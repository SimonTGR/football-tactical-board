import React, { useEffect, useRef, useState } from 'react';
import { BottomDock } from './components/BottomDock';
import {
  PlayerEditDialog,
  TacticsLibraryDialog,
  TextAnnotationDialog,
} from './components/Dialogs';
import { PitchCanvas } from './components/PitchCanvas';
import { TopBar } from './components/TopBar';
import { useBoardStore } from './store/useBoardStore';
import type { Point, ToolType } from './types';
import { exportBoardToPng } from './utils/exportPng';

const SHORTCUT_TOOLS: Record<string, ToolType> = {
  v: 'select',
  '1': 'arrow',
  '2': 'dashed-arrow',
  '3': 'curved-arrow',
  '4': 'wavy-arrow',
  '5': 'zone-rect',
  '6': 'zone-ellipse',
  '7': 'freehand',
  t: 'text',
};

export const App: React.FC = () => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [pendingTextPoint, setPendingTextPoint] = useState<Point | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const title = useBoardStore((s) => s.title);
  const matchFormat = useBoardStore((s) => s.matchFormat);
  const homeFormation = useBoardStore((s) => s.homeFormation);
  const awayFormation = useBoardStore((s) => s.awayFormation);
  const teamVisibility = useBoardStore((s) => s.teamVisibility);
  const pitchTheme = useBoardStore((s) => s.pitchTheme);
  const pitchView = useBoardStore((s) => s.pitchView);
  const statusMessage = useBoardStore((s) => s.statusMessage);
  const toastMessage = useBoardStore((s) => s.toastMessage);

  const setActiveTool = useBoardStore((s) => s.setActiveTool);
  const setSelected = useBoardStore((s) => s.setSelected);
  const deleteSelected = useBoardStore((s) => s.deleteSelected);
  const undo = useBoardStore((s) => s.undo);
  const redo = useBoardStore((s) => s.redo);
  const notify = useBoardStore((s) => s.notify);

  // Global keyboard shortcuts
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

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }

      if (e.key === 'Escape') {
        setActiveTool('select');
        setSelected(null);
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        const sel = useBoardStore.getState().selected;
        if (sel) {
          e.preventDefault();
          deleteSelected();
        }
        return;
      }

      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        const tool = SHORTCUT_TOOLS[e.key.toLowerCase()];
        if (tool) {
          e.preventDefault();
          setActiveTool(tool);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deleteSelected, redo, setActiveTool, setSelected, undo]);

  const handleExportPng = async () => {
    if (!svgRef.current || isExporting) return;
    setIsExporting(true);
    try {
      const cleanHome = homeFormation.replace(/^[57]-/, '');
      const cleanAway = awayFormation.replace(/^[57]-/, '');
      const subtitle =
        teamVisibility === 'both'
          ? `${matchFormat} · 主 ${cleanHome} vs 客 ${cleanAway}`
          : teamVisibility === 'home'
            ? `${matchFormat} · 主队 ${cleanHome}`
            : `${matchFormat} · 客队 ${cleanAway}`;

      await exportBoardToPng(svgRef.current, {
        title,
        subtitle,
        theme: pitchTheme,
        view: pitchView,
        scale: 2,
      });
      notify('高清竖版 PNG 战术图已导出');
    } catch {
      notify('导出失败，请稍后重试');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="h-[100dvh] w-full flex flex-col overflow-hidden">
      {/* Top Header Controls */}
      <TopBar
        onOpenLibrary={() => setLibraryOpen(true)}
        onExportPng={handleExportPng}
        isExporting={isExporting}
      />

      {/* Main Stage: Centered Vertical Classic Green Pitch */}
      <main className="flex-1 min-h-0 w-full flex flex-col">
        <PitchCanvas
          svgRef={svgRef}
          onRequestNewText={(pt) => setPendingTextPoint(pt)}
        />
      </main>

      {/* Bottom Floating Tool Dock */}
      <BottomDock />

      {/* Subtle status toast above bottom dock */}
      {toastMessage && (
        <div
          aria-hidden="true"
          className="glass-popover animate-pop-up pointer-events-none fixed bottom-20 left-1/2 -translate-x-1/2 z-40 px-4 py-1.5 rounded-full text-xs font-medium text-emerald-200 border border-emerald-400/30"
        >
          {toastMessage}
        </div>
      )}

      {/* Persistent live region for screen reader announcements */}
      <p role="status" aria-live="polite" className="sr-only">
        {statusMessage}
      </p>

      {/* Native Accessible Modals */}
      <PlayerEditDialog />
      <TextAnnotationDialog
        pendingPoint={pendingTextPoint}
        onCloseNew={() => setPendingTextPoint(null)}
      />
      <TacticsLibraryDialog
        isOpen={libraryOpen}
        onClose={() => setLibraryOpen(false)}
      />
    </div>
  );
};

export default App;
