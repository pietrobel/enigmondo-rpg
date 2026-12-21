import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Grid3X3,
  Check,
  RotateCcw,
  Undo2,
  Lightbulb,
  Trophy,
  X,
  ChevronRight,
  BookOpen,
} from 'lucide-react';
import { soundFx } from '../../core/sound.ts';
import { LOGIC_LEVELS_PER_GAME, STAGES_PER_LOGIC_LEVEL } from '../../games/campaignTypes.ts';
import { LogicLevelBar } from './LogicLevelBar.tsx';
import {
  CellState,
  NonogramLevel,
  HANDCRAFTED_NONOGRAM_LEVELS,
  buildNonogramCampaignStage,
  isLineSatisfied,
} from './nonogramData.ts';

interface NonogramGameProps {
  initialLevelIndex?: number; // 0..9
  initialStageIndex?: number; // 0..7
  initialClearedStages?: boolean[];
  clearedStagesByLevel?: Record<number, number[]>;
  initialStageDrafts?: Record<string, unknown>;
  onLevelComplete?: (levelNum: number, stagesCompleted: number, starsEarned: number) => void;
  onStageSolved?: (levelNum: number, stageIndex: number) => void;
  onLocationChange?: (levelNum: number, stageIndex: number) => void;
  onStageDraftChange?: (levelNum: number, stageIndex: number, draft: unknown | null) => void;
  onSolveSuccess?: (attempts: number, secondsTaken: number) => void;
}

