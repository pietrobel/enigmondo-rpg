import {
  AdventureId,
  CharacterVoiceOverride,
  ChoraGameId,
  ChoraGameProgressEntry,
  ExercisePlaceMeta,
  ObjectStateId,
  ProtagonistId,
  PuzzleProgressEntry,
  SaveSlotId,
  SaveSlotRecord,
  SaveSlotSnapshot,
  TerrarkanaSaveData,
  TerrarkanaSettings,
} from './types.ts';
import {
  getPlaceCompletionEffect,
  getPlaceExerciseProgress,
  isAdventureNucleoCompleted,
} from './data/curriculumRegistry.ts';
import { TRAMA_NODES } from './data/trama.ts';
import {
  CHORA_GAMES,
  getChoraCompletedFlag,
  getChoraUnlockFlag,
  getNextChoraGameId,
} from './data/chora.ts';
import { clampVoicePitch, clampVoiceRate } from './data/voices.ts';

export const TERRARKANA_STORAGE_KEY = 'terrarkana_v1';
export const EXERCISE_MASTERY_REWARD_COINS = 20;

export function normalizeProtagonistId(raw: unknown): ProtagonistId {
  return raw === 'aren' ? 'aren' : 'nira';
}

export function createDefaultSettings(): TerrarkanaSettings {
  return {
    textSpeed: 'normal',
    showControlHints: true,
    autoFullscreenOnEnter: true,
    voiceEnabled: true,
    animationsEnabled: true,
    characterVoiceAssignments: {},
    characterVoiceTuning: {},
  };
}

export function createEmptySlots(): Record<SaveSlotId, SaveSlotRecord | null> {
  return {
    slot1: null,
    slot2: null,
    slot3: null,
  };
}

export function createInitialSaveData(): TerrarkanaSaveData {
  return {
    version: 1,
    activeProtagonist: 'nira',
    lastAdventureId: null,
    visitedPlaces: [],
    lastVisitedAt: {},
    inventoryItems: [],
    collectedObjectIds: [],
    objectStates: {},
    storyFlags: {},
    unlockedClues: [],
    storyFragments: [],
    solvedPuzzleIds: [],
    puzzleProgress: {},
    choraProgress: {},
    exerciseProgressByPlace: {},
    exerciseDrafts: {},
    exerciseMetaByPlace: {},
    coins: 0,
    choraFreeTripUsed: false,
    settings: createDefaultSettings(),
    slots: createEmptySlots(),
  };
}

function normalizeExerciseProgressByPlace(raw: unknown): Record<string, number[]> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, number[]> = {};
  for (const [placeId, list] of Object.entries(raw as Record<string, unknown>)) {
    if (!Array.isArray(list)) continue;
    const cleaned = Array.from(
      new Set(
        list.filter(
          (item): item is number => typeof item === 'number' && Number.isInteger(item) && item >= 0 && item < 8
        )
      )
    ).sort((a, b) => a - b);
    if (cleaned.length > 0) {
      result[placeId] = cleaned;
    }
  }
  return result;
}

function normalizeExerciseDrafts(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, string> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof val === 'string' && val.length > 0) {
      result[key] = val;
    }
  }
  return result;
}

function normalizePuzzleProgress(
  raw: unknown
): Record<string, PuzzleProgressEntry> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, PuzzleProgressEntry> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!val || typeof val !== 'object') continue;
    const entry = val as Partial<PuzzleProgressEntry>;
    result[key] = {
      input: typeof entry.input === 'string' ? entry.input : '',
      hintOpened: typeof entry.hintOpened === 'boolean' ? entry.hintOpened : undefined,
      ...(entry.selectedHintLevel === 1 || entry.selectedHintLevel === 2 || entry.selectedHintLevel === 3
        ? { selectedHintLevel: entry.selectedHintLevel }
        : {}),
      customState: entry.customState,
    };
  }
  return result;
}

const VALID_CHORA_GAME_IDS = new Set<ChoraGameId>([
  'sequenze',
  'matrici',
  'equazioni',
  'bilancia',
  'quadrati',
  'fiammiferi',
  'codice',
  'sudoku',
  'pixelarium',
  'tangram',
  'cinque_case',
  'labirinto',
]);

