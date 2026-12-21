import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Backpack,
  BookOpen,
  Coins,
  Compass,
  Eye,
  Flame,
  Hand,
  Home,
  LockOpen,
  Map as MapIcon,
  Pause,
  Sparkles,
  X,
} from 'lucide-react';
import { StageShell } from './terrarkana/components/StageShell.tsx';
import { EntryScreen } from './terrarkana/components/EntryScreen.tsx';
import { StartScreen } from './terrarkana/components/StartScreen.tsx';
import { SettingsModal } from './terrarkana/components/SettingsModal.tsx';
import { VoicesModal } from './terrarkana/components/VoicesModal.tsx';
import { SavesModal } from './terrarkana/components/SavesModal.tsx';
import { TorreModal } from './terrarkana/components/TorreModal.tsx';
import { PreludioModal } from './terrarkana/components/PreludioModal.tsx';
import { TeacherVerificationModal } from './terrarkana/components/TeacherVerificationModal.tsx';
import { FinaleSequenceModal } from './terrarkana/components/FinaleSequenceModal.tsx';
import { PauseMenuModal } from './terrarkana/components/PauseMenuModal.tsx';
import { DiaryModal } from './terrarkana/components/DiaryModal.tsx';
import { InventoryModal } from './terrarkana/components/InventoryModal.tsx';
import { DialogueBox } from './terrarkana/components/DialogueBox.tsx';
import { MapModal } from './terrarkana/components/MapModal.tsx';
import { TerrarkanaSceneView } from './terrarkana/three/TerrarkanaSceneView.tsx';
import {
  InWorldGamePayload,
  buildChora3DStageChallenge,
  buildInWorldPayload,
} from './terrarkana/three/inWorldGameData.ts';
import { OfflineNoticeBanner, PwaUpdateModal } from './terrarkana/pwa/PwaModals.tsx';
import { usePwaManager } from './terrarkana/pwa/usePwaManager.ts';
import { soundFx } from './core/sound.ts';
import { stopSpeech, unlockSpeechFromUserGesture } from './terrarkana/speech.ts';
import { ensureSpriteManifestLoaded } from './terrarkana/spriteRegistry.ts';
import { getAdventureById } from './terrarkana/data/adventures.ts';
import {
  PRELUDIO_COMPLETED_FLAG,
  applyPreludioCompletion,
} from './terrarkana/data/preludio.ts';
import {
  completeVerificationEntry,
  resetVerificationEntry,
} from './terrarkana/data/verificationCatalog.ts';
import {
  CHORA_BOAT_FARE,
  CHORA_GAMES,
  CHORA_SANCTUARY_REWARD_COINS,
  ChoraGameMeta,
  MAIN_PUZZLE_REWARD_COINS,
  getChoraCompletedFlag,
  getChoraCompletionFeedback,
  isChoraSanctuaryCompleted,
} from './terrarkana/data/chora.ts';
import { getItemDef } from './terrarkana/data/items.ts';
import { getCharacterDialogue } from './terrarkana/data/dialogues.ts';
import { getPuzzleById, isPuzzleAnswerCorrect, normalizePuzzleAnswer } from './terrarkana/data/puzzles.ts';
import {
  PlaceExerciseSlot,
  checkExerciseAnswer,
  getPlaceCompletionEffect,
  getPlaceExerciseDeck,
  isPlaceNucleoCompleted,
} from './terrarkana/data/curriculumRegistry.ts';
import {
  buildPartnerSceneObject,
  getPartnerProtagonistDef,
  getProtagonistDef,
} from './terrarkana/data/protagonists.ts';
import {
  TOWER_RESTORED_CLUE,
  TOWER_RESTORED_FLAG,
  TRAMA_NODES,
  getTramaProgress,
} from './terrarkana/data/trama.ts';
import {
  PLACES,
  getObjectDescription,
  getObjectState,
  getObjectStateLabel,
  getPlaceById,
  getStartingPlaceForAdventure,
  getViewpoint,
} from './terrarkana/data/places.ts';
import {
  EXERCISE_MASTERY_REWARD_COINS,
  addCoins,
  collectSceneObject,
  completePlaceExerciseSlot,
  completePuzzle,
  consumeInventoryItem,
  deleteSlot,
  grantInventoryItem,
  loadFromSlot,
  loadTerrarkanaSave,
  makeExerciseDraftKey,
  markChoraFreeTripUsed,
  recordChoraStageSolved,
  recordPlaceVisit,
  resetTerrarkanaSave,
  saveChoraStageDraft,
  saveExerciseDraft,
  savePuzzleProgress,
  saveTerrarkanaSave,
  saveToSlot,
  setActiveProtagonist,
  setObjectState,
  spendCoins,
  unlockStoryFlag,
  updateChoraGameLocation,
  updateChoraHintState,
  updateExercisePlaceMeta,
  updateTerrarkanaSettings,
} from './terrarkana/storage.ts';
import {
  AdventureId,
  ChoraGameId,
  DialogueChoice,
  ExercisePlaceMeta,
  ProtagonistId,
  PuzzleData,
  PuzzleProgressEntry,
  SaveSlotId,
  SceneObjectData,
  TerrarkanaSaveData,
  Vec3Tuple,
} from './terrarkana/types.ts';

function resolveResumePlaceForAdventure(
  save: TerrarkanaSaveData,
  adventureId: AdventureId
) {
  const advPlaces = PLACES.filter(
    (p) => p.adventureId === adventureId && save.visitedPlaces.includes(p.id)
  );
  if (advPlaces.length === 0) {
    return getStartingPlaceForAdventure(adventureId);
  }
  let bestPlace = advPlaces[advPlaces.length - 1];
  let bestTimestamp = save.lastVisitedAt[bestPlace.id] ?? '';
  for (const place of advPlaces) {
    const ts = save.lastVisitedAt[place.id] ?? '';
    if (ts > bestTimestamp) {
      bestTimestamp = ts;
      bestPlace = place;
    }
  }
  return bestPlace;
}

interface CompletionBannerData {
  badge: string;
  characterName: string;
  portraitPath: string;
  worldChangeSummary: string;
  quote: string;
  adventureNote?: {
    title: string;
    keeperName: string;
    keeperPortraitPath: string;
    quote: string;
  };
  showOpenTower?: boolean;
}