export const NonogramGame: React.FC<NonogramGameProps> = ({
  initialLevelIndex = 0,
  initialStageIndex = 0,
  initialClearedStages,
  clearedStagesByLevel,
  initialStageDrafts,
  onLevelComplete,
  onStageSolved,
  onLocationChange,
  onStageDraftChange,
  onSolveSuccess,
}) => {
  const clampLevelNumber = (idx: number) =>
    Math.max(1, Math.min(LOGIC_LEVELS_PER_GAME, idx + 1));

  const clampedStartStage = Math.max(0, Math.min(STAGES_PER_LOGIC_LEVEL - 1, initialStageIndex));
  const [levelNumber, setLevelNumber] = useState<number>(() =>
    clampLevelNumber(initialLevelIndex)
  );
  const [stageIdx, setStageIdx] = useState<number>(clampedStartStage);
  const clearedByLevelRef = useRef<Record<number, number[]>>(
    clearedStagesByLevel ? { ...clearedStagesByLevel } : {}
  );
  const draftsCacheRef = useRef<Record<string, unknown>>(
    initialStageDrafts ? { ...initialStageDrafts } : {}
  );
  const skipDraftSyncRef = useRef<boolean>(true);

  const buildMaskForLevel = useCallback(
    (lvlNum: number): boolean[] => {
      const savedList = clearedByLevelRef.current[lvlNum] ?? clearedStagesByLevel?.[lvlNum];
      if (savedList && savedList.length > 0) {
        return Array.from({ length: STAGES_PER_LOGIC_LEVEL }, (_, i) => savedList.includes(i));
      }
      if (
        lvlNum === initialLevelIndex + 1 &&
        initialClearedStages &&
        initialClearedStages.length === STAGES_PER_LOGIC_LEVEL
      ) {
        return [...initialClearedStages];
      }
      return Array.from({ length: STAGES_PER_LOGIC_LEVEL }, () => false);
    },
    [clearedStagesByLevel, initialClearedStages, initialLevelIndex]
  );

  const [clearedStages, setClearedStages] = useState<boolean[]>(() =>
    buildMaskForLevel(clampLevelNumber(initialLevelIndex))
  );

  const [currentLevel, setCurrentLevel] = useState<NonogramLevel>(() =>
    buildNonogramCampaignStage(clampLevelNumber(initialLevelIndex), clampedStartStage + 1)
  );

  const restoreNonogramGrid = useCallback(
    (lvl: NonogramLevel, lvlNum: number, sIdx: number): CellState[][] => {
      const nextGrid: CellState[][] = Array.from({ length: lvl.height }, () =>
        new Array(lvl.width).fill(0) as CellState[]
      );
      const raw = draftsCacheRef.current[`${lvlNum}:${sIdx}`];
      if (raw && typeof raw === 'object' && raw !== null) {
        const stored = (raw as { userGrid?: unknown }).userGrid;
        if (Array.isArray(stored) && stored.length === lvl.height) {
          for (let r = 0; r < lvl.height; r++) {
            const row = stored[r];
            if (!Array.isArray(row) || row.length !== lvl.width) continue;
            for (let c = 0; c < lvl.width; c++) {
              const val = row[c];
              if (val === 0 || val === 1 || val === 2) {
                nextGrid[r][c] = val;
              }
            }
          }
        }
      }
      return nextGrid;
    },
    []
  );

  const [userGrid, setUserGrid] = useState<CellState[][]>(() =>
    restoreNonogramGrid(currentLevel, clampLevelNumber(initialLevelIndex), clampedStartStage)
  );
  const [activeTool, setActiveTool] = useState<'FILL' | 'CROSS' | 'ERASE'>('FILL');
  const [history, setHistory] = useState<CellState[][][]>([]);
  const [seconds, setSeconds] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [totalLevelAttempts, setTotalLevelAttempts] = useState<number>(0);
  const [isSolved, setIsSolved] = useState<boolean>(false);
  const [levelFinished, setLevelFinished] = useState<boolean>(false);
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  const [hintMessage, setHintMessage] = useState<string | null>(null);

  const isMouseDownRef = useRef<boolean>(false);
  const dragPaintToolRef = useRef<CellState | null>(null);

  const loadLevel = useCallback(
    (lvl: NonogramLevel, targetLvlNum = levelNumber, targetStageIdx = stageIdx, skipRestore = false) => {
      skipDraftSyncRef.current = true;
      setCurrentLevel(lvl);
      setUserGrid(
        skipRestore
          ? Array.from({ length: lvl.height }, () => new Array(lvl.width).fill(0) as CellState[])
          : restoreNonogramGrid(lvl, targetLvlNum, targetStageIdx)
      );
      setHistory([]);
      setAttempts(0);
      setIsSolved(false);
      setHintMessage(null);
    },
    [levelNumber, stageIdx, restoreNonogramGrid]
  );

  const handleSelectLevel = useCallback(
    (lvlNum: number) => {
      setLevelNumber(lvlNum);
      setStageIdx(0);
      setClearedStages(buildMaskForLevel(lvlNum));
      setLevelFinished(false);
      setTotalLevelAttempts(0);
      setSeconds(0);
      loadLevel(buildNonogramCampaignStage(lvlNum, 1), lvlNum, 0);
      onLocationChange?.(lvlNum, 0);
    },
    [buildMaskForLevel, loadLevel, onLocationChange]
  );

  useEffect(() => {
    if (skipDraftSyncRef.current) {
      skipDraftSyncRef.current = false;
      return;
    }
    const key = `${levelNumber}:${stageIdx}`;
    const hasMarks = userGrid.some((row) => row.some((c) => c !== 0));
    if (isSolved || !hasMarks) {
      delete draftsCacheRef.current[key];
      onStageDraftChange?.(levelNumber, stageIdx, null);
    } else {
      const payload = { userGrid };
      draftsCacheRef.current[key] = payload;
      onStageDraftChange?.(levelNumber, stageIdx, payload);
    }
  }, [userGrid, isSolved, levelNumber, stageIdx, onStageDraftChange]);

  useEffect(() => {
    if (!showTutorial) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setShowTutorial(false);
      }
    };
    window.addEventListener('keydown', handleEsc, true);
    return () => window.removeEventListener('keydown', handleEsc, true);
  }, [showTutorial]);

  useEffect(() => {
    if (levelFinished) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [levelFinished]);

  useEffect(() => {
    const handleGlobalPointerUp = () => {
      isMouseDownRef.current = false;
      dragPaintToolRef.current = null;
    };
    window.addEventListener('pointerup', handleGlobalPointerUp);
    window.addEventListener('pointercancel', handleGlobalPointerUp);
    return () => {
      window.removeEventListener('pointerup', handleGlobalPointerUp);
      window.removeEventListener('pointercancel', handleGlobalPointerUp);
    };
  }, []);

  const rowStatus = currentLevel.rowClues.map((clues, r) => isLineSatisfied(userGrid[r], clues));
  const colStatus = currentLevel.colClues.map((clues, c) =>
    isLineSatisfied(
      userGrid.map((row) => row[c]),
      clues
    )
  );

  const allSatisfied =
    rowStatus.every(Boolean) &&
    colStatus.every(Boolean) &&
    userGrid.some((row) => row.some((c) => c === 1));

  const applyCellChange = (r: number, c: number, overrideTool?: CellState) => {
    if (isSolved || levelFinished) return;
    setUserGrid((prevGrid) => {
      const currentCell = prevGrid[r][c];
      let nextState: CellState = 0;
      if (overrideTool !== undefined) nextState = overrideTool;
      else if (activeTool === 'FILL') nextState = currentCell === 1 ? 0 : 1;
      else if (activeTool === 'CROSS') nextState = currentCell === 2 ? 0 : 2;
      else nextState = 0;

      if (nextState === currentCell) return prevGrid;
      setHistory((prevHist) => [...prevHist.slice(-20), prevGrid.map((row) => [...row])]);
      const nextGrid = prevGrid.map((row) => [...row]);
      nextGrid[r][c] = nextState;
      soundFx.playClick();
      return nextGrid;
    });
  };

  const handleCellPointerDown = (r: number, c: number, e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    isMouseDownRef.current = true;
    const currentCell = userGrid[r][c];
    if (e.button === 2) {
      const target = currentCell === 2 ? 0 : 2;
      dragPaintToolRef.current = target;
      applyCellChange(r, c, target);
      return;
    }
    const target: CellState =
      activeTool === 'FILL' ? (currentCell === 1 ? 0 : 1) : activeTool === 'CROSS' ? (currentCell === 2 ? 0 : 2) : 0;
    dragPaintToolRef.current = target;
    applyCellChange(r, c, target);
  };

  const handleCellPointerEnter = (r: number, c: number) => {
    if (!isMouseDownRef.current || isSolved || dragPaintToolRef.current === null) return;
    applyCellChange(r, c, dragPaintToolRef.current);
  };

  const handleGridPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isMouseDownRef.current || isSolved || dragPaintToolRef.current === null) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const cellBtn = el?.closest('[data-row][data-col]') as HTMLElement | null;
    if (!cellBtn) return;
    const r = Number(cellBtn.getAttribute('data-row'));
    const c = Number(cellBtn.getAttribute('data-col'));
    if (Number.isInteger(r) && Number.isInteger(c)) applyCellChange(r, c, dragPaintToolRef.current);
  };

  const handleUndo = () => {
    if (history.length === 0 || isSolved) return;
    soundFx.playClick();
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, prev.length - 1));
    setUserGrid(previous);
  };

  const handleReset = () => {
    soundFx.playClick();
    setHistory((prev) => [...prev, userGrid.map((row) => [...row])]);
    setUserGrid(Array.from({ length: currentLevel.height }, () => new Array(currentLevel.width).fill(0)));
    setHintMessage(null);
  };

  const handleGiveHint = () => {
    if (isSolved) return;
    soundFx.playClick();
    for (let r = 0; r < currentLevel.height; r++) {
      for (let c = 0; c < currentLevel.width; c++) {
        const correct = currentLevel.solution[r][c];
        const current = userGrid[r][c];
        if ((correct && current !== 1) || (!correct && current === 1)) {
          applyCellChange(r, c, correct ? 1 : 2);
          setHintMessage(
            `Cella (${r + 1}, ${c + 1}) impostata su ${correct ? 'Pixel pieno' : 'Casella esclusa'}.`
          );
          return;
        }
      }
    }
    setHintMessage('Tutte le celle modificate finora sono corrette!');
  };

  const completeCurrentStage = useCallback(() => {
    soundFx.playVictoryFanfare();
    setIsSolved(true);
    setClearedStages((prev) => prev.map((v, i) => (i === stageIdx ? true : v)));
    const existingCleared = clearedByLevelRef.current[levelNumber] ?? [];
    if (!existingCleared.includes(stageIdx)) {
      clearedByLevelRef.current[levelNumber] = [...existingCleared, stageIdx].sort((a, b) => a - b);
    }
    onStageSolved?.(levelNumber, stageIdx);
    if (stageIdx === STAGES_PER_LOGIC_LEVEL - 1) {
      setLevelFinished(true);
      const tot = totalLevelAttempts + 1;
      const stars = tot <= 10 ? 3 : tot <= 16 ? 2 : 1;
      onLevelComplete?.(levelNumber, STAGES_PER_LOGIC_LEVEL, stars);
      onSolveSuccess?.(Math.max(1, tot), seconds);
    }
  }, [stageIdx, totalLevelAttempts, levelNumber, onLevelComplete, onStageSolved, onSolveSuccess, seconds]);

  useEffect(() => {
    if (allSatisfied && !isSolved && userGrid.some((row) => row.some((c) => c === 1))) {
      completeCurrentStage();
    }
  }, [allSatisfied, isSolved, userGrid, completeCurrentStage]);

  const handleVerify = () => {
    setAttempts((a) => a + 1);
    setTotalLevelAttempts((t) => t + 1);
    if (allSatisfied) {
      completeCurrentStage();
    } else {
      soundFx.playWrongBuzzer();
      setHintMessage('Alcuni indizi numerici di riga o colonna non corrispondono ancora.');
    }
  };

  const handleNextStage = () => {
    soundFx.playClick();
    if (stageIdx < STAGES_PER_LOGIC_LEVEL - 1) {
      const nextIdx = stageIdx + 1;
      setStageIdx(nextIdx);
      loadLevel(buildNonogramCampaignStage(levelNumber, nextIdx + 1), levelNumber, nextIdx);
      onLocationChange?.(levelNumber, nextIdx);
    } else if (levelNumber < LOGIC_LEVELS_PER_GAME) {
      handleSelectLevel(levelNumber + 1);
    }
  };

  void HANDCRAFTED_NONOGRAM_LEVELS;

  const maxRowCluesCount = Math.max(...currentLevel.rowClues.map((clues) => clues.length));
  const maxColCluesCount = Math.max(...currentLevel.colClues.map((clues) => clues.length));
  const cellSizeCls =
    currentLevel.width >= 8
      ? 'w-6 h-6 sm:w-8 sm:h-8'
      : currentLevel.width === 7
      ? 'w-7 h-7 sm:w-8 sm:h-8'
      : 'w-8 h-8 sm:w-9 sm:h-9';
  const rowHCls =
    currentLevel.width >= 8
      ? 'h-6 sm:h-8'
      : currentLevel.width === 7
      ? 'h-7 sm:h-8'
      : 'h-8 sm:h-9';
  const colWCls =
    currentLevel.width >= 8
      ? 'w-6 sm:w-8'
      : currentLevel.width === 7
      ? 'w-7 sm:w-8'
      : 'w-8 sm:w-9';
  const rowClueBoxWidthPx = Math.max(40, maxRowCluesCount * 15 + 12);
  const displayBaseName = currentLevel.nameItalian.replace(/\s*\(\d+×\d+\)/g, '').trim();

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-2.5 text-slate-100 select-none">
      <LogicLevelBar
        gameTitle={`Pixelarium · ${displayBaseName} (${currentLevel.width}×${currentLevel.height})`}
        territoryIndex={9}
        levelNumber={levelNumber}
        stageIndex={stageIdx}
        stagesClearedMask={clearedStages}
        clearedStagesByLevel={clearedByLevelRef.current}
        seconds={seconds}
        accentTone="emerald"
        onSelectLevel={handleSelectLevel}
        onOpenTutorial={() => setShowTutorial(true)}
        onToggleHint={handleGiveHint}
        onResetStage={handleReset}
        onGenerateRandom={() =>
          loadLevel(buildNonogramCampaignStage(levelNumber, stageIdx + 1, Date.now()), levelNumber, stageIdx, true)
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        {/* Left: Nonogram Grid */}
        <div
          className="lg:col-span-7 p-3 rounded-xl bg-slate-950 border border-emerald-500/30 flex items-center overflow-x-auto"
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className="inline-block min-w-fit mx-auto">
            <div className="flex">
              <div
                className="shrink-0 flex items-end justify-end pr-1.5 pb-1 text-[10px] font-mono-math text-emerald-400/75"
                style={{ width: `${rowClueBoxWidthPx}px` }}
              >
                {currentLevel.width}×{currentLevel.height}
              </div>
              <div className="flex gap-1">
                {currentLevel.colClues.map((clueStack, cIdx) => {
                  const sat = colStatus[cIdx];
                  return (
                    <div
                      key={cIdx}
                      className={`${colWCls} flex flex-col items-center justify-end pb-1 gap-0.5 rounded-t ${
                        sat ? 'bg-emerald-950/45 text-emerald-300 font-black' : 'text-slate-400 font-semibold'
                      }`}
                      style={{ height: `${Math.max(40, maxColCluesCount * 14 + 8)}px` }}
                    >
                      {clueStack.map((num, i) => (
                        <span key={i} className="text-[11px] font-mono-math leading-none">
                          {num}
                        </span>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>

            <div onPointerMove={handleGridPointerMove} className="flex flex-col gap-1 mt-1 touch-none">
              {userGrid.map((row, rIdx) => {
                const isRowSat = rowStatus[rIdx];
                return (
                  <div key={rIdx} className="flex items-center">
                    <div
                      className={`shrink-0 ${rowHCls} flex items-center justify-end px-1.5 gap-1 rounded-l whitespace-nowrap ${
                        isRowSat ? 'bg-emerald-950/45 text-emerald-300 font-black' : 'text-slate-400 font-semibold'
                      }`}
                      style={{ width: `${rowClueBoxWidthPx}px` }}
                    >
                      {currentLevel.rowClues[rIdx].map((num, i) => (
                        <span key={i} className="text-[11px] font-mono-math leading-none">
                          {num}
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-1">
                      {row.map((cellState, cIdx) => {
                        const isFilled = cellState === 1;
                        const isCrossed = cellState === 2;
                        return (
                          <button
                            key={cIdx}
                            type="button"
                            data-row={rIdx}
                            data-col={cIdx}
                            onPointerDown={(e) => handleCellPointerDown(rIdx, cIdx, e)}
                            onPointerEnter={() => handleCellPointerEnter(rIdx, cIdx)}
                            disabled={isSolved}
                            className={`${cellSizeCls} rounded border flex items-center justify-center touch-none cursor-pointer ${
                              isFilled
                                ? 'bg-emerald-400 border-emerald-200'
                                : isCrossed
                                ? 'bg-slate-900 border-rose-800/70 text-rose-400'
                                : 'bg-slate-900 border-slate-800 hover:border-emerald-500/50'
                            }`}
                          >
                            {isCrossed && <X className="w-3.5 h-3.5 text-rose-400" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Tool Palette & Verification */}
        <div className="lg:col-span-5 rounded-xl bg-slate-950 border border-slate-800 p-3.5 flex flex-col justify-between gap-2.5">
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
              <Grid3X3 className="w-4 h-4" />
              <span>Strumenti di Disegno</span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setActiveTool('FILL');
                }}
                className={`py-2 px-2 rounded-lg border text-xs font-bold cursor-pointer ${
                  activeTool === 'FILL'
                    ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                    : 'bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                Colora
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setActiveTool('CROSS');
                }}
                className={`py-2 px-2 rounded-lg border text-xs font-bold cursor-pointer ${
                  activeTool === 'CROSS'
                    ? 'bg-rose-500 border-rose-300 text-slate-950'
                    : 'bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                Escludi (X)
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setActiveTool('ERASE');
                }}
                className={`py-2 px-2 rounded-lg border text-xs font-bold cursor-pointer ${
                  activeTool === 'ERASE'
                    ? 'bg-amber-400 border-amber-200 text-slate-950'
                    : 'bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                Gomma
              </button>
            </div>

            <p className="text-[11px] text-slate-400">
              Puoi trascinare il dito o il mouse sulle celle. Le righe e colonne completate diventano verdi.
            </p>

            {hintMessage && (
              <div className="p-2 rounded-lg bg-emerald-950/45 border border-emerald-500/40 text-xs text-emerald-200 flex items-center justify-between gap-2">
                <div className="flex items-start gap-1.5">
                  <Lightbulb className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                  <span>{hintMessage}</span>
                </div>
                <button type="button" onClick={() => setHintMessage(null)} className="cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={handleUndo}
                disabled={history.length === 0 || isSolved}
                className="flex-1 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 disabled:opacity-40 flex items-center justify-center gap-1 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Annulla</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                disabled={isSolved}
                className="flex-1 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 disabled:opacity-40 flex items-center justify-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Azzera</span>
              </button>
            </div>

            {!isSolved ? (
              <button
                type="button"
                onClick={handleVerify}
                className="w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Verifica Crucipixel</span>
              </button>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/60 space-y-2 text-xs">
                <div className="flex items-start gap-2">
                  <Trophy className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-emerald-300">
                      {levelFinished
                        ? `Livello ${levelNumber}/10 Completato!`
                        : `Mosaico ${stageIdx + 1}/${STAGES_PER_LOGIC_LEVEL} svelato: ${currentLevel.nameItalian}!`}
                    </div>
                  </div>
                </div>
                {(!levelFinished || levelNumber < LOGIC_LEVELS_PER_GAME) && (
                  <button
                    type="button"
                    onClick={handleNextStage}
                    className="w-full py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>
                      {levelFinished
                        ? `Passa al Livello ${levelNumber + 1}`
                        : `Prossimo Mosaico (${stageIdx + 2}/${STAGES_PER_LOGIC_LEVEL})`}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {showTutorial && (
        <div role="dialog" aria-modal="true" aria-label="Guida al Nonogram" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90">
          <div className="w-full max-w-md bg-slate-900 border border-emerald-500/40 rounded-2xl p-5 shadow-2xl space-y-3 text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2 font-bold text-sm text-emerald-300">
                <BookOpen className="w-4 h-4" />
                <span>Guida al Nonogram (Crucipixel)</span>
              </div>
              <button type="button" aria-label="Chiudi guida" onClick={() => setShowTutorial(false)} className="p-1 text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-slate-300">
              <p><strong>1. Numeri e dimensioni:</strong> ogni numero indica un blocco consecutivo di caselle piene sulla riga (larghezza {currentLevel.width}) o sulla colonna (altezza {currentLevel.height}).</p>
              <p><strong>2. Spazio obbligatorio:</strong> tra un blocco e il successivo deve esserci almeno una casella vuota (es. in una riga da 5 caselle, l’indizio <span className="font-mono-math text-emerald-300">2 1</span> occupa almeno 2 + 1 spazio + 1 = 4 caselle).</p>
              <p><strong>3. Crocette (X):</strong> usa il tasto destro o lo strumento <em>Escludi (X)</em> per segnare le caselle certamente vuote.</p>
            </div>
            <button type="button" onClick={() => setShowTutorial(false)} className="w-full py-2 rounded-lg bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer">
              Ho capito
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
