import { PRNG } from '../../core/prng.ts';
import { LOGIC_LEVELS_PER_GAME, STAGES_PER_LOGIC_LEVEL } from '../../games/campaignTypes.ts';

export type TangramPieceType = 'TG1' | 'TG2' | 'TM' | 'SQ' | 'PARA' | 'TP1' | 'TP2';
export type TangramShapeClass = 'LARGE_TRI' | 'MEDIUM_TRI' | 'SQUARE' | 'PARALLELOGRAM' | 'SMALL_TRI';

export interface TangramPieceSpec {
  id: TangramPieceType;
  shapeClass: TangramShapeClass;
  nameItalian: string;
  shortLabel: string;
  fractionText: string;
  unitArea: number; // 1 unit = 1 small triangle (total 7-piece set = 16 units)
  color: string;
  borderColor: string;
  glowColor: string;
  // Canonical polygon vertices centered around local (0, 0) using exact Euclidean Tangram unit U
  points: { x: number; y: number }[];
}

// Base Tangram lattice unit U = 32px -> D = U * sqrt(2) ≈ 45.2548px
// Classic 7-piece Tangram square side = 4U = 128px, fits cleanly inside 400 x 320 board.
export const TANGRAM_U = 32;
export const TANGRAM_D = TANGRAM_U * Math.SQRT2;

const U = TANGRAM_U;
const D = TANGRAM_D;

export const ALL_SEVEN_TANGRAM_PIECES: TangramPieceType[] = [
  'TG1',
  'TG2',
  'TM',
  'SQ',
  'PARA',
  'TP1',
  'TP2',
];

export const TANGRAM_PIECES_CATALOG: Record<TangramPieceType, TangramPieceSpec> = {
  TG1: {
    id: 'TG1',
    shapeClass: 'LARGE_TRI',
    nameItalian: 'Triangolo Grande (Rubino)',
    shortLabel: 'T. Grande 1',
    fractionText: '1/4 (25% · 4 unità)',
    unitArea: 4,
    color: '#e11d48',
    borderColor: '#fda4af',
    glowColor: 'rgba(225, 29, 72, 0.45)',
    // Hypotenuse 4U on y=0, right-angle apex at (0, -2U)
    points: [
      { x: -2 * U, y: 0 },
      { x: 2 * U, y: 0 },
      { x: 0, y: -2 * U },
    ],
  },
  TG2: {
    id: 'TG2',
    shapeClass: 'LARGE_TRI',
    nameItalian: 'Triangolo Grande (Cobalto)',
    shortLabel: 'T. Grande 2',
    fractionText: '1/4 (25% · 4 unità)',
    unitArea: 4,
    color: '#2563eb',
    borderColor: '#93c5fd',
    glowColor: 'rgba(37, 99, 235, 0.45)',
    points: [
      { x: -2 * U, y: 0 },
      { x: 2 * U, y: 0 },
      { x: 0, y: -2 * U },
    ],
  },
  TM: {
    id: 'TM',
    shapeClass: 'MEDIUM_TRI',
    nameItalian: 'Triangolo Medio (Smeraldo)',
    shortLabel: 'T. Medio',
    fractionText: '1/8 (12.5% · 2 unità)',
    unitArea: 2,
    color: '#10b981',
    borderColor: '#6ee7b7',
    glowColor: 'rgba(16, 185, 129, 0.45)',
    // Hypotenuse 2D on y=0, right-angle apex at (0, -D)
    points: [
      { x: -D, y: 0 },
      { x: D, y: 0 },
      { x: 0, y: -D },
    ],
  },
  SQ: {
    id: 'SQ',
    shapeClass: 'SQUARE',
    nameItalian: 'Quadrato (Turchese)',
    shortLabel: 'Quadrato',
    fractionText: '1/8 (12.5% · 2 unità)',
    unitArea: 2,
    color: '#06b6d4',
    borderColor: '#67e8f9',
    glowColor: 'rgba(6, 182, 212, 0.45)',
    // Side D, diagonal 2U
    points: [
      { x: -D / 2, y: -D / 2 },
      { x: D / 2, y: -D / 2 },
      { x: D / 2, y: D / 2 },
      { x: -D / 2, y: D / 2 },
    ],
  },
  PARA: {
    id: 'PARA',
    shapeClass: 'PARALLELOGRAM',
    nameItalian: 'Parallelogramma (Ametista)',
    shortLabel: 'Parallelogramma',
    fractionText: '1/8 (12.5% · 2 unità)',
    unitArea: 2,
    color: '#d946ef',
    borderColor: '#f0abfc',
    glowColor: 'rgba(217, 70, 239, 0.45)',
    // Horizontal base 2U, height U, 45° slanted edge D
    points: [
      { x: -1.5 * U, y: 0.5 * U },
      { x: 0.5 * U, y: 0.5 * U },
      { x: 1.5 * U, y: -0.5 * U },
      { x: -0.5 * U, y: -0.5 * U },
    ],
  },
  TP1: {
    id: 'TP1',
    shapeClass: 'SMALL_TRI',
    nameItalian: 'Triangolo Piccolo (Ambra)',
    shortLabel: 'T. Piccolo 1',
    fractionText: '1/16 (6.25% · 1 unità)',
    unitArea: 1,
    color: '#f59e0b',
    borderColor: '#fde68a',
    glowColor: 'rgba(245, 158, 11, 0.45)',
    // Hypotenuse 2U on y=0, right-angle apex at (0, -U)
    points: [
      { x: -U, y: 0 },
      { x: U, y: 0 },
      { x: 0, y: -U },
    ],
  },
  TP2: {
    id: 'TP2',
    shapeClass: 'SMALL_TRI',
    nameItalian: 'Triangolo Piccolo (Viola)',
    shortLabel: 'T. Piccolo 2',
    fractionText: '1/16 (6.25% · 1 unità)',
    unitArea: 1,
    color: '#8b5cf6',
    borderColor: '#c4b5fd',
    glowColor: 'rgba(139, 92, 246, 0.45)',
    points: [
      { x: -U, y: 0 },
      { x: U, y: 0 },
      { x: 0, y: -U },
    ],
  },
};

