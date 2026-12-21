import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Sparkles,
  Trophy,
  RotateCcw,
  Lightbulb,
  BookOpen,
  X,
  ChevronRight,
  RotateCw,
  FlipHorizontal2,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Undo2,
} from 'lucide-react';
import { soundFx } from '../../core/sound.ts';
import { LOGIC_LEVELS_PER_GAME, STAGES_PER_LOGIC_LEVEL } from '../../games/campaignTypes.ts';
import { LogicLevelBar } from './LogicLevelBar.tsx';
import {
  ALL_SEVEN_TANGRAM_PIECES,
  CLASSIC_SQUARE_LOCAL_SLOTS,
  HANDCRAFTED_TANGRAM_LEVELS,
  TANGRAM_PIECES_CATALOG,
  TangramLevel,
  TangramPieceType,
  TargetSlot,
  anchorFromWorldCentroid,
  buildTangramCampaignStage,
  generateProceduralTangram,
  getPieceWorldCentroid,
  getTransformedPiecePoints,
  isTransformMatchingSlot,
  pointInPolygon,
  polygonsOverlap,
  verifySilhouetteGeometryCoverage,
} from './tangramData.ts';

interface TangramGameProps {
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
  figureName?: string;
  piecesCount?: number;
  totalArea?: number;
  smallTriangleArea?: number;
}

type PieceZone = 'TRAY' | 'BOARD';
type PieceFeedbackStatus = 'tray' | 'valid' | 'overlap' | 'outside' | 'placed';

interface LivePieceState {
  pieceType: TangramPieceType;
  zone: PieceZone;
  // When zone === 'BOARD': anchor position in canonical 400x320 board coordinates
  // When zone === 'TRAY': offset from tray center (via CLASSIC_SQUARE_LOCAL_SLOTS)
  x: number;
  y: number;
  rotation: number; // 0..315 step 45
  isFlipped: boolean;
  snappedSlotId: string | null;
}

interface DragSession {
  pieceType: TangramPieceType;
  pointerId: number;
  startClientX: number;
  startClientY: number;
  grabOffsetX: number; // svgPieceAnchorX - pointerSvgX
  grabOffsetY: number; // svgPieceAnchorY - pointerSvgY
  hasMoved: boolean;
}

function buildInitialPiecesState(): Record<TangramPieceType, LivePieceState> {
  const result = {} as Record<TangramPieceType, LivePieceState>;
  for (const traySlot of CLASSIC_SQUARE_LOCAL_SLOTS) {
    result[traySlot.pieceType] = {
      pieceType: traySlot.pieceType,
      zone: 'TRAY',
      x: traySlot.targetX,
      y: traySlot.targetY,
      rotation: traySlot.targetRotation,
      isFlipped: Boolean(traySlot.isFlipped),
      snappedSlotId: null,
    };
  }
  return result;
}

