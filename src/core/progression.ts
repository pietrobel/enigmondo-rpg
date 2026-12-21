import { GameState, Difficulty, WorldRealm } from './types.ts';
import { TERRITORIES_CONFIG } from '../config/territories.config.ts';
import { LOGIC_TERRITORIES_CONFIG } from '../config/logic_territories.config.ts';
import { CHAPTERS_CONFIG } from '../config/chapters.config.ts';

const ALL_WORLD_TERRITORIES = [...TERRITORIES_CONFIG, ...LOGIC_TERRITORIES_CONFIG];

export const XP_TABLE: Record<Difficulty, number> = {
  EASY: 40,
  MEDIUM: 70,
  HARD: 110,
};

export const RANKS_ITALIAN = [
  { minXP: 0, title: 'Iniziato delle Cifre' },
  { minXP: 200, title: 'Apprendista dei Fondamenti' },
  { minXP: 600, title: 'Agrimensore dei Fondamenti' },
  { minXP: 1200, title: 'Alchimista delle Proporzioni' },
  { minXP: 2000, title: 'Cavaliere di Pitagora' },
  { minXP: 3000, title: 'Saggio delle Incognite' },
  { minXP: 4500, title: 'Architetto Cartesiano' },
  { minXP: 6500, title: 'Gran Maestro di Sommaterra' },
];

export function getRankForXP(xp: number): string {
  let rank = RANKS_ITALIAN[0].title;
  for (const r of RANKS_ITALIAN) {
    if (xp >= r.minXP) {
      rank = r.title;
    }
  }
  return rank;
}

/**
 * Evaluates which achievements are unlocked given current state.
 * Supports both reorganized spiral chapter IDs and legacy t1..t12 IDs.
 */
export function evaluateAchievements(state: GameState): GameState {
  const updated = { ...state, achievements: { ...state.achievements } };

  let totalSolved = 0;
  for (const t of Object.values(updated.territories)) {
    totalSolved += t.puzzlesSolvedCount || 0;
  }
  if (totalSolved >= 1 && !updated.achievements.ach_primo_passo?.unlocked) {
    updated.achievements.ach_primo_passo = {
      ...updated.achievements.ach_primo_passo,
      unlocked: true,
      unlockedAt: new Date().toISOString(),
    };
    updated.totalWisdomXP += updated.achievements.ach_primo_passo.rewardXP;
  }

  // Chapter I (Numeralia) complete
  const g6Complete = CHAPTERS_CONFIG.numeralia.territoryIds.every((id) => updated.territories[id]?.completed);
  if (g6Complete && !updated.achievements.ach_trionfo_aritmetica?.unlocked) {
    updated.achievements.ach_trionfo_aritmetica = {
      ...updated.achievements.ach_trionfo_aritmetica,
      unlocked: true,
      unlockedAt: new Date().toISOString(),
    };
    updated.totalWisdomXP += updated.achievements.ach_trionfo_aritmetica.rewardXP;
  }

  // Chapter II (Arithmos) complete
  const g7Complete = CHAPTERS_CONFIG.arithmos.territoryIds.every((id) => updated.territories[id]?.completed);
  if (g7Complete && !updated.achievements.ach_signore_proporzioni?.unlocked) {
    updated.achievements.ach_signore_proporzioni = {
      ...updated.achievements.ach_signore_proporzioni,
      unlocked: true,
      unlockedAt: new Date().toISOString(),
    };
    updated.totalWisdomXP += updated.achievements.ach_signore_proporzioni.rewardXP;
  }

  // Chapter III (Enigmora) complete
  const g8Complete = CHAPTERS_CONFIG.enigmora.territoryIds.every((id) => updated.territories[id]?.completed);
  if (g8Complete && !updated.achievements.ach_mente_astratta?.unlocked) {
    updated.achievements.ach_mente_astratta = {
      ...updated.achievements.ach_mente_astratta,
      unlocked: true,
      unlockedAt: new Date().toISOString(),
    };
    updated.totalWisdomXP += updated.achievements.ach_mente_astratta.rewardXP;
  }

  if (updated.consecutiveStreak >= 5 && !updated.achievements.ach_cacciatore_precisione?.unlocked) {
    updated.achievements.ach_cacciatore_precisione = {
      ...updated.achievements.ach_cacciatore_precisione,
      unlocked: true,
      unlockedAt: new Date().toISOString(),
    };
    updated.totalWisdomXP += updated.achievements.ach_cacciatore_precisione.rewardXP;
  }

  const hasStarsMilestone = (updated.totalStars || 0) >= 10;
  if (hasStarsMilestone && !updated.achievements.ach_compagnia_completo?.unlocked) {
    updated.achievements.ach_compagnia_completo = {
      ...updated.achievements.ach_compagnia_completo,
      unlocked: true,
      unlockedAt: new Date().toISOString(),
    };
    updated.totalWisdomXP += updated.achievements.ach_compagnia_completo.rewardXP;
  }

  if (updated.secretJournalUnlocked && !updated.achievements.ach_custode_segreti?.unlocked) {
    updated.achievements.ach_custode_segreti = {
      ...updated.achievements.ach_custode_segreti,
      unlocked: true,
      unlockedAt: new Date().toISOString(),
    };
    updated.totalWisdomXP += updated.achievements.ach_custode_segreti.rewardXP;
  }

  const frazioniSolvedCount = Math.max(
    updated.territories['num_vallis_fractionum']?.puzzlesSolvedCount || 0,
    updated.territories['t2_valle_frazioni']?.puzzlesSolvedCount || 0
  );
  if (frazioniSolvedCount >= 5 && !updated.achievements.ach_maestro_frazioni?.unlocked) {
    updated.achievements.ach_maestro_frazioni = {
      ...updated.achievements.ach_maestro_frazioni,
      unlocked: true,
      unlockedAt: new Date().toISOString(),
    };
    updated.totalWisdomXP += updated.achievements.ach_maestro_frazioni.rewardXP;
  }

  const all12Done = TERRITORIES_CONFIG.every((t) => updated.territories[t.id]?.completed);
  if (all12Done && !updated.achievements.ach_gran_maestro?.unlocked) {
    updated.achievements.ach_gran_maestro = {
      ...updated.achievements.ach_gran_maestro,
      unlocked: true,
      unlockedAt: new Date().toISOString(),
    };
    updated.totalWisdomXP += updated.achievements.ach_gran_maestro.rewardXP;
  }

  updated.playerRankItalian = getRankForXP(updated.totalWisdomXP);
  return updated;
}