export interface TargetSlot {
  slotId: string;
  pieceType: TangramPieceType;
  targetX: number; // Anchor X in canonical 400x320 board coordinates
  targetY: number; // Anchor Y in canonical 400x320 board coordinates
  targetRotation: number; // Multiple of 45° (0..315)
  isFlipped?: boolean;
}

export interface TangramLevel {
  id: string;
  nameItalian: string;
  figureMeaningItalian: string;
  loreItalian: string;
  difficulty: 'Facile' | 'Medio' | 'Difficile';
  requiredPieceTypes: TangramPieceType[];
  targetSlots: TargetSlot[];
  ruleExplanationItalian: string;
  hintItalian: string;
  totalAreaUnits: number;
  allowGuideMode: boolean;
}

// Helper to build slots on an exact lattice (unit = U or D) anchored around (200, 160)
function uSlot(
  slotId: string,
  pieceType: TangramPieceType,
  gx: number,
  gy: number,
  targetRotation: number,
  isFlipped = false
): TargetSlot {
  return {
    slotId,
    pieceType,
    targetX: Number((200 + gx * U).toFixed(2)),
    targetY: Number((160 + gy * U).toFixed(2)),
    targetRotation,
    isFlipped,
  };
}

function dSlot(
  slotId: string,
  pieceType: TangramPieceType,
  gx: number,
  gy: number,
  targetRotation: number,
  isFlipped = false
): TargetSlot {
  return {
    slotId,
    pieceType,
    targetX: Number((200 + gx * D).toFixed(2)),
    targetY: Number((160 + gy * D).toFixed(2)),
    targetRotation,
    isFlipped,
  };
}

