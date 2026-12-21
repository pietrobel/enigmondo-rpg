import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Key,
  Lock,
  LockOpen,
  Sparkles,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { soundFx } from '../../core/sound.ts';
import { STAGES_PER_LOGIC_LEVEL, LOGIC_LEVELS_PER_GAME } from '../../games/campaignTypes.ts';
import { LogicLevelBar } from './LogicLevelBar.tsx';
import {
  GridMazeStage,
  SwitchVar,
  buildGridMazeStage,
  evaluateGateCondition,
} from './logicMazeData.ts';

interface LogicMazeGameProps {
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
  doors?: unknown[];
  ruleSummary?: string;
}

export const LogicMazeGame: React.FC<LogicMazeGameProps> = ({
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
  const clampedStartStage = Math.max(0, Math.min(STAGES_PER_LOGIC_LEVEL - 1, initialStageIndex));
  const [levelNumber, setLevelNumber] = useState<number>(() =>
    Math.max(1, Math.min(LOGIC_LEVELS_PER_GAME, initialLevelIndex + 1))
  );
  const [stageIdx, setStageIdx] = useState<number>(clampedStartStage); // 0..7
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
  const [stageData, setStageData] = useState<GridMazeStage>(() =>
    buildGridMazeStage(levelNumber, clampedStartStage + 1)
  );

  const restoreMazeState = useCallback(
    (
      stage: GridMazeStage,
      lvlNum: number,
      sIdx: number
    ): {
      playerPos: { x: number; y: number };
      switches: Record<SwitchVar, boolean>;
      hasKey: boolean;
      moves: number;
    } => {
      const fallback = {
        playerPos: stage.startPos,
        switches: { ...stage.initialSwitches },
        hasKey: false,
        moves: 0,
      };
      const raw = draftsCacheRef.current[`${lvlNum}:${sIdx}`];
      if (raw && typeof raw === 'object' && raw !== null) {
        const d = raw as {
          playerPos?: { x?: unknown; y?: unknown };
          switches?: Record<string, unknown>;
          hasKey?: unknown;
          moves?: unknown;
        };
        const px = typeof d.playerPos?.x === 'number' ? d.playerPos.x : stage.startPos.x;
        const py = typeof d.playerPos?.y === 'number' ? d.playerPos.y : stage.startPos.y;
        const inBounds =
          Number.isInteger(px) &&
          Number.isInteger(py) &&
          px >= 0 &&
          px < stage.width &&
          py >= 0 &&
          py < stage.height &&
          stage.tiles[py]?.[px]?.kind !== 'WALL';
        const restoredPos = inBounds ? { x: px, y: py } : stage.startPos;
        const restoredSwitches = { ...stage.initialSwitches };
        if (d.switches && typeof d.switches === 'object') {
          (['P', 'Q', 'R'] as SwitchVar[]).forEach((v) => {
            if (typeof d.switches?.[v] === 'boolean') {
              restoredSwitches[v] = d.switches[v] as boolean;
            }
          });
        }
        return {
          playerPos: restoredPos,
          switches: restoredSwitches,
          hasKey: Boolean(d.hasKey),
          moves: typeof d.moves === 'number' && d.moves >= 0 ? d.moves : 0,
        };
      }
      return fallback;
    },
    []
  );

  const initialRestored = restoreMazeState(stageData, levelNumber, clampedStartStage);
  const [playerPos, setPlayerPos] = useState<{ x: number; y: number }>(initialRestored.playerPos);
  const [switches, setSwitches] = useState<Record<SwitchVar, boolean>>(initialRestored.switches);
  const [hasKey, setHasKey] = useState<boolean>(initialRestored.hasKey);
  const [moves, setMoves] = useState<number>(initialRestored.moves);
  const [totalLevelMoves, setTotalLevelMoves] = useState<number>(0);
  const [seconds, setSeconds] = useState<number>(0);
  const [stageSolved, setStageSolved] = useState<boolean>(false);
  const [levelFinished, setLevelFinished] = useState<boolean>(false);
  const [blockedMsg, setBlockedMsg] = useState<string | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showTutorial, setShowTutorial] = useState<boolean>(false);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const loadStage = useCallback(
    (lvl: number, sIdx: number, customSeed?: number, skipRestore = false) => {
      skipDraftSyncRef.current = true;
      const next = buildGridMazeStage(lvl, sIdx + 1, customSeed);
      const restored = skipRestore
        ? {
            playerPos: next.startPos,
            switches: { ...next.initialSwitches },
            hasKey: false,
            moves: 0,
          }
        : restoreMazeState(next, lvl, sIdx);
      setStageData(next);
      setPlayerPos(restored.playerPos);
      setSwitches(restored.switches);
      setHasKey(restored.hasKey);
      setMoves(restored.moves);
      setStageSolved(false);
      setBlockedMsg(null);
      setShowHint(false);
    },
    [restoreMazeState]
  );

  const handleSelectLevel = (lvl: number) => {
    setLevelNumber(lvl);
    setStageIdx(0);
    setClearedStages(buildMaskForLevel(lvl));
    setLevelFinished(false);
    setTotalLevelMoves(0);
    setSeconds(0);
    loadStage(lvl, 0);
    onLocationChange?.(lvl, 0);
  };

  useEffect(() => {
    if (skipDraftSyncRef.current) {
      skipDraftSyncRef.current = false;
      return;
    }
    const key = `${levelNumber}:${stageIdx}`;
    const switchesMatchInitial = (Object.keys(stageData.initialSwitches) as SwitchVar[]).every(
      (k) => switches[k] === stageData.initialSwitches[k]
    );
    const isAtInitial =
      moves === 0 &&
      !hasKey &&
      playerPos.x === stageData.startPos.x &&
      playerPos.y === stageData.startPos.y &&
      switchesMatchInitial;
    if (stageSolved || isAtInitial) {
      delete draftsCacheRef.current[key];
      onStageDraftChange?.(levelNumber, stageIdx, null);
    } else {
      const payload = { playerPos, switches, hasKey, moves };
      draftsCacheRef.current[key] = payload;
      onStageDraftChange?.(levelNumber, stageIdx, payload);
    }
  }, [
    playerPos,
    switches,
    hasKey,
    moves,
    stageData.startPos,
    stageData.initialSwitches,
    stageSolved,
    levelNumber,
    stageIdx,
    onStageDraftChange,
  ]);

  useEffect(() => {
    if (levelFinished) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [levelFinished]);

  const toggleSwitch = useCallback(
    (v: SwitchVar) => {
      if (stageSolved || levelFinished) return;
      soundFx.playClick();
      setSwitches((prev) => ({ ...prev, [v]: !prev[v] }));
      setBlockedMsg(null);
    },
    [stageSolved, levelFinished]
  );

  const tryMove = useCallback(
    (dx: number, dy: number) => {
      if (stageSolved || levelFinished) return;
      const nx = playerPos.x + dx;
      const ny = playerPos.y + dy;
      if (nx < 0 || nx >= stageData.width || ny < 0 || ny >= stageData.height) return;

      const tile = stageData.tiles[ny][nx];
      if (tile.kind === 'WALL') {
        soundFx.playWrongBuzzer();
        return;
      }

      if (tile.kind === 'DOOR' && tile.gate) {
        const isOpen = evaluateGateCondition(tile.gate, switches, hasKey);
        if (!isOpen) {
          soundFx.playWrongBuzzer();
          setBlockedMsg(
            `Porta sbarrata: richiede [${tile.gate.expression}]${
              tile.gate.requiresKey && !hasKey ? ' e la Chiave d’Oro' : ''
            }.`
          );
          return;
        }
      }

      soundFx.playClick();
      setBlockedMsg(null);
      setPlayerPos({ x: nx, y: ny });
      setMoves((m) => m + 1);
      setTotalLevelMoves((m) => m + 1);

      if (tile.kind === 'KEY') {
        setHasKey(true);
        soundFx.playCorrectChime();
      } else if (tile.kind === 'SWITCH' && tile.switchVar) {
        setSwitches((prev) => ({ ...prev, [tile.switchVar!]: !prev[tile.switchVar!] }));
        soundFx.playCorrectChime();
      }

      if (tile.kind === 'GOAL') {
        setStageSolved(true);
        const updatedMask = clearedStages.map((v, i) => (i === stageIdx ? true : v));
        setClearedStages(updatedMask);
        const existingCleared = clearedByLevelRef.current[levelNumber] ?? [];
        if (!existingCleared.includes(stageIdx)) {
          clearedByLevelRef.current[levelNumber] = [...existingCleared, stageIdx].sort((a, b) => a - b);
        }
        onStageSolved?.(levelNumber, stageIdx);
        soundFx.playVictoryFanfare();

        const isLastStage = stageIdx === STAGES_PER_LOGIC_LEVEL - 1;
        if (isLastStage) {
          setLevelFinished(true);
          const stars = totalLevelMoves <= 90 ? 3 : totalLevelMoves <= 140 ? 2 : 1;
          onLevelComplete?.(levelNumber, STAGES_PER_LOGIC_LEVEL, stars);
          onSolveSuccess?.(Math.max(1, totalLevelMoves), seconds);
        }
      }
    },
    [
      playerPos,
      stageData,
      switches,
      hasKey,
      stageSolved,
      levelFinished,
      clearedStages,
      stageIdx,
      totalLevelMoves,
      levelNumber,
      seconds,
      onLevelComplete,
      onStageSolved,
      onSolveSuccess,
    ]
  );

  // Keyboard navigation (WASD / Arrows / Space on switch) + capture-phase Escape for Tutorial modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showTutorial) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          if (typeof e.stopImmediatePropagation === 'function') {
            e.stopImmediatePropagation();
          }
          setShowTutorial(false);
        }
        return;
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        tryMove(0, -1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        tryMove(0, 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        tryMove(-1, 0);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        tryMove(1, 0);
      } else if (e.key === ' ') {
        const currentTile = stageData.tiles[playerPos.y]?.[playerPos.x];
        if (currentTile?.kind === 'SWITCH' && currentTile.switchVar) {
          e.preventDefault();
          toggleSwitch(currentTile.switchVar);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [tryMove, toggleSwitch, stageData, playerPos, showTutorial]);

  const handleNextStage = () => {
    soundFx.playClick();
    if (stageIdx < STAGES_PER_LOGIC_LEVEL - 1) {
      const nextIdx = stageIdx + 1;
      setStageIdx(nextIdx);
      loadStage(levelNumber, nextIdx);
      onLocationChange?.(levelNumber, nextIdx);
    } else if (levelNumber < LOGIC_LEVELS_PER_GAME) {
      handleSelectLevel(levelNumber + 1);
    }
  };

  return (
    <div className="flex flex-col gap-2.5 w-full max-w-4xl mx-auto text-slate-100 select-none">
      <LogicLevelBar
        gameTitle={`Labirinto 2D delle Porte Booleane · ${stageData.titleItalian}`}
        territoryIndex={12}
        levelNumber={levelNumber}
        stageIndex={stageIdx}
        stagesClearedMask={clearedStages}
        clearedStagesByLevel={clearedByLevelRef.current}
        seconds={seconds}
        accentTone="rose"
        onSelectLevel={handleSelectLevel}
        onOpenTutorial={() => setShowTutorial(true)}
        onToggleHint={() => setShowHint((h) => !h)}
        onResetStage={() => loadStage(levelNumber, stageIdx, undefined, true)}
        onGenerateRandom={() => loadStage(levelNumber, stageIdx, Date.now(), true)}
      />

      {/* Main 2-Column Interactive Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        {/* Left: True 2D Grid Labyrinth Board */}
        <div
          className="lg:col-span-7 rounded-xl bg-slate-950 border border-slate-800 p-3 flex flex-col items-center justify-center relative"
          onTouchStart={(e) => {
            const t = e.touches[0];
            touchStartRef.current = { x: t.clientX, y: t.clientY };
          }}
          onTouchEnd={(e) => {
            if (!touchStartRef.current) return;
            const t = e.changedTouches[0];
            const dx = t.clientX - touchStartRef.current.x;
            const dy = t.clientY - touchStartRef.current.y;
            touchStartRef.current = null;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
            if (Math.abs(dx) > Math.abs(dy)) tryMove(dx > 0 ? 1 : -1, 0);
            else tryMove(0, dy > 0 ? 1 : -1);
          }}
        >
          <div
            className="grid gap-1 p-2 rounded-xl bg-slate-900/90 border border-slate-800 shadow-inner"
            style={{
              gridTemplateColumns: `repeat(${stageData.width}, minmax(0, 1fr))`,
            }}
            role="grid"
            aria-label="Griglia Labirinto Logico 2D"
          >
            {stageData.tiles.map((row, y) =>
              row.map((tile, x) => {
                const isPlayer = playerPos.x === x && playerPos.y === y;
                const isAdjacent = Math.abs(playerPos.x - x) + Math.abs(playerPos.y - y) === 1;
                const doorOpen = tile.kind === 'DOOR' && tile.gate ? evaluateGateCondition(tile.gate, switches, hasKey) : false;
                const switchOn = tile.kind === 'SWITCH' && tile.switchVar ? switches[tile.switchVar] : false;

                let cellClass = 'bg-slate-800/80 border-slate-700/70 text-slate-500';
                if (tile.kind === 'WALL') {
                  cellClass = 'bg-slate-950 border-slate-900 text-slate-700';
                } else if (tile.kind === 'GOAL') {
                  cellClass = 'bg-emerald-950 border-emerald-400 text-emerald-300 shadow-md shadow-emerald-500/20';
                } else if (tile.kind === 'DOOR') {
                  cellClass = doorOpen
                    ? 'bg-emerald-900/60 border-emerald-400 text-emerald-200'
                    : 'bg-rose-950/80 border-rose-500 text-rose-300';
                } else if (tile.kind === 'SWITCH') {
                  cellClass = switchOn
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                    : 'bg-sky-950/70 border-sky-500/60 text-sky-300';
                } else if (tile.kind === 'KEY') {
                  cellClass = hasKey
                    ? 'bg-slate-800/80 border-slate-700/70 opacity-40'
                    : 'bg-amber-950/70 border-amber-400 text-amber-300';
                }

                return (
                  <button
                    key={`${x}-${y}`}
                    type="button"
                    disabled={!isAdjacent || tile.kind === 'WALL'}
                    onClick={() => {
                      if (isAdjacent) tryMove(x - playerPos.x, y - playerPos.y);
                    }}
                    aria-label={`Cella ${x},${y} ${tile.kind}${isPlayer ? ' giocatore' : ''}`}
                    className={`relative w-7 h-7 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-md border flex items-center justify-center text-[11px] font-bold transition-all ${cellClass} ${
                      isAdjacent && tile.kind !== 'WALL' ? 'ring-1 ring-amber-400/50 cursor-pointer hover:brightness-125' : ''
                    }`}
                  >
                    {isPlayer ? (
                      <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center font-black shadow-lg ring-2 ring-white">
                        E
                      </span>
                    ) : tile.kind === 'GOAL' ? (
                      <Trophy className="w-4 h-4 text-emerald-300" />
                    ) : tile.kind === 'DOOR' ? (
                      doorOpen ? <LockOpen className="w-4 h-4" /> : <Lock className="w-4 h-4" />
                    ) : tile.kind === 'SWITCH' ? (
                      <span className="font-mono-math text-[11px] font-black">
                        {tile.switchVar}:{switchOn ? 'V' : 'F'}
                      </span>
                    ) : tile.kind === 'KEY' && !hasKey ? (
                      <Key className="w-3.5 h-3.5 text-amber-300" />
                    ) : tile.kind === 'START' ? (
                      <span className="text-[10px] text-amber-400/70">S</span>
                    ) : null}
                  </button>
                );
              })
            )}
          </div>

          <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-3">
            <span>Usa Frecce/WASD, Swipe o tocca le caselle adiacenti</span>
            <span className="font-mono-math text-amber-300">Passi: {moves}</span>
          </div>
        </div>

        {/* Right: Boolean Gates Control Panel + D-Pad */}
        <div className="lg:col-span-5 rounded-xl bg-slate-950 border border-slate-800 p-3 flex flex-col justify-between gap-2.5">
          <div className="space-y-2">
            {/* Formula Card */}
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs space-y-1">
              <div className="font-bold text-amber-300 uppercase tracking-wider text-[10px]">
                Condizione della Porta del Santuario
              </div>
              <p className="text-slate-200 leading-snug">{stageData.ruleExplanationItalian}</p>
            </div>

            {/* Active Boolean Rune Toggles (Interactive directly or by stepping on tile) */}
            <div className="space-y-1">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Stato delle Rune Booleane (calpesta o attiva):
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {stageData.activeVars.map((v) => {
                  const val = switches[v];
                  return (
                    <span
                      key={v}
                      className={`px-2.5 py-1 rounded-md border text-xs font-mono-math font-bold flex items-center gap-1 ${
                        val
                          ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300'
                          : 'bg-slate-900 border-slate-700 text-slate-400'
                      }`}
                    >
                      <Zap className="w-3 h-3" />
                      {v} = {val ? 'VERO' : 'FALSO'}
                    </span>
                  );
                })}
                {stageData.levelNumber >= 5 && (
                  <span
                    className={`px-2.5 py-1 rounded-md border text-xs font-bold flex items-center gap-1 ${
                      hasKey
                        ? 'bg-amber-950/70 border-amber-400 text-amber-300'
                        : 'bg-slate-900 border-slate-700 text-slate-500'
                    }`}
                  >
                    <Key className="w-3 h-3" />
                    {hasKey ? 'Chiave Presa' : 'Chiave Mancante'}
                  </span>
                )}
              </div>
            </div>

            {blockedMsg && (
              <div className="p-2 rounded-lg bg-rose-950/60 border border-rose-500/50 text-[11px] text-rose-200">
                {blockedMsg}
              </div>
            )}

            {showHint && (
              <div className="p-2 rounded-lg bg-amber-950/50 border border-amber-500/40 text-[11px] text-amber-200">
                {stageData.hintItalian}
              </div>
            )}
          </div>

          {/* Touch D-Pad + Stage Advance */}
          {stageSolved ? (
            <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/60 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {levelFinished
                    ? `Livello ${levelNumber}/10 Completato!`
                    : `Meandro ${stageIdx + 1}/${STAGES_PER_LOGIC_LEVEL} Superato!`}
                </span>
              </div>
              {(!levelFinished || levelNumber < LOGIC_LEVELS_PER_GAME) && (
                <button
                  type="button"
                  onClick={handleNextStage}
                  className="w-full py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>
                    {levelFinished
                      ? `Passa al Livello ${levelNumber + 1}`
                      : `Prossimo Meandro (${stageIdx + 2}/${STAGES_PER_LOGIC_LEVEL})`}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="grid grid-cols-3 gap-1 w-32">
                <div />
                <button
                  type="button"
                  onClick={() => tryMove(0, -1)}
                  aria-label="Muovi Su"
                  className="h-9 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center justify-center cursor-pointer"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <div />
                <button
                  type="button"
                  onClick={() => tryMove(-1, 0)}
                  aria-label="Muovi Sinistra"
                  className="h-9 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center justify-center cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => tryMove(0, 1)}
                  aria-label="Muovi Giù"
                  className="h-9 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center justify-center cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => tryMove(1, 0)}
                  aria-label="Muovi Destra"
                  className="h-9 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center justify-center cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="text-[11px] text-slate-400 text-right space-y-0.5">
                <div className="font-semibold text-slate-300">Cammina sulle rune P, Q, R</div>
                <div>per aprire la Porta Booleana</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Boolean Gates Tutorial Modal */}
      {showTutorial && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Regole Labirinto Booleano"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90"
        >
          <div className="bg-slate-900 border border-amber-500/40 rounded-2xl p-5 max-w-md w-full space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <BookOpen className="w-4 h-4" />
                <span>Tavole Booleane del Labirinto</span>
              </div>
              <button type="button" onClick={() => setShowTutorial(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-slate-300">
              <p><strong>AND (∧):</strong> vero solo se entrambe le rune sono accese.</p>
              <p><strong>OR (∨):</strong> vero se almeno una runa è accesa.</p>
              <p><strong>NOT (¬):</strong> richiede la runa spenta (FALSO).</p>
              <p><strong>XOR (⊕):</strong> richiede una runa accesa e l’altra spenta.</p>
              <p>Calpesta le caselle runa P, Q, R (e raccogli la Chiave dal Livello 5 in poi) per aprire la porta verso il Trofeo!</p>
            </div>
            <button
              type="button"
              onClick={() => setShowTutorial(false)}
              className="w-full py-2 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              Torna al Labirinto
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