function normalizeChoraProgress(
  raw: unknown
): Partial<Record<ChoraGameId, ChoraGameProgressEntry>> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Partial<Record<ChoraGameId, ChoraGameProgressEntry>> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!VALID_CHORA_GAME_IDS.has(key as ChoraGameId)) continue;
    if (!val || typeof val !== 'object') continue;
    const rawEntry = val as Partial<ChoraGameProgressEntry>;
    const activeLevelIndex =
      typeof rawEntry.activeLevelIndex === 'number' && Number.isInteger(rawEntry.activeLevelIndex)
        ? Math.max(0, Math.min(9, rawEntry.activeLevelIndex))
        : 0;
    const activeStageIndex =
      typeof rawEntry.activeStageIndex === 'number' && Number.isInteger(rawEntry.activeStageIndex)
        ? Math.max(0, Math.min(7, rawEntry.activeStageIndex))
        : 0;
    const clearedByLevel: Record<number, number[]> = {};
    if (rawEntry.clearedByLevel && typeof rawEntry.clearedByLevel === 'object') {
      for (const [lvlKey, list] of Object.entries(
        rawEntry.clearedByLevel as Record<string, unknown>
      )) {
        const lvlNum = Number(lvlKey);
        if (!Number.isInteger(lvlNum) || lvlNum < 1 || lvlNum > 10 || !Array.isArray(list)) {
          continue;
        }
        const cleaned = Array.from(
          new Set(
            list.filter(
              (s): s is number =>
                typeof s === 'number' && Number.isInteger(s) && s >= 0 && s < 8
            )
          )
        ).sort((a, b) => a - b);
        if (cleaned.length > 0) {
          clearedByLevel[lvlNum] = cleaned;
        }
      }
    }
    const stageDrafts: Record<string, unknown> = {};
    if (rawEntry.stageDrafts && typeof rawEntry.stageDrafts === 'object') {
      for (const [draftKey, draftVal] of Object.entries(
        rawEntry.stageDrafts as Record<string, unknown>
      )) {
        if (/^(?:[1-9]|10):[0-7]$/.test(draftKey) && draftVal !== undefined && draftVal !== null) {
          stageDrafts[draftKey] = draftVal;
        }
      }
    }
    result[key as ChoraGameId] = {
      activeLevelIndex,
      activeStageIndex,
      clearedByLevel,
      ...(Object.keys(stageDrafts).length > 0 ? { stageDrafts } : {}),
      ...(typeof rawEntry.hintOpened === 'boolean' ? { hintOpened: rawEntry.hintOpened } : {}),
      ...(rawEntry.selectedHintLevel === 1 ||
      rawEntry.selectedHintLevel === 2 ||
      rawEntry.selectedHintLevel === 3
        ? { selectedHintLevel: rawEntry.selectedHintLevel }
        : {}),
    };
  }
  return result;
}

function normalizeExerciseMetaByPlace(
  raw: unknown
): Record<string, ExercisePlaceMeta> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, ExercisePlaceMeta> = {};
  for (const [placeId, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!val || typeof val !== 'object') continue;
    const entry = val as Partial<ExercisePlaceMeta>;
    const activeSlotIndex =
      typeof entry.activeSlotIndex === 'number' && Number.isInteger(entry.activeSlotIndex)
        ? Math.max(0, Math.min(7, entry.activeSlotIndex))
        : 0;
    result[placeId] = {
      activeSlotIndex,
      ...(typeof entry.hintOpened === 'boolean' ? { hintOpened: entry.hintOpened } : {}),
      ...(entry.selectedHintLevel === 1 ||
      entry.selectedHintLevel === 2 ||
      entry.selectedHintLevel === 3
        ? { selectedHintLevel: entry.selectedHintLevel }
        : {}),
    };
  }
  return result;
}

function normalizeSettings(raw: unknown): TerrarkanaSettings {
  const defaults = createDefaultSettings();
  if (!raw || typeof raw !== 'object') return defaults;
  const r = raw as Partial<TerrarkanaSettings>;
  return {
    textSpeed:
      r.textSpeed === 'slow' || r.textSpeed === 'normal' || r.textSpeed === 'fast'
        ? r.textSpeed
        : defaults.textSpeed,
    showControlHints:
      typeof r.showControlHints === 'boolean' ? r.showControlHints : defaults.showControlHints,
    autoFullscreenOnEnter:
      typeof r.autoFullscreenOnEnter === 'boolean'
        ? r.autoFullscreenOnEnter
        : defaults.autoFullscreenOnEnter,
    voiceEnabled:
      typeof r.voiceEnabled === 'boolean' ? r.voiceEnabled : defaults.voiceEnabled,
    animationsEnabled:
      typeof r.animationsEnabled === 'boolean'
        ? r.animationsEnabled
        : defaults.animationsEnabled,
    characterVoiceAssignments: normalizeVoiceAssignments(r.characterVoiceAssignments),
    characterVoiceTuning: normalizeVoiceTuning(r.characterVoiceTuning),
  };
}

