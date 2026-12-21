import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Trophy,
  Check,
  RotateCcw,
  Undo2,
  Lightbulb,
  BookOpen,
  X,
  ChevronRight,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import { soundFx } from '../../core/sound.ts';
import { LOGIC_LEVELS_PER_GAME, STAGES_PER_LOGIC_LEVEL } from '../../games/campaignTypes.ts';
import { LogicLevelBar } from './LogicLevelBar.tsx';
import {
  LogicMatrixLevel,
  MatrixFigure,
  HANDCRAFTED_MATRIX_LEVELS,
  buildMatrixCampaignStage,
} from './matrixData.ts';

interface MatrixCellLegacy {
  glyph: string;
  rotation?: number;
  isTarget?: boolean;
}

interface LogicMatrixGameProps {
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
  cells?: MatrixCellLegacy[][];
  ruleHint?: string;
}

function buildMatrixLevelFromProps(
  legacyCells: MatrixCellLegacy[][] | undefined,
  legacyRuleHint: string | undefined
): LogicMatrixLevel | null {
  if (legacyCells && legacyCells.length >= 2 && legacyCells[0]?.length >= 2) {
    const size = (legacyCells.length === 3 ? 3 : 2) as 2 | 3;
    let targetRow = size - 1;
    let targetCol = size - 1;

    const grid = legacyCells.map((row, r) =>
      row.map((cell, c) => {
        if (cell.isTarget) {
          targetRow = r;
          targetCol = c;
        }
        return {
          isTarget: Boolean(cell.isTarget),
          figure: {
            id: `legacy_cell_${r}_${c}`,
            glyph: cell.glyph || '▲',
            rotation: cell.rotation || 0,
            fillType: 'solid' as const,
          },
        };
      })
    );

    const targetCell = legacyCells[targetRow]?.[targetCol] || { glyph: '▲', rotation: 270 };
    const correctGlyph = targetCell.glyph || '▲';
    const correctRot = ((targetCell.rotation || 0) % 360 + 360) % 360;

    const correctFigure: MatrixFigure = {
      id: 'legacy_correct',
      glyph: correctGlyph,
      rotation: correctRot,
      fillType: 'solid',
      label: `${correctRot}°`,
    };

    const altGlyph = correctGlyph === '◆' ? '▲' : '◆';
    const candidateFigures: MatrixFigure[] = [
      ...[0, 90, 180, 270].map((rot, idx) =>
        rot === correctRot
          ? correctFigure
          : {
              id: `legacy_cand_${idx}`,
              glyph: correctGlyph,
              rotation: rot,
              fillType: 'solid' as const,
              label: `${rot}°`,
            }
      ),
      {
        id: 'legacy_cand_alt',
        glyph: altGlyph,
        rotation: correctRot,
        fillType: 'solid' as const,
        label: 'Alternativa',
      },
    ];

    const hintText = legacyRuleHint || 'Osserva la trasformazione lungo ogni riga e colonna.';

    return {
      id: 'legacy_matrix_lvl',
      nameItalian: 'Matrice Geometrica della Sfida',
      loreItalian: 'Completa la casella runica mancante seguendo la legge della matrice.',
      difficulty: size === 2 ? 'Facile' : 'Difficile',
      gridSize: size,
      targetRow,
      targetCol,
      grid,
      correctFigure,
      candidateFigures,
      ruleExplanationItalian: hintText,
      hintItalian: hintText,
    };
  }
  return null;
}

