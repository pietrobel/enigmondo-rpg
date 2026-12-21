/**
 * Core test suite: Game State, Persistence, v3 Migration, Spiral Progression, Logic Campaigns, and Cascade Unlock.
 * Can be executed via tsx: `npx tsx src/core/__tests__/core.test.ts`.
 */

import {
  createDefaultGameState,
  isValidGameState,
  migrateGameState,
  restoreByPasswordWord,
  verifyMasterPasscode,
  importGameStateFromJson,
} from '../persistence.ts';
import {
  applyCascadeUnlock,
  recordPuzzleAttempt,
  recordLogicLevelProgress,
  getRankForXP,
} from '../progression.ts';
import { LOGIC_TERRITORIES_CONFIG } from '../../config/logic_territories.config.ts';

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`[ASSERTION FAILED]: ${message}`);
  }
}

export function runCoreTests() {
  console.log('🧪 Running Terrarkana Core Architecture, Migration & Progression Tests...');

  // Test 1: Initial State Structure (v3 + spiral chapters + 12 logic campaigns)
  const state = createDefaultGameState();
  assert(isValidGameState(state), 'Initial game state must be valid');
  assert(state.version === 3, 'Save version must be v3');
  assert(state.selectedChapter === 'numeralia', 'Default chapter starts at numeralia');
  assert(state.territories['num_burgus_calculi'].unlocked === true, 'Territory 1 (Burgus Calculi) must be unlocked by default');
  assert(state.territories['num_vallis_fractionum'].unlocked === true, 'All territories must be unlocked for open exploration');
  assert(state.selectedAvatarId === 'avatar_esploratore', 'Avatar starts as Esploratore by default');
  assert(typeof state.saveKey === 'string' && state.saveKey.split(' ').length >= 2, 'Save key must be adjective + animal');
  assert(state.selectedGrade === 6, 'Default grade starts at 6 (Livello I · Numeralia)');
  assert(state.totalWisdomXP === 0, 'Initial XP must be 0');
  assert(state.totalStars === 0, 'Initial Stars must be 0');
  assert(
    LOGIC_TERRITORIES_CONFIG.every((lt) => state.logicCampaigns?.[lt.id]?.highestUnlockedLevel === 1),
    'All 12 logic campaigns initialized at level 1'
  );
  console.log('  ✓ Test 1: Initial v3 state structure passed');

  // Test 2: Ranks Progression
  assert(getRankForXP(0) === 'Iniziato delle Cifre', 'Rank at 0 XP');
  assert(getRankForXP(250) === 'Apprendista dei Fondamenti', 'Rank at 250 XP');
  assert(getRankForXP(7000) === 'Gran Maestro di Sommaterra', 'Rank at 7000 XP');
  console.log('  ✓ Test 2: Rank calculation passed');

  // Test 3: Cascade Password Unlock (Chapter I · Numeralia complete at index 4)
  const cascadeState = applyCascadeUnlock(state, 4);
  assert(cascadeState.territories['num_burgus_calculi'].completed === true, 'Territory 1 should be completed after cascade');
  assert(cascadeState.territories['num_vallis_fractionum'].completed === true, 'Territory 2 should be completed after cascade');
  assert(cascadeState.territories['num_planities_geometrica'].completed === true, 'Territory 3 should be completed after cascade');
  assert(cascadeState.territories['num_mercatus_ratiocinii'].completed === true, 'Territory 4 should be completed after cascade');
  assert(cascadeState.territories['ari_arx_rationalis'].unlocked === true, 'Territory 5 should now be unlocked');
  assert(cascadeState.territories['ari_fabrica_proportionum'].completed === false, 'Territory 6 should not be completed');
  assert(cascadeState.achievements['ach_trionfo_aritmetica'].unlocked === true, 'Numeralia chapter achievement unlocked');
  console.log('  ✓ Test 3: Cascade unlock by index passed');

  // Test 4: Password Word Verification across both realms
  const restored = restoreByPasswordWord(state, 'agilelince');
  assert(restored !== null, 'Password agilelince must be recognized');
  assert(restored!.territories['num_planities_geometrica'].completed === true, 'Territory 3 restored');
  assert(restored!.territories['num_vallis_fractionum'].completed === true, 'Territory 2 restored via cascade');

  const restoredFox = restoreByPasswordWord(state, 'astutavolpe');
  assert(restoredFox !== null, 'Password astutavolpe for T7 (Fortalitium Pythagorae) must be recognized');
  assert(restoredFox!.territories['ari_fortalitium_pythagorae'].completed === true, 'Territory 7 restored');

  const restoredLogic = restoreByPasswordWord(state, 'auratocigno');
  assert(restoredLogic !== null, 'Password auratocigno for Chora territory 1 must be recognized');
  assert(restoredLogic!.territories['logic_iter_sequentiarum'].completed === true, 'Logic territory 1 restored');

  const invalidPassword = restoreByPasswordWord(state, 'parola_sbagliata');
  assert(invalidPassword === null, 'Invalid password must return null');
  console.log('  ✓ Test 4: Password string resolution passed');

  // Test 5: Master Passcode Validation
  assert(verifyMasterPasscode('canepastore') === true, 'canepastore must be valid master passcode');
  assert(verifyMasterPasscode('  CANEPastore ') === true, 'canepastore case-insensitivity');
  assert(verifyMasterPasscode('admin123') === false, 'Incorrect passcode rejected');
  console.log('  ✓ Test 5: Master passcode verification passed');

  // Test 6: Puzzle Attempt and Streak Progression
  let playState = createDefaultGameState();
  const attemptResult = recordPuzzleAttempt(playState, {
    territoryId: 'num_burgus_calculi',
    puzzleTypeId: 'spiral_colonna_numeralia',
    curriculumCode: 'NUM-COL-01',
    area: 'NUMERI',
    difficulty: 'EASY',
    isCorrect: true,
    attemptsUsed: 1,
    secondsTaken: 12,
  });
  playState = attemptResult.nextState;

  assert(playState.totalWisdomXP > 0, 'XP must be earned for correct solve');
  assert(playState.consecutiveStreak === 1, 'Streak must increment to 1');
  assert(playState.history.length === 1, 'History must record attempt');
  assert(playState.achievements['ach_primo_passo'].unlocked === true, 'Primo Passo achievement unlocked');
  console.log('  ✓ Test 6: Puzzle attempt recording passed');

  // Test 7: Logic 10-Level & Bottega Reale 12-Level Campaign Progression, Star Sync & Guardiano Finale
  let logicState = createDefaultGameState();
  logicState = recordLogicLevelProgress(logicState, 'logic_labyrinthus_logicus', 1, 8, true, 3);
  assert(logicState.logicCampaigns!['logic_labyrinthus_logicus'].highestUnlockedLevel === 2, 'Level 2 unlocked after Level 1 clear');
  assert(logicState.logicCampaigns!['logic_labyrinthus_logicus'].levelsCompleted.includes(1), 'Level 1 recorded as completed');
  assert(logicState.logicCampaigns!['logic_labyrinthus_logicus'].guardianDefeated === false, 'Guardian not yet defeated after Level 1');
  assert(logicState.totalStars === 3, 'Total stars synced after logic level clear');
  assert(logicState.territories['logic_labyrinthus_logicus'].starsEarned === 3, 'Territory stars synced');

  // Replaying with fewer stars must keep the best star count
  logicState = recordLogicLevelProgress(logicState, 'logic_labyrinthus_logicus', 1, 8, true, 1);
  assert(logicState.totalStars === 3, 'Best star score preserved on replay');

  logicState = recordLogicLevelProgress(logicState, 'logic_labyrinthus_logicus', 10, 8, true, 3);
  assert(logicState.logicCampaigns!['logic_labyrinthus_logicus'].guardianDefeated === true, 'Level 10 clear defeats Guardiano Finale');
  assert(logicState.territories['logic_labyrinthus_logicus'].completed === true, 'Territory completed when Guardiano Finale defeated');

  // Bottega Reale (12 levels)
  logicState = recordLogicLevelProgress(logicState, 'game_mercato_sommaterra', 1, 8, true, 2);
  assert(logicState.logicCampaigns!['game_mercato_sommaterra'].highestUnlockedLevel === 2, 'Bottega Reale Level 2 unlocked');
  logicState = recordLogicLevelProgress(logicState, 'game_mercato_sommaterra', 12, 8, true, 3);
  assert(logicState.logicCampaigns!['game_mercato_sommaterra'].guardianDefeated === true, 'Bottega Reale Level 12 completes campaign');
  console.log('  ✓ Test 7: Logic 10-Level & Bottega Reale 12-Level Campaign + Star Sync passed');

  // Test 8: Lossless v1/v2 -> v3 Legacy Save Migration (t1..t12 -> spiral IDs)
  const legacySaveRaw: any = {
    version: 2,
    saveKey: 'Veloce Falco',
    playerName: 'Allievo-Test',
    selectedGrade: 7,
    selectedAvatarId: 'avatar_sapiente',
    totalWisdomXP: 950,
    totalStars: 14,
    playerRankItalian: 'Agrimensore dei Fondamenti',
    territories: {
      t1_borgo_calcolo: {
        territoryId: 't1_borgo_calcolo',
        unlocked: true,
        completed: true,
        puzzlesSolvedCount: 5,
        puzzles: {},
        secretWordFound: true,
        starsEarned: 12,
      },
      t6_fortezza_pitagora: {
        territoryId: 't6_fortezza_pitagora',
        unlocked: true,
        completed: false,
        puzzlesSolvedCount: 2,
        puzzles: {},
        secretWordFound: false,
        starsEarned: 4,
      },
    },
    achievements: {},
    secretJournalUnlocked: true,
    consecutiveStreak: 3,
    highestStreak: 4,
    history: [],
    lastSavedAt: '2026-01-01T00:00:00.000Z',
  };
  const migrated = migrateGameState(legacySaveRaw);
  assert(migrated.version === 3, 'Migrated save upgraded to v3');
  assert(migrated.totalWisdomXP === 950, 'XP preserved on migration');
  assert(migrated.selectedChapter === 'arithmos', 'Selected grade 7 migrated to arithmos chapter');
  assert(migrated.territories['num_burgus_calculi'].completed === true, 't1 progress preserved into num_burgus_calculi');
  assert(migrated.territories['ari_fortalitium_pythagorae'].puzzlesSolvedCount === 2, 't6 progress preserved into ari_fortalitium_pythagorae');
  assert(migrated.logicCampaigns!['logic_iter_sequentiarum'].highestUnlockedLevel === 1, 'Logic campaigns initialized on migration');
  console.log('  ✓ Test 8: Lossless v2 -> v3 migration passed');

  // Test 9: Export / Import JSON roundtrip
  const exportedJson = JSON.stringify(playState);
  const imported = importGameStateFromJson(exportedJson);
  assert(imported.success === true, 'Import should succeed for valid JSON');
  assert(imported.state?.totalWisdomXP === playState.totalWisdomXP, 'Imported state must match');

  const badImport = importGameStateFromJson('{ "broken": true }');
  assert(badImport.success === false, 'Invalid schema must be rejected');
  console.log('  ✓ Test 9: Export/Import JSON validation passed');

  console.log('🎉 ALL CORE ARCHITECTURE & MIGRATION TESTS PASSED SUCCESSFULLY (9/9)');
}

if (typeof process !== 'undefined' && process.argv && process.argv[1]?.includes('core.test.ts')) {
  runCoreTests();
}
