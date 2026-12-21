import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Grid,
  Trophy,
  Check,
  RotateCcw,
  Undo2,
  Lightbulb,
  BookOpen,
  X,
  ChevronRight,
  AlertCircle,
  Eraser,
} from 'lucide-react';
import { soundFx } from '../../core/sound.ts';
import { LOGIC_LEVELS_PER_GAME, STAGES_PER_LOGIC_LEVEL } from '../../games/campaignTypes.ts';
import { LogicLevelBar } from './LogicLevelBar.tsx';
import {
  SudokuLevel,
  HANDCRAFTED_SUDOKU_LEVELS,
  buildSudokuCampaignStage,
} from './sudokuData.ts';

interface SudokuMiniGameProps {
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
  isStandalone?: boolean;
  // Legacy props compatibility
  grid?: (number | null)[][];
  targetRow?: number;
  targetCol?: number;
}

function solveSudokuGrid(
  initial: (number | null)[][],
  size: number,
  boxW: number,
  boxH: number
): number[][] {
  const board = initial.map((row) => row.map((v) => v ?? 0));
  const isValid = (r: number, c: number, val: number): boolean => {
    for (let i = 0; i < size; i++) {
      if (board[r][i] === val || board[i][c] === val) return false;
    }
    const br = Math.floor(r / boxH) * boxH;
    const bc = Math.floor(c / boxW) * boxW;
    for (let rr = 0; rr < boxH; rr++) {
      for (let cc = 0; cc < boxW; cc++) {
        if (board[br + rr][bc + cc] === val) return false;
      }
    }
    return true;
  };

  const backtrack = (): boolean => {
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (board[r][c] === 0) {
          for (let v = 1; v <= size; v++) {
            if (isValid(r, c, v)) {
              board[r][c] = v;
              if (backtrack()) return true;
              board[r][c] = 0;
            }
          }
          return false;
        }
      }
    }
    return true;
  };
  backtrack();
  return board;
}