function normalizeVoiceAssignments(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    const cleanKey = key.trim();
    if (cleanKey && typeof val === 'string' && val.trim().length > 0) {
      out[cleanKey] = val.trim();
    }
  }
  return out;
}

export function normalizeVoiceTuning(raw: unknown): Record<string, CharacterVoiceOverride> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, CharacterVoiceOverride> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    const cleanKey = key.trim();
    if (!cleanKey || !val || typeof val !== 'object' || Array.isArray(val)) continue;
    const entry = val as Partial<CharacterVoiceOverride>;
    if (typeof entry.pitch !== 'number' && typeof entry.rate !== 'number') continue;
    out[cleanKey] = {
      pitch: clampVoicePitch(entry.pitch ?? 1.0, 1.0),
      rate: clampVoiceRate(entry.rate ?? 1.0, 1.0),
    };
  }
  return out;
}

function normalizeSlots(raw: unknown): Record<SaveSlotId, SaveSlotRecord | null> {
  const empty = createEmptySlots();
  if (!raw || typeof raw !== 'object') return empty;
  const r = raw as Partial<Record<SaveSlotId, SaveSlotRecord | null>>;
  return {
    slot1: r.slot1 && r.slot1.snapshot ? r.slot1 : null,
    slot2: r.slot2 && r.slot2.snapshot ? r.slot2 : null,
    slot3: r.slot3 && r.slot3.snapshot ? r.slot3 : null,
  };
}

export function loadTerrarkanaSave(): TerrarkanaSaveData {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialSaveData();
  }
  try {
    const raw = window.localStorage.getItem(TERRARKANA_STORAGE_KEY);
    if (!raw) return createInitialSaveData();
    const parsed = JSON.parse(raw) as Partial<TerrarkanaSaveData>;
    if (parsed.version !== 1) return createInitialSaveData();
    return {
      version: 1,
      activeProtagonist: normalizeProtagonistId(parsed.activeProtagonist),
      lastAdventureId: parsed.lastAdventureId ?? null,
      visitedPlaces: Array.isArray(parsed.visitedPlaces) ? parsed.visitedPlaces : [],
      lastVisitedAt:
        parsed.lastVisitedAt && typeof parsed.lastVisitedAt === 'object'
          ? parsed.lastVisitedAt
          : {},
      inventoryItems: Array.isArray(parsed.inventoryItems) ? parsed.inventoryItems : [],
      collectedObjectIds: Array.isArray(parsed.collectedObjectIds)
        ? parsed.collectedObjectIds
        : [],
      objectStates:
        parsed.objectStates && typeof parsed.objectStates === 'object'
          ? parsed.objectStates
          : {},
      storyFlags:
        parsed.storyFlags && typeof parsed.storyFlags === 'object' ? parsed.storyFlags : {},
      unlockedClues: Array.isArray(parsed.unlockedClues) ? parsed.unlockedClues : [],
      storyFragments: Array.isArray(parsed.storyFragments) ? parsed.storyFragments : [],
      solvedPuzzleIds: Array.isArray(parsed.solvedPuzzleIds) ? parsed.solvedPuzzleIds : [],
      puzzleProgress: normalizePuzzleProgress(parsed.puzzleProgress),
      choraProgress: normalizeChoraProgress(parsed.choraProgress),
      exerciseProgressByPlace: normalizeExerciseProgressByPlace(parsed.exerciseProgressByPlace),
      exerciseDrafts: normalizeExerciseDrafts(parsed.exerciseDrafts),
      exerciseMetaByPlace: normalizeExerciseMetaByPlace(parsed.exerciseMetaByPlace),
      coins: typeof parsed.coins === 'number' && parsed.coins >= 0 ? Math.floor(parsed.coins) : 0,
      choraFreeTripUsed: Boolean(parsed.choraFreeTripUsed),
      settings: normalizeSettings(parsed.settings),
      slots: normalizeSlots(parsed.slots),
    };
  } catch {
    return createInitialSaveData();
  }
}

