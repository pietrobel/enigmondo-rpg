import { GameState, LogicTerritoryCampaignProgress, TerritoryProgress } from './types.ts';
import { INITIAL_ACHIEVEMENTS } from '../config/achievements.config.ts';
import { TERRITORIES_CONFIG, LEGACY_TERRITORY_MIGRATION_MAP } from '../config/territories.config.ts';
import { LOGIC_TERRITORIES_CONFIG } from '../config/logic_territories.config.ts';
import { getChapterForGrade } from '../config/chapters.config.ts';
import { findTerritoryByPassword, MASTER_PASSCODE } from '../config/passwords.config.ts';
import { generateRandomSaveKey, normalizeSaveKey, registerSaveKey } from '../config/saveKeys.config.ts';
import { applyCascadeUnlock, getRankForXP } from './progression.ts';

export const STORAGE_KEY = 'terrarkana_legacy_v2';
export const LEGACY_STORAGE_KEYS = [
  'mathquest_save_v2',
  'mathquest_save_v1',
  'mathoria_game_state_v1',
  'terrarkana_legacy_v1',
];
export const CURRENT_SAVE_VERSION = 3;

function buildDefaultLogicCampaigns(): Record<string, LogicTerritoryCampaignProgress> {
  const campaigns: Record<string, LogicTerritoryCampaignProgress> = {};
  for (const config of LOGIC_TERRITORIES_CONFIG) {
    campaigns[config.id] = {
      territoryId: config.id,
      highestUnlockedLevel: 1,
      levelsCompleted: [],
      stagesCompletedByLevel: {},
      starsByLevel: {},
      guardianDefeated: false,
    };
  }
  campaigns['game_mercato_sommaterra'] = {
    territoryId: 'game_mercato_sommaterra',
    highestUnlockedLevel: 1,
    levelsCompleted: [],
    stagesCompletedByLevel: {},
    starsByLevel: {},
    guardianDefeated: false,
  };
  return campaigns;
}

/**
 * Creates a brand new initial GameState with both regions initialized.
 */
export function createDefaultGameState(): GameState {
  const territories: Record<string, TerritoryProgress> = {};

  for (const config of TERRITORIES_CONFIG) {
    territories[config.id] = {
      territoryId: config.id,
      unlocked: true,
      completed: false,
      puzzlesSolvedCount: 0,
      puzzles: {},
      secretWordFound: false,
      starsEarned: 0,
    };
  }

  for (const config of LOGIC_TERRITORIES_CONFIG) {
    territories[config.id] = {
      territoryId: config.id,
      unlocked: true,
      completed: false,
      puzzlesSolvedCount: 0,
      puzzles: {},
      secretWordFound: false,
      starsEarned: 0,
    };
  }

  const newKey = generateRandomSaveKey();

  return {
    version: CURRENT_SAVE_VERSION,
    saveKey: newKey,
    playerName: 'Giovane Viaggiatore',
    selectedGrade: 6,
    selectedChapter: 'numeralia',
    selectedAvatarId: 'avatar_esploratore',
    totalWisdomXP: 0,
    totalStars: 0,
    playerRankItalian: getRankForXP(0),
    territories,
    logicCampaigns: buildDefaultLogicCampaigns(),
    achievements: { ...INITIAL_ACHIEVEMENTS },
    secretJournalUnlocked: false,
    consecutiveStreak: 0,
    highestStreak: 0,
    tournamentHighScore: 0,
    history: [],
    lastSavedAt: new Date().toISOString(),
  };
}

/**
 * Backward-compatible non-destructive migration from v1/v2 saves to v3:
 * preserves XP, stars, history, saveKey, legacy territory progress (migrated into new chapter territories),
 * and initializes logicCampaigns cleanly.
 */
export function migrateGameState(rawParsed: GameState): GameState {
  const defaults = createDefaultGameState();
  const mergedTerritories: Record<string, TerritoryProgress> = {
    ...defaults.territories,
    ...(rawParsed.territories || {}),
  };

  // Migrate legacy Summaterra territory keys (t1..t12) into reorganized chapter IDs without deleting legacy records
  for (const [legacyId, newId] of Object.entries(LEGACY_TERRITORY_MIGRATION_MAP)) {
    const legacyProg = mergedTerritories[legacyId];
    if (legacyProg && (legacyProg.puzzlesSolvedCount > 0 || legacyProg.completed || legacyProg.starsEarned > 0)) {
      const targetProg = mergedTerritories[newId] || {
        territoryId: newId,
        unlocked: true,
        completed: false,
        puzzlesSolvedCount: 0,
        puzzles: {},
        secretWordFound: false,
        starsEarned: 0,
      };
      mergedTerritories[newId] = {
        ...targetProg,
        territoryId: newId,
        unlocked: true,
        completed: targetProg.completed || legacyProg.completed,
        puzzlesSolvedCount: Math.max(targetProg.puzzlesSolvedCount || 0, legacyProg.puzzlesSolvedCount || 0),
        puzzles: { ...legacyProg.puzzles, ...targetProg.puzzles },
        secretWordFound: targetProg.secretWordFound || legacyProg.secretWordFound,
        starsEarned: Math.max(targetProg.starsEarned || 0, legacyProg.starsEarned || 0),
      };
    }
  }

  for (const key of Object.keys(mergedTerritories)) {
    mergedTerritories[key].unlocked = true;
  }

  const mergedLogicCampaigns: Record<string, LogicTerritoryCampaignProgress> = {
    ...defaults.logicCampaigns,
    ...(rawParsed.logicCampaigns || {}),
  };

  // Ensure previously completed logic territories unlock full levels if marked completed
  for (const config of LOGIC_TERRITORIES_CONFIG) {
    const terr = mergedTerritories[config.id];
    const camp = mergedLogicCampaigns[config.id];
    if (terr?.completed && camp && camp.levelsCompleted.length === 0) {
      mergedLogicCampaigns[config.id] = {
        ...camp,
        highestUnlockedLevel: 10,
        levelsCompleted: [1],
        guardianDefeated: true,
      };
    }
  }

  const mergedAchievements = {
    ...defaults.achievements,
    ...(rawParsed.achievements || {}),
  };

  return {
    ...defaults,
    ...rawParsed,
    version: CURRENT_SAVE_VERSION,
    selectedChapter: rawParsed.selectedChapter || getChapterForGrade(rawParsed.selectedGrade || 6),
    territories: mergedTerritories,
    logicCampaigns: mergedLogicCampaigns,
    achievements: mergedAchievements,
  };
}