export const LogicMatrixGame: React.FC<LogicMatrixGameProps> = ({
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
  cells: legacyCells,
  ruleHint: legacyRuleHint,
}) => {
  const legacyLevel = buildMatrixLevelFromProps(legacyCells, legacyRuleHint);
  const isLegacySingle = Boolean(legacyLevel);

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
  const [currentLevel, setCurrentLevel] = useState<LogicMatrixLevel>(() =>
    legacyLevel ?? buildMatrixCampaignStage(levelNumber, clampedStartStage + 1)
  );

  const restorePlacedFigure = useCallback(
    (lvlNum: number, sIdx: number): MatrixFigure | null => {
      if (isLegacySingle) return null;
      const raw = draftsCacheRef.current[`${lvlNum}:${sIdx}`];
      if (raw && typeof raw === 'object' && raw !== null && 'glyph' in raw) {
        return raw as MatrixFigure;
      }
      return null;
    },
    [isLegacySingle]
  );

  const [placedFigure, setPlacedFigure] = useState<MatrixFigure | null>(() =>
    restorePlacedFigure(levelNumber, clampedStartStage)
  );
  const [history, setHistory] = useState<(MatrixFigure | null)[]>([]);
  const [seconds, setSeconds] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [totalLevelAttempts, setTotalLevelAttempts] = useState<number>(0);
  const [isSolved, setIsSolved] = useState<boolean>(false);
  const [levelFinished, setLevelFinished] = useState<boolean>(false);
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  const [hintMessage, setHintMessage] = useState<string | null>(null);
  const [dragFig, setDragFig] = useState<{
    fig: MatrixFigure;
    index: number;
    pointerId: number;
    startX: number;
    startY: number;
    clientX: number;
    clientY: number;
    moved: boolean;
    overTarget: boolean;
  } | null>(null);

  const targetSlotRef = useRef<HTMLButtonElement | null>(null);
  const suppressClickRef = useRef<boolean>(false);

  const loadLevel = useCallback(
    (lvl: LogicMatrixLevel, targetLvlNum = levelNumber, targetStageIdx = stageIdx, skipRestore = false) => {
      skipDraftSyncRef.current = true;
      setCurrentLevel(lvl);
      setPlacedFigure(skipRestore ? null : restorePlacedFigure(targetLvlNum, targetStageIdx));
      setHistory([]);
      setAttempts(0);
      setIsSolved(false);
      setHintMessage(null);
      setDragFig(null);
    },
    [levelNumber, stageIdx, restorePlacedFigure]
  );

  const handleSelectLevel = (lvlNum: number) => {
    setLevelNumber(lvlNum);
    setStageIdx(0);
    setClearedStages(buildMaskForLevel(lvlNum));
    setLevelFinished(false);
    setTotalLevelAttempts(0);
    setSeconds(0);
    loadLevel(buildMatrixCampaignStage(lvlNum, 1), lvlNum, 0);
    onLocationChange?.(lvlNum, 0);
  };

  useEffect(() => {
    if (isLegacySingle) return;
    if (skipDraftSyncRef.current) {
      skipDraftSyncRef.current = false;
      return;
    }
    const key = `${levelNumber}:${stageIdx}`;
    if (isSolved || !placedFigure) {
      delete draftsCacheRef.current[key];
      onStageDraftChange?.(levelNumber, stageIdx, null);
    } else {
      draftsCacheRef.current[key] = placedFigure;
      onStageDraftChange?.(levelNumber, stageIdx, placedFigure);
    }
  }, [placedFigure, isSolved, isLegacySingle, levelNumber, stageIdx, onStageDraftChange]);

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

  const isCorrectPlacement = useCallback(
    (fig: MatrixFigure | null): boolean => {
      if (!fig) return false;
      const correct = currentLevel.correctFigure;
      return (
        fig.glyph === correct.glyph &&
        fig.rotation === correct.rotation &&
        fig.fillType === correct.fillType &&
        fig.secondaryGlyph === correct.secondaryGlyph
      );
    },
    [currentLevel]
  );

  const markStageSolved = useCallback(
    (usedAttempts: number) => {
      setIsSolved(true);
      soundFx.playVictoryFanfare();
      if (isLegacySingle) {
        onSolveSuccess?.(usedAttempts, seconds);
        return;
      }
      setClearedStages((prev) => prev.map((v, i) => (i === stageIdx ? true : v)));
      clearedByLevelRef.current[levelNumber] = Array.from(
        new Set([...(clearedByLevelRef.current[levelNumber] ?? []), stageIdx])
      ).sort((a, b) => a - b);
      onStageSolved?.(levelNumber, stageIdx);
      if (stageIdx === STAGES_PER_LOGIC_LEVEL - 1) {
        setLevelFinished(true);
        const tot = totalLevelAttempts + usedAttempts;
        const stars = tot <= 10 ? 3 : tot <= 16 ? 2 : 1;
        onLevelComplete?.(levelNumber, STAGES_PER_LOGIC_LEVEL, stars);
        onSolveSuccess?.(Math.max(1, tot), seconds);
      }
    },
    [isLegacySingle, levelNumber, onLevelComplete, onStageSolved, onSolveSuccess, seconds, stageIdx, totalLevelAttempts]
  );

  const handlePlaceFigure = useCallback(
    (fig: MatrixFigure) => {
      if (isSolved || levelFinished) return;
      soundFx.playClick();
      setHistory((prev) => [...prev, placedFigure]);
      setPlacedFigure(fig);
    },
    [isSolved, levelFinished, placedFigure]
  );

  const hitTestTargetSlot = useCallback((clientX: number, clientY: number): boolean => {
    const el = targetSlotRef.current;
    if (!el) return false;
    const pad = 20;
    const r = el.getBoundingClientRect();
    return (
      clientX >= r.left - pad &&
      clientX <= r.right + pad &&
      clientY >= r.top - pad &&
      clientY <= r.bottom + pad
    );
  }, []);

  useEffect(() => {
    if (!dragFig) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== dragFig.pointerId) return;
      const dist = Math.hypot(e.clientX - dragFig.startX, e.clientY - dragFig.startY);
      const moved = dragFig.moved || dist >= 6;
      if (moved) suppressClickRef.current = true;
      const overTarget = moved ? hitTestTargetSlot(e.clientX, e.clientY) : false;
      setDragFig((prev) =>
        prev && prev.pointerId === e.pointerId
          ? { ...prev, clientX: e.clientX, clientY: e.clientY, moved, overTarget }
          : prev
      );
    };

    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== dragFig.pointerId) return;
      const overTarget = dragFig.moved ? hitTestTargetSlot(e.clientX, e.clientY) : false;
      const fig = dragFig.fig;
      const wasMoved = dragFig.moved;
      setDragFig(null);
      if (wasMoved && overTarget) {
        handlePlaceFigure(fig);
      }
      setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    };

    const onCancel = (e: PointerEvent) => {
      if (e.pointerId !== dragFig.pointerId) return;
      setDragFig(null);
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
  }, [dragFig, hitTestTargetSlot, handlePlaceFigure]);

  const handleRemoveFigure = () => {
    if (isSolved || !placedFigure) return;
    soundFx.playClick();
    setHistory((prev) => [...prev, placedFigure]);
    setPlacedFigure(null);
  };

  const handleUndo = () => {
    if (history.length === 0 || isSolved) return;
    soundFx.playClick();
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, h.length - 1));
    setPlacedFigure(prev);
  };

  const handleReset = () => {
    soundFx.playClick();
    setHistory((prev) => [...prev, placedFigure]);
    setPlacedFigure(null);
    setHintMessage(null);
  };

  const handleVerify = () => {
    const nextAtt = attempts + 1;
    setAttempts(nextAtt);
    setTotalLevelAttempts((t) => t + 1);

    if (!placedFigure) {
      soundFx.playWrongBuzzer();
      setHintMessage('Scegli una figura candidata dal banco prima di verificare.');
      return;
    }

    if (isCorrectPlacement(placedFigure)) {
      markStageSolved(nextAtt);
    } else {
      soundFx.playWrongBuzzer();
      setHintMessage('La figura selezionata non rispetta la legge di righe e colonne.');
    }
  };

  useEffect(() => {
    if (placedFigure && !isSolved && isCorrectPlacement(placedFigure)) {
      markStageSolved(attempts + 1);
    }
  }, [placedFigure, isSolved, isCorrectPlacement, attempts, markStageSolved]);

  const handleNextStage = () => {
    soundFx.playClick();
    if (stageIdx < STAGES_PER_LOGIC_LEVEL - 1) {
      const nextIdx = stageIdx + 1;
      setStageIdx(nextIdx);
      loadLevel(buildMatrixCampaignStage(levelNumber, nextIdx + 1), levelNumber, nextIdx);
      onLocationChange?.(levelNumber, nextIdx);
    } else if (levelNumber < LOGIC_LEVELS_PER_GAME) {
      handleSelectLevel(levelNumber + 1);
    }
  };

  const renderFigureVisual = (fig: MatrixFigure, large = false) => {
    const isOutline = fig.fillType === 'outline';
    const isStriped = fig.fillType === 'striped';
    const sizeCls = large ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl';

    return (
      <div
        className={`relative flex items-center justify-center transition-transform ${sizeCls}`}
        style={{ transform: `rotate(${fig.rotation || 0}deg)` }}
      >
        <span
          className={`inline-block leading-none ${
            isOutline
              ? 'text-transparent [-webkit-text-stroke:2px_#38bdf8]'
              : isStriped
              ? 'text-cyan-300 opacity-75'
              : 'text-emerald-300'
          }`}
        >
          {fig.glyph}
        </span>
        {fig.secondaryGlyph && (
          <span className="absolute inset-0 flex items-center justify-center text-amber-400 text-xs font-black pointer-events-none">
            {fig.secondaryGlyph}
          </span>
        )}
      </div>
    );
  };

  void HANDCRAFTED_MATRIX_LEVELS;

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-2.5 text-slate-100 select-none">
      {!isLegacySingle && (
        <LogicLevelBar
          gameTitle={`Silva Matricum · ${currentLevel.nameItalian}`}
          territoryIndex={2}
          levelNumber={levelNumber}
          stageIndex={stageIdx}
          stagesClearedMask={clearedStages}
          clearedStagesByLevel={clearedByLevelRef.current}
          seconds={seconds}
          accentTone="emerald"
          onSelectLevel={handleSelectLevel}
          onOpenTutorial={() => setShowTutorial(true)}
          onToggleHint={() =>
            setHintMessage((prev) => (prev ? null : currentLevel.hintItalian))
          }
          onResetStage={handleReset}
          onGenerateRandom={() =>
            loadLevel(buildMatrixCampaignStage(levelNumber, stageIdx + 1, Date.now()), levelNumber, stageIdx, true)
          }
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        {/* Left: Matrix Grid */}
        <div className="lg:col-span-7 rounded-xl bg-slate-950 border border-slate-800 p-4 flex flex-col items-center justify-center gap-3">
          <div className="w-full flex items-center justify-between text-xs text-slate-400">
            <span>Osserva righe e colonne e trascina una figura nello slot ? (o toccala):</span>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-emerald-500/30 text-emerald-300 font-mono-math text-[11px] font-bold">
              {currentLevel.gridSize}×{currentLevel.gridSize}
            </span>
          </div>

          <div
            className={`grid gap-2.5 p-3 bg-slate-900/90 rounded-xl border border-slate-800 ${
              currentLevel.gridSize === 2 ? 'w-48 sm:w-56' : 'w-64 sm:w-72'
            }`}
            style={{ gridTemplateColumns: `repeat(${currentLevel.gridSize}, minmax(0, 1fr))` }}
          >
            {currentLevel.grid.map((row, rIdx) =>
              row.map((cell, cIdx) => {
                if (!cell.isTarget) {
                  return (
                    <div
                      key={`${rIdx}-${cIdx}`}
                      className="h-16 sm:h-20 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center relative"
                    >
                      <span className="text-[9px] text-slate-600 font-mono-math absolute top-1 left-1.5">
                        {rIdx + 1},{cIdx + 1}
                      </span>
                      {renderFigureVisual(cell.figure, true)}
                    </div>
                  );
                }

                const isDragHover = Boolean(dragFig?.moved && dragFig.overTarget);
                return (
                  <button
                    ref={targetSlotRef}
                    key={`${rIdx}-${cIdx}`}
                    type="button"
                    data-matrix-target="true"
                    onClick={handleRemoveFigure}
                    className={`h-16 sm:h-20 rounded-lg flex items-center justify-center relative transition-all cursor-pointer ${
                      isSolved
                        ? 'bg-emerald-950/80 border-2 border-emerald-400 text-emerald-300'
                        : isDragHover
                        ? 'bg-emerald-900/70 border-2 border-emerald-300 text-emerald-100 ring-4 ring-emerald-400/50 scale-105'
                        : placedFigure
                        ? 'bg-emerald-950/50 border-2 border-emerald-400'
                        : dragFig?.moved
                        ? 'bg-slate-900 border-2 border-dashed border-amber-300 text-amber-200 ring-2 ring-amber-400/50'
                        : 'bg-slate-900 border-2 border-dashed border-amber-400 text-amber-300 ring-2 ring-amber-400/30'
                    }`}
                  >
                    <span className="text-[9px] text-amber-400/80 font-mono-math absolute top-1 left-1.5">
                      {rIdx + 1},{cIdx + 1}
                    </span>
                    {placedFigure ? (
                      renderFigureVisual(placedFigure, true)
                    ) : (
                      <HelpCircle className="w-6 h-6 text-amber-400" />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {hintMessage && (
            <div className="w-full p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-200 flex items-center justify-between gap-2">
              <div className="flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{hintMessage}</span>
              </div>
              <button type="button" onClick={() => setHintMessage(null)} className="text-emerald-300 cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {isSolved && (
            <div className="w-full p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/60 space-y-2">
              <div className="flex items-start gap-2 text-xs">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-emerald-300">
                    {levelFinished
                      ? `Livello ${levelNumber}/10 Completato!`
                      : `Matrice ${stageIdx + 1}/${STAGES_PER_LOGIC_LEVEL} risolta!`}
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
                      : `Prossima Matrice (${stageIdx + 2}/${STAGES_PER_LOGIC_LEVEL})`}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right: Candidate Figures Bank + Actions */}
        <div className="lg:col-span-5 rounded-xl bg-slate-950 border border-slate-800 p-4 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <div className="text-xs font-bold text-emerald-400">
              Banco delle Figure Candidate (trascina o tocca)
            </div>
            <div className="grid grid-cols-3 gap-2">
              {currentLevel.candidateFigures.map((fig, idx) => {
                const isSelected =
                  placedFigure &&
                  placedFigure.glyph === fig.glyph &&
                  placedFigure.rotation === fig.rotation &&
                  placedFigure.fillType === fig.fillType &&
                  placedFigure.secondaryGlyph === fig.secondaryGlyph;
                const isDraggingThis = dragFig?.moved && dragFig.index === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isSolved}
                    data-matrix-candidate={idx}
                    onPointerDown={(e) => {
                      if (isSolved || levelFinished) return;
                      if (e.pointerType === 'mouse' && e.button !== 0) return;
                      suppressClickRef.current = false;
                      setDragFig({
                        fig,
                        index: idx,
                        pointerId: e.pointerId,
                        startX: e.clientX,
                        startY: e.clientY,
                        clientX: e.clientX,
                        clientY: e.clientY,
                        moved: false,
                        overTarget: false,
                      });
                    }}
                    onClick={() => {
                      if (suppressClickRef.current) return;
                      handlePlaceFigure(fig);
                    }}
                    className={`touch-none h-16 rounded-lg border flex flex-col items-center justify-center gap-0.5 transition-all cursor-grab active:cursor-grabbing ${
                      isDraggingThis
                        ? 'opacity-30 border-emerald-400 bg-emerald-950/60'
                        : isSelected
                        ? 'bg-emerald-500/20 border-emerald-400 ring-2 ring-emerald-400/40'
                        : 'bg-slate-900 hover:bg-emerald-950/60 border-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    <div className="pointer-events-none flex flex-col items-center justify-center gap-0.5">
                      {renderFigureVisual(fig)}
                      {fig.label && (
                        <span className="text-[9px] text-slate-400 truncate max-w-[90%] px-1">{fig.label}</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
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
                disabled={isSolved || !placedFigure}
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
                disabled={!placedFigure}
                className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                  placedFigure
                    ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                    : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>Verifica Matrice</span>
              </button>
            ) : (
              <div className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs font-bold text-emerald-300">
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>Prova Superata</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {showTutorial && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Come risolvere le matrici logiche"
          className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-slate-900 border border-emerald-500/40 rounded-2xl p-5 shadow-2xl space-y-3 text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2 font-bold text-sm text-emerald-300">
                <BookOpen className="w-4 h-4" />
                <span>Leggere le Matrici di Raven</span>
              </div>
              <button
                type="button"
                aria-label="Chiudi guida"
                onClick={() => setShowTutorial(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-slate-300">
              <p><strong>1. Righe e Colonne:</strong> osserva separatamente cosa cambia in orizzontale (forma, riempimento, nucleo) e in verticale (rotazione).</p>
              <p><strong>2. Quadrato Latino 3×3:</strong> ogni simbolo compare esattamente una volta in ciascuna riga e ciascuna colonna.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowTutorial(false)}
              className="w-full py-2 rounded-lg bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              Torna alla Sfida
            </button>
          </div>
        </div>
      )}
      {dragFig?.moved && (
        <div
          className="fixed left-0 top-0 pointer-events-none z-50 w-16 h-16 rounded-xl bg-slate-900/95 border-2 border-emerald-400 shadow-2xl flex items-center justify-center"
          style={{
            transform: `translate3d(${dragFig.clientX}px, ${dragFig.clientY}px, 0) translate(-50%, -50%) scale(1.06)`,
          }}
        >
          {renderFigureVisual(dragFig.fig, true)}
        </div>
      )}
    </div>
  );
};