export function saveTerrarkanaSave(data: TerrarkanaSaveData): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(TERRARKANA_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignora errori di quota storage senza interrompere il gioco
  }
}

export function resetTerrarkanaSave(preserveSettingsAndSlots = false, current?: TerrarkanaSaveData): TerrarkanaSaveData {
  const fresh = createInitialSaveData();
  const next: TerrarkanaSaveData =
    preserveSettingsAndSlots && current
      ? {
          ...fresh,
          settings: current.settings,
          slots: current.slots,
        }
      : fresh;
  saveTerrarkanaSave(next);
  return next;
}

export function updateTerrarkanaSettings(
  save: TerrarkanaSaveData,
  patch: Partial<TerrarkanaSettings>
): TerrarkanaSaveData {
  return {
    ...save,
    settings: {
      ...save.settings,
      ...patch,
      ...(patch.characterVoiceAssignments !== undefined
        ? { characterVoiceAssignments: normalizeVoiceAssignments(patch.characterVoiceAssignments) }
        : {}),
      ...(patch.characterVoiceTuning !== undefined
        ? { characterVoiceTuning: normalizeVoiceTuning(patch.characterVoiceTuning) }
        : {}),
    },
  };
}

export function setActiveProtagonist(
  save: TerrarkanaSaveData,
  protagonistId: ProtagonistId
): TerrarkanaSaveData {
  return {
    ...save,
    activeProtagonist: normalizeProtagonistId(protagonistId),
  };
}

export function extractSaveSnapshot(save: TerrarkanaSaveData): SaveSlotSnapshot {
  return {
    activeProtagonist: normalizeProtagonistId(save.activeProtagonist),
    lastAdventureId: save.lastAdventureId,
    visitedPlaces: [...save.visitedPlaces],
    lastVisitedAt: { ...save.lastVisitedAt },
    inventoryItems: [...save.inventoryItems],
    collectedObjectIds: [...save.collectedObjectIds],
    objectStates: { ...save.objectStates },
    storyFlags: { ...save.storyFlags },
    unlockedClues: [...save.unlockedClues],
    storyFragments: [...save.storyFragments],
    solvedPuzzleIds: [...save.solvedPuzzleIds],
    puzzleProgress: normalizePuzzleProgress(save.puzzleProgress),
    choraProgress: normalizeChoraProgress(save.choraProgress),
    exerciseProgressByPlace: normalizeExerciseProgressByPlace(save.exerciseProgressByPlace),
    exerciseDrafts: normalizeExerciseDrafts(save.exerciseDrafts),
    exerciseMetaByPlace: normalizeExerciseMetaByPlace(save.exerciseMetaByPlace),
    coins: save.coins,
    choraFreeTripUsed: save.choraFreeTripUsed,
  };
}

export function saveToSlot(save: TerrarkanaSaveData, slotId: SaveSlotId): TerrarkanaSaveData {
  const record: SaveSlotRecord = {
    slotId,
    savedAt: new Date().toISOString(),
    snapshot: extractSaveSnapshot(save),
  };
  return {
    ...save,
    slots: {
      ...save.slots,
      [slotId]: record,
    },
  };
}

export function loadFromSlot(save: TerrarkanaSaveData, slotId: SaveSlotId): TerrarkanaSaveData {
  const record = save.slots[slotId];
  if (!record) return save;
  return {
    ...save,
    activeProtagonist: normalizeProtagonistId(record.snapshot.activeProtagonist ?? save.activeProtagonist),
    lastAdventureId: record.snapshot.lastAdventureId,
    visitedPlaces: [...record.snapshot.visitedPlaces],
    lastVisitedAt: { ...record.snapshot.lastVisitedAt },
    inventoryItems: [...record.snapshot.inventoryItems],
    collectedObjectIds: [...record.snapshot.collectedObjectIds],
    objectStates: { ...record.snapshot.objectStates },
    storyFlags: { ...record.snapshot.storyFlags },
    unlockedClues: [...record.snapshot.unlockedClues],
    storyFragments: Array.isArray(record.snapshot.storyFragments)
      ? [...record.snapshot.storyFragments]
      : [],
    solvedPuzzleIds: [...record.snapshot.solvedPuzzleIds],
    puzzleProgress: normalizePuzzleProgress(record.snapshot.puzzleProgress),
    choraProgress: normalizeChoraProgress(record.snapshot.choraProgress),
    exerciseProgressByPlace: normalizeExerciseProgressByPlace(
      record.snapshot.exerciseProgressByPlace
    ),
    exerciseDrafts: normalizeExerciseDrafts(record.snapshot.exerciseDrafts),
    exerciseMetaByPlace: normalizeExerciseMetaByPlace(record.snapshot.exerciseMetaByPlace),
    coins:
      typeof record.snapshot.coins === 'number' && record.snapshot.coins >= 0
        ? Math.floor(record.snapshot.coins)
        : 0,
    choraFreeTripUsed: Boolean(record.snapshot.choraFreeTripUsed),
  };
}

