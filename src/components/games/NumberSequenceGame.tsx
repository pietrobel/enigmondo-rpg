import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ArrowRight,
  RotateCcw,
  Undo2,
  Lightbulb,
  Trophy,
  Check,
  BookOpen,
  X,
  ChevronRight,
  Calculator,
  Sparkles,
} from 'lucide-react';
import { soundFx } from '../../core/sound.ts';
import { LOGIC_LEVELS_PER_GAME, STAGES_PER_LOGIC_LEVEL } from '../../games/campaignTypes.ts';
import { LogicLevelBar } from './LogicLevelBar.tsx';
import {
  SequenceLevel,
  HANDCRAFTED_SEQUENCE_LEVELS,
  buildSequenceCampaignStage,
} from './sequenceData.ts';

interface NumberSequenceGameProps {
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
  // Sync with generator props
  terms?: (number | string)[];
  answer?: number;
  stepRule?: string;
  missingIndex?: number;
}

function buildSequenceLevelFromProps(
  terms: (number | string)[] | undefined,
  answer: number | undefined,
  stepRule: string | undefined,
  missingIndex: number | undefined
): SequenceLevel | null {
  if (terms && terms.length >= 3 && answer !== undefined) {
    const numericTerms = terms
      .map((t) => (typeof t === 'number' ? t : Number(t)))
      .filter((n) => Number.isFinite(n));

    if (numericTerms.length >= 3) {
      const targetIdx =
        missingIndex !== undefined && missingIndex >= 0 && missingIndex <= numericTerms.length
          ? missingIndex
          : numericTerms.length;

      const fullSequence = [...numericTerms];
      if (targetIdx < fullSequence.length) {
        fullSequence[targetIdx] = answer;
      } else {
        fullSequence.push(answer);
      }

      const targetAns = Number(answer);
      const delta = Math.max(1, Math.abs(numericTerms[1] - numericTerms[0]));
      const candidateSet = new Set<number>([targetAns]);
      const offsets = [-2, -1, 1, 2, delta, -delta, 3, -3, 4, 5, 6];
      for (const off of offsets) {
        if (candidateSet.size >= 6) break;
        const cand = targetAns + off;
        if (cand >= 0 && cand !== targetAns) candidateSet.add(cand);
      }
      let extra = 1;
      while (candidateSet.size < 6) {
        if (!candidateSet.has(targetAns + extra)) candidateSet.add(targetAns + extra);
        extra++;
      }

      const candidateStones = Array.from(candidateSet).sort((a, b) => a - b);
      const ruleText = stepRule || 'Osserva la relazione costante tra due termini consecutivi della catena.';

      return {
        id: 'legacy_seq_lvl',
        nameItalian: 'Catena Numerica della Sfida',
        loreItalian: 'Completa la pietra runica mancante nella successione del quesito attuale.',
        difficulty: 'Medio',
        fullSequence,
        missingIndices: [targetIdx],
        candidateStones,
        ruleExplanationItalian: ruleText,
        hintItalian: ruleText,
      };
    }
  }
  return null;
}