function renderPolygonPoints(points: { x: number; y: number }[]): string {
  return points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

export const TangramGame: React.FC<TangramGameProps> = ({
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

  const [currentLevel, setCurrentLevel] = useState<TangramLevel>(() =>
    buildTangramCampaignStage(levelNumber, clampedStartStage + 1)
  );

  const restoreTangramPieces = useCallback(
    (lvlNum: number, sIdx: number): Record<TangramPieceType, LivePieceState> => {
      const base = buildInitialPiecesState();
      const raw = draftsCacheRef.current[`${lvlNum}:${sIdx}`];
      if (raw && typeof raw === 'object' && raw !== null) {
        const storedPieces = (raw as { pieces?: Record<string, unknown> }).pieces;
        if (storedPieces && typeof storedPieces === 'object') {
          for (const pt of ALL_SEVEN_TANGRAM_PIECES) {
            const cand = storedPieces[pt] as Partial<LivePieceState> | undefined;
            if (
              cand &&
              (cand.zone === 'TRAY' || cand.zone === 'BOARD') &&
              typeof cand.x === 'number' &&
              Number.isFinite(cand.x) &&
              typeof cand.y === 'number' &&
              Number.isFinite(cand.y) &&
              typeof cand.rotation === 'number' &&
              Number.isFinite(cand.rotation)
            ) {
              base[pt] = {
                pieceType: pt,
                zone: cand.zone,
                x: cand.x,
                y: cand.y,
                rotation: cand.rotation,
                isFlipped: Boolean(cand.isFlipped),
                snappedSlotId: typeof cand.snappedSlotId === 'string' ? cand.snappedSlotId : null,
              };
            }
          }
        }
      }
      return base;
    },
    []
  );

  const [pieces, setPieces] = useState<Record<TangramPieceType, LivePieceState>>(() =>
    restoreTangramPieces(levelNumber, clampedStartStage)
  );
  const [paintOrder, setPaintOrder] = useState<TangramPieceType[]>(() => [
    ...ALL_SEVEN_TANGRAM_PIECES,
  ]);
  const [selectedPieceId, setSelectedPieceId] = useState<TangramPieceType | null>(null);
  const [draggingPieceId, setDraggingPieceId] = useState<TangramPieceType | null>(null);
  const [hoverSnapSlot, setHoverSnapSlot] = useState<TargetSlot | null>(null);
  const [hoverTrayReturn, setHoverTrayReturn] = useState<boolean>(false);

  // Modalità ombra is ALWAYS primary default; Modalità guida available in levels <= 7
  const [showGuideSeams, setShowGuideSeams] = useState<boolean>(false);

  const [movesCount, setMovesCount] = useState<number>(0);
  const [totalLevelMoves, setTotalLevelMoves] = useState<number>(0);
  const [isSolved, setIsSolved] = useState<boolean>(false);
  const [levelFinished, setLevelFinished] = useState<boolean>(false);
  const [seconds, setSeconds] = useState<number>(0);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragSessionRef = useRef<DragSession | null>(null);
  const stageContainerRef = useRef<HTMLDivElement | null>(null);

  void HANDCRAFTED_TANGRAM_LEVELS;

  // Responsive SVG layout geometry (Landscape desktop/tablet vs Portrait smartphone)
  useEffect(() => {
    const updateSize = () => {
      const w = stageContainerRef.current?.clientWidth || window.innerWidth;
      setIsCompactViewport(w < 560);
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const layoutGeom = useMemo(() => {
    if (isCompactViewport) {
      // Portrait 420 x 485: Target silhouette above, classic 7-piece square below
      return {
        viewBox: '0 0 420 485',
        vbW: 420,
        vbH: 485,
        trayCenter: { x: 210, y: 404 },
        boardOffset: { x: 10, y: 0 }, // 400x320 maps to [10..410] x [0..320]
        trayBox: { x: 140, y: 334, w: 140, h: 140 },
      };
    }
    // Landscape / Desktop 680 x 350: Classic 7-piece square on left, large composition table on right
    return {
      viewBox: '0 0 680 350',
      vbW: 680,
      vbH: 350,
      trayCenter: { x: 110, y: 175 },
      boardOffset: { x: 260, y: 15 }, // 400x320 maps to [260..660] x [15..335]
      trayBox: { x: 38, y: 103, w: 144, h: 144 },
    };
  }, [isCompactViewport]);

  const loadLevel = useCallback(
    (lvl: TangramLevel, targetLvlNum = levelNumber, targetStageIdx = stageIdx, skipRestore = false) => {
      skipDraftSyncRef.current = true;
      setCurrentLevel(lvl);
      setPieces(
        skipRestore ? buildInitialPiecesState() : restoreTangramPieces(targetLvlNum, targetStageIdx)
      );
      setPaintOrder([...ALL_SEVEN_TANGRAM_PIECES]);
      setSelectedPieceId(null);
      setDraggingPieceId(null);
      setHoverSnapSlot(null);
      setHoverTrayReturn(false);
      setIsSolved(false);
      setShowHint(false);
      setShowGuideSeams(false); // Modalità Ombra always primary on stage start
      setMovesCount(0);
      dragSessionRef.current = null;
    },
    [levelNumber, stageIdx, restoreTangramPieces]
  );

  const handleSelectLevel = (lvlNum: number) => {
    setLevelNumber(lvlNum);
    setStageIdx(0);
    setClearedStages(buildMaskForLevel(lvlNum));
    setLevelFinished(false);
    setTotalLevelMoves(0);
    setSeconds(0);
    loadLevel(buildTangramCampaignStage(lvlNum, 1), lvlNum, 0);
    onLocationChange?.(lvlNum, 0);
  };

  useEffect(() => {
    if (skipDraftSyncRef.current) {
      skipDraftSyncRef.current = false;
      return;
    }
    if (draggingPieceId) return;
    const key = `${levelNumber}:${stageIdx}`;
    const defaults = buildInitialPiecesState();
    const hasBoardOrTransformed = ALL_SEVEN_TANGRAM_PIECES.some((pt) => {
      const p = pieces[pt];
      const d = defaults[pt];
      return (
        p.zone === 'BOARD' ||
        p.rotation !== d.rotation ||
        p.isFlipped !== d.isFlipped ||
        Math.abs(p.x - d.x) > 0.5 ||
        Math.abs(p.y - d.y) > 0.5
      );
    });
    if (isSolved || !hasBoardOrTransformed) {
      delete draftsCacheRef.current[key];
      onStageDraftChange?.(levelNumber, stageIdx, null);
    } else {
      const payload = { pieces };
      draftsCacheRef.current[key] = payload;
      onStageDraftChange?.(levelNumber, stageIdx, payload);
    }
  }, [pieces, draggingPieceId, isSolved, levelNumber, stageIdx, onStageDraftChange]);

  useEffect(() => {
    if (levelFinished) return;
    const interval = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [levelFinished]);

  // Precompute target slot polygons and world centroids (canonical 400x320 board coordinates)
  const targetSlotData = useMemo(() => {
    return currentLevel.targetSlots.map((slot) => {
      const points = getTransformedPiecePoints(
        slot.pieceType,
        slot.targetX,
        slot.targetY,
        slot.targetRotation,
        Boolean(slot.isFlipped)
      );
      const centroid = getPieceWorldCentroid(
        slot.pieceType,
        slot.targetX,
        slot.targetY,
        slot.targetRotation,
        Boolean(slot.isFlipped)
      );
      return {
        slot,
        spec: TANGRAM_PIECES_CATALOG[slot.pieceType],
        points,
        centroid,
      };
    });
  }, [currentLevel]);

  const targetPolygons = useMemo(
    () => targetSlotData.map((d) => d.points),
    [targetSlotData]
  );

  // Geometric evaluation of every piece currently on BOARD (overlap, outside silhouette, valid fit)
  const boardEvaluation = useMemo(() => {
    const boardPieces = ALL_SEVEN_TANGRAM_PIECES.map((pt) => pieces[pt]).filter(
      (p) => p.zone === 'BOARD'
    );

    const piecePolys: Partial<Record<TangramPieceType, { x: number; y: number }[]>> = {};
    const statusMap: Record<TangramPieceType, PieceFeedbackStatus> = {
      TG1: 'tray',
      TG2: 'tray',
      TM: 'tray',
      SQ: 'tray',
      PARA: 'tray',
      TP1: 'tray',
      TP2: 'tray',
    };

    boardPieces.forEach((p) => {
      piecePolys[p.pieceType] = getTransformedPiecePoints(
        p.pieceType,
        p.x,
        p.y,
        p.rotation,
        p.isFlipped
      );
      statusMap[p.pieceType] = 'placed';
    });

    // Check pairwise overlaps among placed pieces (skip actively dragged piece until drop? No, live check helps too, or skip while actively dragging so red flash doesn't distract mid-drag)
    let overlapCount = 0;
    let outsideCount = 0;

    for (let i = 0; i < boardPieces.length; i++) {
      const pA = boardPieces[i];
      if (draggingPieceId === pA.pieceType) continue;
      const polyA = piecePolys[pA.pieceType]!;
      let hasOverlap = false;

      for (let j = 0; j < boardPieces.length; j++) {
        if (i === j) continue;
        const pB = boardPieces[j];
        if (draggingPieceId === pB.pieceType) continue;
        const polyB = piecePolys[pB.pieceType]!;
        if (polygonsOverlap(polyA, polyB, 3.2)) {
          hasOverlap = true;
          break;
        }
      }

      if (hasOverlap) {
        statusMap[pA.pieceType] = 'overlap';
        overlapCount++;
        continue;
      }

      if (pA.snappedSlotId) {
        statusMap[pA.pieceType] = 'valid';
        continue;
      }

      // Check if piece centroid & vertices mostly stay inside target silhouette
      const centroid = getPieceWorldCentroid(
        pA.pieceType,
        pA.x,
        pA.y,
        pA.rotation,
        pA.isFlipped
      );
      const centroidInside = targetPolygons.some((tp) =>
        pointInPolygon(centroid.x, centroid.y, tp)
      );
      const verticesInside = polyA.filter((v) =>
        targetPolygons.some((tp) => {
          const nearVertex = tp.some((tv) => Math.hypot(tv.x - v.x, tv.y - v.y) <= 14);
          return nearVertex || pointInPolygon(v.x, v.y, tp);
        })
      ).length;

      if (!centroidInside || verticesInside < Math.ceil(polyA.length / 2)) {
        statusMap[pA.pieceType] = 'outside';
        outsideCount++;
      }
    }

    // Complete geometric victory verification (only when all 7 are placed & nothing is being dragged)
    let isGeometricallySolved = false;
    if (boardPieces.length === 7 && !draggingPieceId && overlapCount === 0) {
      const allSnappedIds = new Set(
        boardPieces.map((p) => p.snappedSlotId).filter((s): s is string => Boolean(s))
      );
      if (allSnappedIds.size === 7) {
        isGeometricallySolved = true;
      } else {
        const allBoardPolys = ALL_SEVEN_TANGRAM_PIECES.map((pt) => piecePolys[pt]!);
        const coverage = verifySilhouetteGeometryCoverage(allBoardPolys, targetPolygons);
        isGeometricallySolved = coverage.isComplete;
      }
    }

    return {
      placedCount: boardPieces.length,
      statusMap,
      overlapCount,
      outsideCount,
      isGeometricallySolved,
    };
  }, [pieces, draggingPieceId, targetPolygons]);

  // Trigger victory when geometric validation succeeds
  useEffect(() => {
    if (isSolved || levelFinished) return;
    if (boardEvaluation.isGeometricallySolved) {
      soundFx.playVictoryFanfare();
      setIsSolved(true);
      setSelectedPieceId(null);
      setDraggingPieceId(null);
      setHoverSnapSlot(null);
      setClearedStages((prev) => prev.map((v, i) => (i === stageIdx ? true : v)));
      const existingCleared = clearedByLevelRef.current[levelNumber] ?? [];
      if (!existingCleared.includes(stageIdx)) {
        clearedByLevelRef.current[levelNumber] = [...existingCleared, stageIdx].sort((a, b) => a - b);
      }
      onStageSolved?.(levelNumber, stageIdx);
      if (stageIdx === STAGES_PER_LOGIC_LEVEL - 1) {
        setLevelFinished(true);
        const tot = totalLevelMoves + movesCount + 1;
        const stars = tot <= 16 ? 3 : tot <= 28 ? 2 : 1;
        onLevelComplete?.(levelNumber, STAGES_PER_LOGIC_LEVEL, stars);
        onSolveSuccess?.(Math.max(1, tot), seconds);
      }
    }
  }, [
    boardEvaluation.isGeometricallySolved,
    isSolved,
    levelFinished,
    stageIdx,
    totalLevelMoves,
    movesCount,
    levelNumber,
    seconds,
    onLevelComplete,
    onStageSolved,
    onSolveSuccess,
  ]);

  // Convert client pointer position to exact SVG viewBox coordinates
  const clientToSvgCoords = useCallback(
    (clientX: number, clientY: number): { x: number; y: number } | null => {
      const svg = svgRef.current;
      if (!svg) return null;
      const ctm = typeof svg.getScreenCTM === 'function' ? svg.getScreenCTM() : null;
      if (ctm) {
        const pt = svg.createSVGPoint();
        pt.x = clientX;
        pt.y = clientY;
        const transformed = pt.matrixTransform(ctm.inverse());
        if (Number.isFinite(transformed.x) && Number.isFinite(transformed.y)) {
          return { x: transformed.x, y: transformed.y };
        }
      }
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      return {
        x: ((clientX - rect.left) / rect.width) * layoutGeom.vbW,
        y: ((clientY - rect.top) / rect.height) * layoutGeom.vbH,
      };
    },
    [layoutGeom.vbW, layoutGeom.vbH]
  );

  // Find closest open compatible target slot within snap radius (in canonical board coords)
  const findSnapCandidate = useCallback(
    (
      pieceType: TangramPieceType,
      boardX: number,
      boardY: number,
      rotation: number,
      isFlipped: boolean,
      currentPieces: Record<TangramPieceType, LivePieceState>
    ): TargetSlot | null => {
      const spec = TANGRAM_PIECES_CATALOG[pieceType];
      const worldCentroid = getPieceWorldCentroid(pieceType, boardX, boardY, rotation, isFlipped);

      const occupiedSlotIds = new Set(
        ALL_SEVEN_TANGRAM_PIECES.filter((pt) => pt !== pieceType)
          .map((pt) => currentPieces[pt].snappedSlotId)
          .filter((id): id is string => Boolean(id))
      );

      let bestSlot: TargetSlot | null = null;
      let bestDist = Infinity;
      const SNAP_RADIUS = 28; // Touch-friendly snap tolerance around correct position

      for (const entry of targetSlotData) {
        if (occupiedSlotIds.has(entry.slot.slotId)) continue;
        if (entry.spec.shapeClass !== spec.shapeClass) continue;
        if (!isTransformMatchingSlot(spec.shapeClass, rotation, isFlipped, entry.slot)) continue;

        const dCentroid = Math.hypot(
          entry.centroid.x - worldCentroid.x,
          entry.centroid.y - worldCentroid.y
        );
        if (dCentroid <= SNAP_RADIUS && dCentroid < bestDist) {
          bestDist = dCentroid;
          bestSlot = entry.slot;
        }
      }

      return bestSlot;
    },
    [targetSlotData]
  );

  // Rotate or flip the currently selected piece IN PLACE around its visual center of gravity
  const transformSelectedPiece = useCallback(
    (deltaRotDeg: number, toggleFlip = false) => {
      if (!selectedPieceId || isSolved || levelFinished) return;
      soundFx.playClick();

      setPieces((prev) => {
        const piece = prev[selectedPieceId];
        if (!piece) return prev;

        const nextRot = (piece.rotation + deltaRotDeg + 360) % 360;
        const nextFlip = toggleFlip ? !piece.isFlipped : piece.isFlipped;

        if (piece.zone === 'TRAY') {
          // Rotate cleanly inside tray or update orientation in place around tray centroid
          const curCentroid = getPieceWorldCentroid(
            piece.pieceType,
            piece.x,
            piece.y,
            piece.rotation,
            piece.isFlipped
          );
          const nextAnchor = anchorFromWorldCentroid(
            piece.pieceType,
            curCentroid.x,
            curCentroid.y,
            nextRot,
            nextFlip
          );
          return {
            ...prev,
            [selectedPieceId]: {
              ...piece,
              x: nextAnchor.x,
              y: nextAnchor.y,
              rotation: nextRot,
              isFlipped: nextFlip,
              snappedSlotId: null,
            },
          };
        }

        // On BOARD: rotate around visual centroid and re-check magnetic snap!
        const curCentroid = getPieceWorldCentroid(
          piece.pieceType,
          piece.x,
          piece.y,
          piece.rotation,
          piece.isFlipped
        );
        const nextAnchor = anchorFromWorldCentroid(
          piece.pieceType,
          curCentroid.x,
          curCentroid.y,
          nextRot,
          nextFlip
        );

        const snap = findSnapCandidate(
          piece.pieceType,
          nextAnchor.x,
          nextAnchor.y,
          nextRot,
          nextFlip,
          prev
        );

        return {
          ...prev,
          [selectedPieceId]: {
            ...piece,
            x: snap ? snap.targetX : nextAnchor.x,
            y: snap ? snap.targetY : nextAnchor.y,
            rotation: nextRot,
            isFlipped: nextFlip,
            snappedSlotId: snap ? snap.slotId : null,
          },
        };
      });
    },
    [selectedPieceId, isSolved, levelFinished, findSnapCandidate]
  );

  // Also allow right-click directly on ANY piece to rotate it +45° immediately without interrupting play
  const handlePieceContextMenu = (e: React.MouseEvent, pt: TangramPieceType) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSolved || levelFinished) return;
    setSelectedPieceId(pt);
    soundFx.playClick();
    setPieces((prev) => {
      const piece = prev[pt];
      if (!piece) return prev;
      const nextRot = (piece.rotation + 45) % 360;
      const curCentroid = getPieceWorldCentroid(
        piece.pieceType,
        piece.x,
        piece.y,
        piece.rotation,
        piece.isFlipped
      );
      const nextAnchor = anchorFromWorldCentroid(
        piece.pieceType,
        curCentroid.x,
        curCentroid.y,
        nextRot,
        piece.isFlipped
      );
      const snap =
        piece.zone === 'BOARD'
          ? findSnapCandidate(pt, nextAnchor.x, nextAnchor.y, nextRot, piece.isFlipped, prev)
          : null;
      return {
        ...prev,
        [pt]: {
          ...piece,
          x: snap ? snap.targetX : nextAnchor.x,
          y: snap ? snap.targetY : nextAnchor.y,
          rotation: nextRot,
          snappedSlotId: snap ? snap.slotId : null,
        },
      };
    });
  };

  // Return a single piece back into its slot in the Traditional Square
  const returnPieceToTray = useCallback((pt: TangramPieceType) => {
    const traySlot = CLASSIC_SQUARE_LOCAL_SLOTS.find((s) => s.pieceType === pt);
    if (!traySlot) return;
    soundFx.playClick();
    setPieces((prev) => ({
      ...prev,
      [pt]: {
        pieceType: pt,
        zone: 'TRAY',
        x: traySlot.targetX,
        y: traySlot.targetY,
        rotation: traySlot.targetRotation,
        isFlipped: Boolean(traySlot.isFlipped),
        snappedSlotId: null,
      },
    }));
  }, []);

  // Keyboard shortcuts (Escape hierarchical, Q/E/Arrows rotate 45°, R rotate 90°, F flip, Backspace return to square)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showTutorial) {
          setShowTutorial(false);
          e.stopPropagation();
        } else if (selectedPieceId) {
          setSelectedPieceId(null);
          e.stopPropagation();
        }
        return;
      }
      if (!selectedPieceId || isSolved || showTutorial) return;
      if (e.key === 'q' || e.key === 'Q' || e.key === 'ArrowLeft') {
        e.preventDefault();
        transformSelectedPiece(-45, false);
      } else if (e.key === 'e' || e.key === 'E' || e.key === 'ArrowRight') {
        e.preventDefault();
        transformSelectedPiece(45, false);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        transformSelectedPiece(90, false);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        transformSelectedPiece(0, true);
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        returnPieceToTray(selectedPieceId);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [selectedPieceId, isSolved, showTutorial, transformSelectedPiece, returnPieceToTray]);

  // Direct Pointer Events on pieces inside unified SVG
  const handlePiecePointerDown = (e: React.PointerEvent<SVGGElement>, pt: TangramPieceType) => {
    if (isSolved || levelFinished) return;
    if (e.button === 2) return; // Right-click handled by onContextMenu
    e.preventDefault();
    e.stopPropagation();

    const ptrSvg = clientToSvgCoords(e.clientX, e.clientY);
    if (!ptrSvg) return;

    const piece = pieces[pt];
    const svgAnchorX =
      piece.zone === 'TRAY'
        ? layoutGeom.trayCenter.x + piece.x
        : layoutGeom.boardOffset.x + piece.x;
    const svgAnchorY =
      piece.zone === 'TRAY'
        ? layoutGeom.trayCenter.y + piece.y
        : layoutGeom.boardOffset.y + piece.y;

    try {
      svgRef.current?.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore if synthetic event lacks active pointer id
    }

    soundFx.playClick();
    setSelectedPieceId(pt);
    setPaintOrder((prev) => [...prev.filter((id) => id !== pt), pt]);

    dragSessionRef.current = {
      pieceType: pt,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      grabOffsetX: svgAnchorX - ptrSvg.x,
      grabOffsetY: svgAnchorY - ptrSvg.y,
      hasMoved: false,
    };
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const sess = dragSessionRef.current;
    if (!sess || sess.pointerId !== e.pointerId) return;

    const ptrSvg = clientToSvgCoords(e.clientX, e.clientY);
    if (!ptrSvg) return;

    const distClient = Math.hypot(
      e.clientX - sess.startClientX,
      e.clientY - sess.startClientY
    );
    if (!sess.hasMoved && distClient < 5) return;

    if (!sess.hasMoved) {
      sess.hasMoved = true;
      setDraggingPieceId(sess.pieceType);
    }

    const svgAnchorX = Math.max(24, Math.min(layoutGeom.vbW - 24, ptrSvg.x + sess.grabOffsetX));
    const svgAnchorY = Math.max(24, Math.min(layoutGeom.vbH - 24, ptrSvg.y + sess.grabOffsetY));

    const boardX = svgAnchorX - layoutGeom.boardOffset.x;
    const boardY = svgAnchorY - layoutGeom.boardOffset.y;

    // Check if hovered back over the Traditional Square Tray zone
    const overTray =
      ptrSvg.x >= layoutGeom.trayBox.x - 10 &&
      ptrSvg.x <= layoutGeom.trayBox.x + layoutGeom.trayBox.w + 10 &&
      ptrSvg.y >= layoutGeom.trayBox.y - 10 &&
      ptrSvg.y <= layoutGeom.trayBox.y + layoutGeom.trayBox.h + 10;

    setHoverTrayReturn(overTray);

    const curPiece = pieces[sess.pieceType];
    if (!overTray && curPiece) {
      const candidate = findSnapCandidate(
        sess.pieceType,
        boardX,
        boardY,
        curPiece.rotation,
        curPiece.isFlipped,
        pieces
      );
      setHoverSnapSlot(candidate);
    } else {
      setHoverSnapSlot(null);
    }

    setPieces((prev) => ({
      ...prev,
      [sess.pieceType]: {
        ...prev[sess.pieceType],
        zone: 'BOARD',
        x: boardX,
        y: boardY,
        snappedSlotId: null,
      },
    }));
  };

  const finalizeDrag = (e: React.PointerEvent<SVGSVGElement>) => {
    const sess = dragSessionRef.current;
    if (!sess || sess.pointerId !== e.pointerId) return;

    try {
      svgRef.current?.releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignore
    }

    const wasDragged = sess.hasMoved;
    const pt = sess.pieceType;
    dragSessionRef.current = null;
    setDraggingPieceId(null);
    setHoverTrayReturn(false);

    if (!wasDragged) {
      // Pure tap/click selected the piece cleanly
      setHoverSnapSlot(null);
      return;
    }

    const ptrSvg = clientToSvgCoords(e.clientX, e.clientY);
    const overTray =
      ptrSvg !== null &&
      ptrSvg.x >= layoutGeom.trayBox.x - 10 &&
      ptrSvg.x <= layoutGeom.trayBox.x + layoutGeom.trayBox.w + 10 &&
      ptrSvg.y >= layoutGeom.trayBox.y - 10 &&
      ptrSvg.y <= layoutGeom.trayBox.y + layoutGeom.trayBox.h + 10;

    if (overTray) {
      setHoverSnapSlot(null);
      returnPieceToTray(pt);
      return;
    }

    setMovesCount((m) => m + 1);
    setTotalLevelMoves((m) => m + 1);

    setPieces((prev) => {
      const piece = prev[pt];
      if (!piece) return prev;
      const snap = findSnapCandidate(
        pt,
        piece.x,
        piece.y,
        piece.rotation,
        piece.isFlipped,
        prev
      );
      if (snap) {
        soundFx.playCorrectChime();
        return {
          ...prev,
          [pt]: {
            ...piece,
            zone: 'BOARD',
            x: snap.targetX,
            y: snap.targetY,
            snappedSlotId: snap.slotId,
          },
        };
      }
      return prev;
    });
    setHoverSnapSlot(null);
  };

  const handleResetBoard = () => {
    soundFx.playClick();
    setPieces(buildInitialPiecesState());
    setPaintOrder([...ALL_SEVEN_TANGRAM_PIECES]);
    setSelectedPieceId(null);
    setDraggingPieceId(null);
    setHoverSnapSlot(null);
    setHoverTrayReturn(false);
    setMovesCount(0);
  };

  const handleNextStage = () => {
    soundFx.playClick();
    if (stageIdx < STAGES_PER_LOGIC_LEVEL - 1) {
      const nextIdx = stageIdx + 1;
      setStageIdx(nextIdx);
      loadLevel(buildTangramCampaignStage(levelNumber, nextIdx + 1), levelNumber, nextIdx);
      onLocationChange?.(levelNumber, nextIdx);
    } else if (levelNumber < LOGIC_LEVELS_PER_GAME) {
      handleSelectLevel(levelNumber + 1);
    }
  };

  const handleProceduralChallenge = () => {
    soundFx.playClick();
    loadLevel(generateProceduralTangram(), levelNumber, stageIdx, true);
  };

  const selectedPiece = selectedPieceId ? pieces[selectedPieceId] : null;
  const selectedSpec = selectedPieceId ? TANGRAM_PIECES_CATALOG[selectedPieceId] : null;

  return (
    <div className="flex flex-col bg-slate-900 border border-amber-500/30 rounded-2xl p-2.5 sm:p-3.5 text-slate-100 shadow-2xl space-y-2 select-none">
      {/* Shared 10-Level × 8-Stage Bar (Aule Schematon = Territorio 10) */}
      <LogicLevelBar
        gameTitle="Aule Schematon · Tangram"
        territoryIndex={10}
        levelNumber={levelNumber}
        stageIndex={stageIdx}
        stagesClearedMask={clearedStages}
        clearedStagesByLevel={clearedByLevelRef.current}
        seconds={seconds}
        accentTone="amber"
        onSelectLevel={handleSelectLevel}
        onOpenTutorial={() => setShowTutorial(true)}
        onToggleHint={() => setShowHint((v) => !v)}
        onResetStage={handleResetBoard}
        onGenerateRandom={handleProceduralChallenge}
      />

      {/* Figure Identity, Geometric Status & Shadow/Guide Toggle */}
      <div className="text-xs text-slate-300 bg-slate-950/70 border border-slate-800/80 rounded-xl px-3 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
          <span className="text-amber-300 font-bold truncate">{currentLevel.nameItalian}</span>
          <span className="text-[11px] text-slate-400 hidden sm:inline">·</span>
          <span className="text-[11px] text-slate-400 truncate hidden sm:inline">
            {currentLevel.figureMeaningItalian}
          </span>
          <span className="text-[11px] font-mono text-slate-400 tabular-nums">
            · {boardEvaluation.placedCount}/7 Tan
          </span>

          {/* Real-time geometric status feedback */}
          {boardEvaluation.overlapCount > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-300">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
              Sovrapposizione rilevata
            </span>
          )}
          {boardEvaluation.overlapCount === 0 && boardEvaluation.outsideCount > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              Pezzo fuori sagoma
            </span>
          )}
        </div>

        {/* Visual Mode Toggle: Ombra (Main) vs Guida (levels 1..7) */}
        <div className="flex items-center gap-1.5 shrink-0">
          {currentLevel.allowGuideMode ? (
            <div className="flex items-center p-0.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setShowGuideSeams(false);
                }}
                className={`px-2 py-1 rounded-md font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                  !showGuideSeams
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <EyeOff className="w-3 h-3" />
                <span>Ombra</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setShowGuideSeams(true);
                }}
                className={`px-2 py-1 rounded-md font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                  showGuideSeams
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Eye className="w-3 h-3" />
                <span>Guida</span>
              </button>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900 border border-slate-800 text-[11px] font-semibold text-amber-300/90">
              <EyeOff className="w-3 h-3" />
              <span>Modalità Ombra</span>
            </span>
          )}
        </div>
      </div>

      {/* Unified Direct-Manipulation Tangram Board (Traditional Square Tray + Target Silhouette) */}
      <div
        ref={stageContainerRef}
        className="relative flex flex-col items-center justify-center bg-slate-950/95 border border-slate-800 rounded-2xl shadow-inner overflow-hidden p-1.5 sm:p-2"
      >
        <div
          className="absolute inset-0 opacity-12 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle, #f59e0b 1px, transparent 1px), linear-gradient(to right, #334155 1px, transparent 1px), linear-gradient(to bottom, #334155 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <svg
          ref={svgRef}
          data-testid="tangram-board"
          viewBox={layoutGeom.viewBox}
          onPointerDown={(e) => {
            // Pressing empty workspace deselects (pieces stop propagation on pointerDown)
            if (e.target === svgRef.current) setSelectedPieceId(null);
          }}
          onPointerMove={handleSvgPointerMove}
          onPointerUp={finalizeDrag}
          onPointerCancel={finalizeDrag}
          className="relative z-10 w-full max-w-[760px] max-h-[48dvh] sm:max-h-[50dvh] h-auto select-none touch-none"
        >
          {/* Traditional 7-Piece Square Zone */}
          <g>
            <rect
              x={layoutGeom.trayBox.x}
              y={layoutGeom.trayBox.y}
              width={layoutGeom.trayBox.w}
              height={layoutGeom.trayBox.h}
              rx="10"
              fill={hoverTrayReturn ? 'rgba(245, 158, 11, 0.14)' : 'rgba(15, 23, 42, 0.72)'}
              stroke={hoverTrayReturn ? '#fbbf24' : '#334155'}
              strokeWidth={hoverTrayReturn ? '2' : '1.5'}
              strokeDasharray={hoverTrayReturn ? undefined : '4 4'}
            />
            <text
              x={layoutGeom.trayCenter.x}
              y={layoutGeom.trayBox.y - 8}
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-semibold tracking-wide uppercase pointer-events-none"
            >
              Quadrato Iniziale (7 Tan)
            </text>

            {/* Faint outlines of the traditional square home spots when pieces are moved onto board */}
            {CLASSIC_SQUARE_LOCAL_SLOTS.map((ts) => {
              const pts = getTransformedPiecePoints(
                ts.pieceType,
                layoutGeom.trayCenter.x + ts.targetX,
                layoutGeom.trayCenter.y + ts.targetY,
                ts.targetRotation,
                Boolean(ts.isFlipped)
              );
              return (
                <polygon
                  key={`tray_ghost_${ts.pieceType}`}
                  points={renderPolygonPoints(pts)}
                  fill="rgba(30, 41, 59, 0.32)"
                  stroke="#334155"
                  strokeWidth="0.9"
                  strokeDasharray="2 2"
                  className="pointer-events-none"
                />
              );
            })}
          </g>

          {/* Target Silhouette: Pass 1 (Golden Outer Contour Glow) */}
          <g
            transform={`translate(${layoutGeom.boardOffset.x}, ${layoutGeom.boardOffset.y})`}
            className="pointer-events-none"
          >
            {targetSlotData.map(({ slot, points }) => (
              <polygon
                key={`outline_${slot.slotId}`}
                points={renderPolygonPoints(points)}
                fill="#0b1220"
                stroke={isSolved ? '#10b981' : '#f59e0b'}
                strokeOpacity={isSolved ? '0.9' : '0.7'}
                strokeWidth="6"
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* Target Silhouette: Pass 2 (Unified Shadow Fill OR Guide Seams) */}
          <g
            transform={`translate(${layoutGeom.boardOffset.x}, ${layoutGeom.boardOffset.y})`}
            className="pointer-events-none"
          >
            {targetSlotData.map(({ slot, points }) => (
              <polygon
                key={`shadow_${slot.slotId}`}
                points={renderPolygonPoints(points)}
                fill="#0b1220"
                stroke={showGuideSeams ? '#64748b' : '#0b1220'}
                strokeWidth={showGuideSeams ? '1.3' : '1.8'}
                strokeDasharray={showGuideSeams ? '4 3' : undefined}
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* Magnetic Snap Preview Ring when dragging near matching slot */}
          {hoverSnapSlot && draggingPieceId && (
            <g
              transform={`translate(${layoutGeom.boardOffset.x}, ${layoutGeom.boardOffset.y})`}
              className="pointer-events-none"
            >
              <polygon
                points={renderPolygonPoints(
                  getTransformedPiecePoints(
                    hoverSnapSlot.pieceType,
                    hoverSnapSlot.targetX,
                    hoverSnapSlot.targetY,
                    hoverSnapSlot.targetRotation,
                    Boolean(hoverSnapSlot.isFlipped)
                  )
                )}
                fill="rgba(16, 185, 129, 0.18)"
                stroke="#34d399"
                strokeWidth="2"
                strokeDasharray="4 3"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* All 7 Interactive Physical Tan Pieces (ordered by paintOrder so grabbed piece stays on top) */}
          <g>
            {paintOrder.map((pt) => {
              const piece = pieces[pt];
              const spec = TANGRAM_PIECES_CATALOG[pt];
              const isSelected = selectedPieceId === pt;
              const isDragging = draggingPieceId === pt;
              const status = boardEvaluation.statusMap[pt];

              const svgAnchorX =
                piece.zone === 'TRAY'
                  ? layoutGeom.trayCenter.x + piece.x
                  : layoutGeom.boardOffset.x + piece.x;
              const svgAnchorY =
                piece.zone === 'TRAY'
                  ? layoutGeom.trayCenter.y + piece.y
                  : layoutGeom.boardOffset.y + piece.y;

              const worldPoints = getTransformedPiecePoints(
                pt,
                svgAnchorX,
                svgAnchorY,
                piece.rotation,
                piece.isFlipped
              );

              const strokeColor =
                status === 'overlap'
                  ? '#fb7185'
                  : status === 'outside'
                  ? '#fbbf24'
                  : isSelected || isDragging
                  ? '#ffffff'
                  : status === 'valid'
                  ? '#a7f3d0'
                  : spec.borderColor;

              const strokeWidth = isSelected || isDragging ? 2.6 : status === 'overlap' ? 2.4 : 1.5;

              return (
                <g
                  key={pt}
                  data-tangram-piece={pt}
                  role="button"
                  tabIndex={isSolved ? -1 : 0}
                  aria-pressed={isSelected}
                  aria-label={`${spec.nameItalian}, ${piece.rotation}°${piece.isFlipped ? ', specchiato' : ''}${
                    piece.zone === 'TRAY' ? ', nel quadrato iniziale' : ', sulla tavola'
                  }`}
                  onPointerDown={(e) => handlePiecePointerDown(e, pt)}
                  onContextMenu={(e) => handlePieceContextMenu(e, pt)}
                  onKeyDown={(e) => {
                    if (isSolved) return;
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      soundFx.playClick();
                      setSelectedPieceId(pt);
                      setPaintOrder((prev) => [...prev.filter((id) => id !== pt), pt]);
                    }
                  }}
                  style={{
                    cursor: isSolved ? 'default' : isDragging ? 'grabbing' : 'grab',
                    filter: isDragging ? 'drop-shadow(0px 8px 12px rgba(0,0,0,0.65))' : undefined,
                  }}
                  className="outline-none focus-visible:opacity-95"
                >
                  <polygon
                    points={renderPolygonPoints(worldPoints)}
                    fill={spec.color}
                    fillOpacity={status === 'overlap' ? 0.78 : isDragging ? 0.94 : 0.96}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    strokeDasharray={status === 'overlap' || status === 'outside' ? '5 3' : undefined}
                    strokeLinejoin="round"
                  />
                  {/* Subtle visual tick for valid fitted pieces */}
                  {status === 'valid' && !isDragging && (
                    <circle
                      cx={
                        worldPoints.reduce((acc, p) => acc + p.x, 0) / worldPoints.length
                      }
                      cy={
                        worldPoints.reduce((acc, p) => acc + p.y, 0) / worldPoints.length
                      }
                      r="3"
                      fill="#ecfdf5"
                      fillOpacity="0.85"
                      className="pointer-events-none"
                    />
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Bottom Direct Manipulation Toolbar (acts directly on selected piece without re-selecting) */}
        <div className="relative z-10 w-full mt-1.5 pt-1.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 px-1.5">
          <div className="flex items-center gap-2 min-w-0">
            {selectedPiece && selectedSpec ? (
              <>
                <span
                  className="w-3 h-3 rounded-sm shrink-0 border border-white/50"
                  style={{ backgroundColor: selectedSpec.color }}
                />
                <span className="text-xs font-bold text-amber-300 truncate">
                  {selectedSpec.nameItalian}
                </span>
                <span className="text-xs font-mono text-slate-300 tabular-nums shrink-0">
                  {selectedPiece.rotation}°{selectedPiece.isFlipped ? ' · Specchiato' : ''}
                </span>
              </>
            ) : (
              <span className="text-xs text-slate-400">
                Prendi e trascina un pezzo dal quadrato alla sagoma · Tocca o clicca per ruotarlo
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={!selectedPieceId || isSolved}
              onClick={() => transformSelectedPiece(-45, false)}
              className="min-h-[40px] px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-slate-100 border border-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
              title="Ruota 45° a sinistra (Q / Freccia Sinistra)"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              <span>-45°</span>
            </button>
            <button
              type="button"
              disabled={!selectedPieceId || isSolved}
              onClick={() => transformSelectedPiece(45, false)}
              className="min-h-[40px] px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-slate-100 border border-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
              title="Ruota 45° a destra (E / Freccia Destra / Tasto Destro)"
            >
              <RotateCw className="w-3.5 h-3.5 text-amber-400" />
              <span>+45°</span>
            </button>
            <button
              type="button"
              disabled={!selectedPieceId || isSolved}
              onClick={() => transformSelectedPiece(90, false)}
              className="min-h-[40px] px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-slate-100 border border-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
              title="Ruota di 90° (R)"
            >
              <span>+90°</span>
            </button>
            <button
              type="button"
              disabled={!selectedPieceId || isSolved}
              onClick={() => transformSelectedPiece(0, true)}
              className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 border transition-colors cursor-pointer disabled:opacity-35 ${
                selectedPiece?.isFlipped
                  ? 'bg-pink-500/25 border-pink-400 text-pink-200'
                  : selectedPieceId === 'PARA'
                  ? 'bg-pink-950/60 hover:bg-pink-900/70 border-pink-500/50 text-pink-200'
                  : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
              }`}
              title="Ribalta (specchia) il parallelogramma (F)"
            >
              <FlipHorizontal2 className="w-3.5 h-3.5 text-pink-400" />
              <span className="hidden sm:inline">Specchia</span>
            </button>
            {selectedPiece?.zone === 'BOARD' && !isSolved && (
              <button
                type="button"
                onClick={() => {
                  if (selectedPieceId) returnPieceToTray(selectedPieceId);
                }}
                className="min-h-[40px] px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                title="Riporta il pezzo nel quadrato iniziale (Canc)"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Nel Quadrato</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Victory Banner */}
      {isSolved && (
        <div className="p-3 bg-gradient-to-r from-emerald-950/85 via-slate-900 to-amber-950/85 border border-emerald-500/50 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-2.5 shadow-xl">
          <div className="flex items-center gap-2.5 text-left">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>
                  {levelFinished
                    ? `Livello ${levelNumber} Completato!`
                    : `Prova ${stageIdx + 1}/${STAGES_PER_LOGIC_LEVEL} Completata!`}
                </span>
              </h3>
              <p className="text-[11px] text-emerald-300 mt-0.5">
                {currentLevel.ruleExplanationItalian}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {stageIdx < STAGES_PER_LOGIC_LEVEL - 1 ? (
              <button
                type="button"
                onClick={handleNextStage}
                className="min-h-[40px] px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-amber-500 hover:from-emerald-400 hover:to-amber-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
              >
                <span>
                  Prossima Prova ({stageIdx + 2}/{STAGES_PER_LOGIC_LEVEL})
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : levelNumber < LOGIC_LEVELS_PER_GAME ? (
              <button
                type="button"
                onClick={handleNextStage}
                className="min-h-[40px] px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-amber-500 hover:from-emerald-400 hover:to-amber-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
              >
                <span>Livello {levelNumber + 1}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleProceduralChallenge}
                className="min-h-[40px] px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Sfida Casuale</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Hint Card */}
      {showHint && (
        <div className="p-2.5 bg-amber-950/50 border border-amber-600/50 rounded-xl text-xs text-amber-200 flex items-start gap-2.5">
          <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5 flex-1">
            <div className="font-bold text-amber-300">Suggerimento del Saggio:</div>
            <div>{currentLevel.hintItalian}</div>
          </div>
          <button
            type="button"
            aria-label="Chiudi suggerimento"
            onClick={() => setShowHint(false)}
            className="text-amber-400 hover:text-amber-200 p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Theory Modal */}
      {showTutorial && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Geometria e Regole del Tangram"
          className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-slate-950/90"
        >
          <div className="bg-slate-900 border border-amber-500/40 rounded-none sm:rounded-2xl p-5 max-w-md w-full space-y-4 shadow-2xl max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-amber-400 font-bold">
                <BookOpen className="w-5 h-5" />
                <span>Il Tangram Tradizionale (7 Tan)</span>
              </div>
              <button
                type="button"
                aria-label="Chiudi teoria Tangram"
                onClick={() => setShowTutorial(false)}
                className="text-slate-400 hover:text-slate-200 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <p>
                Prendi direttamente i <strong>7 pezzi</strong> dal quadrato iniziale e trascinali nella sagoma senza sovrapporli. Puoi spostarli liberamente, ruotarli di <strong>45° / 90°</strong> (anche con tasto destro o Q/E/R) e <strong>specchiare</strong> il Parallelogramma (tasto F).
              </p>
              <ul className="space-y-1.5 pl-4 list-disc text-slate-200">
                <li><strong className="text-rose-400">2 Triangoli Grandi:</strong> 1/4 dell&apos;area ciascuno.</li>
                <li><strong className="text-emerald-400">1 Triangolo Medio:</strong> 1/8 dell&apos;area.</li>
                <li><strong className="text-cyan-400">1 Quadrato:</strong> 1/8 dell&apos;area.</li>
                <li><strong className="text-pink-400">1 Parallelogramma:</strong> 1/8 dell&apos;area — ribaltabile!</li>
                <li><strong className="text-amber-400">2 Triangoli Piccoli:</strong> 1/16 dell&apos;area ciascuno.</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => setShowTutorial(false)}
              className="w-full min-h-[44px] py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
            >
              Torna alla Tavola
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