export function deleteSlot(save: TerrarkanaSaveData, slotId: SaveSlotId): TerrarkanaSaveData {
  return {
    ...save,
    slots: {
      ...save.slots,
      [slotId]: null,
    },
  };
}

export function recordPlaceVisit(
  save: TerrarkanaSaveData,
  adventureId: AdventureId,
  placeId: string
): TerrarkanaSaveData {
  const visitedPlaces = save.visitedPlaces.includes(placeId)
    ? save.visitedPlaces
    : [...save.visitedPlaces, placeId];

  return {
    ...save,
    lastAdventureId: adventureId,
    visitedPlaces,
    lastVisitedAt: {
      ...save.lastVisitedAt,
      [placeId]: new Date().toISOString(),
    },
  };
}

export function collectSceneObject(
  save: TerrarkanaSaveData,
  objectId: string,
  itemId: string
): TerrarkanaSaveData {
  const collectedObjectIds = save.collectedObjectIds.includes(objectId)
    ? save.collectedObjectIds
    : [...save.collectedObjectIds, objectId];

  const inventoryItems = save.inventoryItems.includes(itemId)
    ? save.inventoryItems
    : [...save.inventoryItems, itemId];

  return {
    ...save,
    collectedObjectIds,
    inventoryItems,
  };
}

export function grantInventoryItem(
  save: TerrarkanaSaveData,
  itemId: string
): TerrarkanaSaveData {
  if (save.inventoryItems.includes(itemId)) return save;
  return {
    ...save,
    inventoryItems: [...save.inventoryItems, itemId],
  };
}

export function consumeInventoryItem(
  save: TerrarkanaSaveData,
  itemId: string
): TerrarkanaSaveData {
  if (!save.inventoryItems.includes(itemId)) return save;
  return {
    ...save,
    inventoryItems: save.inventoryItems.filter((id) => id !== itemId),
  };
}

export function addCoins(save: TerrarkanaSaveData, amount: number): TerrarkanaSaveData {
  if (amount <= 0) return save;
  return {
    ...save,
    coins: save.coins + Math.floor(amount),
  };
}

export function spendCoins(save: TerrarkanaSaveData, amount: number): TerrarkanaSaveData {
  if (amount <= 0) return save;
  return {
    ...save,
    coins: Math.max(0, save.coins - Math.floor(amount)),
  };
}

export function markChoraFreeTripUsed(save: TerrarkanaSaveData): TerrarkanaSaveData {
  if (save.choraFreeTripUsed) return save;
  return {
    ...save,
    choraFreeTripUsed: true,
  };
}

export function setObjectState(
  save: TerrarkanaSaveData,
  objectId: string,
  nextState: ObjectStateId,
  rewardItemId?: string
): TerrarkanaSaveData {
  const inventoryItems =
    rewardItemId && !save.inventoryItems.includes(rewardItemId)
      ? [...save.inventoryItems, rewardItemId]
      : save.inventoryItems;

  return {
    ...save,
    inventoryItems,
    objectStates: {
      ...save.objectStates,
      [objectId]: nextState,
    },
  };
}

export function unlockStoryFlag(
  save: TerrarkanaSaveData,
  flagId: string,
  clueSummary?: string
): TerrarkanaSaveData {
  const unlockedClues =
    clueSummary && !save.unlockedClues.includes(clueSummary)
      ? [...save.unlockedClues, clueSummary]
      : save.unlockedClues;

  return {
    ...save,
    storyFlags: {
      ...save.storyFlags,
      [flagId]: true,
    },
    unlockedClues,
  };
}