export function isValidGameState(obj: unknown): obj is GameState {
  if (!obj || typeof obj !== 'object') return false;
  const o = obj as Record<string, unknown>;
  return (
    typeof o.version === 'number' &&
    typeof o.totalWisdomXP === 'number' &&
    typeof o.playerName === 'string' &&
    typeof o.territories === 'object' &&
    o.territories !== null
  );
}

export function loadGameState(): GameState {
  try {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return createDefaultGameState();
    }
    let raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      for (const legacyKey of LEGACY_STORAGE_KEYS) {
        const legacyData = localStorage.getItem(legacyKey);
        if (legacyData) {
          raw = legacyData;
          break;
        }
      }
    }
    if (!raw) {
      const fresh = createDefaultGameState();
      saveGameState(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw);
    if (!isValidGameState(parsed)) {
      console.warn('[Terrarkana Persistence] Corrupted save data detected. Falling back to safe default state.');
      return createDefaultGameState();
    }

    return migrateGameState(parsed);
  } catch (err) {
    console.error('[Terrarkana Persistence] Error reading storage. Safe fallback initiated:', err);
    return createDefaultGameState();
  }
}

export function saveGameState(state: GameState): boolean {
  try {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return true;
    }
    const serialized = JSON.stringify({
      ...state,
      version: CURRENT_SAVE_VERSION,
      lastSavedAt: new Date().toISOString(),
    });
    localStorage.setItem(STORAGE_KEY, serialized);
    localStorage.setItem(`${STORAGE_KEY}_profile_${normalizeSaveKey(state.saveKey)}`, serialized);

    registerSaveKey({
      saveKey: state.saveKey,
      playerName: state.playerName,
      gradeLevel: state.selectedGrade,
      avatarId: state.selectedAvatarId,
      wisdomXP: state.totalWisdomXP,
      stars: state.totalStars,
      createdAt: state.lastSavedAt || new Date().toISOString(),
      lastActive: new Date().toISOString(),
    });

    return true;
  } catch (err) {
    console.error('[Terrarkana Persistence] Failed to save state to localStorage:', err);
    return false;
  }
}

export function restoreBySaveKey(key: string): GameState | null {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return null;
  const normalized = normalizeSaveKey(key);
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}_profile_${normalized}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isValidGameState(parsed)) {
        const migrated = migrateGameState(parsed);
        saveGameState(migrated);
        return migrated;
      }
    }
  } catch (e) {
    console.error('Error restoring profile by key', e);
  }
  return null;
}

export function restoreByPasswordWord(currentState: GameState, passwordInput: string): GameState | null {
  const normalized = passwordInput.trim().toLowerCase();

  const match = findTerritoryByPassword(passwordInput);
  if (match) {
    const realm = LOGIC_TERRITORIES_CONFIG.some((t) => t.id === match.territoryId)
      ? 'AINIGMATON'
      : 'SUMMATERRAE';
    const nextState = applyCascadeUnlock(currentState, match.territoryIndex, realm);
    saveGameState(nextState);
    return nextState;
  }

  const foundProfile = restoreBySaveKey(passwordInput);
  if (foundProfile) {
    return foundProfile;
  }

  if (normalized === currentState.saveKey.toLowerCase()) {
    return currentState;
  }

  return null;
}

/**
 * Verifies if an input unlocks the Master Passcode / Teacher Area.
 * SECURITY NOTICE: Client-side obfuscated convenience check only.
 */
export function verifyMasterPasscode(input: string): boolean {
  const norm = input.trim().toLowerCase().replace(/\s+/g, '');
  return norm === 'canepastore' || norm === MASTER_PASSCODE.toLowerCase();
}

export function exportGameStateAsJson(state: GameState): string {
  return JSON.stringify(state, null, 2);
}

export function importGameStateFromJson(jsonString: string): { success: boolean; state?: GameState; error?: string } {
  try {
    const parsed = JSON.parse(jsonString);
    if (!isValidGameState(parsed)) {
      return { success: false, error: 'Il file di salvataggio non ha la struttura valida di Terrarkana.' };
    }
    const migrated = migrateGameState(parsed);
    saveGameState(migrated);
    return { success: true, state: migrated };
  } catch (err) {
    return { success: false, error: 'Errore di parsing del file JSON: ' + (err instanceof Error ? err.message : String(err)) };
  }
}

export function resetGameState(): GameState {
  const fresh = createDefaultGameState();
  saveGameState(fresh);
  return fresh;
}
