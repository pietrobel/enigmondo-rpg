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
  Plus,
  Minus,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { soundFx } from '../../core/sound.ts';
import { LOGIC_LEVELS_PER_GAME, STAGES_PER_LOGIC_LEVEL } from '../../games/campaignTypes.ts';
import { LogicLevelBar } from './LogicLevelBar.tsx';
import { LogicItemSvg } from '../art/FantasySvgArt.tsx';
import {
  VisualEquationLevel,
  HANDCRAFTED_EQUATION_LEVELS,
  buildVisualEquationCampaignStage,
} from './visualEquationData.ts';

interface VisualEquationGameProps {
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
  data?: any;
}

export const VisualEquationGame: React.FC<VisualEquationGameProps> = ({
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
  data: legacyData,
}) => {
  const isLegacySingle = Boolean(
    legacyData && legacyData.rows && legacyData.items && legacyData.targetItem
  );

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

  const [currentLevel, setCurrentLevel] = useState<VisualEquationLevel>(() => {
    if (isLegacySingle) {
      return {
        id: 'legacy_eq_level',
        nameItalian: 'Foro delle Equazioni',
        loreItalian: 'Decifra i simboli misteriosi del banco mercantile.',
        difficulty: 'Medio',
        items: legacyData.items.map((it: any) => ({
          id: it.id,
          name: it.name,
          emoji: it.emoji,
          trueValue: it.value ?? it.trueValue ?? 5,
        })),
        rows: legacyData.rows.map((r: any) => ({
          items: r.items.map((it: any) => ({
            emoji: it.emoji,
            name: it.name,
            itemId: it.id || legacyData.items.find((x: any) => x.emoji === it.emoji)?.id || 'unknown',
          })),
          operators: [r.operator || '+'],
          targetResult: r.result,
        })),
        targetQuestion: {
          textItalian: `Qual è il valore di ${legacyData.targetItem.name}?`,
          targetItemId: legacyData.targetItem.id,
          expectedAnswer: legacyData.targetItem.value ?? legacyData.targetItem.trueValue ?? 5,
        },
        ruleExplanationItalian: "Sostituisci i valori riga per riga per isolare l'incognita cercata.",
        hintItalian: 'Inizia dalla prima riga dove gli elementi sono identici.',
      };
    }
    return buildVisualEquationCampaignStage(levelNumber, clampedStartStage + 1);
  });

  const restoreAssignedValues = useCallback(
    (lvl: VisualEquationLevel, lvlNum: number, sIdx: number): Record<string, number | null> => {
      const initialMap: Record<string, number | null> = {};
      lvl.items.forEach((item) => {
        initialMap[item.id] = null;
      });
      if (isLegacySingle) return initialMap;
      const raw = draftsCacheRef.current[`${lvlNum}:${sIdx}`];
      if (raw && typeof raw === 'object' && raw !== null) {
        const stored = raw as Record<string, unknown>;
        lvl.items.forEach((item) => {
          const val = stored[item.id];
          if (typeof val === 'number' && Number.isFinite(val)) {
            initialMap[item.id] = val;
          }
        });
      }
      return initialMap;
    },
    [isLegacySingle]
  );

  const [assignedValues, setAssignedValues] = useState<Record<string, number | null>>(() =>
    restoreAssignedValues(currentLevel, levelNumber, clampedStartStage)
  );

  const [history, setHistory] = useState<Record<string, number | null>[]>([]);
  const [seconds, setSeconds] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [totalLevelAttempts, setTotalLevelAttempts] = useState<number>(0);
  const [isSolved, setIsSolved] = useState<boolean>(false);
  const [levelFinished, setLevelFinished] = useState<boolean>(false);
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  const [hintMessage, setHintMessage] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const loadLevel = useCallback(
    (lvl: VisualEquationLevel, targetLvlNum = levelNumber, targetStageIdx = stageIdx, skipRestore = false) => {
      skipDraftSyncRef.current = true;
      setCurrentLevel(lvl);
      const cleanMap: Record<string, number | null> = {};
      lvl.items.forEach((item) => {
        cleanMap[item.id] = null;
      });
      setAssignedValues(skipRestore ? cleanMap : restoreAssignedValues(lvl, targetLvlNum, targetStageIdx));
      setHistory([]);
      setAttempts(0);
      setIsSolved(false);
      setHintMessage(null);
      setValidationError(null);
    },
    [levelNumber, stageIdx, restoreAssignedValues]
  );

  const handleSelectLevel = (lvlNum: number) => {
    setLevelNumber(lvlNum);
    setStageIdx(0);
    setClearedStages(buildMaskForLevel(lvlNum));
    setLevelFinished(false);
    setTotalLevelAttempts(0);
    setSeconds(0);
    loadLevel(buildVisualEquationCampaignStage(lvlNum, 1), lvlNum, 0);
    onLocationChange?.(lvlNum, 0);
  };

  useEffect(() => {
    if (isLegacySingle) return;
    if (skipDraftSyncRef.current) {
      skipDraftSyncRef.current = false;
      return;
    }
    const key = `${levelNumber}:${stageIdx}`;
    const hasValues = Object.values(assignedValues).some((v) => v !== null);
    if (isSolved || !hasValues) {
      delete draftsCacheRef.current[key];
      onStageDraftChange?.(levelNumber, stageIdx, null);
    } else {
      draftsCacheRef.current[key] = assignedValues;
      onStageDraftChange?.(levelNumber, stageIdx, assignedValues);
    }
  }, [assignedValues, isSolved, isLegacySingle, levelNumber, stageIdx, onStageDraftChange]);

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

  const handleModifyValue = (itemId: string, delta: number) => {
    if (isSolved || levelFinished) return;
    soundFx.playClick();
    setHistory((prev) => [...prev, { ...assignedValues }]);
    setAssignedValues((prev) => {
      const current = prev[itemId] ?? 0;
      const next = Math.max(0, Math.min(99, current + delta));
      return { ...prev, [itemId]: next };
    });
    setValidationError(null);
  };

  const handleSetDirectValue = (itemId: string, value: number | null) => {
    if (isSolved || levelFinished) return;
    soundFx.playClick();
    setHistory((prev) => [...prev, { ...assignedValues }]);
    setAssignedValues((prev) => ({ ...prev, [itemId]: value }));
    setValidationError(null);
  };

  const handleUndo = () => {
    if (history.length === 0 || isSolved) return;
    soundFx.playClick();
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, h.length - 1));
    setAssignedValues(prev);
    setValidationError(null);
  };

  const handleReset = () => {
    soundFx.playClick();
    setHistory((prev) => [...prev, { ...assignedValues }]);
    const resetMap: Record<string, number | null> = {};
    currentLevel.items.forEach((it) => {
      resetMap[it.id] = null;
    });
    setAssignedValues(resetMap);
    setHintMessage(null);
    setValidationError(null);
  };

  const rowEvaluations = useMemo(() => {
    return currentLevel.rows.map((row) => {
      const hasAllValues = row.items.every((it) => assignedValues[it.itemId] !== null);
      if (!hasAllValues) {
        return { status: 'pending' as const, computed: null, isBalanced: false };
      }

      const values = row.items.map((it) => assignedValues[it.itemId] ?? 0);
      const ops = [...row.operators];
      for (let i = 0; i < ops.length; i++) {
        if (ops[i] === '×') {
          values.splice(i, 2, values[i] * values[i + 1]);
          ops.splice(i, 1);
          i--;
        }
      }
      let result = values[0] ?? 0;
      for (let i = 0; i < ops.length; i++) {
        const nextVal = values[i + 1] ?? 0;
        if (ops[i] === '+') result += nextVal;
        else if (ops[i] === '-') result -= nextVal;
      }

      const isBalanced = result === row.targetResult;
      return {
        status: isBalanced ? ('balanced' as const) : ('unbalanced' as const),
        computed: result,
        isBalanced,
      };
    });
  }, [currentLevel.rows, assignedValues]);

  const targetItemAssignedValue = assignedValues[currentLevel.targetQuestion.targetItemId];

  const handleVerifySolution = () => {
    const nextAtt = attempts + 1;
    setAttempts(nextAtt);
    setTotalLevelAttempts((t) => t + 1);

    if (targetItemAssignedValue === null) {
      soundFx.playWrongBuzzer();
      setValidationError("Assegna un valore all'incognita finale prima di verificare.");
      return;
    }

    const isTargetCorrect = targetItemAssignedValue === currentLevel.targetQuestion.expectedAnswer;
    const allRowsBalanced = rowEvaluations.every((r) => r.isBalanced);

    if (isTargetCorrect && allRowsBalanced) {
      soundFx.playVictoryFanfare();
      setIsSolved(true);
      setValidationError(null);
      if (isLegacySingle) {
        onSolveSuccess?.(nextAtt, seconds);
      } else {
        setClearedStages((prev) => prev.map((v, i) => (i === stageIdx ? true : v)));
        clearedByLevelRef.current[levelNumber] = Array.from(
          new Set([...(clearedByLevelRef.current[levelNumber] ?? []), stageIdx])
        ).sort((a, b) => a - b);
        onStageSolved?.(levelNumber, stageIdx);
        if (stageIdx === STAGES_PER_LOGIC_LEVEL - 1) {
          setLevelFinished(true);
          const tot = totalLevelAttempts + 1;
          const stars = tot <= 10 ? 3 : tot <= 16 ? 2 : 1;
          onLevelComplete?.(levelNumber, STAGES_PER_LOGIC_LEVEL, stars);
          onSolveSuccess?.(Math.max(1, tot), seconds);
        }
      }
    } else if (isTargetCorrect && !allRowsBalanced) {
      soundFx.playWrongBuzzer();
      setValidationError('Una o più equazioni non sono ancora bilanciate con i valori intermedi.');
    } else {
      soundFx.playWrongBuzzer();
      const firstUnbalancedIdx = rowEvaluations.findIndex((r) => !r.isBalanced);
      if (firstUnbalancedIdx !== -1 && rowEvaluations[firstUnbalancedIdx].computed !== null) {
        const row = currentLevel.rows[firstUnbalancedIdx];
        setValidationError(
          `Riga ${firstUnbalancedIdx + 1}: risultato ${rowEvaluations[firstUnbalancedIdx].computed}, atteso ${row.targetResult}.`
        );
      } else {
        setValidationError('Assegna valori coerenti a tutti i simboli della tavola.');
      }
    }
  };

  const handleNextStage = () => {
    soundFx.playClick();
    if (stageIdx < STAGES_PER_LOGIC_LEVEL - 1) {
      const nextIdx = stageIdx + 1;
      setStageIdx(nextIdx);
      loadLevel(buildVisualEquationCampaignStage(levelNumber, nextIdx + 1), levelNumber, nextIdx);
      onLocationChange?.(levelNumber, nextIdx);
    } else if (levelNumber < LOGIC_LEVELS_PER_GAME) {
      handleSelectLevel(levelNumber + 1);
    }
  };

  void HANDCRAFTED_EQUATION_LEVELS;

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-2.5 text-slate-100 select-none">
      {!isLegacySingle && (
        <LogicLevelBar
          gameTitle={`Forum Aenigmatum · ${currentLevel.nameItalian}`}
          territoryIndex={3}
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
            loadLevel(buildVisualEquationCampaignStage(levelNumber, stageIdx + 1, Date.now()), levelNumber, stageIdx, true)
          }
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        {/* Left: Equation Rows */}
        <div className="lg:col-span-7 rounded-xl bg-slate-950 border border-slate-800 p-3.5 flex flex-col justify-between gap-2.5">
          <div className="space-y-2">
            {currentLevel.rows.map((row, rIdx) => {
              const rowEval = rowEvaluations[rIdx];
              return (
                <div
                  key={rIdx}
                  className={`p-2.5 rounded-xl border flex flex-wrap items-center justify-between gap-2 ${
                    rowEval.status === 'balanced'
                      ? 'bg-emerald-950/25 border-emerald-500/45'
                      : rowEval.status === 'unbalanced'
                      ? 'bg-rose-950/20 border-rose-500/40'
                      : 'bg-slate-900/70 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    {row.items.map((it, iIdx) => {
                      const assignedVal = assignedValues[it.itemId];
                      return (
                        <React.Fragment key={iIdx}>
                          <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center">
                            <LogicItemSvg kind={it.itemId || it.emoji} className="w-7 h-7" />
                            <span
                              className={`absolute -top-1.5 -right-1.5 px-1 rounded font-mono-math text-[10px] font-black border ${
                                assignedVal !== null
                                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                                  : 'bg-slate-800 text-slate-400 border-slate-700'
                              }`}
                            >
                              {assignedVal !== null ? assignedVal : '?'}
                            </span>
                          </div>
                          {iIdx < row.items.length - 1 && (
                            <span className="text-amber-400 font-mono-math font-black text-lg">
                              {row.operators[iIdx] || '+'}
                            </span>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 font-mono-math font-bold text-lg">=</span>
                    <span className="font-mono-math font-black text-lg text-amber-300 px-2.5 py-0.5 rounded-lg bg-slate-900 border border-slate-700">
                      {row.targetResult}
                    </span>
                    {rowEval.status === 'balanced' && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                    {rowEval.status === 'unbalanced' && (
                      <span className="text-[10px] font-mono-math text-rose-300">
                        ({rowEval.computed})
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {hintMessage && (
            <div className="p-2.5 rounded-lg bg-amber-950/45 border border-amber-500/40 text-xs text-amber-200 flex items-center justify-between gap-2">
              <div className="flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{hintMessage}</span>
              </div>
              <button type="button" onClick={() => setHintMessage(null)} className="text-amber-300 cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {validationError && (
            <div className="p-2.5 rounded-lg bg-rose-950/50 border border-rose-500/45 text-xs text-rose-200 flex items-center justify-between gap-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{validationError}</span>
              </div>
              <button type="button" onClick={() => setValidationError(null)} className="text-rose-300 cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {isSolved && (
            <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/60 space-y-2">
              <div className="flex items-start gap-2 text-xs">
                <Trophy className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-emerald-300">
                    {levelFinished
                      ? `Livello ${levelNumber}/10 Completato!`
                      : `Sistema ${stageIdx + 1}/${STAGES_PER_LOGIC_LEVEL} risolto!`}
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
                      : `Prossima Equazione (${stageIdx + 2}/${STAGES_PER_LOGIC_LEVEL})`}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right: Hypothesis Altar + Target Verification */}
        <div className="lg:col-span-5 rounded-xl bg-slate-950 border border-slate-800 p-3.5 flex flex-col justify-between gap-2.5">
          <div className="space-y-2">
            <div className="text-xs font-bold text-amber-400">Assegna il valore ai simboli</div>
            <div className="space-y-2">
              {currentLevel.items.map((item) => {
                const currentVal = assignedValues[item.id];
                const isTarget = item.id === currentLevel.targetQuestion.targetItemId;
                return (
                  <div
                    key={item.id}
                    className={`p-2 rounded-lg border flex items-center justify-between gap-2 ${
                      isTarget
                        ? 'bg-amber-950/30 border-amber-500/50'
                        : 'bg-slate-900/80 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <LogicItemSvg kind={item.id || item.emoji} className="w-7 h-7 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-200 truncate">{item.name}</div>
                        {isTarget && (
                          <div className="text-[10px] text-amber-400 font-bold uppercase">Incognita</div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleModifyValue(item.id, -1)}
                        disabled={isSolved || (currentVal !== null && currentVal <= 0)}
                        className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 flex items-center justify-center border border-slate-700 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="number"
                        min={0}
                        max={99}
                        value={currentVal === null ? '' : currentVal}
                        disabled={isSolved}
                        placeholder="?"
                        onChange={(e) => {
                          const raw = e.target.value;
                          if (raw === '') {
                            handleSetDirectValue(item.id, null);
                          } else {
                            const n = Math.max(0, Math.min(99, parseInt(raw, 10) || 0));
                            handleSetDirectValue(item.id, n);
                          }
                        }}
                        aria-label={`Valore di ${item.name}`}
                        className="w-12 h-8 text-center rounded bg-slate-950 border border-amber-500/60 font-mono-math font-black text-sm text-amber-300 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleModifyValue(item.id, +1)}
                        disabled={isSolved || (currentVal !== null && currentVal >= 99)}
                        className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 flex items-center justify-center border border-slate-700 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="text-xs text-slate-300 font-semibold">
              {currentLevel.targetQuestion.textItalian}
            </div>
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
                onClick={handleVerifySolution}
                className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Verifica Equazioni</span>
              </button>
            ) : (
              <div className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs font-bold text-emerald-300">
                <Check className="w-4 h-4" />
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
          aria-label="Guida alle Equazioni Visive"
          className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-slate-900 border border-amber-500/40 rounded-2xl p-5 shadow-2xl space-y-3 text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2 font-bold text-sm text-amber-300">
                <BookOpen className="w-4 h-4" />
                <span>Equazioni Visive</span>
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
              <p><strong>1. Parti dalla prima riga:</strong> divide il totale per il numero di simboli uguali.</p>
              <p><strong>2. Sostituisci nelle righe sotto:</strong> ricava mano a mano i valori degli altri simboli.</p>
              <p><strong>3. Priorità dei segni:</strong> le moltiplicazioni (×) vanno eseguite prima di + e -!</p>
            </div>
            <button
              type="button"
              onClick={() => setShowTutorial(false)}
              className="w-full py-2 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              Torna al Foro
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