export function savePuzzleProgress(
  save: TerrarkanaSaveData,
  puzzleId: string,
  progress: PuzzleProgressEntry
): TerrarkanaSaveData {
  const cleanInput = progress.input;
  const hasState =
    cleanInput.length > 0 ||
    Boolean(progress.hintOpened) ||
    (progress.selectedHintLevel !== undefined && progress.selectedHintLevel !== 1) ||
    progress.customState !== undefined;
  const nextProgress = { ...save.puzzleProgress };
  if (hasState) {
    nextProgress[puzzleId] = {
      input: cleanInput,
      hintOpened: progress.hintOpened,
      ...(progress.selectedHintLevel !== undefined
        ? { selectedHintLevel: progress.selectedHintLevel }
        : {}),
      customState: progress.customState,
    };
  } else {
    delete nextProgress[puzzleId];
  }
  return {
    ...save,
    puzzleProgress: nextProgress,
  };
}

export function completePuzzle(
  save: TerrarkanaSaveData,
  puzzleId: string,
  rewardItemId?: string
): TerrarkanaSaveData {
  const solvedPuzzleIds = save.solvedPuzzleIds.includes(puzzleId)
    ? save.solvedPuzzleIds
    : [...save.solvedPuzzleIds, puzzleId];

  const inventoryItems =
    rewardItemId && !save.inventoryItems.includes(rewardItemId)
      ? [...save.inventoryItems, rewardItemId]
      : save.inventoryItems;

  const nextProgress = { ...save.puzzleProgress };
  delete nextProgress[puzzleId];

  return {
    ...save,
    solvedPuzzleIds,
    inventoryItems,
    puzzleProgress: nextProgress,
  };
}

export function makeExerciseDraftKey(placeId: string, slotIndex: number): string {
  return `${placeId}::${slotIndex}`;
}

export function saveExerciseDraft(
  save: TerrarkanaSaveData,
  placeId: string,
  slotIndex: number,
  draftInput: string
): TerrarkanaSaveData {
  const key = makeExerciseDraftKey(placeId, slotIndex);
  const nextDrafts = { ...save.exerciseDrafts };
  if (draftInput.length > 0) {
    nextDrafts[key] = draftInput;
  } else {
    delete nextDrafts[key];
  }
  return {
    ...save,
    exerciseDrafts: nextDrafts,
  };
}

export function addStoryFragment(
  save: TerrarkanaSaveData,
  fragmentText: string
): { nextSave: TerrarkanaSaveData; added: boolean } {
  if (!fragmentText || save.storyFragments.includes(fragmentText)) {
    return { nextSave: save, added: false };
  }
  return {
    nextSave: {
      ...save,
      storyFragments: [...save.storyFragments, fragmentText],
    },
    added: true,
  };
}