export default function App() {
  const [saveData, setSaveData] = useState<TerrarkanaSaveData>(() => loadTerrarkanaSave());
  const saveDataRef = useRef<TerrarkanaSaveData>(saveData);
  saveDataRef.current = saveData;
  const [screen, setScreen] = useState<'entry' | 'menu' | 'world'>('entry');
  const [menuModal, setMenuModal] = useState<'none' | 'settings' | 'voices' | 'saves' | 'tower' | 'preludio'>('none');
  const [showFinaleSequence, setShowFinaleSequence] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() =>
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : false
  );
  const [activeAdventureId, setActiveAdventureId] = useState<AdventureId>('numeralia');
  const [activePlaceId, setActivePlaceId] = useState<string>(
    () => getStartingPlaceForAdventure('numeralia').id
  );
  const [activeViewpointId, setActiveViewpointId] = useState<string>(
    () => getStartingPlaceForAdventure('numeralia').initialViewpointId
  );
  const [inspectedObject, setInspectedObject] = useState<SceneObjectData | null>(null);
  const [activeCharacterId, setActiveCharacterId] = useState<string | null>(null);
  const [dialogueInitialNodeOverride, setDialogueInitialNodeOverride] = useState<string | undefined>(undefined);
  const [dialogueSessionNonce, setDialogueSessionNonce] = useState<number>(0);
  const [focusedObjectId, setFocusedObjectId] = useState<string | null>(null);
  const [activeMapAdventureId, setActiveMapAdventureId] = useState<AdventureId | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [completionBanner, setCompletionBanner] = useState<CompletionBannerData | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [activeOverlay, setActiveOverlay] = useState<'none' | 'pause' | 'voices' | 'diary' | 'inventory'>('none');
  const [fadeOpaque, setFadeOpaque] = useState<boolean>(false);
  const [viewpointExitPos, setViewpointExitPos] = useState<Vec3Tuple | null>(null);
  const [exitApproach, setExitApproach] = useState<{ position: Vec3Tuple; nonce: number } | null>(null);
  const [lookAtExitTarget, setLookAtExitTarget] = useState<{ exitId: string; position: Vec3Tuple; nonce: number } | null>(null);
  const [inWorldMode, setInWorldMode] = useState<'puzzle' | 'exercises' | 'chora'>('puzzle');
  const [inWorldSlotIdx, setInWorldSlotIdx] = useState<number>(0);
  const [inWorldInput, setInWorldInput] = useState<string>('');
  const [inWorldShowHint, setInWorldShowHint] = useState<boolean>(false);
  const [inWorldHintLevel, setInWorldHintLevel] = useState<1 | 2 | 3>(1);
  const [inWorldError, setInWorldError] = useState<string | null>(null);
  const [inWorldStatus, setInWorldStatus] = useState<string | null>(null);
  const [showTeacherVerification, setShowTeacherVerification] = useState<boolean>(false);
  const transitionTimerRef = useRef<number | null>(null);
  const pwa = usePwaManager();

  useEffect(() => {
    void ensureSpriteManifestLoaded();
  }, []);

  useEffect(() => {
    saveTerrarkanaSave(saveData);
  }, [saveData]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.altKey && e.shiftKey && e.code === 'KeyV') ||
        (e.ctrlKey && e.altKey && e.code === 'KeyV')
      ) {
        e.preventDefault();
        setShowTeacherVerification((prev) => !prev);
        return;
      }
      if (e.key !== 'Escape') return;
      if (showTeacherVerification) {
        setShowTeacherVerification(false);
        return;
      }
      if (screen === 'menu') {
        if (menuModal !== 'none') {
          setMenuModal('none');
        }
        return;
      }
      if (screen !== 'world') return;
      if (focusedObjectId) {
        setFocusedObjectId(null);
        return;
      }
      if (activeMapAdventureId) {
        setActiveMapAdventureId(null);
        return;
      }
      if (activeCharacterId) {
        setActiveCharacterId(null);
        return;
      }
      setActiveOverlay((prev) => (prev === 'none' ? 'pause' : 'none'));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, menuModal, focusedObjectId, activeMapAdventureId, activeCharacterId, showTeacherVerification]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        const el = document.documentElement;
        if (el.requestFullscreen) {
          await el.requestFullscreen();
          setIsFullscreen(true);
        }
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
  }, []);

  const handleEnterTerrarkana = useCallback(async () => {
    unlockSpeechFromUserGesture();
    try {
      if (
        saveData.settings.autoFullscreenOnEnter &&
        typeof document !== 'undefined' &&
        !document.fullscreenElement &&
        document.documentElement.requestFullscreen
      ) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(Boolean(document.fullscreenElement));
      }
    } catch {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    setMenuModal('none');
    setScreen('menu');
  }, [saveData.settings.autoFullscreenOnEnter]);

  const travelToPlaceWithFade = (
    adventureId: AdventureId,
    targetPlaceId: string,
    targetViewpointId: string,
    exitPosition?: Vec3Tuple,
    arrivalNotice?: string
  ) => {
    stopSpeech();
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }
    setInspectedObject(null);
    setActiveCharacterId(null);
    setFocusedObjectId(null);
    setActiveMapAdventureId(null);
    setActionFeedback(null);
    setCompletionBanner(null);
    setActiveOverlay('none');
    setViewpointExitPos(null);
    setLookAtExitTarget(null);

    if (exitPosition) {
      setExitApproach({ position: exitPosition, nonce: Date.now() });
    }

    // La camera si sposta verso l'uscita (~180ms), poi dissolve nel luogo successivo (~500ms totali)
    transitionTimerRef.current = window.setTimeout(() => {
      setFadeOpaque(true);
      transitionTimerRef.current = window.setTimeout(() => {
        setExitApproach(null);
        setActiveAdventureId(adventureId);
        setActivePlaceId(targetPlaceId);
        setActiveViewpointId(targetViewpointId);
        setSaveData((prev) => recordPlaceVisit(prev, adventureId, targetPlaceId));
        if (arrivalNotice) {
          setActionFeedback(arrivalNotice);
        }
        transitionTimerRef.current = window.setTimeout(() => {
          setFadeOpaque(false);
          transitionTimerRef.current = null;
        }, 160);
      }, 170);
    }, exitPosition ? 170 : 0);
  };

  const handleSelectAdventure = (adventureId: AdventureId) => {
    const startPlace = getStartingPlaceForAdventure(adventureId);
    setActiveAdventureId(adventureId);
    setActivePlaceId(startPlace.id);
    setActiveViewpointId(startPlace.initialViewpointId);
    setInspectedObject(null);
    setActiveCharacterId(null);
    setFocusedObjectId(null);
    setActiveMapAdventureId(null);
    setActionFeedback(null);
    setCompletionBanner(null);
    setActiveOverlay('none');
    setMenuModal('none');
    setFadeOpaque(false);
    setSaveData((prev) => recordPlaceVisit(prev, adventureId, startPlace.id));
    setScreen('world');
  };

  const handleContinueFromSave = (targetSave: TerrarkanaSaveData) => {
    const advId = targetSave.lastAdventureId ?? 'numeralia';
    const resumePlace = resolveResumePlaceForAdventure(targetSave, advId);
    setActiveAdventureId(advId);
    setActivePlaceId(resumePlace.id);
    setActiveViewpointId(resumePlace.initialViewpointId);
    setInspectedObject(null);
    setActiveCharacterId(null);
    setFocusedObjectId(null);
    setActiveMapAdventureId(null);
    setActionFeedback(null);
    setCompletionBanner(null);
    setActiveOverlay('none');
    setMenuModal('none');
    setFadeOpaque(false);
    setSaveData((prev) => recordPlaceVisit(prev, advId, resumePlace.id));
    setScreen('world');
  };

  const handleGoToMainMenu = () => {
    stopSpeech();
    setActiveOverlay('none');
    setInspectedObject(null);
    setActiveCharacterId(null);
    setFocusedObjectId(null);
    setActiveMapAdventureId(null);
    setActionFeedback(null);
    setCompletionBanner(null);
    setMenuModal('none');
    setScreen('menu');
  };

  const handleCollectObject = (obj: SceneObjectData) => {
    if (!obj.portable || !obj.collectItemId) return;
    const itemDef = getItemDef(obj.collectItemId);
    setSaveData((prev) => collectSceneObject(prev, obj.id, obj.collectItemId!));
    setSelectedItemId(obj.collectItemId);
    setInspectedObject(null);
    setActionFeedback(
      `Hai raccolto ${itemDef?.name ?? obj.name} e lo hai messo nell’inventario.`
    );
  };

  const handleToggleObjectOpen = (obj: SceneObjectData) => {
    const currState = getObjectState(obj, saveData.objectStates);
    const nextState = currState === 'open' ? 'closed' : 'open';
    setSaveData((prev) => setObjectState(prev, obj.id, nextState));
    setActionFeedback(
      nextState === 'open' ? `Hai aperto ${obj.name}.` : `Hai richiuso ${obj.name}.`
    );
  };

  const handleUseItemOnObject = (obj: SceneObjectData, itemId: string) => {
    const itemDef = getItemDef(itemId);
    const currState = getObjectState(obj, saveData.objectStates);

    if (obj.acceptsItemId === itemId && obj.stateOnUseItem && currState !== obj.stateOnUseItem) {
      setSaveData((prev) => {
        let next = setObjectState(prev, obj.id, obj.stateOnUseItem!, obj.rewardItemId);
        if (obj.id === 'cofano_molo_numeralia') {
          next = addCoins(next, 20);
        }
        return next;
      });
      if (obj.rewardItemId) {
        setSelectedItemId(obj.rewardItemId);
      } else {
        setSelectedItemId(null);
      }
      setActionFeedback(
        obj.onUseItemDescription ?? `Hai usato ${itemDef?.name ?? itemId} su ${obj.name}!`
      );
      return;
    }

    setActionFeedback(
      `${itemDef?.name ?? 'Questo oggetto'} non sembra avere effetto su ${obj.name}.`
    );
  };

  const handleUnlockFlag = useCallback(
    (flagId: string, clueSummary?: string, grantsItemId?: string) => {
      setSaveData((prev) => {
        let next = unlockStoryFlag(prev, flagId, clueSummary);
        if (grantsItemId && !next.inventoryItems.includes(grantsItemId)) {
          next = grantInventoryItem(next, grantsItemId);
        }
        return next;
      });
      if (grantsItemId) {
        setSelectedItemId((curr) => curr ?? grantsItemId);
      }
    },
    []
  );

  const handleDialogueChoiceEffects = useCallback(
    (choice: DialogueChoice) => {
      setSaveData((prev) => {
        let next = prev;
        if (choice.consumesItemId) {
          next = consumeInventoryItem(next, choice.consumesItemId);
        }
        if (choice.grantsItemId) {
          next = grantInventoryItem(next, choice.grantsItemId);
        }
        if (choice.grantsCoins && choice.grantsCoins > 0) {
          next = addCoins(next, choice.grantsCoins);
        }
        if (choice.unlocksFlag) {
          next = unlockStoryFlag(next, choice.unlocksFlag, choice.clueSummary);
        }
        return next;
      });
      if (choice.consumesItemId && selectedItemId === choice.consumesItemId) {
        setSelectedItemId(choice.grantsItemId ?? null);
      } else if (choice.grantsItemId) {
        setSelectedItemId(choice.grantsItemId);
      }
      if (choice.grantsCoins && choice.grantsCoins > 0 && choice.grantsItemId) {
        const rewardDef = getItemDef(choice.grantsItemId);
        setActionFeedback(
          `Hai ricevuto ${rewardDef?.name ?? choice.grantsItemId} e ${choice.grantsCoins} monete!`
        );
      }
    },
    [selectedItemId]
  );

  const handlePuzzleProgressChange = useCallback(
    (puzzleId: string, progress: PuzzleProgressEntry) => {
      setSaveData((prev) => savePuzzleProgress(prev, puzzleId, progress));
    },
    []
  );

  const handlePuzzleSolved = useCallback((puzzle: PuzzleData) => {
    setSaveData((prev) => {
      const firstSolve = !prev.solvedPuzzleIds.includes(puzzle.id);
      let next = completePuzzle(prev, puzzle.id, puzzle.rewardItemId);
      if (firstSolve) {
        next = addCoins(next, MAIN_PUZZLE_REWARD_COINS);
      }
      if (puzzle.unlocksFlag) {
        next = unlockStoryFlag(next, puzzle.unlocksFlag, puzzle.clueSummary);
      }
      return next;
    });
    soundFx.playVictoryFanfare();
    setActionFeedback(`${puzzle.successFeedback} (+${MAIN_PUZZLE_REWARD_COINS} monete)`);
  }, []);

  const handleChoraSanctuarySolved = useCallback((meta: ChoraGameMeta) => {
    const wasCompleted = Boolean(saveDataRef.current.storyFlags[getChoraCompletedFlag(meta.id)]);
    setSaveData((prev) => {
      const firstSolve = !prev.solvedPuzzleIds.includes(meta.puzzleId);
      let next = completePuzzle(prev, meta.puzzleId);
      if (firstSolve) {
        next = addCoins(next, CHORA_SANCTUARY_REWARD_COINS);
      }
      return next;
    });
    if (!wasCompleted) {
      soundFx.playVictoryFanfare();
      const feedback = getChoraCompletionFeedback(meta.id);
      setCompletionBanner({
        badge: 'Santuario della Chora Risvegliato',
        characterName: feedback.characterName,
        portraitPath: feedback.portraitPath,
        worldChangeSummary: feedback.worldChangeSummary,
        quote: feedback.quote,
      });
    }
  }, []);

  const handleChoraLocationChange = useCallback(
    (gameId: ChoraGameId, levelNumber: number, stageIndex: number) => {
      setSaveData((prev) => updateChoraGameLocation(prev, gameId, levelNumber, stageIndex));
    },
    []
  );

  const handleChoraStageSolved = useCallback(
    (gameId: ChoraGameId, levelNumber: number, stageIndex: number) => {
      const wasCompleted = Boolean(saveDataRef.current.storyFlags[getChoraCompletedFlag(gameId)]);
      setSaveData((prev) => recordChoraStageSolved(prev, gameId, levelNumber, stageIndex));
      if (!wasCompleted) {
        soundFx.playVictoryFanfare();
        const feedback = getChoraCompletionFeedback(gameId);
        setCompletionBanner({
          badge: 'Santuario della Chora Risvegliato',
          characterName: feedback.characterName,
          portraitPath: feedback.portraitPath,
          worldChangeSummary: feedback.worldChangeSummary,
          quote: feedback.quote,
        });
      }
    },
    []
  );

  const handleChoraStageDraftChange = useCallback(
    (gameId: ChoraGameId, levelNumber: number, stageIndex: number, draft: unknown | null) => {
      setSaveData((prev) => saveChoraStageDraft(prev, gameId, levelNumber, stageIndex, draft));
    },
    []
  );

  const handleChoraHintStateChange = useCallback(
    (gameId: ChoraGameId, hintOpened: boolean, selectedHintLevel: 1 | 2 | 3) => {
      setSaveData((prev) => updateChoraHintState(prev, gameId, hintOpened, selectedHintLevel));
    },
    []
  );

  const handleExerciseMetaChange = useCallback(
    (placeId: string, patch: Partial<ExercisePlaceMeta>) => {
      setSaveData((prev) => updateExercisePlaceMeta(prev, placeId, patch));
    },
    []
  );

  const handleExerciseDraftChange = useCallback(
    (placeId: string, slotIndex: number, draftInput: string) => {
      setSaveData((prev) => saveExerciseDraft(prev, placeId, slotIndex, draftInput));
    },
    []
  );

  const handleExerciseSlotSolved = useCallback(
    (placeId: string, slotIndex: number, _slot: PlaceExerciseSlot) => {
      const targetPlace = getPlaceById(placeId);
      const adventureId = targetPlace?.adventureId ?? activeAdventureId;
      const previewRes = completePlaceExerciseSlot(
        saveDataRef.current,
        placeId,
        slotIndex,
        adventureId,
        targetPlace?.name
      );
      setSaveData((prev) =>
        completePlaceExerciseSlot(prev, placeId, slotIndex, adventureId, targetPlace?.name).nextSave
      );

      if (previewRes.newlyCompletedNucleo || previewRes.newlyCompletedAdventureId) {
        soundFx.playVictoryFanfare();
        const effect = getPlaceCompletionEffect(placeId);
        const advNode = previewRes.newlyCompletedAdventureId
          ? TRAMA_NODES.find((n) => n.adventureId === previewRes.newlyCompletedAdventureId)
          : undefined;
        const updatedTrama = getTramaProgress(
          previewRes.nextSave.inventoryItems,
          previewRes.nextSave.storyFlags
        );
        setCompletionBanner({
          badge: `${targetPlace?.name ?? placeId} · Nucleo Completato`,
          characterName: effect?.characterName ?? 'Eldrin',
          portraitPath: effect?.portraitPath ?? 'assets/sprites/eldrin_ritratto.png',
          worldChangeSummary:
            effect?.worldChangeSummary ?? 'Il luogo ha ripreso luce e vitalità!',
          quote:
            effect?.completionQuote ??
            '«Hai completato tutte le prove principali di questo luogo!»',
          adventureNote: advNode
            ? {
                title: advNode.adventureCompletedTitle,
                keeperName: advNode.keeperName,
                keeperPortraitPath: advNode.keeperPortraitPath,
                quote: advNode.adventureCompletedQuote,
              }
            : undefined,
          showOpenTower: updatedTrama.allCollected,
        });
      } else if (
        previewRes.newlyGrantedApprofondimentoItemId ||
        previewRes.newlyAddedStoryFragment
      ) {
        soundFx.playCorrectChime();
      }

      if (previewRes.newlyGrantedApprofondimentoItemId) {
        const grantedDef = getItemDef(previewRes.newlyGrantedApprofondimentoItemId);
        setActionFeedback(
          `Approfondimento completato: hai ottenuto "${grantedDef?.name ?? previewRes.newlyGrantedApprofondimentoItemId}" nell’inventario e un nuovo frammento di storia nel Diario!`
        );
      } else if (previewRes.newlyAddedStoryFragment) {
        setActionFeedback(
          'Approfondimento completato: un nuovo frammento di storia è stato trascritto nel Diario!'
        );
      } else if (previewRes.newlyCompleted70) {
        setActionFeedback(
          `${targetPlace?.name ?? placeId}: hai superato la soglia del 70% (+${EXERCISE_MASTERY_REWARD_COINS} monete)!`
        );
      }
    },
    [activeAdventureId]
  );

  const handleSaveToSlot = (slotId: SaveSlotId) => {
    setSaveData((prev) => saveToSlot(prev, slotId));
  };

  const handleLoadFromSlot = (slotId: SaveSlotId) => {
    setSelectedItemId(null);
    setSaveData((prev) => loadFromSlot(prev, slotId));
  };

  const handleDeleteSlot = (slotId: SaveSlotId) => {
    setSaveData((prev) => deleteSlot(prev, slotId));
  };

  const handleSelectProtagonist = (protagonistId: ProtagonistId) => {
    setSaveData((prev) => setActiveProtagonist(prev, protagonistId));
  };

  const handleSwapProtagonistInGame = () => {
    const nextProtagonist: ProtagonistId =
      saveData.activeProtagonist === 'aren' ? 'nira' : 'aren';
    const nextProtagonistDef = getProtagonistDef(nextProtagonist);
    const nextPartnerDef = getPartnerProtagonistDef(nextProtagonist);
    setSaveData((prev) => setActiveProtagonist(prev, nextProtagonist));
    setActiveCharacterId(nextPartnerDef.npcCharacterId);
    setDialogueInitialNodeOverride('dopo_scambio');
    setDialogueSessionNonce((n) => n + 1);
    setActionFeedback(
      `Ora guidi l’esplorazione nei panni di ${nextProtagonistDef.name}. ${nextPartnerDef.name} ti affianca qui nella scena.`
    );
  };

  const activeAdventure = getAdventureById(activeAdventureId);
  const activePlace = getPlaceById(activePlaceId) ?? getStartingPlaceForAdventure(activeAdventureId);
  const activeViewpoint = getViewpoint(activePlace, activeViewpointId);
  const startingPlace = getStartingPlaceForAdventure(activeAdventureId);
  const activeProtagonistDef = getProtagonistDef(saveData.activeProtagonist);

  const aurelRevealed = Boolean(saveData.storyFlags['aurel_rivelato']);
  const effectiveViewpoint = useMemo(() => {
    const transformedObjects = activeViewpoint.objects.map((obj) => {
      if (obj.id === 'viandante_bosco' && aurelRevealed) {
        return {
          ...obj,
          name: 'Aurel',
          characterId: 'aurel',
          spritePath: 'assets/sprites/aurel.png',
          placeholderColor: '#475569',
          description:
            'Aurel, il Viandante Grigio dopo aver abbassato il cappuccio: tiene la lanterna accesa osservando i fili della Trama tra gli alberi del bosco.',
        };
      }
      return obj;
    });
    if (activeViewpoint.id !== activePlace.initialViewpointId) {
      return aurelRevealed ? { ...activeViewpoint, objects: transformedObjects } : activeViewpoint;
    }
    const partnerObj = buildPartnerSceneObject(
      saveData.activeProtagonist,
      activePlace.partnerPosition
    );
    return {
      ...activeViewpoint,
      objects: [...transformedObjects, partnerObj],
    };
  }, [
    activeViewpoint,
    activePlace.initialViewpointId,
    activePlace.partnerPosition,
    saveData.activeProtagonist,
    aurelRevealed,
  ]);

  const hasActiveProgress =
    Boolean(saveData.lastAdventureId) && saveData.visitedPlaces.length > 0;
  const savedAdventureName = saveData.lastAdventureId
    ? getAdventureById(saveData.lastAdventureId).name
    : undefined;
  const tramaProgress = useMemo(
    () => getTramaProgress(saveData.inventoryItems, saveData.storyFlags),
    [saveData.inventoryItems, saveData.storyFlags]
  );

  const { isCurrentPlaceCompleted, currentCompletionEffectLabel } = useMemo(() => {
    if (activePlace.id.startsWith('santuario_')) {
      const choraMeta = Object.values(CHORA_GAMES).find(
        (m) => m.sanctuaryPlaceId === activePlace.id
      );
      if (choraMeta) {
        const done = isChoraSanctuaryCompleted(
          choraMeta.id,
          saveData.choraProgress[choraMeta.id],
          saveData.solvedPuzzleIds,
          saveData.storyFlags
        );
        return {
          isCurrentPlaceCompleted: done,
          currentCompletionEffectLabel: done
            ? getChoraCompletionFeedback(choraMeta.id).worldChangeSummary
            : '',
        };
      }
    }
    const done = isPlaceNucleoCompleted(
      activePlace.id,
      activePlace.adventureId,
      saveData.exerciseProgressByPlace[activePlace.id],
      saveData.storyFlags
    );
    return {
      isCurrentPlaceCompleted: done,
      currentCompletionEffectLabel: done
        ? getPlaceCompletionEffect(activePlace.id)?.worldChangeSummary ?? ''
        : '',
    };
  }, [
    activePlace.id,
    activePlace.adventureId,
    saveData.choraProgress,
    saveData.solvedPuzzleIds,
    saveData.storyFlags,
    saveData.exerciseProgressByPlace,
  ]);

  const handleIgniteTower = () => {
    if (!tramaProgress.allCollected) return;
    soundFx.playVictoryFanfare();
    setSaveData((prev) =>
      unlockStoryFlag(prev, TOWER_RESTORED_FLAG, TOWER_RESTORED_CLUE)
    );
    setShowFinaleSequence(true);
  };

  const activeDialogue = activeCharacterId ? getCharacterDialogue(activeCharacterId) : undefined;
  const focusedSceneObject = useMemo(
    () =>
      focusedObjectId
        ? effectiveViewpoint.objects.find((o) => o.id === focusedObjectId) ?? null
        : null,
    [effectiveViewpoint.objects, focusedObjectId]
  );
  const focusedObjectState = focusedSceneObject
    ? getObjectState(focusedSceneObject, saveData.objectStates)
    : 'default';
  const focusedObjectDescription = focusedSceneObject
    ? getObjectDescription(focusedSceneObject, focusedObjectState)
    : '';
  const activePuzzle = focusedSceneObject?.puzzleId
    ? getPuzzleById(focusedSceneObject.puzzleId)
    : undefined;
  const focusedExerciseDeck = useMemo(() => {
    if (!focusedSceneObject?.exercisePlaceId) return [];
    const targetPlace = getPlaceById(focusedSceneObject.exercisePlaceId) ?? activePlace;
    return getPlaceExerciseDeck(
      focusedSceneObject.exercisePlaceId,
      targetPlace.adventureId
    );
  }, [focusedSceneObject?.exercisePlaceId, activePlace]);

  const focusedUsableItemAction = useMemo(() => {
    if (
      !focusedSceneObject?.acceptsItemId ||
      !saveData.inventoryItems.includes(focusedSceneObject.acceptsItemId) ||
      focusedObjectState === focusedSceneObject.stateOnUseItem
    ) {
      return undefined;
    }
    const itemId = focusedSceneObject.acceptsItemId;
    const itemDef = getItemDef(itemId);
    return {
      itemId,
      itemName: itemDef?.name ?? itemId,
      onUse: () => handleUseItemOnObject(focusedSceneObject, itemId),
    };
  }, [focusedSceneObject, focusedObjectState, saveData.inventoryItems]);

  // Inizializza stato console 3D quando si mette a fuoco un nuovo oggetto di gioco
  useEffect(() => {
    setInWorldError(null);
    setInWorldStatus(null);
    setInWorldShowHint(false);
    setInWorldHintLevel(1);
    setInWorldSlotIdx(0);
    if (!focusedSceneObject) {
      setInWorldInput('');
      return;
    }
    if (focusedSceneObject.choraGameId && CHORA_GAMES[focusedSceneObject.choraGameId]) {
      setInWorldMode('chora');
      const meta = CHORA_GAMES[focusedSceneObject.choraGameId];
      const entry = saveDataRef.current.choraProgress[focusedSceneObject.choraGameId];
      const draft = entry?.stageDrafts?.[`${(entry?.activeLevelIndex ?? 0) + 1}:${entry?.activeStageIndex ?? 0}`];
      setInWorldInput(
        typeof draft === 'string'
          ? draft
          : meta.consoleType === 'combination_lock'
            ? '000'
            : ''
      );
      return;
    }
    const puz = focusedSceneObject.puzzleId ? getPuzzleById(focusedSceneObject.puzzleId) : undefined;
    if (puz) {
      setInWorldMode('puzzle');
      const draft = saveDataRef.current.puzzleProgress[puz.id]?.input;
      setInWorldInput(
        draft ??
          (focusedSceneObject.consoleType === 'combination_lock' || puz.consoleType === 'combination_lock'
            ? '000'
            : '')
      );
      return;
    }
    if (focusedSceneObject.exercisePlaceId) {
      setInWorldMode('exercises');
      const exKey = makeExerciseDraftKey(focusedSceneObject.exercisePlaceId, 0);
      setInWorldInput(saveDataRef.current.exerciseDrafts[exKey] ?? '');
      return;
    }
    setInWorldInput('');
  }, [focusedSceneObject?.id]);

  // Identifica gli oggetti già risolti nella vista corrente per trasformarli visivamente in 3D
  const solvedObjectIds = useMemo(() => {
    const out: string[] = [];
    for (const obj of effectiveViewpoint.objects) {
      const puzSolved = Boolean(obj.puzzleId && saveData.solvedPuzzleIds.includes(obj.puzzleId));
      const exSolved = Boolean(
        obj.exercisePlaceId &&
          isPlaceNucleoCompleted(
            obj.exercisePlaceId,
            (getPlaceById(obj.exercisePlaceId) ?? activePlace).adventureId,
            saveData.exerciseProgressByPlace[obj.exercisePlaceId],
            saveData.storyFlags
          )
      );
      const choraSolved = Boolean(
        obj.choraGameId &&
          CHORA_GAMES[obj.choraGameId] &&
          isChoraSanctuaryCompleted(
            obj.choraGameId,
            saveData.choraProgress[obj.choraGameId],
            saveData.solvedPuzzleIds,
            saveData.storyFlags
          )
      );
      if (puzSolved || exSolved || choraSolved) {
        out.push(obj.id);
      }
    }
    return out;
  }, [
    effectiveViewpoint.objects,
    activePlace,
    saveData.solvedPuzzleIds,
    saveData.exerciseProgressByPlace,
    saveData.choraProgress,
    saveData.storyFlags,
  ]);

  const inWorldPayload = useMemo<InWorldGamePayload | null>(() => {
    if (!focusedSceneObject) return null;
    const hasChora = Boolean(focusedSceneObject.choraGameId && CHORA_GAMES[focusedSceneObject.choraGameId]);
    const hasPuz = Boolean(activePuzzle);
    const hasEx = focusedExerciseDeck.length > 0;
    if (!hasChora && !hasPuz && !hasEx) return null;

    const exPlaceId = focusedSceneObject.exercisePlaceId;
    const exPlaceName = exPlaceId ? getPlaceById(exPlaceId)?.name ?? activePlace.name : undefined;
    const choraId = focusedSceneObject.choraGameId;
    const choraEntry = choraId ? saveData.choraProgress[choraId] : undefined;
    const choraSolved = choraId
      ? isChoraSanctuaryCompleted(
          choraId,
          choraEntry,
          saveData.solvedPuzzleIds,
          saveData.storyFlags
        )
      : false;

    const mode: 'puzzle' | 'exercises' | 'chora' = hasChora
      ? 'chora'
      : inWorldMode === 'puzzle' && hasPuz
        ? 'puzzle'
        : hasEx
          ? 'exercises'
          : 'puzzle';

    return buildInWorldPayload({
      objectId: focusedSceneObject.id,
      objectName: focusedSceneObject.name,
      objectDescription: focusedObjectDescription,
      objectState: focusedObjectState,
      canToggleOpen: Boolean(focusedSceneObject.canToggleOpen),
      usableItemName: focusedUsableItemAction?.itemName,
      usableItemFeedback: actionFeedback,
      objectConsoleType: focusedSceneObject.consoleType,
      puzzle: activePuzzle,
      puzzleSolved: Boolean(activePuzzle && saveData.solvedPuzzleIds.includes(activePuzzle.id)),
      puzzleProgress: activePuzzle ? saveData.puzzleProgress[activePuzzle.id] : undefined,
      exercisePlaceId: exPlaceId,
      exercisePlaceName: exPlaceName,
      exerciseAdventureName: activeAdventure.name,
      exerciseSurfaceKind: focusedSceneObject.exerciseSurfaceKind,
      exerciseSurfaceLabel: focusedSceneObject.exerciseSurfaceLabel,
      exerciseConsoleType: focusedSceneObject.exerciseConsoleType,
      exerciseSlotConfigs: focusedSceneObject.exerciseSlotConfigs,
      exerciseDeck: focusedExerciseDeck,
      exerciseSolvedIndices: exPlaceId ? saveData.exerciseProgressByPlace[exPlaceId] ?? [] : [],
      exerciseMeta: exPlaceId ? saveData.exerciseMetaByPlace[exPlaceId] : undefined,
      choraGameId: choraId,
      choraSolved,
      choraProgressEntry: choraEntry,
      activeMode: mode,
      activeSlotIdx: inWorldSlotIdx,
      inputValue: inWorldInput,
      showHint: inWorldShowHint,
      hintLevel: inWorldHintLevel,
      errorMsg: inWorldError,
      statusMsg: inWorldStatus,
    });
  }, [
    focusedSceneObject,
    activePuzzle,
    focusedExerciseDeck,
    activePlace.name,
    activeAdventure.name,
    focusedObjectDescription,
    focusedObjectState,
    focusedUsableItemAction?.itemName,
    actionFeedback,
    saveData.solvedPuzzleIds,
    saveData.puzzleProgress,
    saveData.exerciseProgressByPlace,
    saveData.exerciseMetaByPlace,
    saveData.choraProgress,
    saveData.storyFlags,
    inWorldMode,
    inWorldSlotIdx,
    inWorldInput,
    inWorldShowHint,
    inWorldHintLevel,
    inWorldError,
    inWorldStatus,
  ]);

  const handleInWorldControl = useCallback(
    (controlId: string) => {
      if (!focusedSceneObject || !inWorldPayload) return;
      setInWorldError(null);
      setInWorldStatus(null);

      if (controlId === 'back') {
        soundFx.playClick();
        setFocusedObjectId(null);
        return;
      }
      if (controlId === 'hint_toggle') {
        if (!inWorldShowHint) {
          setInWorldShowHint(true);
          setInWorldHintLevel(1);
        } else if (inWorldHintLevel < 3) {
          setInWorldHintLevel((prev) => (prev === 1 ? 2 : 3));
        } else {
          setInWorldShowHint(false);
        }
        return;
      }
      if (controlId.startsWith('hint_lvl_')) {
        const lvl = Number(controlId.replace('hint_lvl_', '')) as 1 | 2 | 3;
        setInWorldHintLevel(lvl === 2 ? 2 : lvl === 3 ? 3 : 1);
        setInWorldShowHint(true);
        return;
      }
      if (controlId === 'tab_puzzle') {
        setInWorldMode('puzzle');
        const draft = activePuzzle ? saveDataRef.current.puzzleProgress[activePuzzle.id]?.input : '';
        setInWorldInput(draft ?? '');
        return;
      }
      if (controlId === 'tab_exercises') {
        setInWorldMode('exercises');
        const exId = focusedSceneObject.exercisePlaceId;
        const draft = exId
          ? saveDataRef.current.exerciseDrafts[makeExerciseDraftKey(exId, inWorldSlotIdx)]
          : '';
        setInWorldInput(draft ?? '');
        return;
      }
      if (controlId.startsWith('slot_')) {
        const idx = Number(controlId.replace('slot_', ''));
        if (!Number.isNaN(idx) && idx >= 0 && idx < focusedExerciseDeck.length) {
          setInWorldSlotIdx(idx);
          const exId = focusedSceneObject.exercisePlaceId;
          const draft = exId
            ? saveDataRef.current.exerciseDrafts[makeExerciseDraftKey(exId, idx)]
            : '';
          setInWorldInput(draft ?? '');
        }
        return;
      }
      if (controlId === 'toggle_open') {
        handleToggleObjectOpen(focusedSceneObject);
        return;
      }
      if (controlId === 'use_item') {
        focusedUsableItemAction?.onUse();
        return;
      }
      if (controlId === 'chora_next' && inWorldPayload.choraGameId) {
        const entry = saveDataRef.current.choraProgress[inWorldPayload.choraGameId];
        const currLvl = (entry?.activeLevelIndex ?? 0) + 1;
        const currStg = entry?.activeStageIndex ?? 0;
        const nextStg = (currStg + 1) % 3;
        const nextLvl = nextStg === 0 ? Math.min(10, currLvl + 1) : currLvl;
        handleChoraLocationChange(inWorldPayload.choraGameId, nextLvl, nextStg);
        setInWorldInput('');
        setInWorldStatus(`Nuova prova: Livello ${nextLvl}, Prova ${nextStg + 1}.`);
        return;
      }
      if (controlId.startsWith('choice_') && inWorldPayload.choices && inWorldPayload.choraGameId) {
        const idx = Number(controlId.replace('choice_', ''));
        const picked = inWorldPayload.choices[idx];
        const entry = saveDataRef.current.choraProgress[inWorldPayload.choraGameId];
        const lvlIdx = entry?.activeLevelIndex ?? 0;
        const stgIdx = entry?.activeStageIndex ?? 0;
        const ch = buildChora3DStageChallenge(inWorldPayload.choraGameId, lvlIdx, stgIdx);
        if (picked && normalizePuzzleAnswer(picked) === normalizePuzzleAnswer(ch.answer)) {
          soundFx.playCorrectChime();
          handleChoraStageSolved(inWorldPayload.choraGameId, lvlIdx + 1, stgIdx);
          setInWorldStatus('Risposta esatta! Prova del santuario completata.');
        } else {
          soundFx.playWrongBuzzer();
          setInWorldError(`"${picked ?? ''}" non è esatto. Leggi la spinta e riprova.`);
          if (!inWorldShowHint) {
            setInWorldShowHint(true);
            setInWorldHintLevel(1);
          }
        }
        return;
      }

      const persistDraft = (val: string) => {
        if (inWorldPayload.mode === 'puzzle' && activePuzzle) {
          handlePuzzleProgressChange(activePuzzle.id, {
            ...(saveDataRef.current.puzzleProgress[activePuzzle.id] ?? {
              hintOpened: inWorldShowHint,
              selectedHintLevel: inWorldHintLevel,
            }),
            input: val,
          });
        } else if (inWorldPayload.mode === 'exercises' && focusedSceneObject.exercisePlaceId) {
          handleExerciseDraftChange(focusedSceneObject.exercisePlaceId, inWorldSlotIdx, val);
        } else if (inWorldPayload.mode === 'chora' && inWorldPayload.choraGameId) {
          const entry = saveDataRef.current.choraProgress[inWorldPayload.choraGameId];
          handleChoraStageDraftChange(
            inWorldPayload.choraGameId,
            (entry?.activeLevelIndex ?? 0) + 1,
            entry?.activeStageIndex ?? 0,
            val
          );
        }
      };

      if (controlId === 'clear') {
        setInWorldInput('');
        persistDraft('');
        return;
      }
      if (controlId === 'backspace') {
        setInWorldInput((prev) => {
          const next = prev.slice(0, -1);
          persistDraft(next);
          return next;
        });
        return;
      }
      if (controlId.startsWith('setval_')) {
        const nextVal = controlId.slice('setval_'.length);
        setInWorldInput(nextVal);
        persistDraft(nextVal);
        return;
      }
      if (controlId.startsWith('tbl_col_')) {
        const parts = controlId.replace('tbl_col_', '').split('_');
        const colIdx = Number(parts[0]);
        const delta = Number(parts[1]);
        const colCount = inWorldPayload.consoleConfig?.tableHeaders?.length ?? 3;
        if (Number.isInteger(colIdx) && colIdx >= 0 && colIdx < colCount && Number.isFinite(delta)) {
          setInWorldInput((prev) => {
            const clean = prev.replace(/\D/g, '').slice(-colCount).padStart(colCount, '0');
            const digits = clean.split('').map((c) => Number(c) || 0);
            digits[colIdx] = Math.min(9, Math.max(0, digits[colIdx] + delta));
            const next = digits.join('').replace(/^0+(?=\d)/, '');
            persistDraft(next);
            return next;
          });
        }
        return;
      }
      if (controlId.startsWith('key_')) {
        const sym = controlId.replace('key_', '');
        setInWorldInput((prev) => {
          if (prev.length >= 14) return prev;
          const next = prev + sym;
          persistDraft(next);
          return next;
        });
        return;
      }
      if (
        controlId === 'dial_prev' ||
        controlId === 'dial_next' ||
        controlId === 'dial_minus10' ||
        controlId === 'dial_plus10'
      ) {
        const delta =
          controlId === 'dial_prev' ? -1 : controlId === 'dial_next' ? 1 : controlId === 'dial_minus10' ? -10 : 10;
        setInWorldInput((prev) => {
          const num = parseInt(prev || '0', 10);
          const next = String(Math.max(0, Number.isNaN(num) ? 0 : num + delta));
          persistDraft(next);
          return next;
        });
        return;
      }
      if (controlId.startsWith('lock_up_') || controlId.startsWith('lock_down_')) {
        const isUp = controlId.startsWith('lock_up_');
        const idx = Number(controlId.replace(isUp ? 'lock_up_' : 'lock_down_', ''));
        const len = Math.max(3, Math.min(4, inWorldPayload.expectedSteleTokens[0]?.length || 3));
        setInWorldInput((prev) => {
          const arr = prev.padStart(len, '0').slice(0, len).split('');
          const d = Number(arr[idx] ?? '0');
          const nextD = Number.isNaN(d) ? 0 : (d + (isUp ? 1 : 9)) % 10;
          arr[idx] = String(nextD);
          const next = arr.join('');
          persistDraft(next);
          return next;
        });
        return;
      }
      if (controlId === 'submit') {
        const val = inWorldInput.trim();
        if (!val) {
          setInWorldError('Inserisci prima una risposta sui tasti dell’oggetto.');
          return;
        }
        if (inWorldPayload.mode === 'puzzle' && activePuzzle) {
          if (isPuzzleAnswerCorrect(activePuzzle, val)) {
            handlePuzzleSolved(activePuzzle);
            setInWorldStatus(activePuzzle.successFeedback);
          } else {
            soundFx.playWrongBuzzer();
            setInWorldError('Non è il valore esatto: leggi la spinta e riprova.');
            if (!inWorldShowHint) {
              setInWorldShowHint(true);
              setInWorldHintLevel(1);
            }
          }
          return;
        }
        if (inWorldPayload.mode === 'exercises' && focusedSceneObject.exercisePlaceId) {
          const slot = focusedExerciseDeck[inWorldSlotIdx];
          if (!slot) return;
          if (checkExerciseAnswer(slot.puzzle, val)) {
            soundFx.playCorrectChime();
            handleExerciseSlotSolved(focusedSceneObject.exercisePlaceId, slot.slotIndex, slot);
            setInWorldStatus(`Prova ${slot.slotNumber} completata!`);
          } else {
            soundFx.playWrongBuzzer();
            setInWorldError('Risposta errata: leggi la spinta e riprova.');
            if (!inWorldShowHint) {
              setInWorldShowHint(true);
              setInWorldHintLevel(1);
            }
          }
          return;
        }
        if (inWorldPayload.mode === 'chora' && inWorldPayload.choraGameId) {
          const entry = saveDataRef.current.choraProgress[inWorldPayload.choraGameId];
          const lvlIdx = entry?.activeLevelIndex ?? 0;
          const stgIdx = entry?.activeStageIndex ?? 0;
          const ch = buildChora3DStageChallenge(inWorldPayload.choraGameId, lvlIdx, stgIdx);
          if (normalizePuzzleAnswer(val) === normalizePuzzleAnswer(ch.answer)) {
            soundFx.playCorrectChime();
            handleChoraStageSolved(inWorldPayload.choraGameId, lvlIdx + 1, stgIdx);
            setInWorldStatus('Prova del santuario risolta!');
          } else {
            soundFx.playWrongBuzzer();
            setInWorldError('Codice errato: leggi la spinta e riprova.');
            if (!inWorldShowHint) {
              setInWorldShowHint(true);
              setInWorldHintLevel(1);
            }
          }
        }
      }
    },
    [
      focusedSceneObject,
      inWorldPayload,
      activePuzzle,
      focusedExerciseDeck,
      inWorldSlotIdx,
      inWorldInput,
      inWorldShowHint,
      inWorldHintLevel,
      focusedUsableItemAction,
      handlePuzzleSolved,
      handlePuzzleProgressChange,
      handleExerciseDraftChange,
      handleExerciseSlotSolved,
      handleChoraLocationChange,
      handleChoraStageSolved,
      handleChoraStageDraftChange,
    ]
  );

  // Supporto tastiera fisica quando l'oggetto di gioco 3D è a fuoco
  useEffect(() => {
    if (screen !== 'world' || !focusedSceneObject || !inWorldPayload) return;
    const onGameKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        handleInWorldControl('submit');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleInWorldControl('backspace');
      } else if (/^[0-9]$/.test(e.key)) {
        handleInWorldControl(`key_${e.key}`);
      } else if (
        inWorldPayload.keypadMode === 'alphanumeric_grid' &&
        /^[a-fA-F]$/.test(e.key)
      ) {
        handleInWorldControl(`key_${e.key.toUpperCase()}`);
      } else if (['/', ',', ';', '-', '(', ')'].includes(e.key)) {
        handleInWorldControl(`key_${e.key}`);
      }
    };
    window.addEventListener('keydown', onGameKey);
    return () => window.removeEventListener('keydown', onGameKey);
  }, [screen, focusedSceneObject, inWorldPayload, handleInWorldControl]);

  const inspectedState = inspectedObject
    ? getObjectState(inspectedObject, saveData.objectStates)
    : 'default';
  const inspectedStateLabel = inspectedObject
    ? getObjectStateLabel(inspectedObject, inspectedState)
    : null;
  const inspectedDescription = inspectedObject
    ? getObjectDescription(inspectedObject, inspectedState)
    : '';
  const selectedItemDef = selectedItemId ? getItemDef(selectedItemId) : undefined;

  return (
    <StageShell>
      <div className="relative w-full h-full overflow-hidden flex flex-col text-slate-100 font-sans">
        {screen === 'entry' && (
          <main className="w-full h-full flex flex-col overflow-hidden">
            <EntryScreen onEnterTerrarkana={handleEnterTerrarkana} />
          </main>
        )}

        {screen === 'menu' && (
          <main className="relative w-full h-full flex flex-col overflow-hidden">
            <StartScreen
              hasActiveProgress={hasActiveProgress}
              activeAdventureName={savedAdventureName}
              activeProtagonist={saveData.activeProtagonist}
              tramaProgress={tramaProgress}
              canInstallApp={pwa.canInstall}
              onInstallApp={pwa.triggerInstall}
              onSelectProtagonist={handleSelectProtagonist}
              onContinueAdventure={() => handleContinueFromSave(saveData)}
              onSelectAdventure={handleSelectAdventure}
              onOpenSettings={() => setMenuModal('settings')}
              onOpenVoices={() => setMenuModal('voices')}
              onOpenSaves={() => setMenuModal('saves')}
              onOpenTower={() => setMenuModal('tower')}
              preludioCompleted={Boolean(saveData.storyFlags[PRELUDIO_COMPLETED_FLAG])}
              onOpenPreludio={() => setMenuModal('preludio')}
            />

            {menuModal === 'settings' && (
              <SettingsModal
                settings={saveData.settings}
                isFullscreen={isFullscreen}
                onUpdateSettings={(patch) =>
                  setSaveData((prev) => updateTerrarkanaSettings(prev, patch))
                }
                onToggleFullscreen={toggleFullscreen}
                onClose={() => setMenuModal('none')}
              />
            )}

            {menuModal === 'voices' && (
              <VoicesModal
                settings={saveData.settings}
                onUpdateSettings={(patch) =>
                  setSaveData((prev) => updateTerrarkanaSettings(prev, patch))
                }
                onClose={() => setMenuModal('none')}
              />
            )}

            {menuModal === 'saves' && (
              <SavesModal
                saveData={saveData}
                onContinueLastAdventure={() => handleContinueFromSave(saveData)}
                onSaveToSlot={handleSaveToSlot}
                onLoadFromSlot={handleLoadFromSlot}
                onDeleteSlot={handleDeleteSlot}
                onResetCurrentProgress={() => {
                  setSelectedItemId(null);
                  setSaveData((prev) => resetTerrarkanaSave(true, prev));
                }}
                onClose={() => setMenuModal('none')}
              />
            )}

            {menuModal === 'tower' && (
              <TorreModal
                tramaProgress={tramaProgress}
                onIgniteTower={handleIgniteTower}
                onReplayFinale={() => setShowFinaleSequence(true)}
                onClose={() => setMenuModal('none')}
              />
            )}

            {menuModal === 'preludio' && (
              <PreludioModal
                alreadyCompleted={Boolean(saveData.storyFlags[PRELUDIO_COMPLETED_FLAG])}
                onComplete={(skippedByTest) => {
                  setSaveData((prev) => {
                    const updated = applyPreludioCompletion(prev, skippedByTest);
                    saveTerrarkanaSave(updated);
                    return updated;
                  });
                }}
                onEnterNumeralia={() => {
                  setMenuModal('none');
                  handleSelectAdventure('numeralia');
                }}
                onClose={() => setMenuModal('none')}
              />
            )}
          </main>
        )}

        {screen === 'world' && (
          <main className="relative w-full h-full overflow-hidden">
            <TerrarkanaSceneView
              place={activePlace}
              viewpoint={effectiveViewpoint}
              collectedObjectIds={saveData.collectedObjectIds}
              objectStates={saveData.objectStates}
              isPlaceCompleted={isCurrentPlaceCompleted}
              completionEffectLabel={currentCompletionEffectLabel}
              animationsEnabled={saveData.settings.animationsEnabled}
              viewpointExitPos={viewpointExitPos}
              exitApproach={exitApproach}
              lookAtExitTarget={lookAtExitTarget}
              focusedObject={focusedSceneObject}
              solvedObjectIds={solvedObjectIds}
              inWorldPayload={inWorldPayload}
              onInWorldControl={handleInWorldControl}
              onSelectObject={(obj) => {
                unlockSpeechFromUserGesture();
                setActionFeedback(null);
                if (obj.kind === 'sprite_character' && obj.characterId && getCharacterDialogue(obj.characterId)) {
                  setInspectedObject(null);
                  setFocusedObjectId(null);
                  setDialogueInitialNodeOverride(undefined);
                  setDialogueSessionNonce((n) => n + 1);
                  setActiveCharacterId(obj.characterId);
                } else if (
                  (obj.puzzleId && getPuzzleById(obj.puzzleId)) ||
                  obj.exercisePlaceId
                ) {
                  setActiveCharacterId(null);
                  setInspectedObject(null);
                  setFocusedObjectId(obj.id);
                } else if (obj.choraGameId && CHORA_GAMES[obj.choraGameId]) {
                  setActiveCharacterId(null);
                  setInspectedObject(null);
                  setFocusedObjectId(obj.id);
                } else {
                  setActiveCharacterId(null);
                  setFocusedObjectId(null);
                  setInspectedObject(obj);
                }
              }}
              onSelectExit={(exit) => {
                setInspectedObject(null);
                setActiveCharacterId(null);
                setFocusedObjectId(null);
                if (exit.requiresStoryFlag && !saveData.storyFlags[exit.requiresStoryFlag]) {
                  setActionFeedback(
                    exit.lockedHint ??
                      'Questo passaggio non è ancora aperto. Parla con i personaggi vicini per trovare l’indizio giusto.'
                  );
                  return;
                }
                setActionFeedback(null);
                if (exit.targetPlaceId && exit.targetPlaceId !== activePlace.id) {
                  const destPlace = getPlaceById(exit.targetPlaceId);
                  if (exit.style === 'boat' && destPlace?.adventureId === 'chora' && activePlace.adventureId !== 'chora') {
                    if (!saveData.choraFreeTripUsed) {
                      setSaveData((prev) => markChoraFreeTripUsed(prev));
                      travelToPlaceWithFade(
                        destPlace.adventureId,
                        exit.targetPlaceId,
                        exit.targetViewpointId,
                        exit.position,
                        'Primo viaggio verso la Chora ton Ainigmaton gratuito con Pelagio!'
                      );
                      return;
                    }
                    if (saveData.coins < CHORA_BOAT_FARE) {
                      setActionFeedback(
                        `Servono ${CHORA_BOAT_FARE} monete per salpare verso la Chora (ora hai ${saveData.coins} monete). Risolvi enigmi o santuari per guadagnarne.`
                      );
                      return;
                    }
                    setSaveData((prev) => spendCoins(prev, CHORA_BOAT_FARE));
                    travelToPlaceWithFade(
                      destPlace.adventureId,
                      exit.targetPlaceId,
                      exit.targetViewpointId,
                      exit.position,
                      `Hai pagato ${CHORA_BOAT_FARE} monete per la traversata verso la Chora.`
                    );
                    return;
                  }

                  const returnNotice =
                    exit.style === 'boat' && activePlace.adventureId === 'chora'
                      ? 'Sei rientrato gratuitamente al molo del Sanctuarium Numerorum.'
                      : undefined;
                  travelToPlaceWithFade(
                    destPlace?.adventureId ?? activeAdventureId,
                    exit.targetPlaceId,
                    exit.targetViewpointId,
                    exit.position,
                    returnNotice
                  );
                } else {
                  setLookAtExitTarget(null);
                  setViewpointExitPos(exit.position);
                  setActiveViewpointId(exit.targetViewpointId);
                }
              }}
            />

            {/* Barra superiore minima: quando un oggetto di gioco è attivo restano solo titolo luogo, Diario e Inventario */}
            <header className="pointer-events-none absolute top-[1.8%] left-[1.4%] right-[20.5%] z-20 flex items-center gap-[0.45cqw]">
              {!focusedSceneObject && (
                <>
                  <button
                    type="button"
                    onClick={handleGoToMainMenu}
                    data-testid="in-game-menu-btn"
                    className="pointer-events-auto min-h-[6.5cqh] px-[0.8cqw] py-[0.8cqh] rounded-[1.1cqh] bg-slate-900/95 hover:bg-slate-800 border border-slate-600/85 text-slate-100 text-[1.85cqh] font-semibold flex items-center gap-[0.35cqw] whitespace-nowrap cursor-pointer shadow-lg focus-visible:outline-2 focus-visible:outline-amber-400 shrink-0"
                  >
                    <Home className="w-[1.9cqh] h-[1.9cqh] text-amber-300 shrink-0" aria-hidden="true" />
                    <span>Menù</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveOverlay('pause')}
                    className="pointer-events-auto min-h-[6.5cqh] px-[0.8cqw] py-[0.8cqh] rounded-[1.1cqh] bg-slate-900/95 hover:bg-slate-800 border border-slate-600/85 text-slate-100 text-[1.85cqh] font-semibold flex items-center gap-[0.35cqw] whitespace-nowrap cursor-pointer shadow-lg focus-visible:outline-2 focus-visible:outline-amber-400 shrink-0"
                  >
                    <Pause className="w-[1.9cqh] h-[1.9cqh] text-amber-300 shrink-0" aria-hidden="true" />
                    <span>Pausa</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setActiveOverlay('diary')}
                className="pointer-events-auto min-h-[6.5cqh] px-[0.8cqw] py-[0.8cqh] rounded-[1.1cqh] bg-slate-900/95 hover:bg-slate-800 border border-slate-600/85 text-slate-100 text-[1.85cqh] font-semibold flex items-center gap-[0.35cqw] whitespace-nowrap cursor-pointer shadow-lg focus-visible:outline-2 focus-visible:outline-amber-400 shrink-0"
              >
                <BookOpen className="w-[1.9cqh] h-[1.9cqh] text-sky-300 shrink-0" aria-hidden="true" />
                <span>Diario</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveOverlay('inventory')}
                className="pointer-events-auto min-h-[6.5cqh] px-[0.8cqw] py-[0.8cqh] rounded-[1.1cqh] bg-slate-900/95 hover:bg-slate-800 border border-slate-600/85 text-slate-100 text-[1.85cqh] font-semibold flex items-center gap-[0.35cqw] whitespace-nowrap cursor-pointer shadow-lg focus-visible:outline-2 focus-visible:outline-amber-400 shrink-0"
              >
                <Backpack className="w-[1.9cqh] h-[1.9cqh] text-amber-300 shrink-0" aria-hidden="true" />
                <span>Inventario ({saveData.inventoryItems.length})</span>
              </button>

              {!focusedSceneObject && (
                <>
                  <div
                    data-testid="coins-badge"
                    title="Monete disponibili per il battello della Chora"
                    className="pointer-events-auto flex items-center gap-[0.35cqw] px-[0.75cqw] py-[0.6cqh] min-h-[6.5cqh] rounded-[1.1cqh] bg-slate-950/92 border border-amber-400/55 text-amber-200 text-[1.85cqh] font-bold shadow-lg shrink-0 whitespace-nowrap"
                  >
                    <Coins className="w-[1.9cqh] h-[1.9cqh] text-amber-300 shrink-0" aria-hidden="true" />
                    <span data-testid="coins-count">{saveData.coins}</span>
                  </div>

                  <div
                    data-testid="active-protagonist-badge"
                    className="pointer-events-auto flex items-center gap-[0.5cqw] px-[0.75cqw] py-[0.6cqh] min-h-[6.5cqh] rounded-[1.1cqh] bg-slate-950/92 border border-amber-400/55 shadow-lg shrink-0 whitespace-nowrap"
                  >
                    <div className="w-[4.1cqh] h-[4.1cqh] rounded-[0.8cqh] bg-slate-800 border border-slate-600 overflow-hidden shrink-0">
                      <img
                        src={`/${activeProtagonistDef.portraitPath}`}
                        alt={activeProtagonistDef.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="leading-none">
                      <div className="text-[1.35cqh] uppercase tracking-wider text-amber-300 font-semibold">
                        In gioco
                      </div>
                      <div className="font-display text-[2.0cqh] font-bold text-slate-50">
                        {activeProtagonistDef.name}
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="pointer-events-auto flex items-center gap-[0.55cqw] px-[0.85cqw] py-[0.75cqh] min-h-[6.5cqh] rounded-[1.1cqh] bg-slate-950/92 border border-slate-700/85 shadow-lg min-w-0 overflow-hidden">
                <Compass className="w-[2.1cqh] h-[2.1cqh] text-amber-300 shrink-0" aria-hidden="true" />
                <div className="whitespace-nowrap shrink-0">
                  {!focusedSceneObject && (
                    <div className="text-[1.35cqh] uppercase tracking-wider text-amber-300 font-semibold leading-none">
                      {activeAdventure.name}
                    </div>
                  )}
                  <h1 className="font-display text-[1.9cqh] font-bold text-slate-50 leading-tight">
                    {activePlace.name}
                  </h1>
                </div>
                {!focusedSceneObject && (
                  <>
                    <div className="h-[3.2cqh] w-px bg-slate-700 shrink-0" aria-hidden="true" />
                    <div className="flex items-center gap-[0.3cqw] text-[1.65cqh] text-sky-200 font-medium min-w-0 overflow-hidden">
                      <Eye className="w-[1.75cqh] h-[1.75cqh] text-sky-300 shrink-0" aria-hidden="true" />
                      <span data-testid="current-viewpoint-name" className="truncate">{activeViewpoint.name}</span>
                    </div>
                  </>
                )}
              </div>
            </header>

            {/* Riquadro dialogo stile Indiana Jones quando è aperto un dialogo con un personaggio */}
            {activeDialogue ? (
              <DialogueBox
                key={`${activeDialogue.characterId}-${dialogueSessionNonce}`}
                dialogue={activeDialogue}
                activeProtagonist={saveData.activeProtagonist}
                initialNodeOverride={dialogueInitialNodeOverride}
                storyFlags={saveData.storyFlags}
                inventoryItems={saveData.inventoryItems}
                textSpeed={saveData.settings.textSpeed}
                voiceEnabled={saveData.settings.voiceEnabled}
                characterVoiceAssignments={saveData.settings.characterVoiceAssignments}
                characterVoiceTuning={saveData.settings.characterVoiceTuning}
                onUnlockFlag={handleUnlockFlag}
                onChoiceEffects={handleDialogueChoiceEffects}
                onSwapProtagonist={handleSwapProtagonistInGame}
                onClose={() => {
                  stopSpeech();
                  setActiveCharacterId(null);
                  setDialogueInitialNodeOverride(undefined);
                }}
              />
            ) : !focusedSceneObject ? (
              /* Fascia inferiore compatta: avviso azione, oggetto esaminato o inventario rapido */
              <section
                aria-live="polite"
                data-testid="scene-description-panel"
                className={
                  inspectedObject
                    ? 'pointer-events-auto absolute bottom-[1.8%] left-[3%] right-[3%] z-30 rounded-[1.4cqh] bg-slate-950/94 border border-slate-700/90 px-[1.6cqw] py-[1.0cqh] max-h-[23%] shadow-2xl flex flex-col justify-between gap-[0.8cqh]'
                    : 'pointer-events-none absolute bottom-[1.6%] left-[2.5%] right-[2.5%] z-30 flex items-end justify-end gap-[0.9cqw]'
                }
              >
                {inspectedObject ? (
                  <div className="flex flex-col gap-[0.8cqh]">
                    <div className="flex items-start justify-between gap-[1.2cqw]">
                      <div className="space-y-[0.3cqh] min-w-0">
                        <div className="flex items-center gap-[0.7cqw]">
                          <h2 className="font-display text-[2.45cqh] font-bold text-slate-50 leading-tight">
                            {inspectedObject.name}
                          </h2>
                          {inspectedStateLabel && (
                            <span
                              data-testid="object-state-badge"
                              className="px-[0.75cqw] py-[0.2cqh] rounded-[0.7cqh] bg-slate-800 border border-slate-600 text-[1.65cqh] font-bold text-sky-200"
                            >
                              Stato: {inspectedStateLabel}
                            </span>
                          )}
                        </div>
                        <p className="text-[2.15cqh] text-slate-200 leading-snug">
                          {actionFeedback ?? inspectedDescription}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setInspectedObject(null);
                          setActionFeedback(null);
                        }}
                        aria-label="Chiudi descrizione"
                        className="min-h-[4.8cqh] px-[1.0cqw] rounded-[0.95cqh] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-[1.85cqh] font-semibold flex items-center gap-[0.4cqw] shrink-0 cursor-pointer"
                      >
                        <X className="w-[1.9cqh] h-[1.9cqh]" aria-hidden="true" />
                        <span>Chiudi</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-[0.7cqw]">
                      {inspectedObject.portable &&
                        !saveData.collectedObjectIds.includes(inspectedObject.id) && (
                          <button
                            type="button"
                            onClick={() => handleCollectObject(inspectedObject)}
                            className="min-h-[4.8cqh] px-[1.2cqw] rounded-[0.95cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[1.9cqh] flex items-center gap-[0.45cqw] cursor-pointer shadow-md"
                          >
                            <Hand className="w-[1.9cqh] h-[1.9cqh]" aria-hidden="true" />
                            <span>Raccogli</span>
                          </button>
                        )}

                      {inspectedObject.canToggleOpen && (
                        <button
                          type="button"
                          onClick={() => handleToggleObjectOpen(inspectedObject)}
                          className="min-h-[4.8cqh] px-[1.2cqw] rounded-[0.95cqh] bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-[1.9cqh] flex items-center gap-[0.45cqw] cursor-pointer shadow-md"
                        >
                          <LockOpen className="w-[1.9cqh] h-[1.9cqh]" aria-hidden="true" />
                          <span>{inspectedState === 'open' ? 'Chiudi' : 'Apri'}</span>
                        </button>
                      )}

                      {selectedItemDef && selectedItemDef.iconKind !== 'map' && (
                        <button
                          type="button"
                          onClick={() => handleUseItemOnObject(inspectedObject, selectedItemDef.id)}
                          className="min-h-[4.8cqh] px-[1.2cqw] rounded-[0.95cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[1.9cqh] flex items-center gap-[0.45cqw] cursor-pointer shadow-md"
                        >
                          <Sparkles className="w-[1.9cqh] h-[1.9cqh]" aria-hidden="true" />
                          <span>Usa {selectedItemDef.name}</span>
                        </button>
                      )}

                      {saveData.inventoryItems
                        .filter((id) => id !== selectedItemId)
                        .map((id) => {
                          const def = getItemDef(id);
                          if (!def || def.iconKind === 'map') return null;
                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() => handleUseItemOnObject(inspectedObject, id)}
                              className="min-h-[4.8cqh] px-[1.1cqw] rounded-[0.95cqh] bg-slate-800 hover:bg-slate-700 border border-amber-400/60 text-amber-100 font-semibold text-[1.85cqh] flex items-center gap-[0.45cqw] cursor-pointer"
                            >
                              <Sparkles className="w-[1.8cqh] h-[1.8cqh] text-amber-300" aria-hidden="true" />
                              <span>Usa {def.name}</span>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                ) : (
                  <div className="w-full flex flex-wrap items-center justify-between gap-[0.8cqw]">
                    {actionFeedback ? (
                      <div className="pointer-events-auto flex items-center gap-[0.8cqw] px-[1.2cqw] py-[0.65cqh] rounded-[1.0cqh] bg-slate-950/94 border border-amber-400/70 text-amber-100 text-[1.95cqh] font-medium shadow-xl max-w-[68%]">
                        <span>{actionFeedback}</span>
                        <button
                          type="button"
                          onClick={() => setActionFeedback(null)}
                          aria-label="Chiudi avviso"
                          className="p-[0.35cqh] rounded-[0.6cqh] bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer shrink-0"
                        >
                          <X className="w-[1.7cqh] h-[1.7cqh]" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <div />
                    )}

                    {(saveData.inventoryItems.length > 0 || saveData.settings.showControlHints) && (
                      <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-[0.55cqw] px-[0.9cqw] py-[0.55cqh] rounded-[1.0cqh] bg-slate-950/90 border border-slate-700/85 shadow-xl">
                        {saveData.inventoryItems.map((id) => {
                          const def = getItemDef(id);
                          if (!def) return null;
                          if (def.iconKind === 'map' && def.mapAdventureId) {
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => setActiveMapAdventureId(def.mapAdventureId!)}
                                className="min-h-[4.3cqh] px-[0.95cqw] rounded-[0.85cqh] border bg-sky-500 hover:bg-sky-400 border-sky-300 text-slate-950 text-[1.75cqh] font-bold flex items-center gap-[0.4cqw] cursor-pointer whitespace-nowrap"
                              >
                                <MapIcon className="w-[1.75cqh] h-[1.75cqh]" aria-hidden="true" />
                                <span>{def.name}</span>
                              </button>
                            );
                          }
                          const isSelected = selectedItemId === id;
                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() => setSelectedItemId(isSelected ? null : id)}
                              className={`min-h-[4.3cqh] px-[0.95cqw] rounded-[0.85cqh] border text-[1.75cqh] font-semibold flex items-center gap-[0.4cqw] cursor-pointer whitespace-nowrap ${
                                isSelected
                                  ? 'bg-amber-500 border-amber-300 text-slate-950'
                                  : 'bg-slate-900 hover:bg-slate-800 border-slate-600 text-slate-100'
                              }`}
                            >
                              <span>{isSelected ? `In mano: ${def.name}` : def.name}</span>
                            </button>
                          );
                        })}
                        {saveData.inventoryItems.length === 0 && saveData.settings.showControlHints && (
                          <div className="text-[1.75cqh] text-amber-200 font-semibold px-[0.5cqw] py-[0.25cqh]">
                            Clicca un oggetto, un personaggio o un’uscita
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </section>
            ) : null}

            {/* Dissolvenza tra luoghi collegati */}
            <div
              aria-hidden="true"
              data-testid="place-fade-overlay"
              className={`pointer-events-none absolute inset-0 z-40 bg-black transition-opacity duration-200 ${
                fadeOpaque ? 'opacity-100' : 'opacity-0'
              }`}
            />

            {activeOverlay === 'pause' && (
              <PauseMenuModal
                adventureName={activeAdventure.name}
                currentPlaceName={activePlace.name}
                startingPlaceName={startingPlace.name}
                settings={saveData.settings}
                onUpdateSettings={(patch) =>
                  setSaveData((prev) => updateTerrarkanaSettings(prev, patch))
                }
                onResume={() => setActiveOverlay('none')}
                onReturnToStartPlace={() =>
                  travelToPlaceWithFade(
                    activeAdventureId,
                    startingPlace.id,
                    startingPlace.initialViewpointId
                  )
                }
                onOpenDiary={() => setActiveOverlay('diary')}
                onOpenVoices={() => setActiveOverlay('voices')}
                onBackToTitle={handleGoToMainMenu}
              />
            )}

            {activeOverlay === 'voices' && (
              <VoicesModal
                settings={saveData.settings}
                onUpdateSettings={(patch) =>
                  setSaveData((prev) => updateTerrarkanaSettings(prev, patch))
                }
                onClose={() => setActiveOverlay('pause')}
              />
            )}

            {activeOverlay === 'diary' && (
              <DiaryModal
                saveData={saveData}
                currentPlaceName={activePlace.name}
                currentViewpointName={activeViewpoint.name}
                currentExits={effectiveViewpoint.exits}
                onFocusExit={(exit) => {
                  setInspectedObject(null);
                  setActiveCharacterId(null);
                  setFocusedObjectId(null);
                  setActionFeedback(null);
                  setActiveOverlay('none');
                  setLookAtExitTarget({
                    exitId: exit.id,
                    position: exit.position,
                    nonce: Date.now(),
                  });
                }}
                onResetProgress={() => {
                  setSelectedItemId(null);
                  setInspectedObject(null);
                  setActiveCharacterId(null);
                  setActionFeedback(null);
                  setSaveData((prev) => resetTerrarkanaSave(true, prev));
                }}
                onClose={() => setActiveOverlay('none')}
              />
            )}

            {activeOverlay === 'inventory' && (
              <InventoryModal
                itemIds={saveData.inventoryItems}
                selectedItemId={selectedItemId}
                onSelectItem={setSelectedItemId}
                onOpenMap={(advId) => {
                  setActiveOverlay('none');
                  setActiveMapAdventureId(advId);
                }}
                onClose={() => setActiveOverlay('none')}
              />
            )}

            {/* I giochi sono renderizzati direttamente in 3D sulle superfici degli oggetti (nessun riquadro HTML sovrapposto) */}

            {completionBanner && !focusedSceneObject && activeOverlay === 'none' && !activeDialogue && (
              <aside
                aria-live="polite"
                data-testid="place-completion-banner"
                className="pointer-events-auto absolute top-[9.8%] left-[1.6%] z-35 w-[44cqw] rounded-[1.5cqh] bg-slate-950/96 border-2 border-amber-400/85 p-[1.3cqw] shadow-2xl flex flex-col gap-[1.0cqh]"
              >
                <div className="flex items-start justify-between gap-[1cqw]">
                  <div className="flex items-start gap-[0.9cqw] min-w-0">
                    <div className="w-[6.4cqh] h-[7.6cqh] rounded-[1.0cqh] border border-amber-400/70 bg-slate-900 overflow-hidden shrink-0 flex items-end justify-center pt-[0.2cqh]">
                      <img
                        src={`/${completionBanner.portraitPath}`}
                        alt={completionBanner.characterName}
                        className="w-full h-full object-contain object-bottom"
                      />
                    </div>
                    <div className="min-w-0 space-y-[0.35cqh]">
                      <div className="text-[1.45cqh] uppercase tracking-wider font-bold text-amber-300 flex items-center gap-[0.35cqw]">
                        <Sparkles className="w-[1.6cqh] h-[1.6cqh] shrink-0" aria-hidden="true" />
                        <span>{completionBanner.badge}</span>
                      </div>
                      <p className="text-[1.8cqh] font-bold text-emerald-200 leading-snug">
                        {completionBanner.worldChangeSummary}
                      </p>
                      <p className="text-[1.75cqh] text-slate-200 leading-snug">
                        <strong className="text-amber-200">{completionBanner.characterName}:</strong>{' '}
                        {completionBanner.quote}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCompletionBanner(null)}
                    data-testid="close-completion-banner-btn"
                    aria-label="Chiudi avviso completamento"
                    className="p-[0.5cqh] rounded-[0.7cqh] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 cursor-pointer shrink-0"
                  >
                    <X className="w-[1.8cqh] h-[1.8cqh]" aria-hidden="true" />
                  </button>
                </div>

                {completionBanner.adventureNote && (
                  <div
                    data-testid="adventure-completed-banner-note"
                    className="rounded-[1.1cqh] bg-slate-900 border border-sky-400/65 p-[0.95cqw] flex items-center gap-[0.8cqw]"
                  >
                    <div className="w-[5.2cqh] h-[6.2cqh] rounded-[0.8cqh] border border-sky-400/60 bg-slate-950 overflow-hidden shrink-0 flex items-end justify-center">
                      <img
                        src={`/${completionBanner.adventureNote.keeperPortraitPath}`}
                        alt={completionBanner.adventureNote.keeperName}
                        className="w-full h-full object-contain object-bottom"
                      />
                    </div>
                    <div className="min-w-0 space-y-[0.2cqh]">
                      <div className="text-[1.55cqh] font-bold text-sky-300">
                        {completionBanner.adventureNote.title}
                      </div>
                      <p className="text-[1.65cqh] text-slate-200 leading-snug">
                        <strong className="text-sky-200">
                          {completionBanner.adventureNote.keeperName}:
                        </strong>{' '}
                        {completionBanner.adventureNote.quote}
                      </p>
                    </div>
                  </div>
                )}

                {completionBanner.showOpenTower && (
                  <button
                    type="button"
                    onClick={() => {
                      setCompletionBanner(null);
                      setScreen('menu');
                      setMenuModal('tower');
                    }}
                    data-testid="banner-open-tower-btn"
                    className="w-full min-h-[5.0cqh] px-[1.2cqw] rounded-[0.95cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[1.85cqh] flex items-center justify-center gap-[0.5cqw] cursor-pointer shadow-lg"
                  >
                    <Flame className="w-[2.0cqh] h-[2.0cqh]" aria-hidden="true" />
                    <span>Apri la Torre del Primo Legame e il Finale</span>
                  </button>
                )}
              </aside>
            )}

            {activeMapAdventureId && (
              <MapModal
                adventureId={activeMapAdventureId}
                currentPlaceId={activePlace.id}
                visitedPlaces={saveData.visitedPlaces}
                onTravelToPlace={(placeId, initialVpId) => {
                  const destPlace = getPlaceById(placeId);
                  setActiveMapAdventureId(null);
                  travelToPlaceWithFade(
                    destPlace?.adventureId ?? activeMapAdventureId,
                    placeId,
                    initialVpId
                  );
                }}
                onClose={() => setActiveMapAdventureId(null)}
              />
            )}
          </main>
        )}

        {showFinaleSequence && (
          <FinaleSequenceModal
            voiceEnabled={saveData.settings.voiceEnabled}
            characterVoiceAssignments={saveData.settings.characterVoiceAssignments}
            characterVoiceTuning={saveData.settings.characterVoiceTuning}
            onClose={() => setShowFinaleSequence(false)}
          />
        )}

        {showTeacherVerification && (
          <TeacherVerificationModal
            saveData={saveData}
            onCompleteEntry={(entryId) =>
              setSaveData((prev) => completeVerificationEntry(prev, entryId))
            }
            onResetEntry={(entryId) =>
              setSaveData((prev) => resetVerificationEntry(prev, entryId))
            }
            onClose={() => setShowTeacherVerification(false)}
          />
        )}

        <OfflineNoticeBanner
          isOnline={pwa.isOnline}
          offlineAssetNotice={pwa.offlineAssetNotice}
          onDismiss={pwa.dismissOfflineNotice}
        />

        {pwa.updateAvailable && (
          <PwaUpdateModal
            onUpdateNow={pwa.applyUpdateNow}
            onLater={pwa.dismissUpdatePrompt}
          />
        )}
      </div>
    </StageShell>
  );
}