export function checkPartyRecruitment(state: GameState): GameState {
  return state;
}

export function applyCascadeUnlock(
  state: GameState,
  targetIndex: number,
  realm: WorldRealm = 'SUMMATERRAE'
): GameState {
  const territories = { ...state.territories };
  const realmConfigs = realm === 'AINIGMATON' ? LOGIC_TERRITORIES_CONFIG : TERRITORIES_CONFIG;
  let gainedXP = 0;

  for (const config of realmConfigs) {
    const requiredCount = config.puzzleTypeIds.length || 5;
    if (config.index <= targetIndex) {
      const existing = territories[config.id] || {
        territoryId: config.id,
        unlocked: true,
        completed: false,
        puzzlesSolvedCount: 0,
        puzzles: {},
        secretWordFound: false,
        starsEarned: 0,
      };

      if (!existing.completed) {
        gainedXP += 350;
      }

      territories[config.id] = {
        ...existing,
        unlocked: true,
        completed: true,
        secretWordFound: true,
        puzzlesSolvedCount: Math.max(existing.puzzlesSolvedCount, requiredCount),
      };
    } else if (config.index === targetIndex + 1) {
      const existing = territories[config.id] || {
        territoryId: config.id,
        unlocked: false,
        completed: false,
        puzzlesSolvedCount: 0,
        puzzles: {},
        secretWordFound: false,
        starsEarned: 0,
      };
      territories[config.id] = {
        ...existing,
        unlocked: true,
      };
    }
  }

  let nextState: GameState = {
    ...state,
    totalWisdomXP: state.totalWisdomXP + gainedXP,
    territories,
    lastSavedAt: new Date().toISOString(),
  };

  nextState = evaluateAchievements(nextState);
  return nextState;
}

/**
 * Records progress inside a 10-level Logic Game campaign in Ludus Aenigmatum.
 */