export function getTransformedPiecePoints(
  pieceType: TangramPieceType,
  x: number,
  y: number,
  rotationDeg: number,
  isFlipped = false
): { x: number; y: number }[] {
  const spec = TANGRAM_PIECES_CATALOG[pieceType];
  const rad = (rotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const sx = isFlipped ? -1 : 1;

  return spec.points.map((pt) => {
    const px = pt.x * sx;
    const py = pt.y;
    return {
      x: x + px * cos - py * sin,
      y: y + px * sin + py * cos,
    };
  });
}

export function getPieceWorldCentroid(
  pieceType: TangramPieceType,
  x: number,
  y: number,
  rotationDeg: number,
  isFlipped = false
): { x: number; y: number } {
  const pts = getTransformedPiecePoints(pieceType, x, y, rotationDeg, isFlipped);
  const n = pts.length || 1;
  return {
    x: pts.reduce((acc, p) => acc + p.x, 0) / n,
    y: pts.reduce((acc, p) => acc + p.y, 0) / n,
  };
}

/**
 * Given a desired world centroid (cx, cy) and orientation, returns the canonical piece anchor (x, y)
 * so rotating/flipping a piece keeps it spinning cleanly around its visual center of gravity.
 */
export function anchorFromWorldCentroid(
  pieceType: TangramPieceType,
  cx: number,
  cy: number,
  rotationDeg: number,
  isFlipped = false
): { x: number; y: number } {
  const zeroCentroid = getPieceWorldCentroid(pieceType, 0, 0, rotationDeg, isFlipped);
  return {
    x: cx - zeroCentroid.x,
    y: cy - zeroCentroid.y,
  };
}

export function recenterSlots(slots: TargetSlot[], centerX = 200, centerY = 160): TargetSlot[] {
  const allPts = slots.flatMap((s) =>
    getTransformedPiecePoints(s.pieceType, s.targetX, s.targetY, s.targetRotation, Boolean(s.isFlipped))
  );
  if (allPts.length === 0) return slots;
  const minX = Math.min(...allPts.map((p) => p.x));
  const maxX = Math.max(...allPts.map((p) => p.x));
  const minY = Math.min(...allPts.map((p) => p.y));
  const maxY = Math.max(...allPts.map((p) => p.y));
  const shiftX = centerX - (minX + maxX) / 2;
  const shiftY = centerY - (minY + maxY) / 2;
  return slots.map((s) => ({
    ...s,
    targetX: Number((s.targetX + shiftX).toFixed(2)),
    targetY: Number((s.targetY + shiftY).toFixed(2)),
  }));
}

/**
 * Canonical 7-piece classic Tangram Square centered at (0, 0) (spans [-2U..2U] x [-2U..2U]).
 * Used to draw the unmistakable traditional 7-piece Tangram square in the Piece Zone.
 */
export const CLASSIC_SQUARE_LOCAL_SLOTS: TargetSlot[] = [
  { slotId: 'tray_TG1', pieceType: 'TG1', targetX: 0, targetY: -2 * U, targetRotation: 180, isFlipped: false },
  { slotId: 'tray_TG2', pieceType: 'TG2', targetX: -2 * U, targetY: 0, targetRotation: 90, isFlipped: false },
  { slotId: 'tray_TP1', pieceType: 'TP1', targetX: 2 * U, targetY: -1 * U, targetRotation: 270, isFlipped: false },
  { slotId: 'tray_SQ', pieceType: 'SQ', targetX: 1 * U, targetY: 0, targetRotation: 45, isFlipped: false },
  { slotId: 'tray_TP2', pieceType: 'TP2', targetX: 0, targetY: 1 * U, targetRotation: 0, isFlipped: false },
  { slotId: 'tray_PARA', pieceType: 'PARA', targetX: -0.5 * U, targetY: 1.5 * U, targetRotation: 0, isFlipped: false },
  { slotId: 'tray_TM', pieceType: 'TM', targetX: 1 * U, targetY: 1 * U, targetRotation: 135, isFlipped: false },
];

// ---- Exact Euclidean Geometric Helpers (SAT Overlap & Point Containment) ----

function polygonTriangles(pts: { x: number; y: number }[]): { x: number; y: number }[][] {
  if (pts.length <= 3) return [pts];
  return [
    [pts[0], pts[1], pts[2]],
    [pts[0], pts[2], pts[3]],
  ];
}

function trianglesOverlapSAT(
  t1: { x: number; y: number }[],
  t2: { x: number; y: number }[],
  edgeTolerancePx = 2.0
): boolean {
  const axes: { x: number; y: number }[] = [];
  for (const t of [t1, t2]) {
    for (let i = 0; i < t.length; i++) {
      const a = t[i];
      const b = t[(i + 1) % t.length];
      const nx = -(b.y - a.y);
      const ny = b.x - a.x;
      const len = Math.hypot(nx, ny);
      if (len > 1e-6) axes.push({ x: nx / len, y: ny / len });
    }
  }
  for (const ax of axes) {
    let min1 = Infinity;
    let max1 = -Infinity;
    let min2 = Infinity;
    let max2 = -Infinity;
    for (const p of t1) {
      const v = p.x * ax.x + p.y * ax.y;
      if (v < min1) min1 = v;
      if (v > max1) max1 = v;
    }
    for (const p of t2) {
      const v = p.x * ax.x + p.y * ax.y;
      if (v < min2) min2 = v;
      if (v > max2) max2 = v;
    }
    if (max1 <= min2 + edgeTolerancePx || max2 <= min1 + edgeTolerancePx) {
      return false;
    }
  }
  return true;
}

export function polygonsOverlap(
  polyA: { x: number; y: number }[],
  polyB: { x: number; y: number }[],
  edgeTolerancePx = 2.0
): boolean {
  for (const t1 of polygonTriangles(polyA)) {
    for (const t2 of polygonTriangles(polyB)) {
      if (trianglesOverlapSAT(t1, t2, edgeTolerancePx)) return true;
    }
  }
  return false;
}

export function pointInPolygon(px: number, py: number, poly: { x: number; y: number }[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function isTransformMatchingSlot(
  shapeClass: TangramShapeClass,
  rotDeg: number,
  isFlipped: boolean,
  slot: TargetSlot,
  angleTolDeg = 6
): boolean {
  const r1 = ((rotDeg % 360) + 360) % 360;
  const r2 = ((slot.targetRotation % 360) + 360) % 360;
  const modDiff = (a: number, b: number, mod: number) => {
    const d = Math.abs((a % mod) - (b % mod));
    return Math.min(d, mod - d) < angleTolDeg;
  };

  if (shapeClass === 'SQUARE') {
    return modDiff(r1, r2, 90);
  }
  if (shapeClass === 'PARALLELOGRAM') {
    return Boolean(isFlipped) === Boolean(slot.isFlipped) && modDiff(r1, r2, 180);
  }
  return modDiff(r1, r2, 360);
}

/**
 * Checks whether 7 non-overlapping placed polygons geometrically match the target silhouette union
 * (covers all silhouette interior area without spilling outside — supporting symmetric/equivalent cuts too!).
 */
export function verifySilhouetteGeometryCoverage(
  placedPolygons: { x: number; y: number }[][],
  targetPolygons: { x: number; y: number }[][]
): { coverageRatio: number; insideRatio: number; hasOverlap: boolean; isComplete: boolean } {
  if (placedPolygons.length !== 7 || targetPolygons.length !== 7) {
    return { coverageRatio: 0, insideRatio: 0, hasOverlap: false, isComplete: false };
  }

  let hasOverlap = false;
  for (let i = 0; i < placedPolygons.length && !hasOverlap; i++) {
    for (let j = i + 1; j < placedPolygons.length; j++) {
      if (polygonsOverlap(placedPolygons[i], placedPolygons[j], 3.2)) {
        hasOverlap = true;
        break;
      }
    }
  }

  const allTargetPts = targetPolygons.flat();
  const minX = Math.min(...allTargetPts.map((p) => p.x));
  const maxX = Math.max(...allTargetPts.map((p) => p.x));
  const minY = Math.min(...allTargetPts.map((p) => p.y));
  const maxY = Math.max(...allTargetPts.map((p) => p.y));

  const step = 7;
  let targetSamples = 0;
  let coveredSamples = 0;
  for (let y = minY + 3.5; y <= maxY - 3.5; y += step) {
    for (let x = minX + 3.5; x <= maxX - 3.5; x += step) {
      const inTarget = targetPolygons.some((poly) => pointInPolygon(x, y, poly));
      if (!inTarget) continue;
      targetSamples++;
      if (placedPolygons.some((poly) => pointInPolygon(x, y, poly))) {
        coveredSamples++;
      }
    }
  }

  let placedSamples = 0;
  let placedInsideSamples = 0;
  const allPlacedPts = placedPolygons.flat();
  const pMinX = Math.min(...allPlacedPts.map((p) => p.x));
  const pMaxX = Math.max(...allPlacedPts.map((p) => p.x));
  const pMinY = Math.min(...allPlacedPts.map((p) => p.y));
  const pMaxY = Math.max(...allPlacedPts.map((p) => p.y));
  for (let y = pMinY + 3.5; y <= pMaxY - 3.5; y += step) {
    for (let x = pMinX + 3.5; x <= pMaxX - 3.5; x += step) {
      if (!placedPolygons.some((poly) => pointInPolygon(x, y, poly))) continue;
      placedSamples++;
      if (targetPolygons.some((poly) => pointInPolygon(x, y, poly))) {
        placedInsideSamples++;
      }
    }
  }

  const coverageRatio = targetSamples > 0 ? coveredSamples / targetSamples : 0;
  const insideRatio = placedSamples > 0 ? placedInsideSamples / placedSamples : 0;
  const isComplete = !hasOverlap && coverageRatio >= 0.96 && insideRatio >= 0.96;
  return { coverageRatio, insideRatio, hasOverlap, isComplete };
}

// ---- 17 Classic Verified 7-Piece Tangram Silhouettes (0 overlaps, connected, all 7 Tan) ----

const RAW_TANGRAM_FIGURES: TangramLevel[] = [
  // 1. Quadrato Classico (4U x 4U)
  {
    id: 'tangram_1_quadrato_classico',
    nameItalian: 'Il Quadrato Classico dei 7 Tan',
    figureMeaningItalian: 'Il quadrato perfetto originario del Tangram',
    loreItalian:
      'Ricostruisci l\'armonia fondamentale di Sommaterra: tutti e sette i Tan uniti nel quadrato perfetto da cui nasce ogni figura.',
    difficulty: 'Facile',
    requiredPieceTypes: [...ALL_SEVEN_TANGRAM_PIECES],
    totalAreaUnits: 16,
    allowGuideMode: true,
    targetSlots: recenterSlots([
      uSlot('s1', 'TG1', 0, -2, 180),
      uSlot('s2', 'TG2', -2, 0, 90),
      uSlot('s3', 'TP1', 2, -1, 270),
      uSlot('s4', 'SQ', 1, 0, 45),
      uSlot('s5', 'TP2', 0, 1, 0),
      uSlot('s6', 'PARA', -0.5, 1.5, 0),
      uSlot('s7', 'TM', 1, 1, 135),
    ]),
    ruleExplanationItalian:
      'I due triangoli grandi occupano esattamente metà del quadrato; gli altri 5 pezzi completano la seconda metà (16 unità totali).',
    hintItalian:
      'Inizia dai due Triangoli Grandi in alto e a sinistra per chiudere due lati del quadrato, poi incastra il Quadrato a 45° al centro-destra.',
  },

  // 2. La Casa nel Bosco
  {
    id: 'tangram_2_casa',
    nameItalian: 'La Casa nel Bosco',
    figureMeaningItalian: 'Casa con tetto spiovente, comignolo e pareti solide',
    loreItalian:
      'Una dimora accogliente dal grande tetto spiovente e dal camino sul tetto: combina tutti i 7 pezzi senza lasciare vuoti.',
    difficulty: 'Facile',
    requiredPieceTypes: [...ALL_SEVEN_TANGRAM_PIECES],
    totalAreaUnits: 16,
    allowGuideMode: true,
    targetSlots: recenterSlots([
      dSlot('s1', 'TG1', 0, 1, 135),
      dSlot('s2', 'TG2', 0, 1, 315),
      dSlot('s3', 'TM', 1, 0, 0),
      dSlot('s4', 'SQ', -0.5, -0.5, 0),
      dSlot('s5', 'PARA', 0, -1.5, 135, true),
      dSlot('s6', 'TP1', -1.5, -0.5, 135),
      dSlot('s7', 'TP2', 0.5, -0.5, 315),
    ]),
    ruleExplanationItalian:
      'I due triangoli grandi formano le pareti quadrate (8 unità), mentre il resto costruisce la copertura spiovente e il comignolo.',
    hintItalian:
      'Affianca i due Triangoli Grandi (135° e 315°) nella base quadrata, poi appoggia il Quadrato dritto e il Parallelogramma ribaltato sul tetto.',
  },

  // 3. La Barca a Vela
  {
    id: 'tangram_3_barca',
    nameItalian: 'La Barca a Vela sull\'Egeo',
    figureMeaningItalian: 'Barca a vela con scafo trapezoidale e doppia vela',
    loreItalian:
      'Un agile veliero solca il mare di Chora: assembla lo scafo completo in basso e issa le due grandi vele triangolari.',
    difficulty: 'Facile',
    requiredPieceTypes: [...ALL_SEVEN_TANGRAM_PIECES],
    totalAreaUnits: 16,
    allowGuideMode: true,
    targetSlots: recenterSlots([
      dSlot('s1', 'TG1', -1, -1, 135),
      dSlot('s2', 'TG2', 1, -1, 225),
      dSlot('s3', 'TP1', -2, 0.5, 45),
      dSlot('s4', 'SQ', -1, 0.5, 0),
      dSlot('s5', 'TP2', 0, 0.5, 225),
      dSlot('s6', 'TM', 0.5, 0, 180),
      dSlot('s7', 'PARA', 1.5, 0.5, 135, true),
    ]),
    ruleExplanationItalian:
      'I cinque pezzi minori compongono lo scafo compatto lungo la linea di galleggiamento; i due triangoli grandi formano le vele.',
    hintItalian:
      'Posiziona le due grandi vele simmetriche (135° e 225°) in alto, poi chiudi lo scafo con il Parallelogramma ribaltato (135°) a prua.',
  },

  // 4. La Candela Accesa
  {
    id: 'tangram_4_candela',
    nameItalian: 'La Candela di Olimpia',
    figureMeaningItalian: 'Candeliere con piedistallo, stelo e fiamma guizzante',
    loreItalian:
      'La fiamma della conoscenza arde su un candeliere dal solido piedistallo: equilibrio perfetto tra base e slancio verticale.',
    difficulty: 'Facile',
    requiredPieceTypes: [...ALL_SEVEN_TANGRAM_PIECES],
    totalAreaUnits: 16,
    allowGuideMode: true,
    targetSlots: recenterSlots([
      dSlot('s1', 'TG1', -1, 2, 135),
      dSlot('s2', 'TG2', 1, 2, 225),
      dSlot('s3', 'TM', 0, 0, 180),
      dSlot('s4', 'SQ', 0, -0.5, 0),
      dSlot('s5', 'TP1', 0, -1.5, 135),
      dSlot('s6', 'TP2', 0, -1.5, 315),
      dSlot('s7', 'PARA', -0.5, -2.5, 45, false),
    ]),
    ruleExplanationItalian:
      'I due triangoli grandi formano la base del candelabro; il Triangolo Medio regge lo stelo fino alla fiamma inclinata.',
    hintItalian:
      'Affianca TG1 (135°) e TG2 (225°) come piedistallo; unisci i due triangoli piccoli sopra il Quadrato (0°) e incorona con il Parallelogramma.',
  },

  // 5. L'Albero / Pino Sacro
  {
    id: 'tangram_5_albero',
    nameItalian: 'Il Pino Sacro del Santuario',
    figureMeaningItalian: 'Albero con doppia chioma triangolare, tronco e radici',
    loreItalian:
      'Un grande pino sempreverde dalle chiome simmetriche e dalle radici profonde affondate nel terreno.',
    difficulty: 'Medio',
    requiredPieceTypes: [...ALL_SEVEN_TANGRAM_PIECES],
    totalAreaUnits: 16,
    allowGuideMode: true,
    targetSlots: recenterSlots([
      dSlot('s1', 'TM', 0, -1, 0),
      dSlot('s2', 'TG1', -1, 0, 135),
      dSlot('s3', 'TG2', 1, 0, 225),
      dSlot('s4', 'SQ', 0, 1.5, 0),
      dSlot('s5', 'TP1', -1, 1.5, 135),
      dSlot('s6', 'TP2', 1, 1.5, 225),
      dSlot('s7', 'PARA', 0, 2.5, 45, false),
    ]),
    ruleExplanationItalian:
      'Triangolo Medio in vetta e coppia di Triangoli Grandi come chioma centrale; Quadrato e triangoli piccoli formano il tronco.',
    hintItalian:
      'Costruisci la chioma con il Triangolo Medio a 0° in cima e i due Triangoli Grandi sotto; il Quadrato (0°) al centro fa da tronco.',
  },

  // 6. Il Ponte ad Arco
  {
    id: 'tangram_6_ponte',
    nameItalian: 'Il Ponte sull\'Alfeo',
    figureMeaningItalian: 'Ponte ad arco con piloni inclinati, campata e rampe',
    loreItalian:
      'Collega le due rive del fiume con un ponte geometrico perfettamente equilibrato sui suoi grandi piloni.',
    difficulty: 'Medio',
    requiredPieceTypes: [...ALL_SEVEN_TANGRAM_PIECES],
    totalAreaUnits: 16,
    allowGuideMode: true,
    targetSlots: recenterSlots([
      dSlot('s1', 'TG1', -1, 0, 315),
      dSlot('s2', 'TG2', 1, 0, 45),
      dSlot('s3', 'SQ', -0.5, -1.5, 0),
      dSlot('s4', 'TP1', 0.5, -1.5, 45),
      dSlot('s5', 'TP2', 0.5, -1.5, 225),
      dSlot('s6', 'PARA', -2, -1.5, 135, true),
      dSlot('s7', 'TM', 2, -1, 0),
    ]),
    ruleExplanationItalian:
      'I due grandi piloni (315° e 45°) lasciano vuoto l\'arco centrale sotto la carreggiata composta da Quadrato e triangoli.',
    hintItalian:
      'Poni TG1 (315°) a sinistra e TG2 (45°) a destra per creare l\'arcata centrale; usa il Parallelogramma ribaltato (135°) come rampa sinistra.',
  },

  // 7. Il Grande Pesce
  {
    id: 'tangram_7_pesce',
    nameItalian: 'Il Grande Pesce dell\'Oceano',
    figureMeaningItalian: 'Pesce con muso affusolato, pinna dorsale e coda',
    loreItalian:
      'Un veloce abitatore degli abissi fende l\'acqua verso sinistra con pinna dorsale e ampia pinna caudale.',
    difficulty: 'Medio',
    requiredPieceTypes: [...ALL_SEVEN_TANGRAM_PIECES],
    totalAreaUnits: 16,
    allowGuideMode: true,
    targetSlots: recenterSlots([
      dSlot('s1', 'TG1', -1, -1, 135),
      dSlot('s2', 'TG2', -1, 1, 45),
      dSlot('s3', 'PARA', -1, -1.5, 135, true),
      dSlot('s4', 'SQ', 0.5, 0, 0),
      dSlot('s5', 'TP1', 0.5, -1, 225),
      dSlot('s6', 'TP2', 0.5, 1, 315),
      dSlot('s7', 'TM', 2, 0, 270),
    ]),
    ruleExplanationItalian:
      'I due triangoli grandi si uniscono a punta per il muso; il Parallelogramma specchiato forma la pinna superiore e il Triangolo Medio la coda.',
    hintItalian:
      'Forma il muso a sinistra con TG1 (135°) sopra e TG2 (45°) sotto; il Parallelogramma va specchiato per la pinna dorsale.',
  },

  // 8. Il Gatto Guardiano
  {
    id: 'tangram_8_gatto',
    nameItalian: 'Il Gatto Guardiano',
    figureMeaningItalian: 'Gatto seduto con orecchie, testa, corpo e coda alzata',
    loreItalian:
      'La celebre sagoma del gatto seduto sulle soglie dell\'Acropoli con lo sguardo attento e la coda eretta.',
    difficulty: 'Medio',
    requiredPieceTypes: [...ALL_SEVEN_TANGRAM_PIECES],
    totalAreaUnits: 16,
    allowGuideMode: true,
    targetSlots: recenterSlots([
      uSlot('s1', 'TP1', -2, -3, 90),
      uSlot('s2', 'TP2', 0, -3, 270),
      uSlot('s3', 'SQ', -1, -2, 45),
      uSlot('s4', 'TG2', -1, 1, 90),
      uSlot('s5', 'TG1', 1, 3, 0),
      uSlot('s6', 'TM', 2, 2, 45),
      uSlot('s7', 'PARA', 3.5, 1.5, 90, true),
    ]),
    ruleExplanationItalian:
      'Testa romboidale e due orecchie triangolari poggiano sul busto; il Parallelogramma ribaltato (90°) disegna la coda slanciata.',
    hintItalian:
      'In alto a sinistra poni il Quadrato (45°) tra le orecchie (90° e 270°); ricorda di specchiare il Parallelogramma per la coda a destra.',
  },

  // 9. Il Cigno di Delo
  {
    id: 'tangram_9_cigno',
    nameItalian: 'Il Cigno di Delo',
    figureMeaningItalian: 'Cigno con becco, testa, lungo collo ricurvo e ali',
    loreItalian:
      'Il sacro cigno di Apollo scivola leggiadro sulle acque calme con il lungo collo e le candide ali spiegate.',
    difficulty: 'Medio',
    requiredPieceTypes: [...ALL_SEVEN_TANGRAM_PIECES],
    totalAreaUnits: 16,
    allowGuideMode: true,
    targetSlots: recenterSlots([
      dSlot('s1', 'TP1', -2.5, -2, 135),
      dSlot('s2', 'SQ', -1.5, -2, 0),
      dSlot('s3', 'PARA', -1, -0.5, 45, true),
      dSlot('s4', 'TG1', 0.5, 1.5, 225),
      dSlot('s5', 'TP2', 1, 1, 315),
      dSlot('s6', 'TM', 1.5, 1.5, 270),
      dSlot('s7', 'TG2', 2.5, 1.5, 225),
    ]),
    ruleExplanationItalian:
      'Becco triangolare, testa quadrata e collo slanciato (Parallelogramma specchiato) si raccordano al corpo e all\'ala posteriore.',
    hintItalian:
      'Inizia in alto a sinistra con becco (135°) e testa quadrata (0°), poi specchia il Parallelogramma a 45° per il lungo collo.',
  },

  // 10. Il Coniglio Curioso
  {
    id: 'tangram_10_coniglio',
    nameItalian: 'Il Coniglio Curioso',
    figureMeaningItalian: 'Coniglio seduto con lunghe orecchie, zampe e codino',
    loreItalian:
      'Un agile coniglio drizza le orecchie nella radura, pronto a spiccare un balzo tra i cespugli.',
    difficulty: 'Difficile',
    requiredPieceTypes: [...ALL_SEVEN_TANGRAM_PIECES],
    totalAreaUnits: 16,
    allowGuideMode: true,
    targetSlots: recenterSlots([
      dSlot('s1', 'TG1', 0.5, 0, 135),
      dSlot('s2', 'TG2', 0.5, 0, 315),
      dSlot('s3', 'TM', -1.5, 1, 0),
      dSlot('s4', 'SQ', -0.5, -1.5, 0),
      dSlot('s5', 'PARA', 0, -2.5, 135, true),
      dSlot('s6', 'TP1', -0.5, -2.5, 315),
      dSlot('s7', 'TP2', 2, 0.5, 225),
    ]),
    ruleExplanationItalian:
      'Il Quadrato forma il capo sormontato dalle due orecchie (Parallelogramma ribaltato + Triangolo Piccolo); zampe anteriori e codino completano il corpo.',
    hintItalian:
      'Sulla testa quadrata (0°) incastra insieme il Triangolo Piccolo (315°) e il Parallelogramma specchiato (135°) per le due orecchie.',
  },

  // 11. Il Cane Fedele
  {
    id: 'tangram_11_cane',
    nameItalian: 'Il Cane Fedele',
    figureMeaningItalian: 'Cane in piedi con muso, zampe e coda alzata',
    loreItalian:
      'Il fedele segugio dell\'Olimpo scruta il sentiero con la coda sollevata e le zampe pronte alla corsa.',
    difficulty: 'Difficile',
    requiredPieceTypes: [...ALL_SEVEN_TANGRAM_PIECES],
    totalAreaUnits: 16,
    allowGuideMode: true,
    targetSlots: recenterSlots([
      uSlot('s1', 'TG1', 0, 0, 180),
      uSlot('s2', 'TG2', 2, 0, 0),
      uSlot('s3', 'TM', -1, 1, 225),
      uSlot('s4', 'SQ', -2, -1, 45),
      uSlot('s5', 'TP1', -3, -2, 180),
      uSlot('s6', 'TP2', 3, 0, 180),
      uSlot('s7', 'PARA', 5.5, -0.5, 0, false),
    ]),
    ruleExplanationItalian:
      'I due grandi triangoli disegnano petto e groppa; Quadrato a rombo e triangolino formano testa e muso, mentre il Parallelogramma è la coda.',
    hintItalian:
      'Allinea TG1 (180°) e TG2 (0°) lungo la linea centrale del corpo; collega il Parallelogramma (0°) all\'estremità destra come coda.',
  },

  // 12. Il Corridore di Olimpia
  {
    id: 'tangram_12_corridore',
    nameItalian: 'Il Corridore di Olimpia',
    figureMeaningItalian: 'Persona che corre con braccia e gambe in movimento',
    loreItalian:
      'Un atleta dello stadio lancia il proprio corpo in avanti nello scatto finale verso il traguardo.',
    difficulty: 'Difficile',
    requiredPieceTypes: [...ALL_SEVEN_TANGRAM_PIECES],
    totalAreaUnits: 16,
    allowGuideMode: true,
    targetSlots: recenterSlots([
      dSlot('s1', 'SQ', 0.5, -2.5, 0),
      dSlot('s2', 'TG1', 0, -1, 135),
      dSlot('s3', 'TG2', 0, 1, 315),
      dSlot('s4', 'TM', 1, 1, 90),
      dSlot('s5', 'PARA', -1, 2.5, 135, true),
      dSlot('s6', 'TP1', 1.5, -1.5, 225),
      dSlot('s7', 'TP2', -0.5, -1.5, 135),
    ]),
    ruleExplanationItalian:
      'Busto e bacino inclinati trasmettono il dinamismo della corsa: le due braccia triangolari bilanciano la falcata delle gambe.',
    hintItalian:
      'Posiziona la testa quadrata (0°) in alto e i due Triangoli Grandi (135° sopra, 315° sotto); specchia il Parallelogramma per il piede posteriore.',
  },

  // ---- Extended Library Figures (13..17) used in Intermediate/Advanced Campaign & Procedural Stages ----

  // 13. La Montagna (Le Tre Vette)
  {
    id: 'tangram_13_montagna',
    nameItalian: 'Le Tre Vette d\'Arcadia',
    figureMeaningItalian: 'Catena montuosa con tre cime e altopiano',
    loreItalian:
      'Tre cime maestose si stagliano contro il cielo sopra una vallata rocciosa costruita con tutti i sette Tan.',
    difficulty: 'Medio',
    requiredPieceTypes: [...ALL_SEVEN_TANGRAM_PIECES],
    totalAreaUnits: 16,
    allowGuideMode: true,
    targetSlots: recenterSlots([
      dSlot('s1', 'TG1', -2, 0, 135),
      dSlot('s2', 'TG2', 2, 0, 225),
      dSlot('s3', 'TM', 0, 1, 0),
      dSlot('s4', 'SQ', -0.5, 1.5, 0),
      dSlot('s5', 'PARA', 1, 1.5, 45, false),
      dSlot('s6', 'TP1', 0.5, 1.5, 225),
      dSlot('s7', 'TP2', -1.5, 1.5, 135),
    ]),
    ruleExplanationItalian:
      'Le due vette esterne usano i Triangoli Grandi, la cima centrale usa il Triangolo Medio e la base compatta unisce i 4 pezzi minori.',
    hintItalian:
      'Sistema le due grandi montagne laterali (135° e 225°) e riempi la valle sottostante partendo dal Quadrato (0°) e dal Triangolo Medio (0°).',
  },

  // 14. L'Uccello in Volo
  {
    id: 'tangram_14_uccello',
    nameItalian: 'L\'Uccello Messaggero',
    figureMeaningItalian: 'Uccello in volo con grandi ali spiegate e coda',
    loreItalian:
      'In alto tra le correnti, l\'uccello spiega entrambe le grandi ali fendendo il vento con il becco affilato.',
    difficulty: 'Difficile',
    requiredPieceTypes: [...ALL_SEVEN_TANGRAM_PIECES],
    totalAreaUnits: 16,
    allowGuideMode: false,
    targetSlots: recenterSlots([
      dSlot('s1', 'SQ', 0, 0, 0),
      dSlot('s2', 'TG1', -0.5, -1.5, 135),
      dSlot('s3', 'TG2', 0.5, 1.5, 315),
      dSlot('s4', 'TP1', -1, 0, 45),
      dSlot('s5', 'TP2', -2, -0.5, 135),
      dSlot('s6', 'PARA', 1.5, 0, 135, true),
      dSlot('s7', 'TM', 2.5, -0.5, 0),
    ]),
    ruleExplanationItalian:
      'Il Quadrato centrale funge da petto tra ala superiore (135°) e ala inferiore (315°); Parallelogramma ribaltato e Triangolo Medio formano la coda.',
    hintItalian:
      'Parti dal Quadrato (0°) al centro, aggancia le due grandi ali sopra (135°) e sotto (315°) e specchia il Parallelogramma verso destra.',
  },

  // 15. Il Cavallo al Galoppo
  {
    id: 'tangram_15_cavallo',
    nameItalian: 'Il Cavallo al Galoppo',
    figureMeaningItalian: 'Cavallo slanciato con collo eretto e zoccoli in corsa',
    loreItalian:
      'Un nobile destriero al galoppo: il collo inclinato regge testa e muso mentre le zampe sfiorano il suolo.',
    difficulty: 'Difficile',
    requiredPieceTypes: [...ALL_SEVEN_TANGRAM_PIECES],
    totalAreaUnits: 16,
    allowGuideMode: false,
    targetSlots: recenterSlots([
      uSlot('s1', 'TG1', 0, 0, 180),
      uSlot('s2', 'TG2', 2, 0, 0),
      uSlot('s3', 'PARA', -1.5, -0.5, 0, false),
      uSlot('s4', 'SQ', -1, -2, 45),
      uSlot('s5', 'TP1', -2, -3, 180),
      uSlot('s6', 'TM', -1, 1, 225),
      uSlot('s7', 'TP2', 3, 0, 180),
    ]),
    ruleExplanationItalian:
      'Il Parallelogramma non ribaltato a 0° forma il collo potente che sorregge la testa romboidale e il muso del cavallo.',
    hintItalian:
      'Unisci i due Triangoli Grandi come dorso (180° e 0°), poi innesta il Parallelogramma dritto (0°) a sinistra come lungo collo.',
  },

  // 16. La Persona in Piedi (Il Viandante)
  {
    id: 'tangram_16_viandante',
    nameItalian: 'Il Viandante con Lanterna',
    figureMeaningItalian: 'Persona in piedi con mantello, braccio alzato e calzari',
    loreItalian:
      'Una figura eretta con il braccio proteso in avanti che osserva il cammino illuminando il sentiero notturno.',
    difficulty: 'Difficile',
    requiredPieceTypes: [...ALL_SEVEN_TANGRAM_PIECES],
    totalAreaUnits: 16,
    allowGuideMode: false,
    targetSlots: recenterSlots([
      uSlot('s1', 'SQ', 0, -3, 45),
      uSlot('s2', 'TG1', 0, -2, 180),
      uSlot('s3', 'TG2', 0, 2, 0),
      uSlot('s4', 'TM', -3, -1, 135),
      uSlot('s5', 'PARA', 2.5, -1.5, 0, false),
      uSlot('s6', 'TP1', -1, 2, 180),
      uSlot('s7', 'TP2', 1, 2, 180),
    ]),
    ruleExplanationItalian:
      'Busto e tunica si incontrano esattamente al centro (clessidra), bilanciati dal mantello sinistro e dal braccio destro teso.',
    hintItalian:
      'Fai toccare per le punte i due Triangoli Grandi (180° sopra, 0° sotto) per formare busto e tunica; il Quadrato (45°) è il capo.',
  },

  // 17. Il Ballerino
  {
    id: 'tangram_17_ballerino',
    nameItalian: 'Il Ballerino Dionisiaco',
    figureMeaningItalian: 'Ballerino in posa con braccia alte e gamba sollevata',
    loreItalian:
      'Una posa armoniosa di danza classica: busto slanciato, gamba d\'appoggio piegata e passo sospeso in aria.',
    difficulty: 'Difficile',
    requiredPieceTypes: [...ALL_SEVEN_TANGRAM_PIECES],
    totalAreaUnits: 16,
    allowGuideMode: false,
    targetSlots: recenterSlots([
      dSlot('s1', 'SQ', 0.5, -2.5, 0),
      dSlot('s2', 'TG1', 0, -1, 135),
      dSlot('s3', 'TG2', 0, 1, 225),
      dSlot('s4', 'TM', 1, 1, 90),
      dSlot('s5', 'PARA', -1, 2.5, 135, true),
      dSlot('s6', 'TP1', -0.5, -1.5, 135),
      dSlot('s7', 'TP2', 1.5, -1.5, 225),
    ]),
    ruleExplanationItalian:
      'I due triangoli piccoli disegnano le braccia elevate, il Triangolo Medio la gamba slanciata e il Parallelogramma specchiato il passo a terra.',
    hintItalian:
      'Costruisci prima il busto verticale con TG1 (135°) e TG2 (225°), poi posiziona la gamba sollevata con il Triangolo Medio a 90°.',
  },
];

// Keep exact 12-item length for HANDCRAFTED_TANGRAM_LEVELS (verified by logicGames.test.ts)
export const HANDCRAFTED_TANGRAM_LEVELS: TangramLevel[] = RAW_TANGRAM_FIGURES.slice(0, 12);
export const ALL_TANGRAM_FIGURES: TangramLevel[] = RAW_TANGRAM_FIGURES;

function slotsFitCanonicalBoard(slots: TargetSlot[]): boolean {
  for (const s of slots) {
    const pts = getTransformedPiecePoints(
      s.pieceType,
      s.targetX,
      s.targetY,
      s.targetRotation,
      Boolean(s.isFlipped)
    );
    for (const p of pts) {
      if (p.x < 8 || p.x > 392 || p.y < 8 || p.y > 312) return false;
    }
  }
  return true;
}

export function transformSlots(
  slots: TargetSlot[],
  quarterTurns: number,
  mirrorX: boolean
): TargetSlot[] {
  const rotDeg = (((quarterTurns % 4) + 4) % 4) * 90;
  const rad = (rotDeg * Math.PI) / 180;
  const cos = Math.round(Math.cos(rad));
  const sin = Math.round(Math.sin(rad));

  const rotated = slots.map((s) => {
    const dx = s.targetX - 200;
    const dy = s.targetY - 160;
    const rx = 200 + dx * cos - dy * sin;
    const ry = 160 + dx * sin + dy * cos;
    const rDeg = (s.targetRotation + rotDeg) % 360;
    if (!mirrorX) {
      return { ...s, targetX: rx, targetY: ry, targetRotation: rDeg };
    }
    const mx = 400 - rx;
    const mRot = (360 - rDeg) % 360;
    const mFlip = s.pieceType === 'PARA' ? !Boolean(s.isFlipped) : false;
    return {
      ...s,
      targetX: mx,
      targetY: ry,
      targetRotation: mRot,
      isFlipped: mFlip,
    };
  });

  return recenterSlots(rotated);
}

// Curated progression across the 10-level × 8-stage campaign (all 17 figures!)
const LEVEL_FIGURE_INDICES: Record<number, number[]> = {
  1: [0, 1, 2, 3, 0, 1, 2, 3],           // L1: Quadrato, Casa, Barca, Candela (Introduzione + Guida disponibile)
  2: [1, 2, 3, 4, 5, 1, 2, 4],           // L2: Casa, Barca, Candela, Albero, Ponte
  3: [4, 5, 6, 12, 2, 3, 4, 5],          // L3: Albero, Ponte, Pesce, Montagna
  4: [6, 7, 8, 9, 4, 5, 6, 7],           // L4: Pesce, Gatto, Cigno, Coniglio
  5: [7, 8, 9, 10, 12, 6, 7, 8],         // L5: Animali articolati (Gatto, Cigno, Coniglio, Cane, Montagna)
  6: [9, 10, 11, 13, 8, 9, 10, 11],      // L6: Coniglio, Cane, Corridore, Uccello
  7: [11, 13, 14, 15, 16, 10, 11, 13],   // L7: Figure in movimento (Corridore, Uccello, Cavallo, Viandante, Ballerino)
  8: [13, 14, 15, 16, 10, 11, 8, 9],     // L8: Avanzato · Solo Modalità Ombra
  9: [14, 15, 16, 11, 13, 10, 9, 7],     // L9: Maestro delle Sagome · Solo Modalità Ombra
  10: [7, 8, 9, 10, 11, 13, 14, 16],     // L10: Guardiano Finale · Ombra pura + orientamenti complessi
};

export function generateProceduralTangram(seed?: number): TangramLevel {
  const prng = new PRNG(seed ?? Date.now());
  const baseLevel = prng.choice(ALL_TANGRAM_FIGURES);
  const mirror = prng.nextFloat() > 0.5;
  let turns = prng.nextInt(0, 3);
  let slots = transformSlots(baseLevel.targetSlots, turns, mirror);
  if (!slotsFitCanonicalBoard(slots)) {
    turns = turns % 2 === 1 ? (turns + 1) % 4 : turns;
    slots = transformSlots(baseLevel.targetSlots, turns, mirror);
  }

  return {
    ...baseLevel,
    id: `tangram_proc_${prng.initialSeed}_${prng.nextInt32()}`,
    nameItalian: `${baseLevel.nameItalian} · Sfida Casuale`,
    requiredPieceTypes: [...ALL_SEVEN_TANGRAM_PIECES],
    targetSlots: slots,
    allowGuideMode: baseLevel.allowGuideMode,
    loreItalian: `Ricostruisci "${baseLevel.figureMeaningItalian}" prendendo e disponendo tutti e 7 i pezzi tradizionali.`,
  };
}

/**
 * Deterministic 10-level × 8-stage Tangram campaign (80 distinct verified stages, always 7 traditional pieces).
 */
export function buildTangramCampaignStage(
  levelNumber: number,
  stageNumber: number,
  customSeed?: number
): TangramLevel {
  const lvl = Math.max(1, Math.min(LOGIC_LEVELS_PER_GAME, levelNumber));
  const stg = Math.max(1, Math.min(STAGES_PER_LOGIC_LEVEL, stageNumber));
  const seed = customSeed ?? (1010000 + lvl * 173 + stg * 47);
  const prng = new PRNG(seed);

  const poolIndices = LEVEL_FIGURE_INDICES[lvl] ?? [0, 7, 8, 9, 10, 11, 14, 16];
  const baseIdx = poolIndices[(stg - 1) % poolIndices.length];
  const base = ALL_TANGRAM_FIGURES[baseIdx] ?? ALL_TANGRAM_FIGURES[0];

  // Early stages keep natural upright orientation so animal/person silhouettes remain crystal clear;
  // later levels introduce mirrored / rotated variants while guaranteeing board bounds.
  let turns = lvl <= 4 && stg <= 4 ? 0 : lvl === 10 ? prng.nextInt(0, 3) : stg >= 6 ? 2 : 0;
  const mirror = lvl <= 2 ? false : lvl >= 5 ? stg % 2 === 0 : stg >= 7;

  let transformedSlots =
    turns === 0 && !mirror
      ? base.targetSlots
      : transformSlots(base.targetSlots, turns, mirror);

  if (!slotsFitCanonicalBoard(transformedSlots)) {
    turns = turns % 2 === 1 ? (turns + 1) % 4 : turns;
    transformedSlots = transformSlots(base.targetSlots, turns, mirror);
  }

  const difficulty: TangramLevel['difficulty'] =
    lvl <= 3 ? 'Facile' : lvl <= 7 ? 'Medio' : 'Difficile';

  const allowGuideMode = lvl <= 7;
  const rotLabel = turns > 0 ? ` · Ruotata ${turns * 90}°` : '';
  const mirrorLabel = mirror ? ' · Specchiata' : '';

  return {
    ...base,
    id: `tangram_c_l${lvl}_s${stg}_${seed}`,
    difficulty,
    allowGuideMode,
    requiredPieceTypes: [...ALL_SEVEN_TANGRAM_PIECES],
    nameItalian:
      lvl === 10
        ? `Guardiano Schematon · ${base.nameItalian} (${stg}/8)`
        : `${base.nameItalian}${rotLabel}${mirrorLabel}`,
    targetSlots: transformedSlots,
  };
}
