import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Sparkles,
  Trophy,
  Check,
  RotateCcw,
  Undo2,
  Lightbulb,
  BookOpen,
  X,
  ChevronRight,
  AlertCircle,
  Grid3X3,
} from 'lucide-react';
import { soundFx } from '../../core/sound.ts';
import { LOGIC_LEVELS_PER_GAME, STAGES_PER_LOGIC_LEVEL } from '../../games/campaignTypes.ts';
import { LogicLevelBar } from './LogicLevelBar.tsx';
import {
  MagicSquareLevel,
  HANDCRAFTED_MAGIC_SQUARE_LEVELS,
  buildMagicSquareCampaignStage,
} from './magicSquareData.ts';

interface MagicSquareGameProps {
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
  fullGrid?: number[][];
  magicSum?: number;
}

export const MagicSquareGame: React.FC<MagicSquareGameProps> = ({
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
  fullGrid: legacyFullGrid,
  magicSum: legacyMagicSum,
}) => {
  const isLegacySingle = Boolean(legacyGrid && legacyMagicSum);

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

  const [currentLevel, setCurrentLevel] = useState<MagicSquareLevel>(() => {
    if (isLegacySingle && legacyGrid && legacyMagicSum) {
      const missing: number[] = [];
      const solutionGrid: number[][] = legacyGrid.map((row, r) =>
        row.map((val, c) => {
          if (val !== null) return val;
          let deduced: number | null = legacyFullGrid?.[r]?.[c] ?? null;
          if (deduced === null) {
            const rowKnown = row.filter((x): x is number => x !== null);
            if (rowKnown.length === 2) {
              deduced = legacyMagicSum - (rowKnown[0] + rowKnown[1]);
            } else {
              const colKnown = [0, 1, 2]
                .map((rr) => legacyGrid[rr][c])
                .filter((x): x is number => x !== null);
              deduced = colKnown.length === 2 ? legacyMagicSum - (colKnown[0] + colKnown[1]) : 5;
            }
          }
          missing.push(deduced);
          return deduced;
        })
      );
      return {
        id: 'legacy_ms_level',
        nameItalian: 'Il Quadrato degli Antichi',
        loreItalian: 'Completa le caselle mancanti per raggiungere la somma magica.',
        difficulty: 'Medio',
        size: 3,
        magicSum: legacyMagicSum,
        initialGrid: legacyGrid.map((row) => [...row]),
        solutionGrid,
        availableNumbers: missing.length > 0 ? missing : [5],
        ruleExplanationItalian: 'Tutte le righe, le colonne e le due diagonali devono produrre la stessa somma magica.',
        hintItalian: 'Cerca la linea con una sola casella vuota per dedurne il valore.',
      };
    }
    return buildMagicSquareCampaignStage(levelNumber, clampedStartStage + 1);
  });

  const restoreMagicState = useCallback(
    (lvl: MagicSquareLevel, lvlNum: number, sIdx: number): { grid: (number | null)[][]; bank: number[] } => {
      const nextGrid = lvl.initialGrid.map((row) => [...row]);
      const nextBank = [...lvl.availableNumbers];
      if (isLegacySingle) return { grid: nextGrid, bank: nextBank };
      const raw = draftsCacheRef.current[`${lvlNum}:${sIdx}`];
      if (raw && typeof raw === 'object' && raw !== null) {
        const storedGrid = (raw as { grid?: unknown }).grid;
        if (Array.isArray(storedGrid) && storedGrid.length === lvl.initialGrid.length) {
          for (let r = 0; r < lvl.initialGrid.length; r++) {
            const row = storedGrid[r];
            if (!Array.isArray(row) || row.length !== lvl.initialGrid[r].length) continue;
            for (let c = 0; c < lvl.initialGrid[r].length; c++) {
              if (lvl.initialGrid[r][c] !== null) continue;
              const val = row[c];
              if (typeof val === 'number' && Number.isFinite(val)) {
                const idx = nextBank.indexOf(val);
                if (idx !== -1) {
                  nextGrid[r][c] = val;
                  nextBank.splice(idx, 1);
                }
              }
            }
          }
        }
      }
      return { grid: nextGrid, bank: nextBank };
    },
    [isLegacySingle]
  );

  const initialRestored = restoreMagicState(currentLevel, levelNumber, clampedStartStage);
  const [grid, setGrid] = useState<(number | null)[][]>(() => initialRestored.grid);
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
  const [tileBank, setTileBank] = useState<number[]>(() => initialRestored.bank);
  const [history, setHistory] = useState<{ grid: (number | null)[][]; bank: number[] }[]>([]);

  const [seconds, setSeconds] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [totalLevelAttempts, setTotalLevelAttempts] = useState<number>(0);
  const [isSolved, setIsSolved] = useState<boolean>(false);
  const [levelFinished, setLevelFinished] = useState<boolean>(false);
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  const [hintMessage, setHintMessage] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [dragTile, setDragTile] = useState<{
    num: number;
    source: { kind: 'bank'; index: number } | { kind: 'cell'; row: number; col: number };
    pointerId: number;
    startX: number;
    startY: number;
    clientX: number;
    clientY: number;
    moved: boolean;
    hoverTarget: { kind: 'cell'; row: number; col: number } | { kind: 'bank' } | null;
  } | null>(null);

  const cellRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const bankRef = useRef<HTMLDivElement | null>(null);
  const suppressClickRef = useRef<boolean>(false);

  const loadLevel = useCallback(
    (lvl: MagicSquareLevel, targetLvlNum = levelNumber, targetStageIdx = stageIdx, skipRestore = false) => {
      skipDraftSyncRef.current = true;
      setCurrentLevel(lvl);
      const restored = skipRestore
        ? { grid: lvl.initialGrid.map((row) => [...row]), bank: [...lvl.availableNumbers] }
        : restoreMagicState(lvl, targetLvlNum, targetStageIdx);
      setGrid(restored.grid);
      setTileBank(restored.bank);
      setSelectedCell(null);
      setHistory([]);
      setAttempts(0);
      setIsSolved(false);
      setHintMessage(null);
      setValidationError(null);
      setDragTile(null);
    },
    [levelNumber, stageIdx, restoreMagicState]
  );

  const handleSelectLevel = (lvlNum: number) => {
    setLevelNumber(lvlNum);
    setStageIdx(0);
    setClearedStages(buildMaskForLevel(lvlNum));
    setLevelFinished(false);
    setTotalLevelAttempts(0);
    setSeconds(0);
    loadLevel(buildMagicSquareCampaignStage(lvlNum, 1), lvlNum, 0);
    onLocationChange?.(lvlNum, 0);
  };

  useEffect(() => {
    if (isLegacySingle) return;
    if (skipDraftSyncRef.current) {
      skipDraftSyncRef.current = false;
      return;
    }
    const key = `${levelNumber}:${stageIdx}`;
    let hasPlaced = false;
    for (let r = 0; r < currentLevel.initialGrid.length; r++) {
      for (let c = 0; c < currentLevel.initialGrid[r].length; c++) {
        if (currentLevel.initialGrid[r][c] === null && grid[r]?.[c] !== null) {
          hasPlaced = true;
          break;
        }
      }
      if (hasPlaced) break;
    }
    if (isSolved || !hasPlaced) {
      delete draftsCacheRef.current[key];
      onStageDraftChange?.(levelNumber, stageIdx, null);
    } else {
      const payload = { grid };
      draftsCacheRef.current[key] = payload;
      onStageDraftChange?.(levelNumber, stageIdx, payload);
    }
  }, [grid, currentLevel.initialGrid, isSolved, isLegacySingle, levelNumber, stageIdx, onStageDraftChange]);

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
    if (levelFinished || (isLegacySingle && isSolved)) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [levelFinished, isLegacySingle, isSolved]);

  const isFixedCell = useCallback(
    (r: number, c: number) => currentLevel.initialGrid[r][c] !== null,
    [currentLevel]
  );

  useEffect(() => {
    if (selectedCell) return;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (!isFixedCell(r, c) && grid[r]?.[c] === null) {
          setSelectedCell([r, c]);
          return;
        }
      }
    }
  }, [grid, isFixedCell, selectedCell]);

  const handleCellClick = (r: number, c: number) => {
    if (isSolved || levelFinished) return;
    if (isFixedCell(r, c)) {
      soundFx.playClick();
      return;
    }

    soundFx.playClick();
    if (grid[r][c] !== null) {
      const removedVal = grid[r][c]!;
      setHistory((prev) => [...prev, { grid: grid.map((row) => [...row]), bank: [...tileBank] }]);
      setGrid((prev) => {
        const next = prev.map((row) => [...row]);
        next[r][c] = null;
        return next;
      });
      setTileBank((prev) => [...prev, removedVal]);
      setSelectedCell([r, c]);
      setValidationError(null);
    } else {
      setSelectedCell([r, c]);
    }
  };

  const findNextEmpty = useCallback(
    (nextGrid: (number | null)[][], skipR?: number, skipC?: number): [number, number] | null => {
      for (let rowIdx = 0; rowIdx < 3; rowIdx++) {
        for (let colIdx = 0; colIdx < 3; colIdx++) {
          if (
            !isFixedCell(rowIdx, colIdx) &&
            !(rowIdx === skipR && colIdx === skipC) &&
            nextGrid[rowIdx]?.[colIdx] === null
          ) {
            return [rowIdx, colIdx];
          }
        }
      }
      return null;
    },
    [isFixedCell]
  );

  const placeTileAtCell = useCallback(
    (num: number, targetR: number, targetC: number, bankIdx?: number) => {
      if (isSolved || levelFinished || isFixedCell(targetR, targetC)) return;
      soundFx.playClick();
      setHistory((prev) => [...prev, { grid: grid.map((row) => [...row]), bank: [...tileBank] }]);

      const currentInCell = grid[targetR][targetC];
      const nextGrid = grid.map((row) => [...row]);
      nextGrid[targetR][targetC] = num;
      setGrid(nextGrid);

      setTileBank((prev) => {
        const idx = bankIdx !== undefined && prev[bankIdx] === num ? bankIdx : prev.indexOf(num);
        const nextBank = idx !== -1 ? [...prev.slice(0, idx), ...prev.slice(idx + 1)] : [...prev];
        if (currentInCell !== null) nextBank.push(currentInCell);
        return nextBank;
      });

      setSelectedCell(findNextEmpty(nextGrid, targetR, targetC));
      setValidationError(null);
    },
    [isSolved, levelFinished, isFixedCell, grid, tileBank, findNextEmpty]
  );

  const moveGridTile = useCallback(
    (srcR: number, srcC: number, dstR: number, dstC: number) => {
      if (isSolved || levelFinished || isFixedCell(srcR, srcC) || isFixedCell(dstR, dstC)) return;
      if (srcR === dstR && srcC === dstC) return;
      const srcVal = grid[srcR]?.[srcC];
      if (srcVal === null || srcVal === undefined) return;

      soundFx.playClick();
      setHistory((prev) => [...prev, { grid: grid.map((row) => [...row]), bank: [...tileBank] }]);
      const dstVal = grid[dstR][dstC];
      const nextGrid = grid.map((row) => [...row]);
      nextGrid[dstR][dstC] = srcVal;
      nextGrid[srcR][srcC] = dstVal;
      setGrid(nextGrid);
      setSelectedCell(findNextEmpty(nextGrid));
      setValidationError(null);
    },
    [isSolved, levelFinished, isFixedCell, grid, tileBank, findNextEmpty]
  );

  const removeCellTileToBank = useCallback(
    (srcR: number, srcC: number) => {
      if (isSolved || levelFinished || isFixedCell(srcR, srcC)) return;
      const val = grid[srcR]?.[srcC];
      if (val === null || val === undefined) return;
      soundFx.playClick();
      setHistory((prev) => [...prev, { grid: grid.map((row) => [...row]), bank: [...tileBank] }]);
      setGrid((prev) => {
        const next = prev.map((row) => [...row]);
        next[srcR][srcC] = null;
        return next;
      });
      setTileBank((prev) => [...prev, val]);
      setSelectedCell([srcR, srcC]);
      setValidationError(null);
    },
    [isSolved, levelFinished, isFixedCell, grid, tileBank]
  );

  const handlePlaceTile = (num: number, bankIdx?: number) => {
    if (isSolved || levelFinished) return;
    const target = selectedCell ?? findNextEmpty(grid);
    if (!target) return;
    placeTileAtCell(num, target[0], target[1], bankIdx);
  };

  const hitTestMagicTarget = useCallback(
    (clientX: number, clientY: number): { kind: 'cell'; row: number; col: number } | { kind: 'bank' } | null => {
      const pad = 8;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          if (isFixedCell(r, c)) continue;
          const el = cellRefs.current[`${r}-${c}`];
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (
            clientX >= rect.left - pad &&
            clientX <= rect.right + pad &&
            clientY >= rect.top - pad &&
            clientY <= rect.bottom + pad
          ) {
            return { kind: 'cell', row: r, col: c };
          }
        }
      }
      const bankEl = bankRef.current;
      if (bankEl) {
        const bRect = bankEl.getBoundingClientRect();
        const bPad = 16;
        if (
          clientX >= bRect.left - bPad &&
          clientX <= bRect.right + bPad &&
          clientY >= bRect.top - bPad &&
          clientY <= bRect.bottom + bPad
        ) {
          return { kind: 'bank' };
        }
      }
      return null;
    },
    [isFixedCell]
  );

  useEffect(() => {
    if (!dragTile) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== dragTile.pointerId) return;
      const dist = Math.hypot(e.clientX - dragTile.startX, e.clientY - dragTile.startY);
      const moved = dragTile.moved || dist >= 6;
      if (moved) suppressClickRef.current = true;
      const hoverTarget = moved ? hitTestMagicTarget(e.clientX, e.clientY) : null;
      setDragTile((prev) =>
        prev && prev.pointerId === e.pointerId
          ? { ...prev, clientX: e.clientX, clientY: e.clientY, moved, hoverTarget }
          : prev
      );
    };

    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== dragTile.pointerId) return;
      const hoverTarget = dragTile.moved ? hitTestMagicTarget(e.clientX, e.clientY) : null;
      const snapshot = dragTile;
      setDragTile(null);
      if (snapshot.moved) {
        if (snapshot.source.kind === 'bank') {
          if (hoverTarget?.kind === 'cell') {
            placeTileAtCell(snapshot.num, hoverTarget.row, hoverTarget.col, snapshot.source.index);
          }
        } else {
          if (hoverTarget?.kind === 'cell') {
            moveGridTile(snapshot.source.row, snapshot.source.col, hoverTarget.row, hoverTarget.col);
          } else {
            removeCellTileToBank(snapshot.source.row, snapshot.source.col);
          }
        }
      }
      setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    };

    const onCancel = (e: PointerEvent) => {
      if (e.pointerId !== dragTile.pointerId) return;
      setDragTile(null);
      suppressClickRef.current = false;
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
  }, [dragTile, hitTestMagicTarget, placeTileAtCell, moveGridTile, removeCellTileToBank]);

  const handleUndo = () => {
    if (history.length === 0 || isSolved) return;
    soundFx.playClick();
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, h.length - 1));
    setGrid(prev.grid);
    setTileBank(prev.bank);
    setValidationError(null);
  };

  const handleReset = () => {
    soundFx.playClick();
    setHistory((prev) => [...prev, { grid: grid.map((row) => [...row]), bank: [...tileBank] }]);
    setGrid(currentLevel.initialGrid.map((row) => [...row]));
    setTileBank([...currentLevel.availableNumbers]);
    setSelectedCell(null);
    setHintMessage(null);
    setValidationError(null);
  };

  const rowSums = useMemo(() => {
    return [0, 1, 2].map((r) => {
      const vals = [grid[r]?.[0], grid[r]?.[1], grid[r]?.[2]];
      const isComplete = vals.every((v) => v !== null && v !== undefined);
      const sum = vals.reduce<number>((acc, v) => acc + (v ?? 0), 0);
      return { sum, isComplete, isCorrect: isComplete && sum === currentLevel.magicSum };
    });
  }, [grid, currentLevel.magicSum]);

  const colSums = useMemo(() => {
    return [0, 1, 2].map((c) => {
      const vals = [grid[0]?.[c], grid[1]?.[c], grid[2]?.[c]];
      const isComplete = vals.every((v) => v !== null && v !== undefined);
      const sum = vals.reduce<number>((acc, v) => acc + (v ?? 0), 0);
      return { sum, isComplete, isCorrect: isComplete && sum === currentLevel.magicSum };
    });
  }, [grid, currentLevel.magicSum]);

  const diagSums = useMemo(() => {
    const d1Vals = [grid[0]?.[0], grid[1]?.[1], grid[2]?.[2]];
    const d1Complete = d1Vals.every((v) => v !== null && v !== undefined);
    const d1Sum = d1Vals.reduce<number>((acc, v) => acc + (v ?? 0), 0);

    const d2Vals = [grid[0]?.[2], grid[1]?.[1], grid[2]?.[0]];
    const d2Complete = d2Vals.every((v) => v !== null && v !== undefined);
    const d2Sum = d2Vals.reduce<number>((acc, v) => acc + (v ?? 0), 0);

    return {
      d1: { sum: d1Sum, isComplete: d1Complete, isCorrect: d1Complete && d1Sum === currentLevel.magicSum },
      d2: { sum: d2Sum, isComplete: d2Complete, isCorrect: d2Complete && d2Sum === currentLevel.magicSum },
    };
  }, [grid, currentLevel.magicSum]);

  const handleVerify = () => {
    const nextAtt = attempts + 1;
    setAttempts(nextAtt);
    setTotalLevelAttempts((t) => t + 1);

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (grid[r]?.[c] === null) {
          soundFx.playWrongBuzzer();
          setValidationError('Ci sono ancora caselle vuote da riempire!');
          return;
        }
      }
    }

    const badRow = rowSums.findIndex((rs) => !rs.isCorrect);
    if (badRow !== -1) {
      soundFx.playWrongBuzzer();
      setValidationError(`La riga ${badRow + 1} somma a ${rowSums[badRow].sum} invece che a ${currentLevel.magicSum}.`);
      return;
    }

    const badCol = colSums.findIndex((cs) => !cs.isCorrect);
    if (badCol !== -1) {
      soundFx.playWrongBuzzer();
      setValidationError(`La colonna ${badCol + 1} somma a ${colSums[badCol].sum} invece che a ${currentLevel.magicSum}.`);
      return;
    }

    if (!diagSums.d1.isCorrect || !diagSums.d2.isCorrect) {
      soundFx.playWrongBuzzer();
      setValidationError(`Una delle due diagonali non somma a ${currentLevel.magicSum}.`);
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
      loadLevel(buildMagicSquareCampaignStage(levelNumber, nextIdx + 1), levelNumber, nextIdx);
      onLocationChange?.(levelNumber, nextIdx);
    } else if (levelNumber < LOGIC_LEVELS_PER_GAME) {
      handleSelectLevel(levelNumber + 1);
    }
  };

  void HANDCRAFTED_MAGIC_SQUARE_LEVELS;

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-2.5 text-slate-100 select-none">
      {!isLegacySingle && (
        <LogicLevelBar
          gameTitle={`Templum Quadratorum · ${currentLevel.nameItalian}`}
          territoryIndex={5}
          levelNumber={levelNumber}
          stageIndex={stageIdx}
          stagesClearedMask={clearedStages}
          clearedStagesByLevel={clearedByLevelRef.current}
          seconds={seconds}
          accentTone="purple"
          onSelectLevel={handleSelectLevel}
          onOpenTutorial={() => setShowTutorial(true)}
          onToggleHint={() =>
            setHintMessage((prev) => (prev ? null : currentLevel.hintItalian))
          }
          onResetStage={handleReset}
          onGenerateRandom={() =>
            loadLevel(buildMagicSquareCampaignStage(levelNumber, stageIdx + 1, Date.now()), levelNumber, stageIdx, true)
          }
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        {/* Left: 3x3 Board & Live Sums */}
        <div className="lg:col-span-7 rounded-xl bg-slate-950 border border-purple-500/30 p-3.5 flex flex-col items-center justify-between gap-2.5">
          <div className="w-full flex items-center justify-between text-xs pb-2 border-b border-slate-800">
            <span className="font-bold text-purple-300">Costante Magica</span>
            <span className="px-2.5 py-0.5 rounded bg-purple-950/70 border border-purple-500/40 font-mono-math font-black text-amber-300">
              M = {currentLevel.magicSum}
            </span>
          </div>

          <div className="flex items-center justify-between w-full max-w-xs text-[11px] font-mono-math">
            <span
              className={`px-2 py-0.5 rounded font-bold border ${
                diagSums.d1.isCorrect
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                  : 'bg-slate-900 text-slate-400 border-slate-800'
              }`}
            >
              Diag ↘ {diagSums.d1.sum}/{currentLevel.magicSum}
            </span>
            <span
              className={`px-2 py-0.5 rounded font-bold border ${
                diagSums.d2.isCorrect
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                  : 'bg-slate-900 text-slate-400 border-slate-800'
              }`}
            >
              Diag ↙ {diagSums.d2.sum}/{currentLevel.magicSum}
            </span>
          </div>

          <div className="space-y-1.5">
            {[0, 1, 2].map((r) => (
              <div key={r} className="flex items-center justify-center gap-1.5">
                {[0, 1, 2].map((c) => {
                  const val = grid[r]?.[c];
                  const fixed = isFixedCell(r, c);
                  const isSelected = selectedCell && selectedCell[0] === r && selectedCell[1] === c;
                  const isDragSourceCell =
                    dragTile?.moved &&
                    dragTile.source.kind === 'cell' &&
                    dragTile.source.row === r &&
                    dragTile.source.col === c;
                  const isDragHoverCell =
                    !fixed &&
                    dragTile?.moved &&
                    dragTile.hoverTarget?.kind === 'cell' &&
                    dragTile.hoverTarget.row === r &&
                    dragTile.hoverTarget.col === c;
                  return (
                    <button
                      ref={(el) => {
                        cellRefs.current[`${r}-${c}`] = el;
                      }}
                      key={`${r}-${c}`}
                      type="button"
                      disabled={isSolved}
                      data-magic-cell={`${r}-${c}`}
                      data-magic-editable={fixed ? 'false' : 'true'}
                      onPointerDown={(e) => {
                        if (isSolved || levelFinished || fixed || val === null) return;
                        if (e.pointerType === 'mouse' && e.button !== 0) return;
                        suppressClickRef.current = false;
                        setDragTile({
                          num: val,
                          source: { kind: 'cell', row: r, col: c },
                          pointerId: e.pointerId,
                          startX: e.clientX,
                          startY: e.clientY,
                          clientX: e.clientX,
                          clientY: e.clientY,
                          moved: false,
                          hoverTarget: null,
                        });
                      }}
                      onClick={() => {
                        if (suppressClickRef.current) return;
                        handleCellClick(r, c);
                      }}
                      className={`touch-none w-14 h-14 sm:w-16 sm:h-16 rounded-xl font-mono-math text-xl sm:text-2xl font-black flex items-center justify-center border-2 transition ${
                        fixed
                          ? 'bg-slate-900 border-slate-700 text-slate-300 cursor-default'
                          : isDragHoverCell
                          ? 'bg-purple-900/70 border-amber-300 text-amber-100 ring-4 ring-amber-400/50 scale-105 cursor-pointer'
                          : isSelected
                          ? 'bg-purple-950/80 border-amber-400 text-amber-300 ring-2 ring-amber-400/40 cursor-pointer'
                          : val !== null
                          ? 'bg-purple-900/40 border-purple-500/70 text-purple-100 hover:border-rose-400 cursor-grab active:cursor-grabbing'
                          : 'bg-slate-950 border-dashed border-purple-500/40 text-purple-400/50 hover:border-purple-400 cursor-pointer'
                      } ${isDragSourceCell ? 'opacity-35' : ''}`}
                    >
                      {val !== null ? val : isSelected ? '?' : ''}
                    </button>
                  );
                })}
                <div
                  className={`w-12 h-14 sm:h-16 rounded-xl flex items-center justify-center font-mono-math text-xs font-bold border ${
                    rowSums[r].isCorrect
                      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50'
                      : rowSums[r].isComplete
                      ? 'bg-rose-950/60 text-rose-300 border-rose-500/40'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  {rowSums[r].sum}
                </div>
              </div>
            ))}

            <div className="flex items-center justify-center gap-1.5 pt-1">
              {[0, 1, 2].map((c) => (
                <div
                  key={c}
                  className={`w-14 sm:w-16 h-8 rounded-lg flex items-center justify-center font-mono-math text-xs font-bold border ${
                    colSums[c].isCorrect
                      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50'
                      : colSums[c].isComplete
                      ? 'bg-rose-950/60 text-rose-300 border-rose-500/40'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  {colSums[c].sum}
                </div>
              ))}
              <div className="w-12 h-8 flex items-center justify-center text-[10px] text-slate-500 font-bold">
                Col
              </div>
            </div>
          </div>

          {hintMessage && (
            <div className="w-full p-2 rounded-lg bg-purple-950/45 border border-purple-500/40 text-xs text-purple-200 flex items-center justify-between gap-2">
              <div className="flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-purple-300 shrink-0 mt-0.5" />
                <span>{hintMessage}</span>
              </div>
              <button type="button" onClick={() => setHintMessage(null)} className="text-purple-300 cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {validationError && (
            <div className="w-full p-2 rounded-lg bg-rose-950/50 border border-rose-500/45 text-xs text-rose-200 flex items-center justify-between gap-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{validationError}</span>
              </div>
              <button type="button" onClick={() => setValidationError(null)} className="text-rose-300 cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Right: Tile Bank & Verification */}
        <div
          ref={bankRef}
          data-magic-bank="true"
          className={`lg:col-span-5 rounded-xl bg-slate-950 border p-3.5 flex flex-col justify-between gap-3 transition-all ${
            dragTile?.moved && dragTile.source.kind === 'cell' && dragTile.hoverTarget?.kind === 'bank'
              ? 'border-amber-400 ring-2 ring-amber-400/40'
              : 'border-slate-800'
          }`}
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-purple-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Tessere Numeriche (trascina o tocca)</span>
              </span>
              <span className="text-[11px] text-slate-400">{tileBank.length} libere</span>
            </div>

            {tileBank.length === 0 ? (
              <p className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-400 text-center">
                Tutte le tessere posizionate. Trascina una tessera tra le caselle per scambiarla, oppure premi Verifica Quadrato.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2 justify-center py-2">
                {tileBank.map((num, idx) => {
                  const isDraggingThis =
                    dragTile?.moved && dragTile.source.kind === 'bank' && dragTile.source.index === idx;
                  return (
                    <button
                      key={`${num}-${idx}`}
                      type="button"
                      disabled={isSolved}
                      data-magic-tile={num}
                      onPointerDown={(e) => {
                        if (isSolved || levelFinished) return;
                        if (e.pointerType === 'mouse' && e.button !== 0) return;
                        suppressClickRef.current = false;
                        setDragTile({
                          num,
                          source: { kind: 'bank', index: idx },
                          pointerId: e.pointerId,
                          startX: e.clientX,
                          startY: e.clientY,
                          clientX: e.clientX,
                          clientY: e.clientY,
                          moved: false,
                          hoverTarget: null,
                        });
                      }}
                      onClick={() => {
                        if (suppressClickRef.current) return;
                        handlePlaceTile(num, idx);
                      }}
                      className={`touch-none w-12 h-12 rounded-xl bg-slate-900 hover:bg-purple-950 border-2 border-purple-500/60 hover:border-amber-400 text-amber-300 font-mono-math text-xl font-black cursor-grab active:cursor-grabbing transition-opacity ${
                        isDraggingThis ? 'opacity-30' : ''
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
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
                className="w-full py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Grid3X3 className="w-4 h-4" />
                <span>Verifica Quadrato</span>
              </button>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/60 space-y-2">
                <div className="flex items-start gap-2 text-xs">
                  <Trophy className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-emerald-300">
                      {levelFinished
                        ? `Livello ${levelNumber}/10 Completato!`
                        : `Tavola ${stageIdx + 1}/${STAGES_PER_LOGIC_LEVEL} risolta!`}
                    </div>
                    <p className="text-slate-300">{currentLevel.ruleExplanationItalian}</p>
                  </div>
                </div>
                {!isLegacySingle && (!levelFinished || levelNumber < LOGIC_LEVELS_PER_GAME) && (
                  <button
                    type="button"
                    onClick={handleNextStage}
                    className="w-full py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>
                      {levelFinished
                        ? `Passa al Livello ${levelNumber + 1}`
                        : `Prossima Tavola (${stageIdx + 2}/${STAGES_PER_LOGIC_LEVEL})`}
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
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Guida ai Quadrati Magici"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90"
        >
          <div className="w-full max-w-md bg-slate-900 border border-purple-500/40 rounded-2xl p-5 shadow-2xl space-y-3 text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2 font-bold text-sm text-purple-300">
                <BookOpen className="w-4 h-4" />
                <span>Guida ai Quadrati Magici</span>
              </div>
              <button type="button" aria-label="Chiudi guida" onClick={() => setShowTutorial(false)} className="p-1 text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-slate-300">
              <p><strong>1. Costante Magica (M):</strong> ogni riga, colonna e diagonale deve dare esattamente la stessa somma M.</p>
              <p><strong>2. Casella Centrale:</strong> nel quadrato 3×3 il centro vale sempre M ÷ 3.</p>
              <p><strong>3. Strategia:</strong> parti dalle linee dove manca un solo numero.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowTutorial(false)}
              className="w-full py-2 rounded-lg bg-purple-500 text-white font-bold text-xs cursor-pointer"
            >
              Ho capito
            </button>
          </div>
        </div>
      )}
      {dragTile?.moved && (
        <div
          className="fixed left-0 top-0 pointer-events-none z-50 w-14 h-14 rounded-xl bg-slate-900/95 border-2 border-amber-400 shadow-2xl flex items-center justify-center font-mono-math font-black text-xl text-amber-300"
          style={{
            transform: `translate3d(${dragTile.clientX}px, ${dragTile.clientY}px, 0) translate(-50%, -50%) scale(1.06)`,
          }}
        >
          {dragTile.num}
        </div>
      )}
    </div>
  );
};