export const SudokuMiniGame: React.FC<SudokuMiniGameProps> = ({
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
  grid: legacyGrid,
}) => {
  const isLegacySingle = Boolean(legacyGrid);

  const clampedStartStage = Math.max(0, Math.min(STAGES_PER_LOGIC_LEVEL - 1, initialStageIndex));
  const [levelNumber, setLevelNumber] = useState<number>(() =>
    Math.max(1, Math.min(LOGIC_LEVELS_PER_GAME, initialLevelIndex + 1))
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
    buildMaskForLevel(Math.max(1, Math.min(LOGIC_LEVELS_PER_GAME, initialLevelIndex + 1)))
  );

  const [currentLevel, setCurrentLevel] = useState<SudokuLevel>(() => {
    if (isLegacySingle && legacyGrid) {
      const size = legacyGrid.length as 4 | 6 | 9;
      const boxW = size === 4 ? 2 : 3;
      const boxH = size === 4 ? 2 : size === 6 ? 2 : 3;
      return {
        id: 'legacy_sudoku_lvl',
        nameItalian: 'Il Santuario dei Mosaici',
        loreItalian: 'Completa la griglia rispettando le regole del Sudoku.',
        difficulty: 'Facile',
        size,
        boxWidth: boxW,
        boxHeight: boxH,
        initialGrid: legacyGrid,
        solutionGrid: solveSudokuGrid(legacyGrid, size, boxW, boxH),
        ruleExplanationItalian: 'Nessun numero può ripetersi nella stessa riga, colonna o riquadro.',
        hintItalian: 'Guarda i numeri già presenti nella stessa riga e colonna.',
      };
    }
    return buildSudokuCampaignStage(levelNumber, clampedStartStage + 1);
  });

  const restoreSudokuGrid = useCallback(
    (lvl: SudokuLevel, lvlNum: number, sIdx: number): (number | null)[][] => {
      const nextGrid = lvl.initialGrid.map((row) => [...row]);
      if (isLegacySingle) return nextGrid;
      const raw = draftsCacheRef.current[`${lvlNum}:${sIdx}`];
      if (raw && typeof raw === 'object' && raw !== null) {
        const storedGrid = (raw as { grid?: unknown }).grid;
        if (Array.isArray(storedGrid) && storedGrid.length === lvl.size) {
          for (let r = 0; r < lvl.size; r++) {
            const row = storedGrid[r];
            if (!Array.isArray(row) || row.length !== lvl.size) continue;
            for (let c = 0; c < lvl.size; c++) {
              if (lvl.initialGrid[r][c] !== null) continue;
              const val = row[c];
              if (typeof val === 'number' && Number.isInteger(val) && val >= 1 && val <= lvl.size) {
                nextGrid[r][c] = val;
              }
            }
          }
        }
      }
      return nextGrid;
    },
    [isLegacySingle]
  );

  const [grid, setGrid] = useState<(number | null)[][]>(() =>
    restoreSudokuGrid(currentLevel, levelNumber, clampedStartStage)
  );
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
  const [history, setHistory] = useState<(number | null)[][][]>([]);
  const [seconds, setSeconds] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [totalLevelAttempts, setTotalLevelAttempts] = useState<number>(0);
  const [isSolved, setIsSolved] = useState<boolean>(false);
  const [levelFinished, setLevelFinished] = useState<boolean>(false);
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  const [hintMessage, setHintMessage] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const loadLevel = useCallback(
    (lvl: SudokuLevel, targetLvlNum = levelNumber, targetStageIdx = stageIdx, skipRestore = false) => {
      skipDraftSyncRef.current = true;
      setCurrentLevel(lvl);
      setGrid(
        skipRestore
          ? lvl.initialGrid.map((row) => [...row])
          : restoreSudokuGrid(lvl, targetLvlNum, targetStageIdx)
      );
      setSelectedCell(null);
      setHistory([]);
      setAttempts(0);
      setIsSolved(false);
      setHintMessage(null);
      setValidationError(null);
    },
    [levelNumber, stageIdx, restoreSudokuGrid]
  );

  const handleSelectLevel = (lvlNum: number) => {
    setLevelNumber(lvlNum);
    setStageIdx(0);
    setClearedStages(buildMaskForLevel(lvlNum));
    setLevelFinished(false);
    setTotalLevelAttempts(0);
    setSeconds(0);
    loadLevel(buildSudokuCampaignStage(lvlNum, 1), lvlNum, 0);
    onLocationChange?.(lvlNum, 0);
  };

  useEffect(() => {
    if (isLegacySingle) return;
    if (skipDraftSyncRef.current) {
      skipDraftSyncRef.current = false;
      return;
    }
    const key = `${levelNumber}:${stageIdx}`;
    let hasFilled = false;
    for (let r = 0; r < currentLevel.size; r++) {
      for (let c = 0; c < currentLevel.size; c++) {
        if (currentLevel.initialGrid[r]?.[c] === null && grid[r]?.[c] !== null) {
          hasFilled = true;
          break;
        }
      }
      if (hasFilled) break;
    }
    if (isSolved || !hasFilled) {
      delete draftsCacheRef.current[key];
      onStageDraftChange?.(levelNumber, stageIdx, null);
    } else {
      const payload = { grid };
      draftsCacheRef.current[key] = payload;
      onStageDraftChange?.(levelNumber, stageIdx, payload);
    }
  }, [grid, currentLevel.initialGrid, currentLevel.size, isSolved, isLegacySingle, levelNumber, stageIdx, onStageDraftChange]);

  useEffect(() => {
    if (levelFinished || (isLegacySingle && isSolved)) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [levelFinished, isLegacySingle, isSolved]);

  const isCellFixed = useCallback(
    (r: number, c: number) => currentLevel.initialGrid[r]?.[c] !== null,
    [currentLevel]
  );

  useEffect(() => {
    if (selectedCell) return;
    for (let r = 0; r < currentLevel.size; r++) {
      for (let c = 0; c < currentLevel.size; c++) {
        if (!isCellFixed(r, c) && grid[r]?.[c] === null) {
          setSelectedCell([r, c]);
          return;
        }
      }
    }
  }, [grid, isCellFixed, selectedCell, currentLevel.size]);

  const handleInputNumber = useCallback(
    (val: number | null) => {
      if (isSolved || levelFinished || !selectedCell) return;
      const [r, c] = selectedCell;
      if (isCellFixed(r, c)) return;

      soundFx.playClick();
      setHistory((prev) => [...prev, grid.map((row) => [...row])]);
      setGrid((prev) => {
        const next = prev.map((row) => [...row]);
        next[r][c] = val;
        return next;
      });
      setValidationError(null);

      if (val !== null) {
        let foundNext = false;
        for (let rowIdx = 0; rowIdx < currentLevel.size; rowIdx++) {
          for (let colIdx = 0; colIdx < currentLevel.size; colIdx++) {
            if (!isCellFixed(rowIdx, colIdx) && !(rowIdx === r && colIdx === c) && grid[rowIdx]?.[colIdx] === null) {
              setSelectedCell([rowIdx, colIdx]);
              foundNext = true;
              break;
            }
          }
          if (foundNext) break;
        }
      }
    },
    [isSolved, levelFinished, selectedCell, isCellFixed, grid, currentLevel.size]
  );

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
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showTutorial || isSolved || !selectedCell) return;
      if (e.key >= '1' && e.key <= String(currentLevel.size)) {
        handleInputNumber(parseInt(e.key, 10));
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        handleInputNumber(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showTutorial, isSolved, selectedCell, currentLevel.size, handleInputNumber]);

  const conflicts = useMemo(() => {
    const set = new Set<string>();
    const { size, boxWidth: boxW, boxHeight: boxH } = currentLevel;

    for (let r = 0; r < size; r++) {
      const seen = new Map<number, number[]>();
      for (let c = 0; c < size; c++) {
        const v = grid[r]?.[c];
        if (v !== null && v !== undefined) {
          if (!seen.has(v)) seen.set(v, []);
          seen.get(v)!.push(c);
        }
      }
      seen.forEach((cols) => {
        if (cols.length > 1) cols.forEach((c) => set.add(`${r}-${c}`));
      });
    }

    for (let c = 0; c < size; c++) {
      const seen = new Map<number, number[]>();
      for (let r = 0; r < size; r++) {
        const v = grid[r]?.[c];
        if (v !== null && v !== undefined) {
          if (!seen.has(v)) seen.set(v, []);
          seen.get(v)!.push(r);
        }
      }
      seen.forEach((rows) => {
        if (rows.length > 1) rows.forEach((r) => set.add(`${r}-${c}`));
      });
    }

    for (let br = 0; br < size; br += boxH) {
      for (let bc = 0; bc < size; bc += boxW) {
        const seen = new Map<number, [number, number][]>();
        for (let r = 0; r < boxH; r++) {
          for (let c = 0; c < boxW; c++) {
            const v = grid[br + r]?.[bc + c];
            if (v !== null && v !== undefined) {
              if (!seen.has(v)) seen.set(v, []);
              seen.get(v)!.push([br + r, bc + c]);
            }
          }
        }
        seen.forEach((coords) => {
          if (coords.length > 1) coords.forEach(([r, c]) => set.add(`${r}-${c}`));
        });
      }
    }
    return set;
  }, [grid, currentLevel]);

  const handleUndo = () => {
    if (history.length === 0 || isSolved) return;
    soundFx.playClick();
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, h.length - 1));
    setGrid(prev);
    setValidationError(null);
  };

  const handleReset = () => {
    soundFx.playClick();
    setHistory((prev) => [...prev, grid.map((row) => [...row])]);
    setGrid(currentLevel.initialGrid.map((row) => [...row]));
    setSelectedCell(null);
    setValidationError(null);
    setHintMessage(null);
  };

  const handleVerify = () => {
    const nextAtt = attempts + 1;
    setAttempts(nextAtt);
    setTotalLevelAttempts((t) => t + 1);

    for (let r = 0; r < currentLevel.size; r++) {
      for (let c = 0; c < currentLevel.size; c++) {
        if (grid[r]?.[c] === null) {
          soundFx.playWrongBuzzer();
          setValidationError('Ci sono ancora celle vuote da completare!');
          return;
        }
      }
    }

    if (conflicts.size > 0) {
      soundFx.playWrongBuzzer();
      setValidationError('Sono presenti cifre duplicate evidenziate in rosso.');
      return;
    }

    soundFx.playVictoryFanfare();
    setIsSolved(true);
    setValidationError(null);

    if (isLegacySingle) {
      onSolveSuccess?.(nextAtt, seconds);
    } else {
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
    }
  };

  const handleNextStage = () => {
    soundFx.playClick();
    if (stageIdx < STAGES_PER_LOGIC_LEVEL - 1) {
      const nextIdx = stageIdx + 1;
      setStageIdx(nextIdx);
      loadLevel(buildSudokuCampaignStage(levelNumber, nextIdx + 1), levelNumber, nextIdx);
      onLocationChange?.(levelNumber, nextIdx);
    } else if (levelNumber < LOGIC_LEVELS_PER_GAME) {
      handleSelectLevel(levelNumber + 1);
    }
  };

  void HANDCRAFTED_SUDOKU_LEVELS;

  const cellDim =
    currentLevel.size === 9
      ? 'w-7 h-7 sm:w-8 sm:h-8 text-xs sm:text-sm'
      : currentLevel.size === 6
      ? 'w-9 h-9 sm:w-10 sm:h-10 text-sm sm:text-base'
      : 'w-12 h-12 sm:w-14 sm:h-14 text-lg sm:text-xl';

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-2.5 text-slate-100 select-none">
      {!isLegacySingle && (
        <LogicLevelBar
          gameTitle={`Hieron Arithmon · ${currentLevel.nameItalian}`}
          territoryIndex={8}
          levelNumber={levelNumber}
          stageIndex={stageIdx}
          stagesClearedMask={clearedStages}
          clearedStagesByLevel={clearedByLevelRef.current}
          seconds={seconds}
          accentTone="emerald"
          onSelectLevel={handleSelectLevel}
          onOpenTutorial={() => setShowTutorial(true)}
          onToggleHint={() => setHintMessage((prev) => (prev ? null : currentLevel.hintItalian))}
          onResetStage={handleReset}
          onGenerateRandom={() =>
            loadLevel(buildSudokuCampaignStage(levelNumber, stageIdx + 1, Date.now()), levelNumber, stageIdx, true)
          }
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        {/* Left: Sudoku Grid */}
        <div className="lg:col-span-7 rounded-xl bg-slate-950 border border-emerald-500/30 p-3 flex flex-col items-center justify-center gap-2">
          <div className="w-full flex items-center justify-between text-xs pb-1.5 border-b border-slate-800">
            <span className="font-bold text-emerald-300">
              Griglia {currentLevel.size}×{currentLevel.size}
            </span>
            <span className="font-mono-math text-slate-400">Cifre 1..{currentLevel.size}</span>
          </div>

          <div
            className="p-2 bg-slate-900 rounded-xl border border-emerald-500/40 inline-grid"
            style={{
              gridTemplateColumns: `repeat(${currentLevel.size}, minmax(0, 1fr))`,
              gap: currentLevel.size === 9 ? '2px' : '4px',
            }}
          >
            {grid.map((row, r) =>
              row.map((val, c) => {
                const fixed = isCellFixed(r, c);
                const isSelected = selectedCell && selectedCell[0] === r && selectedCell[1] === c;
                const isSameRowCol = selectedCell && (selectedCell[0] === r || selectedCell[1] === c);
                const hasConflict = conflicts.has(`${r}-${c}`);
                const isBoxRight = (c + 1) % currentLevel.boxWidth === 0 && c < currentLevel.size - 1;
                const isBoxBottom = (r + 1) % currentLevel.boxHeight === 0 && r < currentLevel.size - 1;

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    disabled={isSolved}
                    onClick={() => {
                      soundFx.playClick();
                      setSelectedCell([r, c]);
                    }}
                    className={`${cellDim} rounded-lg font-mono-math font-black flex items-center justify-center border cursor-pointer ${
                      isBoxRight ? 'mr-1' : ''
                    } ${isBoxBottom ? 'mb-1' : ''} ${
                      hasConflict
                        ? 'bg-rose-950/80 border-rose-500 text-rose-300'
                        : isSelected
                        ? 'bg-emerald-950 border-amber-400 text-amber-300 ring-1 ring-amber-400'
                        : fixed
                        ? 'bg-slate-950 text-slate-100 border-slate-700'
                        : isSameRowCol
                        ? 'bg-emerald-950/20 border-emerald-500/35 text-emerald-200'
                        : val !== null
                        ? 'bg-slate-900 border-emerald-500/60 text-amber-300'
                        : 'bg-slate-950/70 border-dashed border-slate-800 text-slate-600'
                    }`}
                  >
                    {val ?? ''}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Keypad, Controls & Victory */}
        <div className="lg:col-span-5 rounded-xl bg-slate-950 border border-slate-800 p-3.5 flex flex-col justify-between gap-2.5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-300">Tastierino Numerico</span>
              <span className="text-[11px] text-slate-400">
                {selectedCell ? `R${selectedCell[0] + 1} · C${selectedCell[1] + 1}` : 'Scegli una cella'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {Array.from({ length: currentLevel.size }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  disabled={isSolved || !selectedCell || (selectedCell && isCellFixed(selectedCell[0], selectedCell[1]))}
                  onClick={() => handleInputNumber(num)}
                  className="h-10 rounded-lg bg-slate-900 hover:bg-emerald-950 disabled:opacity-35 border border-emerald-500/45 hover:border-amber-400 text-amber-300 font-mono-math text-lg font-black cursor-pointer"
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                disabled={isSolved || !selectedCell || (selectedCell && isCellFixed(selectedCell[0], selectedCell[1]))}
                onClick={() => handleInputNumber(null)}
                className="col-span-3 h-9 rounded-lg bg-slate-900 hover:bg-rose-950/60 disabled:opacity-35 border border-slate-700 hover:border-rose-500 text-rose-300 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>Cancella Cella</span>
              </button>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            {hintMessage && (
              <div className="p-2 rounded-lg bg-emerald-950/45 border border-emerald-500/40 text-xs text-emerald-200 flex items-center justify-between gap-2">
                <span>{hintMessage}</span>
                <button type="button" onClick={() => setHintMessage(null)} className="cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {validationError && (
              <div className="p-2 rounded-lg bg-rose-950/50 border border-rose-500/45 text-xs text-rose-200 flex items-center justify-between gap-2">
                <div className="flex items-start gap-1.5">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{validationError}</span>
                </div>
                <button type="button" onClick={() => setValidationError(null)} className="cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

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
                <Grid className="w-4 h-4" />
                <span>Verifica Griglia</span>
              </button>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/60 space-y-2 text-xs">
                <div className="flex items-start gap-2">
                  <Trophy className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-emerald-300">
                      {levelFinished
                        ? `Livello ${levelNumber}/10 Completato!`
                        : `Griglia ${stageIdx + 1}/${STAGES_PER_LOGIC_LEVEL} risolta!`}
                    </div>
                    <p className="text-slate-300">{currentLevel.ruleExplanationItalian}</p>
                  </div>
                </div>
                {!isLegacySingle && (!levelFinished || levelNumber < LOGIC_LEVELS_PER_GAME) && (
                  <button
                    type="button"
                    onClick={handleNextStage}
                    className="w-full py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>
                      {levelFinished
                        ? `Passa al Livello ${levelNumber + 1}`
                        : `Prossima Griglia (${stageIdx + 2}/${STAGES_PER_LOGIC_LEVEL})`}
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
        <div role="dialog" aria-modal="true" aria-label="Guida al Sudoku" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90">
          <div className="w-full max-w-md bg-slate-900 border border-emerald-500/40 rounded-2xl p-5 shadow-2xl space-y-3 text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2 font-bold text-sm text-emerald-300">
                <BookOpen className="w-4 h-4" />
                <span>Guida al Sudoku</span>
              </div>
              <button type="button" aria-label="Chiudi guida" onClick={() => setShowTutorial(false)} className="p-1 text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-slate-300">
              <p><strong>1. Righe e Colonne:</strong> ogni numero compare una sola volta per riga e per colonna.</p>
              <p><strong>2. Settori:</strong> ogni riquadro contiene tutte le cifre da 1 a {currentLevel.size}.</p>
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