export function recordLogicLevelProgress(
  state: GameState,
  territoryId: string,
  levelNumber: number,
  stagesClearedInLevel: number,
  levelCompleted: boolean,
  starsEarned: number = 3
): GameState {
  const maxLevels = territoryId === 'game_mercato_sommaterra' ? 12 : 10;
  const logicCampaigns = { ...(state.logicCampaigns || {}) };
  const current = logicCampaigns[territoryId] || {
    territoryId,
    highestUnlockedLevel: 1,
    levelsCompleted: [],
    stagesCompletedByLevel: {},
    starsByLevel: {},
    guardianDefeated: false,
  };

  const prevStages = current.stagesCompletedByLevel[levelNumber] || 0;
  const prevStars = current.starsByLevel[levelNumber] || 0;
  const isFirstClear = levelCompleted && !current.levelsCompleted.includes(levelNumber);
  const levelsSet = new Set(current.levelsCompleted);
  if (levelCompleted) {
    levelsSet.add(levelNumber);
  }

  const nextUnlocked = levelCompleted
    ? Math.min(maxLevels, Math.max(current.highestUnlockedLevel, levelNumber + 1))
    : current.highestUnlockedLevel;

  const updatedStars = levelCompleted ? Math.max(prevStars, starsEarned) : prevStars;
  const starDelta = Math.max(0, updatedStars - prevStars);
  const guardianNowDefeated = current.guardianDefeated || (levelCompleted && levelNumber >= maxLevels);

  logicCampaigns[territoryId] = {
    ...current,
    highestUnlockedLevel: nextUnlocked,
    levelsCompleted: Array.from(levelsSet).sort((a, b) => a - b),
    stagesCompletedByLevel: {
      ...current.stagesCompletedByLevel,
      [levelNumber]: Math.max(prevStages, stagesClearedInLevel),
    },
    starsByLevel: {
      ...current.starsByLevel,
      [levelNumber]: updatedStars,
    },
    guardianDefeated: guardianNowDefeated,
  };

  let territories = state.territories;
  if (territories[territoryId] && (starDelta > 0 || guardianNowDefeated)) {
    const prevTerr = territories[territoryId];
    territories = {
      ...territories,
      [territoryId]: {
        ...prevTerr,
        starsEarned: (prevTerr.starsEarned || 0) + starDelta,
        completed: prevTerr.completed || guardianNowDefeated,
        secretWordFound: prevTerr.secretWordFound || guardianNowDefeated,
      },
    };
  }

  const xpGain = isFirstClear ? (levelNumber >= maxLevels ? 80 : 45) : 0;

  let nextState: GameState = {
    ...state,
    totalStars: (state.totalStars || 0) + starDelta,
    totalWisdomXP: state.totalWisdomXP + xpGain,
    territories,
    logicCampaigns,
    lastSavedAt: new Date().toISOString(),
  };

  nextState = evaluateAchievements(nextState);
  return nextState;
}