export function completePlaceExerciseSlot(
  save: TerrarkanaSaveData,
  placeId: string,
  slotIndex: number,
  adventureId: AdventureId,
  placeName?: string
): {
  nextSave: TerrarkanaSaveData;
  newlyCompleted70: boolean;
  newlyCompletedNucleo: boolean;
  newlyGrantedApprofondimentoItemId: string | null;
  newlyAddedStoryFragment: string | null;
  newlyCompletedAdventureId: AdventureId | null;
} {
  const prevSlots = save.exerciseProgressByPlace[placeId] ?? [];
  const nextSlots = prevSlots.includes(slotIndex)
    ? prevSlots
    : [...prevSlots, slotIndex].sort((a, b) => a - b);

  const nextDrafts = { ...save.exerciseDrafts };
  delete nextDrafts[makeExerciseDraftKey(placeId, slotIndex)];

  let nextSave: TerrarkanaSaveData = {
    ...save,
    exerciseProgressByPlace: {
      ...save.exerciseProgressByPlace,
      [placeId]: nextSlots,
    },
    exerciseDrafts: nextDrafts,
  };

  const progress = getPlaceExerciseProgress(placeId, adventureId, nextSlots);
  const masteryFlag = `exercise_mastery_${placeId}`;
  const newlyCompleted70 = progress.completed70 && !nextSave.storyFlags[masteryFlag];

  if (newlyCompleted70) {
    nextSave = unlockStoryFlag(
      nextSave,
      masteryFlag,
      `${placeName ?? placeId}: raggiunta la soglia del 70% nelle prove del luogo (${progress.solvedCount}/${progress.totalCount}).`
    );
    nextSave = addCoins(nextSave, EXERCISE_MASTERY_REWARD_COINS);
  }

  const effect = getPlaceCompletionEffect(placeId);
  const nucleoFlag = `nucleo_completato_${placeId}`;
  const newlyCompletedNucleo =
    progress.nucleoTotal > 0 &&
    progress.nucleoSolved >= progress.nucleoTotal &&
    !nextSave.storyFlags[nucleoFlag];

  if (newlyCompletedNucleo) {
    nextSave = unlockStoryFlag(
      nextSave,
      nucleoFlag,
      effect
        ? `${placeName ?? placeId}: ${effect.worldChangeSummary}`
        : `${placeName ?? placeId}: nucleo completato!`
    );
  }

  let newlyGrantedApprofondimentoItemId: string | null = null;
  let newlyAddedStoryFragment: string | null = null;

  if (effect && (slotIndex === 6 || slotIndex === 7)) {
    if (!nextSave.inventoryItems.includes(effect.approfondimentoItemId)) {
      nextSave = grantInventoryItem(nextSave, effect.approfondimentoItemId);
      newlyGrantedApprofondimentoItemId = effect.approfondimentoItemId;
    }
    const fragmentText = effect.approfondimentoFragments[slotIndex === 6 ? 0 : 1];
    const fragResult = addStoryFragment(nextSave, fragmentText);
    nextSave = fragResult.nextSave;
    if (fragResult.added) {
      newlyAddedStoryFragment = fragmentText;
    }
  }

  let newlyCompletedAdventureId: AdventureId | null = null;
  if (adventureId !== 'chora') {
    const advFlag = `adventure_nucleo_completed_${adventureId}`;
    if (
      !nextSave.storyFlags[advFlag] &&
      isAdventureNucleoCompleted(adventureId, nextSave.exerciseProgressByPlace, nextSave.storyFlags)
    ) {
      const nodeDef = TRAMA_NODES.find((n) => n.adventureId === adventureId);
      nextSave = unlockStoryFlag(
        nextSave,
        advFlag,
        nodeDef ? `${nodeDef.keeperName}: ${nodeDef.adventureCompletedTitle}` : undefined
      );
      if (nodeDef) {
        nextSave = unlockStoryFlag(nextSave, nodeDef.fragmentFlag);
      }
      newlyCompletedAdventureId = adventureId;
    }
  }

  return {
    nextSave,
    newlyCompleted70,
    newlyCompletedNucleo,
    newlyGrantedApprofondimentoItemId,
    newlyAddedStoryFragment,
    newlyCompletedAdventureId,
  };
}

export function makeChoraStageDraftKey(levelNumber: number, stageIndex: number): string {
  return `${levelNumber}:${stageIndex}`;
}

function getOrCreateChoraEntry(
  save: TerrarkanaSaveData,
  gameId: ChoraGameId
): ChoraGameProgressEntry {
  const existing = save.choraProgress[gameId];
  if (existing) return existing;
  return {
    activeLevelIndex: 0,
    activeStageIndex: 0,
    clearedByLevel: {},
  };
}

export function updateChoraGameLocation(
  save: TerrarkanaSaveData,
  gameId: ChoraGameId,
  levelNumber: number,
  stageIndex: number
): TerrarkanaSaveData {
  const current = getOrCreateChoraEntry(save, gameId);
  const clampedLevelIdx = Math.max(0, Math.min(9, levelNumber - 1));
  const clampedStageIdx = Math.max(0, Math.min(7, stageIndex));
  if (
    current.activeLevelIndex === clampedLevelIdx &&
    current.activeStageIndex === clampedStageIdx &&
    save.choraProgress[gameId]
  ) {
    return save;
  }
  return {
    ...save,
    choraProgress: {
      ...save.choraProgress,
      [gameId]: {
        ...current,
        activeLevelIndex: clampedLevelIdx,
        activeStageIndex: clampedStageIdx,
      },
    },
  };
}

