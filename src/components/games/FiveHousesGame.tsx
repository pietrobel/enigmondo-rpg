import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Home,
  User,
  Cat,
  CupSoda,
  Sparkles,
  Trophy,
  Check,
  Lightbulb,
  BookOpen,
  X,
  ChevronRight,
  ListChecks,
  Table,
} from 'lucide-react';
import { soundFx } from '../../core/sound.ts';
import { LOGIC_LEVELS_PER_GAME, STAGES_PER_LOGIC_LEVEL } from '../../games/campaignTypes.ts';
import { LogicLevelBar } from './LogicLevelBar.tsx';
import {
  FiveHousesLevel,
  HANDCRAFTED_FIVE_HOUSES_LEVELS,
  buildFiveHousesCampaignStage,
  generateProceduralFiveHouses,
  HouseAssignment,
} from './fiveHousesData.ts';

interface FiveHousesGameProps {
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
  houses?: any[];
  clues?: string[];
}

interface UserHouseState {
  color: string | null;
  colorHex: string | null;
  profession: string | null;
  pet: string | null;
  drink: string | null;
}

function buildHousesLevelFromProps(
  legacyHouses: any[] | undefined,
  legacyClues: string[] | undefined,
  levelNumber: number,
  stageNumber: number = 1
): FiveHousesLevel {
  if (legacyHouses && legacyHouses.length >= 2 && legacyClues && legacyClues.length >= 2) {
    const colors = legacyHouses.map((h) => ({
      name: String(h.colorName || 'Blu'),
      hex: String(h.colorHex || '#3b82f6'),
    }));
    const professions = legacyHouses.map((h) => String(h.profession || 'Artigiano'));
    const pets = legacyHouses.map((h) => String(h.pet || 'Gufo'));
    const solution: HouseAssignment[] = legacyHouses.map((h, idx) => ({
      number: Number(h.number || idx + 1),
      color: String(h.colorName || 'Blu'),
      colorHex: String(h.colorHex || '#3b82f6'),
      profession: String(h.profession || 'Artigiano'),
      pet: String(h.pet || 'Gufo'),
    }));

    const mysteryHouse = legacyHouses.find((h) => h.isMysteryPet) || legacyHouses[legacyHouses.length - 1];

    return {
      id: 'legacy_houses_lvl',
      nameItalian: 'La Contrada della Sfida',
      loreItalian: 'Usa gli indizi della Contrada per ricostruire colore, mestiere e animale di ogni casa.',
      difficulty: 'Medio',
      houseCount: legacyHouses.length,
      categories: { colors, professions, pets },
      solution,
      clues: legacyClues,
      initialRevealed: [],
      mysteryQuestion: `Quale animale vive nella casa ${mysteryHouse?.colorName || 'misteriosa'}?`,
      mysteryAnswer: String(mysteryHouse?.pet || 'Lince'),
      hintItalian: legacyClues[0] || 'Analizza per esclusione partendo dagli indizi più diretti.',
      ruleExplanationItalian: legacyClues.join(' '),
    };
  }
  return buildFiveHousesCampaignStage(levelNumber, stageNumber);
}

function buildInitialHouses(lvl: FiveHousesLevel): UserHouseState[] {
  const initial: UserHouseState[] = Array.from({ length: lvl.houseCount }, () => ({
    color: null,
    colorHex: null,
    profession: null,
    pet: null,
    drink: null,
  }));

  if (lvl.initialRevealed) {
    lvl.initialRevealed.forEach((rev) => {
      const idx = rev.houseNumber - 1;
      if (initial[idx]) {
        if (rev.attribute === 'color') {
          const foundCol = lvl.categories.colors.find((c) => c.name === rev.value);
          initial[idx].color = rev.value;
          initial[idx].colorHex = foundCol ? foundCol.hex : '#94a3b8';
        } else if (rev.attribute === 'profession') {
          initial[idx].profession = rev.value;
        } else if (rev.attribute === 'pet') {
          initial[idx].pet = rev.value;
        } else if (rev.attribute === 'drink') {
          initial[idx].drink = rev.value;
        }
      }
    });
  }
  return initial;
}