export function recordPuzzleAttempt(
  state: GameState,
  params: {
    territoryId: string;
    puzzleTypeId: string;
    curriculumCode: string;
    area: any;
    difficulty: Difficulty;
    isCorrect: boolean;
    attemptsUsed: number;
    secondsTaken: number;
  }
): { nextState: GameState; xpEarned: number; newTerritoryCompleted: boolean; isGameComplete: boolean } {
  let nextState: GameState = {
    ...state,
    history: [
      ...state.history,
      {
        timestamp: new Date().toISOString(),
        puzzleTypeId: params.puzzleTypeId,
        territoryId: params.territoryId,
        curriculumCode: params.curriculumCode,
        area: params.area,
        difficulty: params.difficulty,
        isCorrect: params.isCorrect,
        attemptsUsed: params.attemptsUsed,
        secondsTaken: params.secondsTaken,
      },
    ],
  };

  let xpEarned = 0;
  let newTerritoryCompleted = false;
  let starsEarned = 0;

  if (params.isCorrect) {
    const newStreak = state.consecutiveStreak + 1;
    nextState.consecutiveStreak = newStreak;
    if (newStreak > nextState.highestStreak) {
      nextState.highestStreak = newStreak;
    }

    let baseXP = XP_TABLE[params.difficulty];
    if (nextState.selectedAvatarId === 'avatar_sapiente') {
      baseXP = Math.round(baseXP * 1.25);
    }
    if (params.attemptsUsed === 1) {
      baseXP += 15;
    }

    xpEarned = baseXP;
    nextState.totalWisdomXP += xpEarned;

    starsEarned = params.attemptsUsed === 1 ? 3 : params.attemptsUsed === 2 ? 2 : 1;
    if (nextState.selectedAvatarId === 'avatar_esploratore' && starsEarned < 3) {
      starsEarned += 1;
    }

    const territories = { ...nextState.territories };
    const terr = territories[params.territoryId] || {
      territoryId: params.territoryId,
      unlocked: true,
      completed: false,
      puzzlesSolvedCount: 0,
      puzzles: {},
      secretWordFound: false,
      starsEarned: 0,
    };

    const existingPuzzle = terr.puzzles[params.puzzleTypeId];
    const prevStars = existingPuzzle?.starsEarned || 0;
    const isFirstTimeSolved = !existingPuzzle || !existingPuzzle.solved;

    if (starsEarned > prevStars) {
      const starDiff = starsEarned - prevStars;
      terr.starsEarned = (terr.starsEarned || 0) + starDiff;
      nextState.totalStars = (nextState.totalStars || 0) + starDiff;
    }

    terr.puzzles = {
      ...terr.puzzles,
      [params.puzzleTypeId]: {
        puzzleTypeId: params.puzzleTypeId,
        difficulty: params.difficulty,
        solved: true,
        starsEarned: Math.max(prevStars, starsEarned),
        attemptsCount: (existingPuzzle?.attemptsCount || 0) + params.attemptsUsed,
        bestTimeSeconds: existingPuzzle?.bestTimeSeconds
          ? Math.min(existingPuzzle.bestTimeSeconds, params.secondsTaken)
          : params.secondsTaken,
        lastSolvedAt: new Date().toISOString(),
      },
    };

    if (isFirstTimeSolved) {
      terr.puzzlesSolvedCount = Object.values(terr.puzzles).filter((p) => p.solved).length;
    }

    const currConfig = ALL_WORLD_TERRITORIES.find((c) => c.id === params.territoryId);
    const requiredPuzzlesToConquer = currConfig?.puzzleTypeIds.length || 5;

    if (terr.puzzlesSolvedCount >= requiredPuzzlesToConquer && !terr.completed) {
      terr.completed = true;
      terr.secretWordFound = true;
      newTerritoryCompleted = true;
      nextState.totalWisdomXP += 300;

      if (currConfig) {
        const realmList = currConfig.realmType === 'AINIGMATON' ? LOGIC_TERRITORIES_CONFIG : TERRITORIES_CONFIG;
        const nextConfig = realmList.find((c) => c.index === currConfig.index + 1);
        if (nextConfig) {
          const nextTerr = territories[nextConfig.id] || {
            territoryId: nextConfig.id,
            unlocked: false,
            completed: false,
            puzzlesSolvedCount: 0,
            puzzles: {},
            secretWordFound: false,
            starsEarned: 0,
          };
          territories[nextConfig.id] = { ...nextTerr, unlocked: true };
        }
      }
    }

    territories[params.territoryId] = terr;
    nextState.territories = territories;

    if (params.puzzleTypeId.includes('pitagora') && params.difficulty === 'HARD' && params.attemptsUsed === 1) {
      if (!nextState.achievements.ach_filosofo_pitagorico?.unlocked) {
        nextState.achievements.ach_filosofo_pitagorico = {
          ...nextState.achievements.ach_filosofo_pitagorico,
          unlocked: true,
          unlockedAt: new Date().toISOString(),
        };
        nextState.totalWisdomXP += nextState.achievements.ach_filosofo_pitagorico.rewardXP;
      }
    }
  } else {
    if (nextState.selectedAvatarId !== 'avatar_cavaliere') {
      nextState.consecutiveStreak = 0;
    }
  }

  nextState = evaluateAchievements(nextState);
  nextState.lastSavedAt = new Date().toISOString();

  const currTerritoryConfig = ALL_WORLD_TERRITORIES.find((c) => c.id === params.territoryId);
  const realmConfigs =
    currTerritoryConfig?.realmType === 'AINIGMATON' ? LOGIC_TERRITORIES_CONFIG : TERRITORIES_CONFIG;
  const isGameComplete = realmConfigs.every((t) => nextState.territories[t.id]?.completed);

  return { nextState, xpEarned, newTerritoryCompleted, isGameComplete };
}