export function recordChoraStageSolved(
  save: TerrarkanaSaveData,
  gameId: ChoraGameId,
  levelNumber: number,
  stageIndex: number
): TerrarkanaSaveData {
  const current = getOrCreateChoraEntry(save, gameId);
  const safeLevel = Math.max(1, Math.min(10, levelNumber));
  const safeStage = Math.max(0, Math.min(7, stageIndex));
  const prevLevelCleared = current.clearedByLevel[safeLevel] ?? [];
  const nextLevelCleared = prevLevelCleared.includes(safeStage)
    ? prevLevelCleared
    : [...prevLevelCleared, safeStage].sort((a, b) => a - b);

  const nextDrafts = { ...(current.stageDrafts ?? {}) };
  delete nextDrafts[makeChoraStageDraftKey(safeLevel, safeStage)];

  let nextSave: TerrarkanaSaveData = {
    ...save,
    choraProgress: {
      ...save.choraProgress,
      [gameId]: {
        ...current,
        activeLevelIndex: safeLevel - 1,
        activeStageIndex: safeStage,
        clearedByLevel: {
          ...current.clearedByLevel,
          [safeLevel]: nextLevelCleared,
        },
        ...(Object.keys(nextDrafts).length > 0 ? { stageDrafts: nextDrafts } : { stageDrafts: undefined }),
      },
    },
  };

  const completedFlag = getChoraCompletedFlag(gameId);
  if (!nextSave.storyFlags[completedFlag]) {
    const nextGameId = getNextChoraGameId(gameId);
    const meta = CHORA_GAMES[gameId];
    const nextMeta = nextGameId ? CHORA_GAMES[nextGameId] : null;
    nextSave = unlockStoryFlag(
      nextSave,
      completedFlag,
      nextMeta
        ? `${meta.title}: prova superata! Il santuario si è acceso e ha aperto il sentiero verso il ${nextMeta.title}.`
        : `${meta.title}: prova superata! Tutti i santuari della Chora risplendono.`
    );
    if (nextGameId) {
      nextSave = unlockStoryFlag(nextSave, getChoraUnlockFlag(nextGameId));
    }
  }

  return nextSave;
}

export function saveChoraStageDraft(
  save: TerrarkanaSaveData,
  gameId: ChoraGameId,
  levelNumber: number,
  stageIndex: number,
  draft: unknown
): TerrarkanaSaveData {
  const current = getOrCreateChoraEntry(save, gameId);
  const safeLevel = Math.max(1, Math.min(10, levelNumber));
  const safeStage = Math.max(0, Math.min(7, stageIndex));
  const key = makeChoraStageDraftKey(safeLevel, safeStage);
  const nextDrafts = { ...(current.stageDrafts ?? {}) };

  if (draft === undefined || draft === null) {
    if (!(key in nextDrafts)) return save;
    delete nextDrafts[key];
  } else {
    nextDrafts[key] = draft;
  }

  return {
    ...save,
    choraProgress: {
      ...save.choraProgress,
      [gameId]: {
        ...current,
        activeLevelIndex: safeLevel - 1,
        activeStageIndex: safeStage,
        ...(Object.keys(nextDrafts).length > 0 ? { stageDrafts: nextDrafts } : { stageDrafts: undefined }),
      },
    },
  };
}

export function updateChoraHintState(
  save: TerrarkanaSaveData,
  gameId: ChoraGameId,
  hintOpened: boolean,
  selectedHintLevel?: 1 | 2 | 3
): TerrarkanaSaveData {
  const current = getOrCreateChoraEntry(save, gameId);
  return {
    ...save,
    choraProgress: {
      ...save.choraProgress,
      [gameId]: {
        ...current,
        hintOpened,
        ...(selectedHintLevel ? { selectedHintLevel } : {}),
      },
    },
  };
}

export function updateExercisePlaceMeta(
  save: TerrarkanaSaveData,
  placeId: string,
  patch: Partial<ExercisePlaceMeta>
): TerrarkanaSaveData {
  const prev = save.exerciseMetaByPlace[placeId] ?? { activeSlotIndex: 0 };
  const nextSlot =
    typeof patch.activeSlotIndex === 'number'
      ? Math.max(0, Math.min(7, patch.activeSlotIndex))
      : prev.activeSlotIndex;
  return {
    ...save,
    exerciseMetaByPlace: {
      ...save.exerciseMetaByPlace,
      [placeId]: {
        ...prev,
        ...patch,
        activeSlotIndex: nextSlot,
      },
    },
  };
}