export const NumberSequenceGame: React.FC<NumberSequenceGameProps> = ({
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
  terms,
  answer,
  stepRule,
  missingIndex,
}) => {
  const legacyLevel = buildSequenceLevelFromProps(terms, answer, stepRule, missingIndex);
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
  const [currentLevel, setCurrentLevel] = useState<SequenceLevel>(() =>
    legacyLevel ?? buildSequenceCampaignStage(levelNumber, clampedStartStage + 1)
  );

  const restorePlacedStones = useCallback(
    (lvl: SequenceLevel, lvlNum: number, sIdx: number): Record<number, number | null> => {
      const init: Record<number, number | null> = {};
      for (const idx of lvl.missingIndices) init[idx] = null;
      if (isLegacySingle) return init;
      const raw = draftsCacheRef.current[`${lvlNum}:${sIdx}`];
      if (raw && typeof raw === 'object' && raw !== null) {
        const stored = (raw as { placedStones?: Record<string, unknown> }).placedStones;
        if (stored && typeof stored === 'object') {
          for (const idx of lvl.missingIndices) {
            const candidate = stored[String(idx)];
            if (typeof candidate === 'number' && Number.isFinite(candidate)) {
              init[idx] = candidate;
            }
          }
        }
      }
      return init;
    },
    [isLegacySingle]
  );

  const [placedStones, setPlacedStones] = useState<Record<number, number | null>>(() =>
    restorePlacedStones(currentLevel, levelNumber, clampedStartStage)
  );
  const [activeSlotIdx, setActiveSlotIdx] = useState<number>(() => {
    const firstEmpty = currentLevel.missingIndices.find((idx) => placedStones[idx] === null);
    return firstEmpty ?? currentLevel.missingIndices[0] ?? 0;
  });
  const [history, setHistory] = useState<Record<number, number | null>[]>([]);
  const [seconds, setSeconds] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [totalLevelAttempts, setTotalLevelAttempts] = useState<number>(0);
  const [isSolved, setIsSolved] = useState<boolean>(false);
  const [levelFinished, setLevelFinished] = useState<boolean>(false);
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  const [hintMessage, setHintMessage] = useState<string | null>(null);
  const [isKeypadOpen, setIsKeypadOpen] = useState<boolean>(false);
  const [keypadInput, setKeypadInput] = useState<string>('');
  const [dragStone, setDragStone] = useState<{
    value: number;
    pointerId: number;
    startX: number;
    startY: number;
    clientX: number;
    clientY: number;
    moved: boolean;
    hoveredSlotIdx: number | null;
  } | null>(null);

  const slotRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const suppressClickRef = useRef<boolean>(false);

  const loadLevel = useCallback(
    (lvl: SequenceLevel, targetLvlNum = levelNumber, targetStageIdx = stageIdx, skipRestore = false) => {
      skipDraftSyncRef.current = true;
      setCurrentLevel(lvl);
      const restored = skipRestore
        ? (() => {
            const clean: Record<number, number | null> = {};
            for (const idx of lvl.missingIndices) clean[idx] = null;
            return clean;
          })()
        : restorePlacedStones(lvl, targetLvlNum, targetStageIdx);
      setPlacedStones(restored);
      const firstEmpty = lvl.missingIndices.find((idx) => restored[idx] === null);
      setActiveSlotIdx(firstEmpty ?? lvl.missingIndices[0] ?? 0);
      setHistory([]);
      setAttempts(0);
      setIsSolved(false);
      setHintMessage(null);
      setIsKeypadOpen(false);
      setKeypadInput('');
      setDragStone(null);
    },
    [levelNumber, stageIdx, restorePlacedStones]
  );

  const handleSelectLevel = (lvlNum: number) => {
    setLevelNumber(lvlNum);
    setStageIdx(0);
    setClearedStages(buildMaskForLevel(lvlNum));
    setLevelFinished(false);
    setTotalLevelAttempts(0);
    setSeconds(0);
    loadLevel(buildSequenceCampaignStage(lvlNum, 1), lvlNum, 0);
    onLocationChange?.(lvlNum, 0);
  };

  useEffect(() => {
    if (isLegacySingle) return;
    if (skipDraftSyncRef.current) {
      skipDraftSyncRef.current = false;
      return;
    }
    const key = `${levelNumber}:${stageIdx}`;
    const hasValues = Object.values(placedStones).some((v) => v !== null);
    if (isSolved || !hasValues) {
      delete draftsCacheRef.current[key];
      onStageDraftChange?.(levelNumber, stageIdx, null);
    } else {
      const payload = { placedStones };
      draftsCacheRef.current[key] = payload;
      onStageDraftChange?.(levelNumber, stageIdx, payload);
    }
  }, [placedStones, isSolved, isLegacySingle, levelNumber, stageIdx, onStageDraftChange]);

  useEffect(() => {
    if (!showTutorial && !isKeypadOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (showTutorial) setShowTutorial(false);
        else if (isKeypadOpen) setIsKeypadOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc, true);
    return () => window.removeEventListener('keydown', handleEsc, true);
  }, [showTutorial, isKeypadOpen]);

  useEffect(() => {
    if (levelFinished || (isLegacySingle && isSolved)) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [levelFinished, isLegacySingle, isSolved]);

  const placeStoneInSlot = useCallback(
    (slotIdx: number, val: number) => {
      if (isSolved || levelFinished) return;
      soundFx.playClick();
      setHistory((prev) => [...prev, { ...placedStones }]);
      const next = { ...placedStones, [slotIdx]: val };
      setPlacedStones(next);

      const otherEmpty = currentLevel.missingIndices.find(
        (idx) => idx !== slotIdx && next[idx] === null
      );
      if (otherEmpty !== undefined) setActiveSlotIdx(otherEmpty);
    },
    [isSolved, levelFinished, placedStones, currentLevel.missingIndices]
  );

  const handlePlaceStone = (val: number) => {
    placeStoneInSlot(activeSlotIdx, val);
  };

  const hitTestSequenceSlot = useCallback(
    (clientX: number, clientY: number): number | null => {
      const pad = 16;
      for (const idx of currentLevel.missingIndices) {
        const el = slotRefs.current[idx];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (clientX >= r.left - pad && clientX <= r.right + pad && clientY >= r.top - pad && clientY <= r.bottom + pad) {
          return idx;
        }
      }
      return null;
    },
    [currentLevel.missingIndices]
  );

  useEffect(() => {
    if (!dragStone) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== dragStone.pointerId) return;
      const dist = Math.hypot(e.clientX - dragStone.startX, e.clientY - dragStone.startY);
      const moved = dragStone.moved || dist >= 6;
      if (moved) suppressClickRef.current = true;
      const hoveredSlotIdx = moved ? hitTestSequenceSlot(e.clientX, e.clientY) : null;
      setDragStone((prev) =>
        prev && prev.pointerId === e.pointerId
          ? { ...prev, clientX: e.clientX, clientY: e.clientY, moved, hoveredSlotIdx }
          : prev
      );
    };

    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== dragStone.pointerId) return;
      const targetSlot = dragStone.moved ? hitTestSequenceSlot(e.clientX, e.clientY) : null;
      const val = dragStone.value;
      const wasMoved = dragStone.moved;
      setDragStone(null);
      if (wasMoved && targetSlot !== null) {
        placeStoneInSlot(targetSlot, val);
      }
      setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    };

    const onCancel = (e: PointerEvent) => {
      if (e.pointerId !== dragStone.pointerId) return;
      setDragStone(null);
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
  }, [dragStone, hitTestSequenceSlot, placeStoneInSlot]);

  const handleRemoveStone = (slotIdx: number) => {
    if (isSolved || placedStones[slotIdx] === null) return;
    soundFx.playClick();
    setHistory((prev) => [...prev, { ...placedStones }]);
    setPlacedStones((prev) => ({ ...prev, [slotIdx]: null }));
    setActiveSlotIdx(slotIdx);
  };

  const handleKeypadSubmit = () => {
    const parsed = parseInt(keypadInput, 10);
    if (Number.isNaN(parsed)) return;
    handlePlaceStone(parsed);
    setIsKeypadOpen(false);
    setKeypadInput('');
  };

  const handleUndo = () => {
    if (history.length === 0 || isSolved) return;
    soundFx.playClick();
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, h.length - 1));
    setPlacedStones(prev);
  };

  const handleReset = () => {
    soundFx.playClick();
    setHistory((prev) => [...prev, { ...placedStones }]);
    const init: Record<number, number | null> = {};
    for (const idx of currentLevel.missingIndices) init[idx] = null;
    setPlacedStones(init);
    setActiveSlotIdx(currentLevel.missingIndices[0] ?? 0);
    setHintMessage(null);
  };

  const allFilled = currentLevel.missingIndices.every((idx) => placedStones[idx] !== null);

  const checkSolution = useCallback(() => {
    return currentLevel.missingIndices.every(
      (idx) => placedStones[idx] === currentLevel.fullSequence[idx]
    );
  }, [currentLevel, placedStones]);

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

  const handleVerify = () => {
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setTotalLevelAttempts((t) => t + 1);

    if (!allFilled) {
      soundFx.playWrongBuzzer();
      setHintMessage('Completa prima tutte le pietre mancanti nella successione!');
      return;
    }

    if (checkSolution()) {
      markStageSolved(nextAttempts);
    } else {
      soundFx.playWrongBuzzer();
      setHintMessage(
        'La pietra inserita non rispetta la legge della catena. Verifica differenze, rapporti o salti alternati.'
      );
    }
  };

  // Auto-verify if all filled and exact match
  useEffect(() => {
    if (allFilled && !isSolved && checkSolution()) {
      markStageSolved(attempts + 1);
    }
  }, [allFilled, isSolved, checkSolution, attempts, markStageSolved]);

  const handleNextStage = () => {
    soundFx.playClick();
    if (stageIdx < STAGES_PER_LOGIC_LEVEL - 1) {
      const nextIdx = stageIdx + 1;
      setStageIdx(nextIdx);
      loadLevel(buildSequenceCampaignStage(levelNumber, nextIdx + 1), levelNumber, nextIdx);
      onLocationChange?.(levelNumber, nextIdx);
    } else if (levelNumber < LOGIC_LEVELS_PER_GAME) {
      handleSelectLevel(levelNumber + 1);
    }
  };

  // Preserve unused import check gracefully
  void HANDCRAFTED_SEQUENCE_LEVELS;

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-2.5 text-slate-100 select-none">
      {!isLegacySingle && (
        <LogicLevelBar
          gameTitle={`Iter Sequentiarum · ${currentLevel.nameItalian}`}
          territoryIndex={1}
          levelNumber={levelNumber}
          stageIndex={stageIdx}
          stagesClearedMask={clearedStages}
          clearedStagesByLevel={clearedByLevelRef.current}
          seconds={seconds}
          accentTone="amber"
          onSelectLevel={handleSelectLevel}
          onOpenTutorial={() => setShowTutorial(true)}
          onToggleHint={() =>
            setHintMessage((prev) => (prev ? null : currentLevel.hintItalian))
          }
          onResetStage={handleReset}
          onGenerateRandom={() =>
            loadLevel(buildSequenceCampaignStage(levelNumber, stageIdx + 1, Date.now()), levelNumber, stageIdx, true)
          }
        />
      )}

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        {/* Left: Sequence Track */}
        <div className="lg:col-span-7 rounded-xl bg-slate-950 border border-slate-800 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-400">
              Trascina una pietra sullo slot <strong>?</strong> (o toccalo e scegli il numero):
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                currentLevel.difficulty === 'Facile'
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
                  : currentLevel.difficulty === 'Medio'
                  ? 'bg-amber-950 text-amber-300 border border-amber-700/60'
                  : 'bg-rose-950 text-rose-300 border border-rose-700/60'
              }`}
            >
              {currentLevel.difficulty}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 py-3">
            {currentLevel.fullSequence.map((num, idx) => {
              const isMissingSlot = currentLevel.missingIndices.includes(idx);
              const userPlaced = isMissingSlot ? placedStones[idx] : null;
              const isTargetActive = isMissingSlot && activeSlotIdx === idx;
              const isDragHover = Boolean(dragStone?.moved && dragStone.hoveredSlotIdx === idx);

              if (!isMissingSlot) {
                return (
                  <React.Fragment key={idx}>
                    <div className="relative flex flex-col items-center justify-center w-12 h-14 sm:w-14 sm:h-16 rounded-xl bg-slate-900 border border-slate-700 text-amber-200 font-mono-math font-bold shadow">
                      <span className="text-[9px] text-slate-500 font-sans absolute top-1">#{idx + 1}</span>
                      <span className="text-base sm:text-xl mt-2">{num}</span>
                    </div>
                    {idx < currentLevel.fullSequence.length - 1 && (
                      <ArrowRight className="w-3.5 h-3.5 text-slate-600 shrink-0 hidden sm:block" />
                    )}
                  </React.Fragment>
                );
              }

              return (
                <React.Fragment key={idx}>
                  <button
                    ref={(el) => {
                      slotRefs.current[idx] = el;
                    }}
                    type="button"
                    data-seq-slot={idx}
                    onClick={() => {
                      soundFx.playClick();
                      if (userPlaced !== null) handleRemoveStone(idx);
                      else setActiveSlotIdx(idx);
                    }}
                    className={`relative flex flex-col items-center justify-center w-12 h-14 sm:w-14 sm:h-16 rounded-xl font-mono-math font-bold transition-all cursor-pointer shadow ${
                      isSolved
                        ? 'bg-emerald-950/80 border-2 border-emerald-400 text-emerald-300'
                        : isDragHover
                        ? 'bg-amber-900/70 border-2 border-amber-300 text-amber-100 ring-4 ring-amber-400/50 scale-105'
                        : userPlaced !== null
                        ? 'bg-amber-950/80 border-2 border-amber-400 text-amber-200'
                        : isTargetActive
                        ? 'bg-slate-900 border-2 border-dashed border-amber-400 text-amber-300 ring-2 ring-amber-400/40'
                        : 'bg-slate-900/60 border-2 border-dashed border-slate-700 text-slate-400 hover:border-amber-400/70'
                    }`}
                    title={userPlaced !== null ? `Rimuovi ${userPlaced}` : `Seleziona slot ${idx + 1}`}
                  >
                    <span className="text-[9px] text-amber-400/80 font-sans absolute top-1">
                      {userPlaced !== null ? 'Scelto' : 'Vuoto'}
                    </span>
                    <span className="text-base sm:text-xl mt-2">
                      {userPlaced !== null ? userPlaced : '?'}
                    </span>
                  </button>
                  {idx < currentLevel.fullSequence.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-slate-600 shrink-0 hidden sm:block" />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {hintMessage && (
            <div className="p-2.5 rounded-lg bg-amber-950/50 border border-amber-500/40 text-xs text-amber-200 flex items-center justify-between gap-2">
              <div className="flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{hintMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setHintMessage(null)}
                className="text-amber-300 hover:text-white cursor-pointer"
                aria-label="Chiudi indizio"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {isSolved && (
            <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/60 space-y-2">
              <div className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs space-y-0.5">
                  <div className="font-bold text-emerald-300">
                    {levelFinished
                      ? `Livello ${levelNumber}/10 Completato!`
                      : `Sequenza ${stageIdx + 1}/${STAGES_PER_LOGIC_LEVEL} decifrata!`}
                  </div>
                  <p className="text-slate-300">{currentLevel.ruleExplanationItalian}</p>
                </div>
              </div>
              {!isLegacySingle && (!levelFinished || levelNumber < LOGIC_LEVELS_PER_GAME) && (
                <button
                  type="button"
                  onClick={handleNextStage}
                  className="w-full py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>
                    {levelFinished
                      ? `Passa al Livello ${levelNumber + 1}`
                      : `Prossima Prova (${stageIdx + 2}/${STAGES_PER_LOGIC_LEVEL})`}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right: Stone Bank + Keypad + Actions */}
        <div className="lg:col-span-5 rounded-xl bg-slate-950 border border-slate-800 p-4 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-amber-400">Banco delle Pietre Runiche</span>
              <button
                type="button"
                onClick={() => setIsKeypadOpen((p) => !p)}
                className="text-[11px] text-slate-300 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Tastierino</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {currentLevel.candidateStones.map((val, i) => {
                const isUsed = Object.values(placedStones).includes(val);
                const isDraggingThis = dragStone?.moved && dragStone.value === val;
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={isSolved}
                    data-seq-stone={val}
                    onPointerDown={(e) => {
                      if (isSolved || levelFinished) return;
                      if (e.pointerType === 'mouse' && e.button !== 0) return;
                      suppressClickRef.current = false;
                      setDragStone({
                        value: val,
                        pointerId: e.pointerId,
                        startX: e.clientX,
                        startY: e.clientY,
                        clientX: e.clientX,
                        clientY: e.clientY,
                        moved: false,
                        hoveredSlotIdx: null,
                      });
                    }}
                    onClick={() => {
                      if (suppressClickRef.current) return;
                      handlePlaceStone(val);
                    }}
                    className={`touch-none h-11 rounded-lg border font-mono-math font-bold text-sm flex items-center justify-center transition-all cursor-grab active:cursor-grabbing ${
                      isDraggingThis
                        ? 'opacity-30 border-amber-400 bg-amber-950/60'
                        : isUsed
                        ? 'opacity-35 line-through bg-slate-900 border-slate-800 text-slate-500'
                        : 'bg-slate-900 hover:bg-amber-950/70 border-slate-700 hover:border-amber-400 text-amber-200'
                    }`}
                  >
                    {val}
                  </button>
                );
              })}
            </div>

            {isKeypadOpen && (
              <div className="p-2 rounded-lg bg-slate-900 border border-amber-500/40 flex items-center gap-1.5">
                <input
                  type="number"
                  placeholder="Numero..."
                  value={keypadInput}
                  onChange={(e) => setKeypadInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleKeypadSubmit();
                  }}
                  className="flex-1 min-w-0 px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded text-xs text-slate-100 font-mono-math outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={handleKeypadSubmit}
                  className="px-2.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded cursor-pointer"
                >
                  Inserisci
                </button>
              </div>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={handleUndo}
                disabled={history.length === 0 || isSolved}
                className="flex-1 py-1.5 px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 disabled:opacity-40 flex items-center justify-center gap-1 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Annulla</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                disabled={isSolved}
                className="flex-1 py-1.5 px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 disabled:opacity-40 flex items-center justify-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Azzera</span>
              </button>
            </div>

            {!isSolved ? (
              <button
                type="button"
                onClick={handleVerify}
                disabled={!allFilled}
                className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                  allFilled
                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                    : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>Verifica Sequenza</span>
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
          aria-label="Come decifrare le sequenze logiche"
          className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-slate-900 border border-amber-500/40 rounded-2xl p-5 shadow-2xl space-y-3 text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2 font-bold text-sm text-amber-300">
                <BookOpen className="w-4 h-4" />
                <span>Come decifrare le sequenze</span>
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
              <p><strong>1. Prima differenza:</strong> controlla di quanto cresce o cala ogni numero (+k o -k).</p>
              <p><strong>2. Rapporti e potenze:</strong> se i numeri esplodono velocemente, cerca ×2, ×3, quadrati (n²) o cubi (n³).</p>
              <p><strong>3. Regole composte:</strong> verifica somme di termini precedenti (Fibonacci), salti alternati o due serie intrecciate.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowTutorial(false)}
              className="w-full py-2 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              Torna alla Sfida
            </button>
          </div>
        </div>
      )}

      {dragStone?.moved && (
        <div
          className="fixed left-0 top-0 pointer-events-none z-50 w-14 h-14 rounded-xl bg-slate-900/95 border-2 border-amber-400 shadow-2xl flex items-center justify-center font-mono-math font-black text-lg text-amber-200"
          style={{
            transform: `translate3d(${dragStone.clientX}px, ${dragStone.clientY}px, 0) translate(-50%, -50%) scale(1.06)`,
          }}
        >
          {dragStone.value}
        </div>
      )}
    </div>
  );
};