export const FiveHousesGame: React.FC<FiveHousesGameProps> = ({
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
  houses: legacyHouses,
  clues: legacyClues,
}) => {
  const isLegacySingle = Boolean(
    legacyHouses && legacyHouses.length >= 2 && legacyClues && legacyClues.length >= 2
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

  const [currentLevel, setCurrentLevel] = useState<FiveHousesLevel>(() =>
    buildHousesLevelFromProps(legacyHouses, legacyClues, levelNumber, clampedStartStage + 1)
  );

  const restoreHousesState = useCallback(
    (
      lvl: FiveHousesLevel,
      lvlNum: number,
      sIdx: number
    ): {
      userHouses: UserHouseState[];
      checkedClues: Set<number>;
      matrixState: Record<string, '' | 'X' | 'V'>;
    } => {
      const baseHouses = buildInitialHouses(lvl);
      const fallback = {
        userHouses: baseHouses,
        checkedClues: new Set<number>(),
        matrixState: {} as Record<string, '' | 'X' | 'V'>,
      };
      if (isLegacySingle) return fallback;
      const raw = draftsCacheRef.current[`${lvlNum}:${sIdx}`];
      if (raw && typeof raw === 'object' && raw !== null) {
        const d = raw as {
          userHouses?: unknown;
          checkedClues?: unknown;
          matrixState?: Record<string, unknown>;
        };
        const restoredHouses =
          Array.isArray(d.userHouses) && d.userHouses.length === lvl.houseCount
            ? d.userHouses.map((h, i) => {
                const candidate = (h ?? {}) as Partial<UserHouseState>;
                return {
                  color: typeof candidate.color === 'string' ? candidate.color : baseHouses[i].color,
                  colorHex:
                    typeof candidate.colorHex === 'string'
                      ? candidate.colorHex
                      : baseHouses[i].colorHex,
                  profession:
                    typeof candidate.profession === 'string'
                      ? candidate.profession
                      : baseHouses[i].profession,
                  pet: typeof candidate.pet === 'string' ? candidate.pet : baseHouses[i].pet,
                  drink: typeof candidate.drink === 'string' ? candidate.drink : baseHouses[i].drink,
                };
              })
            : baseHouses;
        const restoredClues = new Set<number>();
        if (Array.isArray(d.checkedClues)) {
          for (const idx of d.checkedClues) {
            if (typeof idx === 'number' && Number.isInteger(idx) && idx >= 0) {
              restoredClues.add(idx);
            }
          }
        }
        const restoredMatrix: Record<string, '' | 'X' | 'V'> = {};
        if (d.matrixState && typeof d.matrixState === 'object') {
          for (const [k, v] of Object.entries(d.matrixState)) {
            if (v === 'X' || v === 'V') restoredMatrix[k] = v;
          }
        }
        return {
          userHouses: restoredHouses,
          checkedClues: restoredClues,
          matrixState: restoredMatrix,
        };
      }
      return fallback;
    },
    [isLegacySingle]
  );

  const initialRestored = restoreHousesState(currentLevel, levelNumber, clampedStartStage);
  const [userHouses, setUserHouses] = useState<UserHouseState[]>(() => initialRestored.userHouses);
  const [checkedClues, setCheckedClues] = useState<Set<number>>(() => initialRestored.checkedClues);
  const [activePicker, setActivePicker] = useState<{
    houseIndex: number;
    category: 'color' | 'profession' | 'pet' | 'drink';
  } | null>(null);
  const [viewMode, setViewMode] = useState<'street' | 'matrix'>('street');
  const [matrixState, setMatrixState] = useState<Record<string, '' | 'X' | 'V'>>(
    () => initialRestored.matrixState
  );

  const [attempts, setAttempts] = useState<number>(0);
  const [totalLevelAttempts, setTotalLevelAttempts] = useState<number>(0);
  const [isSolved, setIsSolved] = useState<boolean>(false);
  const [levelFinished, setLevelFinished] = useState<boolean>(false);
  const [seconds, setSeconds] = useState<number>(0);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  void HANDCRAFTED_FIVE_HOUSES_LEVELS;
  const didMountRef = useRef(false);

  const hasDrinks = Boolean(currentLevel.categories.drinks && currentLevel.categories.drinks.length > 0);

  const loadLevel = useCallback(
    (lvl: FiveHousesLevel, targetLvlNum = levelNumber, targetStageIdx = stageIdx, skipRestore = false) => {
      skipDraftSyncRef.current = true;
      setCurrentLevel(lvl);
      const restored = skipRestore
        ? {
            userHouses: buildInitialHouses(lvl),
            checkedClues: new Set<number>(),
            matrixState: {} as Record<string, '' | 'X' | 'V'>,
          }
        : restoreHousesState(lvl, targetLvlNum, targetStageIdx);
      setUserHouses(restored.userHouses);
      setCheckedClues(restored.checkedClues);
      setActivePicker(null);
      setMatrixState(restored.matrixState);
      setIsSolved(false);
      setShowHint(false);
      setValidationError(null);
      setAttempts(0);
    },
    [levelNumber, stageIdx, restoreHousesState]
  );

  const handleSelectLevel = (lvlNum: number) => {
    setLevelNumber(lvlNum);
    setStageIdx(0);
    setClearedStages(buildMaskForLevel(lvlNum));
    setLevelFinished(false);
    setTotalLevelAttempts(0);
    setSeconds(0);
    loadLevel(buildFiveHousesCampaignStage(lvlNum, 1), lvlNum, 0);
    onLocationChange?.(lvlNum, 0);
  };

  useEffect(() => {
    if (isLegacySingle) return;
    if (skipDraftSyncRef.current) {
      skipDraftSyncRef.current = false;
      return;
    }
    const key = `${levelNumber}:${stageIdx}`;
    const baseline = buildInitialHouses(currentLevel);
    const matchesInitialHouses =
      userHouses.length === baseline.length &&
      userHouses.every(
        (h, i) =>
          h.color === baseline[i].color &&
          h.profession === baseline[i].profession &&
          h.pet === baseline[i].pet &&
          h.drink === baseline[i].drink
      );
    const hasMatrix = Object.values(matrixState).some((v) => v === 'X' || v === 'V');
    if (isSolved || (matchesInitialHouses && checkedClues.size === 0 && !hasMatrix)) {
      delete draftsCacheRef.current[key];
      onStageDraftChange?.(levelNumber, stageIdx, null);
    } else {
      const payload = {
        userHouses,
        checkedClues: Array.from(checkedClues),
        matrixState,
      };
      draftsCacheRef.current[key] = payload;
      onStageDraftChange?.(levelNumber, stageIdx, payload);
    }
  }, [
    userHouses,
    checkedClues,
    matrixState,
    currentLevel,
    isSolved,
    isLegacySingle,
    levelNumber,
    stageIdx,
    onStageDraftChange,
  ]);

  useEffect(() => {
    if (!showTutorial && !activePicker) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (showTutorial) setShowTutorial(false);
        else if (activePicker) setActivePicker(null);
      }
    };
    window.addEventListener('keydown', handleEsc, true);
    return () => window.removeEventListener('keydown', handleEsc, true);
  }, [showTutorial, activePicker]);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
  }, []);

  useEffect(() => {
    if (levelFinished) return;
    const interval = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [levelFinished]);

  const handleToggleClue = (idx: number) => {
    soundFx.playClick();
    setCheckedClues((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const handleOpenPicker = (
    houseIndex: number,
    category: 'color' | 'profession' | 'pet' | 'drink'
  ) => {
    if (isSolved || levelFinished) return;
    soundFx.playClick();
    if (
      activePicker &&
      activePicker.houseIndex === houseIndex &&
      activePicker.category === category
    ) {
      setActivePicker(null);
    } else {
      setActivePicker({ houseIndex, category });
      setValidationError(null);
    }
  };

  const handleSelectValue = (value: string, colorHex?: string) => {
    if (!activePicker) return;
    soundFx.playClick();
    const { houseIndex, category } = activePicker;

    setUserHouses((prev) => {
      const next = [...prev];
      const cur = { ...next[houseIndex] };

      if (category === 'color') {
        if (cur.color === value) {
          cur.color = null;
          cur.colorHex = null;
        } else {
          cur.color = value;
          cur.colorHex = colorHex || '#94a3b8';
        }
      } else if (category === 'profession') {
        cur.profession = cur.profession === value ? null : value;
      } else if (category === 'pet') {
        cur.pet = cur.pet === value ? null : value;
      } else if (category === 'drink') {
        cur.drink = cur.drink === value ? null : value;
      }

      next[houseIndex] = cur;
      return next;
    });

    setActivePicker(null);
  };

  const handleToggleMatrixCell = (key: string) => {
    soundFx.playClick();
    setMatrixState((prev) => {
      const cur = prev[key] || '';
      const nextVal: '' | 'X' | 'V' = cur === '' ? 'X' : cur === 'X' ? 'V' : '';
      return { ...prev, [key]: nextVal };
    });
  };

  const handleVerify = () => {
    setAttempts((prev) => prev + 1);
    setTotalLevelAttempts((prev) => prev + 1);

    for (let i = 0; i < currentLevel.houseCount; i++) {
      const h = userHouses[i];
      if (!h.color || !h.profession || !h.pet || (hasDrinks && !h.drink)) {
        soundFx.playWrongBuzzer();
        setValidationError(
          `La Casa #${i + 1} non è ancora completa: compila tutti gli attributi richiesti prima di verificare.`
        );
        return;
      }
    }

    let isFullyCorrect = true;
    for (let i = 0; i < currentLevel.houseCount; i++) {
      const userH = userHouses[i];
      const solH = currentLevel.solution[i];
      if (
        userH.color !== solH.color ||
        userH.profession !== solH.profession ||
        userH.pet !== solH.pet ||
        (hasDrinks && userH.drink !== solH.drink)
      ) {
        isFullyCorrect = false;
        break;
      }
    }

    if (isFullyCorrect) {
      soundFx.playVictoryFanfare();
      setIsSolved(true);
      setValidationError(null);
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
    } else {
      soundFx.playWrongBuzzer();
      setValidationError(
        'Alcune associazioni non rispettano tutti gli indizi logici. Rileggi gli indizi e controlla le posizioni relative!'
      );
    }
  };

  const handleReset = () => {
    soundFx.playClick();
    loadLevel(currentLevel, levelNumber, stageIdx, true);
  };

  const handleNextStage = () => {
    soundFx.playClick();
    if (stageIdx < STAGES_PER_LOGIC_LEVEL - 1) {
      const nextIdx = stageIdx + 1;
      setStageIdx(nextIdx);
      loadLevel(buildFiveHousesCampaignStage(levelNumber, nextIdx + 1), levelNumber, nextIdx);
      onLocationChange?.(levelNumber, nextIdx);
    } else if (levelNumber < LOGIC_LEVELS_PER_GAME) {
      handleSelectLevel(levelNumber + 1);
    }
  };

  const handleProceduralChallenge = () => {
    soundFx.playClick();
    loadLevel(generateProceduralFiveHouses(), levelNumber, stageIdx, true);
  };

  const assignedColors = useMemo(
    () => new Set(userHouses.map((h) => h.color).filter(Boolean)),
    [userHouses]
  );
  const assignedProfessions = useMemo(
    () => new Set(userHouses.map((h) => h.profession).filter(Boolean)),
    [userHouses]
  );
  const assignedPets = useMemo(
    () => new Set(userHouses.map((h) => h.pet).filter(Boolean)),
    [userHouses]
  );
  const assignedDrinks = useMemo(
    () => new Set(userHouses.map((h) => h.drink).filter(Boolean)),
    [userHouses]
  );

  return (
    <div className="flex flex-col bg-slate-900 border border-amber-500/30 rounded-2xl p-3 sm:p-4 text-slate-100 shadow-2xl space-y-2.5">
      {/* Shared 10-Level × 8-Stage Bar */}
      <LogicLevelBar
        gameTitle="Pente Oikiai · Case Logiche"
        territoryIndex={10}
        levelNumber={levelNumber}
        stageIndex={stageIdx}
        stagesClearedMask={clearedStages}
        clearedStagesByLevel={clearedByLevelRef.current}
        seconds={seconds}
        accentTone="emerald"
        onSelectLevel={handleSelectLevel}
        onOpenTutorial={() => setShowTutorial(true)}
        onToggleHint={() => setShowHint((v) => !v)}
        onResetStage={handleReset}
        onGenerateRandom={handleProceduralChallenge}
      />

      {/* Lore description & Mystery question */}
      <div className="text-xs text-slate-300 bg-slate-950/60 border border-slate-800/80 rounded-xl px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-bold text-emerald-300 truncate">{currentLevel.nameItalian}</span>
            <span className="text-[11px] text-slate-400 font-mono shrink-0">
              · {currentLevel.houseCount} Case{hasDrinks ? ' · 4 Attributi' : ''}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 truncate mt-0.5">{currentLevel.loreItalian}</p>
        </div>
        <div className="px-2.5 py-1 bg-amber-950/40 border border-amber-600/30 rounded-lg text-[11px] text-amber-300 font-semibold shrink-0">
          {currentLevel.mysteryQuestion}
        </div>
      </div>

      {/* Error or validation message */}
      {validationError && (
        <div className="text-xs px-3 py-2 rounded-lg bg-rose-950/60 border border-rose-600/50 text-rose-200 flex items-center justify-between">
          <span>{validationError}</span>
          <button
            type="button"
            onClick={() => setValidationError(null)}
            className="text-rose-400 hover:text-rose-200 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* View Mode Toggle + Verify */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              setViewMode('street');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              viewMode === 'street'
                ? 'bg-amber-500 text-slate-950 font-bold shadow'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Strada delle Case</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              setViewMode('matrix');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              viewMode === 'matrix'
                ? 'bg-amber-500 text-slate-950 font-bold shadow'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>Griglia di Deduzione (✓/✗)</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleVerify}
          disabled={isSolved}
          className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-50 text-slate-950 font-black text-xs shadow-lg transition-transform hover:scale-105 cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>Verifica Deduzioni</span>
        </button>
      </div>

      {/* 2-Column Responsive Cockpit */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        {/* Left Pane (7 cols): Street View or Logic Matrix */}
        <div className="lg:col-span-7 space-y-2.5">
          {viewMode === 'street' && (
            <div className="relative">
              <div
                className={`grid gap-2 p-2.5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-inner ${
                  currentLevel.houseCount === 3
                    ? 'grid-cols-1 sm:grid-cols-3'
                    : currentLevel.houseCount === 4
                    ? 'grid-cols-2 sm:grid-cols-4'
                    : 'grid-cols-2 sm:grid-cols-5'
                }`}
              >
                {userHouses.map((house, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col items-center p-2 rounded-xl bg-slate-900 border border-slate-800 relative transition-all shadow-md ${
                      activePicker?.houseIndex === idx ? 'z-30' : ''
                    }`}
                  >
                    {/* Roof / Color Plaque */}
                    <button
                      type="button"
                      onClick={() => handleOpenPicker(idx, 'color')}
                      className="w-full py-1.5 rounded-t-lg mb-1.5 flex items-center justify-center text-[11px] font-bold transition-transform hover:scale-105 cursor-pointer shadow"
                      style={{
                        backgroundColor: house.colorHex || '#334155',
                        color: house.colorHex ? '#0f172a' : '#94a3b8',
                      }}
                      title="Clicca per cambiare colore"
                    >
                      #{idx + 1} · {house.color || 'Colore ?'}
                    </button>

                    {/* Attributes */}
                    <div className="w-full space-y-1.5 mt-0.5">
                      {/* Profession */}
                      <div className="space-y-0.5">
                        <span className="text-[9px] text-slate-400 uppercase font-bold flex items-center gap-1">
                          <User className="w-2.5 h-2.5 text-cyan-400" />
                          <span>Residente:</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenPicker(idx, 'profession')}
                          className={`w-full p-1 rounded-lg text-[11px] font-semibold border text-center transition-all truncate cursor-pointer ${
                            house.profession
                              ? 'bg-slate-800 text-cyan-300 border-cyan-500/40'
                              : 'bg-slate-950 text-slate-500 border-dashed border-slate-700 hover:border-slate-500'
                          }`}
                        >
                          {house.profession || '— Scegli —'}
                        </button>
                      </div>

                      {/* Pet */}
                      <div className="space-y-0.5">
                        <span className="text-[9px] text-slate-400 uppercase font-bold flex items-center gap-1">
                          <Cat className="w-2.5 h-2.5 text-amber-400" />
                          <span>Animale:</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenPicker(idx, 'pet')}
                          className={`w-full p-1 rounded-lg text-[11px] font-semibold border text-center transition-all truncate cursor-pointer ${
                            house.pet
                              ? 'bg-slate-800 text-amber-300 border-amber-500/40'
                              : 'bg-slate-950 text-slate-500 border-dashed border-slate-700 hover:border-slate-500'
                          }`}
                        >
                          {house.pet || '— Scegli —'}
                        </button>
                      </div>

                      {/* Drink (Guardiano Finale / L10) */}
                      {hasDrinks && (
                        <div className="space-y-0.5">
                          <span className="text-[9px] text-slate-400 uppercase font-bold flex items-center gap-1">
                            <CupSoda className="w-2.5 h-2.5 text-purple-400" />
                            <span>Bevanda:</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleOpenPicker(idx, 'drink')}
                            className={`w-full p-1 rounded-lg text-[11px] font-semibold border text-center transition-all truncate cursor-pointer ${
                              house.drink
                                ? 'bg-slate-800 text-purple-300 border-purple-500/40'
                                : 'bg-slate-950 text-slate-500 border-dashed border-slate-700 hover:border-slate-500'
                            }`}
                          >
                            {house.drink || '— Scegli —'}
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Floating Picker Dropdown */}
                    {activePicker && activePicker.houseIndex === idx && (
                      <div
                        className={`absolute top-full z-30 mt-1 p-2 bg-slate-900 border border-amber-500/60 rounded-xl shadow-2xl space-y-1.5 w-44 max-w-[calc(100vw-3rem)] ${
                          idx % 2 === 1 ? 'right-0' : 'left-0'
                        } ${
                          idx >= currentLevel.houseCount - 2
                            ? 'sm:right-0 sm:left-auto'
                            : 'sm:left-0 sm:right-auto'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-bold text-amber-400 pb-1 border-b border-slate-800">
                          <span>
                            Scegli{' '}
                            {activePicker.category === 'color'
                              ? 'Colore'
                              : activePicker.category === 'profession'
                              ? 'Residente'
                              : activePicker.category === 'pet'
                              ? 'Animale'
                              : 'Bevanda'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setActivePicker(null)}
                            className="text-slate-400 hover:text-white cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="flex flex-col gap-1 max-h-40 overflow-y-auto">
                          {activePicker.category === 'color' &&
                            currentLevel.categories.colors.map((c) => {
                              const isAssigned = assignedColors.has(c.name) && house.color !== c.name;
                              return (
                                <button
                                  key={c.name}
                                  type="button"
                                  onClick={() => handleSelectValue(c.name, c.hex)}
                                  className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-800 text-xs text-left cursor-pointer"
                                >
                                  <span className="w-3.5 h-3.5 rounded-sm shrink-0" style={{ backgroundColor: c.hex }} />
                                  <span className={`font-semibold ${isAssigned ? 'text-slate-500' : 'text-slate-200'}`}>
                                    {c.name} {isAssigned ? '(Usato)' : ''}
                                  </span>
                                </button>
                              );
                            })}

                          {activePicker.category === 'profession' &&
                            currentLevel.categories.professions.map((p) => {
                              const isAssigned = assignedProfessions.has(p) && house.profession !== p;
                              return (
                                <button
                                  key={p}
                                  type="button"
                                  onClick={() => handleSelectValue(p)}
                                  className={`p-1.5 rounded-lg hover:bg-slate-800 text-xs text-left cursor-pointer ${
                                    isAssigned ? 'text-slate-500' : 'text-cyan-200 font-semibold'
                                  }`}
                                >
                                  {p} {isAssigned ? '(Usato)' : ''}
                                </button>
                              );
                            })}

                          {activePicker.category === 'pet' &&
                            currentLevel.categories.pets.map((pt) => {
                              const isAssigned = assignedPets.has(pt) && house.pet !== pt;
                              return (
                                <button
                                  key={pt}
                                  type="button"
                                  onClick={() => handleSelectValue(pt)}
                                  className={`p-1.5 rounded-lg hover:bg-slate-800 text-xs text-left cursor-pointer ${
                                    isAssigned ? 'text-slate-500' : 'text-amber-200 font-semibold'
                                  }`}
                                >
                                  {pt} {isAssigned ? '(Usato)' : ''}
                                </button>
                              );
                            })}

                          {activePicker.category === 'drink' &&
                            (currentLevel.categories.drinks || []).map((dr) => {
                              const isAssigned = assignedDrinks.has(dr) && house.drink !== dr;
                              return (
                                <button
                                  key={dr}
                                  type="button"
                                  onClick={() => handleSelectValue(dr)}
                                  className={`p-1.5 rounded-lg hover:bg-slate-800 text-xs text-left cursor-pointer ${
                                    isAssigned ? 'text-slate-500' : 'text-purple-200 font-semibold'
                                  }`}
                                >
                                  {dr} {isAssigned ? '(Usato)' : ''}
                                </button>
                              );
                            })}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {viewMode === 'matrix' && (
            <div className="p-2.5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-inner space-y-2 overflow-x-auto max-h-[48dvh]">
              <div className="text-[11px] text-slate-300 flex items-center justify-between pb-1 border-b border-slate-800">
                <span>Tavola di Esclusione: clicca per commutare [ · → ✗ → ✓ ]</span>
              </div>

              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-amber-400">
                    <th className="p-1 text-[11px]">Elemento</th>
                    {Array.from({ length: currentLevel.houseCount }).map((_, hIdx) => (
                      <th key={hIdx} className="p-1 text-center text-[11px]">
                        #{hIdx + 1}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {currentLevel.categories.colors.map((c) => (
                    <tr key={c.name} className="hover:bg-slate-900/50">
                      <td className="p-1 flex items-center gap-1.5 font-medium text-[11px]">
                        <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: c.hex }} />
                        <span>{c.name}</span>
                      </td>
                      {Array.from({ length: currentLevel.houseCount }).map((_, hIdx) => {
                        const key = `col_${c.name}_${hIdx + 1}`;
                        const val = matrixState[key] || '';
                        return (
                          <td key={hIdx} className="p-0.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleMatrixCell(key)}
                              className={`w-6 h-6 rounded font-mono font-bold text-xs cursor-pointer ${
                                val === 'V'
                                  ? 'bg-emerald-600 text-white'
                                  : val === 'X'
                                  ? 'bg-rose-950/60 text-rose-400 border border-rose-800/50'
                                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-400'
                              }`}
                            >
                              {val || '·'}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}

                  {currentLevel.categories.professions.map((p) => (
                    <tr key={p} className="hover:bg-slate-900/50">
                      <td className="p-1 text-cyan-300 font-medium text-[11px]">{p}</td>
                      {Array.from({ length: currentLevel.houseCount }).map((_, hIdx) => {
                        const key = `prof_${p}_${hIdx + 1}`;
                        const val = matrixState[key] || '';
                        return (
                          <td key={hIdx} className="p-0.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleMatrixCell(key)}
                              className={`w-6 h-6 rounded font-mono font-bold text-xs cursor-pointer ${
                                val === 'V'
                                  ? 'bg-emerald-600 text-white'
                                  : val === 'X'
                                  ? 'bg-rose-950/60 text-rose-400 border border-rose-800/50'
                                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-400'
                              }`}
                            >
                              {val || '·'}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}

                  {currentLevel.categories.pets.map((pt) => (
                    <tr key={pt} className="hover:bg-slate-900/50">
                      <td className="p-1 text-amber-300 font-medium text-[11px]">{pt}</td>
                      {Array.from({ length: currentLevel.houseCount }).map((_, hIdx) => {
                        const key = `pet_${pt}_${hIdx + 1}`;
                        const val = matrixState[key] || '';
                        return (
                          <td key={hIdx} className="p-0.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleMatrixCell(key)}
                              className={`w-6 h-6 rounded font-mono font-bold text-xs cursor-pointer ${
                                val === 'V'
                                  ? 'bg-emerald-600 text-white'
                                  : val === 'X'
                                  ? 'bg-rose-950/60 text-rose-400 border border-rose-800/50'
                                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-400'
                              }`}
                            >
                              {val || '·'}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}

                  {hasDrinks &&
                    (currentLevel.categories.drinks || []).map((dr) => (
                      <tr key={dr} className="hover:bg-slate-900/50">
                        <td className="p-1 text-purple-300 font-medium text-[11px]">{dr}</td>
                        {Array.from({ length: currentLevel.houseCount }).map((_, hIdx) => {
                          const key = `dr_${dr}_${hIdx + 1}`;
                          const val = matrixState[key] || '';
                          return (
                            <td key={hIdx} className="p-0.5 text-center">
                              <button
                                type="button"
                                onClick={() => handleToggleMatrixCell(key)}
                                className={`w-6 h-6 rounded font-mono font-bold text-xs cursor-pointer ${
                                  val === 'V'
                                    ? 'bg-emerald-600 text-white'
                                    : val === 'X'
                                    ? 'bg-rose-950/60 text-rose-400 border border-rose-800/50'
                                    : 'bg-slate-800/80 hover:bg-slate-700 text-slate-400'
                                }`}
                              >
                                {val || '·'}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Stage / Level Victory Card */}
          {isSolved && (
            <div className="p-3 bg-gradient-to-r from-emerald-950/85 via-slate-900 to-amber-950/85 border border-emerald-500/50 rounded-xl text-center space-y-2 shadow-xl">
              <div className="inline-flex p-2 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">
                  {levelFinished
                    ? `Livello ${levelNumber} Completato!`
                    : `Prova ${stageIdx + 1}/${STAGES_PER_LOGIC_LEVEL} Risolta!`}
                </h3>
                <p className="text-[11px] text-emerald-300 mt-0.5">
                  Soluzione chiave: <strong>{currentLevel.mysteryAnswer}</strong>
                </p>
              </div>
              <div className="flex items-center justify-center gap-2">
                {stageIdx < STAGES_PER_LOGIC_LEVEL - 1 ? (
                  <button
                    type="button"
                    onClick={handleNextStage}
                    className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-amber-500 hover:from-emerald-400 hover:to-amber-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
                  >
                    <span>Prossima Prova ({stageIdx + 2}/{STAGES_PER_LOGIC_LEVEL})</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : levelNumber < LOGIC_LEVELS_PER_GAME ? (
                  <button
                    type="button"
                    onClick={handleNextStage}
                    className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-amber-500 hover:from-emerald-400 hover:to-amber-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
                  >
                    <span>Livello {levelNumber + 1}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleProceduralChallenge}
                    className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Sfida Procedurale Extra</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Pane (5 cols): Clues Scroll */}
        <div className="lg:col-span-5 space-y-2">
          <div className="p-3 rounded-xl bg-amber-950/25 border border-amber-500/30 space-y-2 shadow-lg">
            <div className="flex items-center justify-between pb-1.5 border-b border-amber-500/20">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <ListChecks className="w-4 h-4 text-amber-400" />
                <span>Indizi Logici ({currentLevel.clues.length})</span>
              </span>
              <span className="text-[11px] text-amber-300 font-mono font-bold bg-amber-950/70 px-2 py-0.5 rounded border border-amber-500/30">
                {checkedClues.size} / {currentLevel.clues.length} Spuntati
              </span>
            </div>

            <div className="space-y-1.5 max-h-[34dvh] lg:max-h-[44dvh] overflow-y-auto pr-1">
              {currentLevel.clues.map((clue, idx) => {
                const isChecked = checkedClues.has(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleToggleClue(idx)}
                    className={`w-full p-2 rounded-lg text-left text-xs transition-colors flex items-start gap-2 cursor-pointer ${
                      isChecked
                        ? 'bg-emerald-950/40 text-slate-400 line-through border border-emerald-900/40'
                        : 'bg-slate-900/80 text-slate-200 hover:bg-slate-800 border border-slate-700/80'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded border mt-0.5 flex items-center justify-center shrink-0 ${
                        isChecked
                          ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                          : 'border-slate-500 bg-slate-950'
                      }`}
                    >
                      {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span className="leading-snug">{clue}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Hint Modal */}
      {showHint && (
        <div className="p-2.5 bg-amber-950/50 border border-amber-600/50 rounded-xl text-xs text-amber-200 flex items-start gap-2.5">
          <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1 flex-1">
            <div className="font-bold text-amber-300">Suggerimento del Saggio:</div>
            <div>{currentLevel.hintItalian}</div>
          </div>
          <button
            type="button"
            onClick={() => setShowHint(false)}
            className="text-amber-400 hover:text-amber-200 p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Theory & Method Modal */}
      {showTutorial && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Metodo Deduttivo delle Case di Einstein"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90"
        >
          <div className="bg-slate-900 border border-amber-500/40 rounded-2xl p-5 max-w-md w-full space-y-4 shadow-2xl max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-amber-400 font-bold">
                <BookOpen className="w-5 h-5" />
                <span>Metodo Deduttivo delle Case</span>
              </div>
              <button
                type="button"
                aria-label="Chiudi guida cinque case"
                onClick={() => setShowTutorial(false)}
                className="text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <p>
                L'enigma delle case richiede <strong>logica deduttiva pura</strong> attraverso tre passi fondamentali:
              </p>
              <ol className="space-y-2 pl-4 list-decimal text-slate-200">
                <li>
                  <strong className="text-amber-300">Indizi Assoluti:</strong> inserisci prima le certezze numeriche fisse (es: <em>"La casa #1..."</em>).
                </li>
                <li>
                  <strong className="text-cyan-300">Relazioni di Vicinato:</strong> analizza indizi relativi come <em>"A sinistra di..."</em> o <em>"Accanto a..."</em> per escludere le case terminali.
                </li>
                <li>
                  <strong className="text-emerald-300">Metodo dell'Esclusione:</strong> usa la Griglia (✓/✗) per eliminare le possibilità incompatibili!
                </li>
              </ol>
            </div>

            <button
              type="button"
              onClick={() => setShowTutorial(false)}
              className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
            >
              Torna alla Strada
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
