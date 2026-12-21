import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Key,
  KeyRound,
  Trophy,
  Check,
  RotateCcw,
  Undo2,
  Lightbulb,
  BookOpen,
  X,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  AlertCircle,
  Lock,
  Unlock,
  ShieldCheck,
  Ban,
} from 'lucide-react';
import { soundFx } from '../../core/sound.ts';
import { LOGIC_LEVELS_PER_GAME, STAGES_PER_LOGIC_LEVEL } from '../../games/campaignTypes.ts';
import { LogicLevelBar } from './LogicLevelBar.tsx';
import {
  SecretCodeLevel,
  HANDCRAFTED_CODE_LEVELS,
  buildSecretCodeCampaignStage,
} from './secretCodeData.ts';

interface AttemptFeedbackLegacy {
  guess: string;
  correctPositions: number;
  wrongPositions: number;
}

interface SecretCodeGameProps {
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
  codeLength?: number;
  secretCode?: string;
  clues?: AttemptFeedbackLegacy[];
  hintRule?: string;
}

export const SecretCodeGame: React.FC<SecretCodeGameProps> = ({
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
  codeLength: legacyLength,
  secretCode: legacySecretCode,
  clues: legacyClues,
  hintRule: legacyHintRule,
}) => {
  const isLegacySingle = Boolean(legacyClues && legacyLength);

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

  const [currentLevel, setCurrentLevel] = useState<SecretCodeLevel>(() => {
    if (isLegacySingle && legacyClues && legacyLength) {
      return {
        id: 'legacy_code_lvl',
        nameItalian: 'La Cripta dei Cilindri',
        loreItalian: 'Incrocia gli indizi dei tentativi per aprire il forziere.',
        difficulty: 'Medio',
        codeLength: legacyLength,
        secretCode: legacySecretCode || '042',
        clues: legacyClues.map((c) => ({
          guess: c.guess,
          correctPos: c.correctPositions,
          wrongPos: c.wrongPositions,
          explanationItalian: `${c.correctPositions} al posto giusto, ${c.wrongPositions} al posto errato`,
        })),
        ruleExplanationItalian: legacyHintRule || 'Deduci la combinazione incrociando i verdetti.',
        hintItalian: 'Elimina prima le cifre che hanno 0 riscontri.',
      };
    }
    return buildSecretCodeCampaignStage(levelNumber, clampedStartStage + 1);
  });

  const restoreSecretCodeState = useCallback(
    (
      lvl: SecretCodeLevel,
      lvlNum: number,
      sIdx: number
    ): { dials: number[]; digitMarks: Record<number, 'neutral' | 'excluded' | 'confirmed'> } => {
      const defaultDials = Array.from({ length: lvl.codeLength }, () => 0);
      const defaultMarks: Record<number, 'neutral' | 'excluded' | 'confirmed'> = {};
      if (isLegacySingle) return { dials: defaultDials, digitMarks: defaultMarks };
      const raw = draftsCacheRef.current[`${lvlNum}:${sIdx}`];
      if (raw && typeof raw === 'object' && raw !== null) {
        const d = raw as {
          dials?: unknown;
          digitMarks?: Record<string, unknown>;
        };
        const restoredDials =
          Array.isArray(d.dials) && d.dials.length === lvl.codeLength
            ? d.dials.map((v) =>
                typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 9 ? v : 0
              )
            : defaultDials;
        const restoredMarks: Record<number, 'neutral' | 'excluded' | 'confirmed'> = {};
        if (d.digitMarks && typeof d.digitMarks === 'object') {
          for (const [k, v] of Object.entries(d.digitMarks)) {
            const num = Number(k);
            if (
              Number.isInteger(num) &&
              num >= 0 &&
              num <= 9 &&
              (v === 'excluded' || v === 'confirmed')
            ) {
              restoredMarks[num] = v;
            }
          }
        }
        return { dials: restoredDials, digitMarks: restoredMarks };
      }
      return { dials: defaultDials, digitMarks: defaultMarks };
    },
    [isLegacySingle]
  );

  const initialRestored = restoreSecretCodeState(currentLevel, levelNumber, clampedStartStage);
  const [dials, setDials] = useState<number[]>(() => initialRestored.dials);
  const [digitMarks, setDigitMarks] = useState<Record<number, 'neutral' | 'excluded' | 'confirmed'>>(
    () => initialRestored.digitMarks
  );
  const [playerAttemptsList, setPlayerAttemptsList] = useState<
    { guess: string; correctPos: number; wrongPos: number }[]
  >([]);
  const [history, setHistory] = useState<number[][]>([]);
  const [seconds, setSeconds] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [totalLevelAttempts, setTotalLevelAttempts] = useState<number>(0);
  const [isSolved, setIsSolved] = useState<boolean>(false);
  const [levelFinished, setLevelFinished] = useState<boolean>(false);
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  const [hintMessage, setHintMessage] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const loadLevel = useCallback(
    (lvl: SecretCodeLevel, targetLvlNum = levelNumber, targetStageIdx = stageIdx, skipRestore = false) => {
      skipDraftSyncRef.current = true;
      setCurrentLevel(lvl);
      const restored = skipRestore
        ? { dials: Array.from({ length: lvl.codeLength }, () => 0), digitMarks: {} }
        : restoreSecretCodeState(lvl, targetLvlNum, targetStageIdx);
      setDials(restored.dials);
      setDigitMarks(restored.digitMarks);
      setPlayerAttemptsList([]);
      setHistory([]);
      setAttempts(0);
      setIsSolved(false);
      setHintMessage(null);
      setValidationError(null);
    },
    [levelNumber, stageIdx, restoreSecretCodeState]
  );

  const handleSelectLevel = (lvlNum: number) => {
    setLevelNumber(lvlNum);
    setStageIdx(0);
    setClearedStages(buildMaskForLevel(lvlNum));
    setLevelFinished(false);
    setTotalLevelAttempts(0);
    setSeconds(0);
    loadLevel(buildSecretCodeCampaignStage(lvlNum, 1), lvlNum, 0);
    onLocationChange?.(lvlNum, 0);
  };

  useEffect(() => {
    if (isLegacySingle) return;
    if (skipDraftSyncRef.current) {
      skipDraftSyncRef.current = false;
      return;
    }
    const key = `${levelNumber}:${stageIdx}`;
    const hasDials = dials.some((d) => d !== 0);
    const hasMarks = Object.values(digitMarks).some((m) => m !== 'neutral');
    if (isSolved || (!hasDials && !hasMarks)) {
      delete draftsCacheRef.current[key];
      onStageDraftChange?.(levelNumber, stageIdx, null);
    } else {
      const payload = { dials, digitMarks };
      draftsCacheRef.current[key] = payload;
      onStageDraftChange?.(levelNumber, stageIdx, payload);
    }
  }, [dials, digitMarks, isSolved, isLegacySingle, levelNumber, stageIdx, onStageDraftChange]);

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

  const handleRotateDial = (slotIdx: number, delta: number) => {
    if (isSolved || levelFinished) return;
    soundFx.playClick();
    setHistory((prev) => [...prev, [...dials]]);
    setDials((prev) => {
      const next = [...prev];
      next[slotIdx] = (next[slotIdx] + delta + 10) % 10;
      return next;
    });
    setValidationError(null);
  };

  const handleToggleDigitMark = (num: number) => {
    soundFx.playClick();
    setDigitMarks((prev) => {
      const current = prev[num] || 'neutral';
      const next = current === 'neutral' ? 'excluded' : current === 'excluded' ? 'confirmed' : 'neutral';
      return { ...prev, [num]: next };
    });
  };

  const handleUndo = () => {
    if (history.length === 0 || isSolved) return;
    soundFx.playClick();
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, h.length - 1));
    setDials(prev);
    setValidationError(null);
  };

  const handleReset = () => {
    soundFx.playClick();
    setHistory((prev) => [...prev, [...dials]]);
    setDials(Array.from({ length: currentLevel.codeLength }, () => 0));
    setValidationError(null);
    setHintMessage(null);
  };

  const computeScore = useCallback((guessArr: number[], targetStr: string) => {
    const targetArr = targetStr.split('').map(Number);
    let correctPos = 0;
    let wrongPos = 0;
    const unmatchedGuess: number[] = [];
    const unmatchedTarget: number[] = [];
    for (let i = 0; i < guessArr.length; i++) {
      if (guessArr[i] === targetArr[i]) correctPos++;
      else {
        unmatchedGuess.push(guessArr[i]);
        unmatchedTarget.push(targetArr[i]);
      }
    }
    unmatchedGuess.forEach((g) => {
      const idx = unmatchedTarget.indexOf(g);
      if (idx !== -1) {
        wrongPos++;
        unmatchedTarget.splice(idx, 1);
      }
    });
    return { correctPos, wrongPos };
  }, []);

  const handleVerify = () => {
    const nextAtt = attempts + 1;
    setAttempts(nextAtt);
    setTotalLevelAttempts((t) => t + 1);
    const dialedCodeStr = dials.join('');
    const { correctPos, wrongPos } = computeScore(dials, currentLevel.secretCode);

    setPlayerAttemptsList((prev) => [{ guess: dials.join(' '), correctPos, wrongPos }, ...prev]);

    if (dialedCodeStr === currentLevel.secretCode) {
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
    } else {
      soundFx.playWrongBuzzer();
      setValidationError(
        `Codice ${dialedCodeStr} errato: ${correctPos} al posto giusto, ${wrongPos} fuori posto.`
      );
    }
  };

  const handleNextStage = () => {
    soundFx.playClick();
    if (stageIdx < STAGES_PER_LOGIC_LEVEL - 1) {
      const nextIdx = stageIdx + 1;
      setStageIdx(nextIdx);
      loadLevel(buildSecretCodeCampaignStage(levelNumber, nextIdx + 1), levelNumber, nextIdx);
      onLocationChange?.(levelNumber, nextIdx);
    } else if (levelNumber < LOGIC_LEVELS_PER_GAME) {
      handleSelectLevel(levelNumber + 1);
    }
  };

  void HANDCRAFTED_CODE_LEVELS;

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-2.5 text-slate-100 select-none">
      {!isLegacySingle && (
        <LogicLevelBar
          gameTitle={`Crypta Codicis · ${currentLevel.nameItalian}`}
          territoryIndex={7}
          levelNumber={levelNumber}
          stageIndex={stageIdx}
          stagesClearedMask={clearedStages}
          clearedStagesByLevel={clearedByLevelRef.current}
          seconds={seconds}
          accentTone="cyan"
          onSelectLevel={handleSelectLevel}
          onOpenTutorial={() => setShowTutorial(true)}
          onToggleHint={() => setHintMessage((prev) => (prev ? null : currentLevel.hintItalian))}
          onResetStage={handleReset}
          onGenerateRandom={() =>
            loadLevel(buildSecretCodeCampaignStage(levelNumber, stageIdx + 1, Date.now()), levelNumber, stageIdx, true)
          }
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        {/* Left: Tumbler Cylinders + Notes + Verify */}
        <div className="lg:col-span-5 rounded-xl bg-slate-950 border border-cyan-500/30 p-3.5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800">
            <span className="font-bold text-cyan-300 flex items-center gap-1.5">
              {isSolved ? <Unlock className="w-4 h-4 text-emerald-400" /> : <Lock className="w-4 h-4 text-amber-400" />}
              <span>Serratura a {currentLevel.codeLength} Cilindri</span>
            </span>
            <span className="font-mono-math text-amber-300 font-bold">{dials.join('')}</span>
          </div>

          <div className="flex items-center justify-center gap-2 sm:gap-3 py-1">
            {dials.map((digit, slotIdx) => (
              <div key={slotIdx} className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  disabled={isSolved}
                  onClick={() => handleRotateDial(slotIdx, +1)}
                  className="w-10 h-6 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 flex items-center justify-center border border-slate-700 cursor-pointer"
                  title="Su"
                >
                  <ChevronUp className="w-3.5 h-3.5 text-cyan-300" />
                </button>
                <div
                  className={`w-11 h-16 sm:w-12 sm:h-18 rounded-xl flex items-center justify-center font-mono-math text-2xl sm:text-3xl font-black border-2 ${
                    isSolved
                      ? 'bg-emerald-950 border-emerald-400 text-emerald-200'
                      : 'bg-slate-900 border-cyan-500/60 text-amber-300'
                  }`}
                >
                  {digit}
                </div>
                <button
                  type="button"
                  disabled={isSolved}
                  onClick={() => handleRotateDial(slotIdx, -1)}
                  className="w-10 h-6 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 flex items-center justify-center border border-slate-700 cursor-pointer"
                  title="Giù"
                >
                  <ChevronDown className="w-3.5 h-3.5 text-cyan-300" />
                </button>
              </div>
            ))}
          </div>

          {/* Scratchpad */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="font-bold text-slate-300 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span>Appunti cifre (0–9)</span>
              </span>
              <span>Tocca: Escludi / Conferma</span>
            </div>
            <div className="grid grid-cols-5 gap-1">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
                const mark = digitMarks[num] || 'neutral';
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleToggleDigitMark(num)}
                    className={`h-8 rounded-lg font-mono-math text-xs font-black flex items-center justify-center gap-1 border cursor-pointer ${
                      mark === 'excluded'
                        ? 'bg-rose-950/70 border-rose-500/50 text-rose-300 line-through opacity-75'
                        : mark === 'confirmed'
                        ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300'
                        : 'bg-slate-900 border-slate-800 text-slate-300'
                    }`}
                  >
                    <span>{num}</span>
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
                disabled={isSolved}
                className="flex-1 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 disabled:opacity-40 flex items-center justify-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Azzera</span>
              </button>
            </div>
            <button
              type="button"
              onClick={handleVerify}
              disabled={isSolved}
              className={`w-full py-2.5 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                isSolved ? 'bg-emerald-600 text-white' : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950'
              }`}
            >
              {isSolved ? <Check className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
              <span>{isSolved ? 'Forziere Sbloccato' : 'Sblocca Serratura'}</span>
            </button>
          </div>
        </div>

        {/* Right: Clues Table + Attempt History + Victory */}
        <div className="lg:col-span-7 rounded-xl bg-slate-950 border border-slate-800 p-3.5 flex flex-col justify-between gap-2.5">
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-200 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
                <span>Indizi della Cripta</span>
              </span>
              <span className="text-[11px] text-slate-400">{currentLevel.clues.length} righe</span>
            </div>

            <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
              {currentLevel.clues.map((clue, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-slate-500">#{idx + 1}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-950 border border-cyan-500/35 font-mono-math font-black text-amber-300 tracking-widest">
                      {clue.guess}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold">
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 text-amber-300">
                      <Key className="w-3 h-3" />
                      <span>{clue.correctPos} giusti</span>
                    </span>
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">
                      <KeyRound className="w-3 h-3" />
                      <span>{clue.wrongPos} spostati</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {playerAttemptsList.length > 0 && (
              <div className="pt-2 border-t border-slate-800 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Tuoi tentativi</span>
                <div className="flex flex-wrap gap-1.5">
                  {playerAttemptsList.slice(0, 5).map((att, idx) => (
                    <span key={idx} className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-[11px] font-mono-math text-slate-200">
                      {att.guess} · {att.correctPos}G/{att.wrongPos}S
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2">
            {hintMessage && (
              <div className="p-2 rounded-lg bg-cyan-950/45 border border-cyan-500/40 text-xs text-cyan-200 flex items-center justify-between gap-2">
                <div className="flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                  <span>{hintMessage}</span>
                </div>
                <button type="button" onClick={() => setHintMessage(null)} className="text-cyan-300 cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {validationError && (
              <div className="p-2 rounded-lg bg-rose-950/50 border border-rose-500/45 text-xs text-rose-200 flex items-center justify-between gap-2">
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
              <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/60 space-y-2 text-xs">
                <div className="flex items-start gap-2">
                  <Trophy className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-emerald-300">
                      {levelFinished
                        ? `Livello ${levelNumber}/10 Completato!`
                        : `Codice ${stageIdx + 1}/${STAGES_PER_LOGIC_LEVEL} decifrato (${currentLevel.secretCode})!`}
                    </div>
                    <p className="text-slate-300">{currentLevel.ruleExplanationItalian}</p>
                  </div>
                </div>
                {!isLegacySingle && (!levelFinished || levelNumber < LOGIC_LEVELS_PER_GAME) && (
                  <button
                    type="button"
                    onClick={handleNextStage}
                    className="w-full py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>
                      {levelFinished ? `Passa al Livello ${levelNumber + 1}` : `Prossimo Codice (${stageIdx + 2}/${STAGES_PER_LOGIC_LEVEL})`}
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
        <div role="dialog" aria-modal="true" aria-label="Guida al Codice Segreto" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90">
          <div className="w-full max-w-md bg-slate-900 border border-cyan-500/40 rounded-2xl p-5 shadow-2xl space-y-3 text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2 font-bold text-sm text-cyan-300">
                <BookOpen className="w-4 h-4" />
                <span>Guida alla Cripta dei Codici</span>
              </div>
              <button type="button" aria-label="Chiudi guida" onClick={() => setShowTutorial(false)} className="p-1 text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-slate-300">
              <p className="flex items-center gap-1.5"><Key className="w-3.5 h-3.5 text-amber-400 shrink-0" /><strong>Giusti:</strong> cifra corretta nella posizione corretta.</p>
              <p className="flex items-center gap-1.5"><KeyRound className="w-3.5 h-3.5 text-slate-300 shrink-0" /><strong>Spostati:</strong> cifra presente nel codice ma in posizione diversa.</p>
              <p className="flex items-center gap-1.5"><Ban className="w-3.5 h-3.5 text-rose-400 shrink-0" /><strong>0 chiavi:</strong> nessuna delle cifre provate fa parte del codice.</p>
            </div>
            <button type="button" onClick={() => setShowTutorial(false)} className="w-full py-2 rounded-lg bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer">
              Ho capito
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
