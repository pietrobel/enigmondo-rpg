import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  HelpCircle,
  LockOpen,
  Sparkles,
} from 'lucide-react';
import {
  ExercisePlaceMeta,
  ExerciseSlotInteractionConfig,
  MapPuzzleDiagramKind,
  ObjectConsoleConfig,
  ObjectConsoleType,
  ObjectStateId,
  PuzzleData,
  PuzzleProgressEntry,
  PuzzleSurfaceKind,
} from '../types.ts';
import {
  getPuzzleHintsByDifficulty,
  isPuzzleAnswerCorrect,
  normalizePuzzleAnswer,
} from '../data/puzzles.ts';
import {
  COMPLETION_THRESHOLD_PERCENT,
  HINT_TIER_LABELS,
  PlaceExerciseSlot,
  checkExerciseAnswer,
  formatMathText,
  getPlaceExerciseProgress,
  getPlaceHintsByDifficulty,
  normalizeMathAnswerToken,
} from '../data/curriculumRegistry.ts';
import { makeExerciseDraftKey } from '../storage.ts';
import {
  AnalogDialConsole,
  BalanceScaleConsole,
  CONSOLE_TYPE_LABELS,
  ChalkboardTilesConsole,
  CombinationLockConsole,
  CoordinateGridConsole,
  DataTableConsole,
  FractionPieConsole,
  MeasureRulerConsole,
  NumberLineConsole,
  OrderTilesConsole,
  ParchmentKeypadConsole,
  SteleDigitsConsole,
} from './consoles/index.ts';
import { normalizeAnalogDialValue } from './consoles/AnalogDialConsole.tsx';

export interface UsableItemAction {
  itemId: string;
  itemName: string;
  onUse: () => void;
}

export interface KeypadModalProps {
  puzzle?: PuzzleData;
  objectName: string;
  objectDescription: string;
  objectConsoleType?: ObjectConsoleType;
  isSolved?: boolean;
  canToggleOpen?: boolean;
  objectState?: ObjectStateId;
  onToggleOpen?: () => void;
  initialProgress?: PuzzleProgressEntry;
  onProgressChange?: (puzzleId: string, progress: PuzzleProgressEntry) => void;
  onSolved?: (puzzle: PuzzleData) => void;
  exercisePlaceId?: string;
  exercisePlaceName?: string;
  exerciseAdventureName?: string;
  exerciseSurfaceKind?: PuzzleSurfaceKind;
  exerciseSurfaceLabel?: string;
  exerciseConsoleType?: ObjectConsoleType;
  exerciseSlotConfigs?: Partial<Record<number, ExerciseSlotInteractionConfig>>;
  exerciseDeck?: PlaceExerciseSlot[];
  exerciseSolvedIndices?: number[];
  exerciseDrafts?: Record<string, string>;
  exerciseMeta?: ExercisePlaceMeta;
  onExerciseMetaChange?: (placeId: string, patch: Partial<ExercisePlaceMeta>) => void;
  onExerciseDraftChange?: (placeId: string, slotIndex: number, draftInput: string) => void;
  onExerciseSlotSolved?: (placeId: string, slotIndex: number, slot: PlaceExerciseSlot) => void;
  usableItemAction?: UsableItemAction;
  usableItemFeedback?: string | null;
  onClose: () => void;
}

function getSurfaceFrameClasses(surfaceKind: PuzzleSurfaceKind): {
  container: string;
  badge: string;
  title: string;
  desc: string;
  prompt: string;
  hintBtn: string;
  hintBox: string;
  backBtn: string;
  slotActive: string;
  slotSolved: string;
  slotIdle: string;
} {
  switch (surfaceKind) {
    case 'parchment':
      return {
        container:
          'bg-[#f3e6c8]/96 border-[0.35cqh] border-[#9c7238] text-slate-900 shadow-[0_18px_45px_rgba(2,6,23,0.68)]',
        badge: 'bg-[#e2cea2] border-[#9c7238]/60 text-[#5c3d14]',
        title: 'text-slate-900',
        desc: 'text-[#473318]',
        prompt: 'text-slate-900',
        hintBtn:
          'bg-[#e7d6af] hover:bg-[#dec796] border-[#9c7238]/60 text-[#4a3111]',
        hintBox:
          'bg-[#e7d6af]/90 border-[#9c7238]/60 text-[#3c270c]',
        backBtn:
          'bg-[#2b2116] hover:bg-[#3f3021] border-[#9c7238] text-amber-100',
        slotActive: 'bg-[#2b2116] border-[#9c7238] text-amber-200',
        slotSolved: 'bg-emerald-800 border-emerald-600 text-emerald-50',
        slotIdle: 'bg-[#e7d6af] hover:bg-[#dec796] border-[#9c7238]/55 text-[#4a3111]',
      };
    case 'chalkboard':
      return {
        container:
          'bg-[#192421]/96 border-[0.45cqh] border-[#8b5a34] text-slate-100 shadow-[0_18px_45px_rgba(2,6,23,0.72)]',
        badge: 'bg-emerald-950/90 border-emerald-500/45 text-emerald-200',
        title: 'text-slate-50',
        desc: 'text-slate-300',
        prompt: 'text-slate-100',
        hintBtn:
          'bg-slate-800 hover:bg-slate-700 border-slate-600 text-sky-200',
        hintBox: 'bg-sky-950/75 border-sky-500/50 text-sky-100',
        backBtn:
          'bg-slate-800 hover:bg-slate-700 border-amber-400/60 text-amber-100',
        slotActive: 'bg-amber-500 border-amber-300 text-slate-950',
        slotSolved: 'bg-emerald-700 border-emerald-400 text-emerald-50',
        slotIdle: 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200',
      };
    case 'chess_table':
      return {
        container:
          'bg-[#261a14]/96 border-[0.38cqh] border-[#c48d3b] text-amber-50 shadow-[0_18px_45px_rgba(2,6,23,0.72)]',
        badge: 'bg-amber-950/90 border-amber-500/50 text-amber-200',
        title: 'text-amber-50',
        desc: 'text-amber-100/80',
        prompt: 'text-amber-50',
        hintBtn:
          'bg-[#38261d] hover:bg-[#493226] border-amber-500/40 text-amber-200',
        hintBox: 'bg-amber-950/75 border-amber-500/50 text-amber-100',
        backBtn:
          'bg-[#38261d] hover:bg-[#4b3327] border-amber-400/65 text-amber-100',
        slotActive: 'bg-amber-500 border-amber-300 text-slate-950',
        slotSolved: 'bg-emerald-700 border-emerald-400 text-emerald-50',
        slotIdle: 'bg-[#38261d] hover:bg-[#4b3327] border-amber-500/40 text-amber-100',
      };
    case 'loom':
      return {
        container:
          'bg-[#292118]/96 border-[0.38cqh] border-[#c99b56] text-amber-50 shadow-[0_18px_45px_rgba(2,6,23,0.72)]',
        badge: 'bg-amber-950/85 border-amber-500/45 text-amber-200',
        title: 'text-amber-50',
        desc: 'text-amber-100/80',
        prompt: 'text-amber-50',
        hintBtn:
          'bg-[#3b2f23] hover:bg-[#4d3d2e] border-amber-500/45 text-amber-200',
        hintBox: 'bg-amber-950/75 border-amber-500/50 text-amber-100',
        backBtn:
          'bg-[#3b2f23] hover:bg-[#4d3d2e] border-amber-400/65 text-amber-100',
        slotActive: 'bg-amber-500 border-amber-300 text-slate-950',
        slotSolved: 'bg-emerald-700 border-emerald-400 text-emerald-50',
        slotIdle: 'bg-[#3b2f23] hover:bg-[#4d3d2e] border-amber-500/45 text-amber-100',
      };
    case 'combination_door':
      return {
        container:
          'bg-[#191f2c]/96 border-[0.38cqh] border-[#d97706] text-slate-100 shadow-[0_18px_45px_rgba(2,6,23,0.74)]',
        badge: 'bg-violet-950/90 border-violet-400/50 text-violet-200',
        title: 'text-slate-50',
        desc: 'text-slate-300',
        prompt: 'text-slate-100',
        hintBtn:
          'bg-slate-800 hover:bg-slate-700 border-violet-400/45 text-violet-200',
        hintBox: 'bg-violet-950/70 border-violet-400/50 text-violet-100',
        backBtn:
          'bg-slate-800 hover:bg-slate-700 border-amber-400/65 text-amber-100',
        slotActive: 'bg-amber-500 border-amber-300 text-slate-950',
        slotSolved: 'bg-emerald-700 border-emerald-400 text-emerald-50',
        slotIdle: 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200',
      };
    case 'stone_slab':
    default:
      return {
        container:
          'bg-[#272624]/96 border-[0.38cqh] border-[#a89f8d] text-slate-100 shadow-[0_18px_45px_rgba(2,6,23,0.72)]',
        badge: 'bg-stone-800 border-stone-500/60 text-amber-200',
        title: 'text-slate-50',
        desc: 'text-stone-300',
        prompt: 'text-slate-100',
        hintBtn:
          'bg-stone-800 hover:bg-stone-700 border-stone-500 text-sky-200',
        hintBox: 'bg-sky-950/75 border-sky-500/50 text-sky-100',
        backBtn:
          'bg-stone-800 hover:bg-stone-700 border-amber-400/60 text-amber-100',
        slotActive: 'bg-amber-500 border-amber-300 text-slate-950',
        slotSolved: 'bg-emerald-700 border-emerald-400 text-emerald-50',
        slotIdle: 'bg-stone-800 hover:bg-stone-700 border-stone-600 text-stone-200',
      };
  }
}

const PuzzleDiagram: React.FC<{ kind: MapPuzzleDiagramKind }> = ({ kind }) => {
  if (kind === 'numeralia_grid') {
    const cols = ['A', 'B', 'C', 'D', 'E', 'F'];
    const rows = [1, 2, 3, 4, 5, 6];
    return (
      <div
        data-testid="diagram-numeralia-grid"
        className="rounded-[1.1cqh] bg-slate-950/95 border border-slate-700 px-[1.0cqw] py-[0.8cqh] flex flex-col items-center gap-[0.5cqh]"
      >
        <div className="text-[1.55cqh] font-bold text-sky-300 uppercase tracking-wider">
          Griglia di Numeralia (Lettera – Numero)
        </div>
        <div className="grid grid-cols-7 gap-[0.25cqw] text-center">
          <div className="w-[3.1cqw] h-[2.5cqh]" />
          {cols.map((col) => (
            <div
              key={col}
              className="w-[3.1cqw] h-[2.5cqh] flex items-center justify-center font-display text-[1.75cqh] font-bold text-amber-300"
            >
              {col}
            </div>
          ))}
          {rows.map((row) => (
            <React.Fragment key={row}>
              <div className="w-[3.1cqw] h-[2.5cqh] flex items-center justify-center font-display text-[1.75cqh] font-bold text-amber-300">
                {row}
              </div>
              {cols.map((col) => {
                const coord = `${col}${row}`;
                const isStart = coord === 'B2';
                return (
                  <div
                    key={coord}
                    className={`w-[3.1cqw] h-[2.5cqh] rounded-[0.45cqh] border flex items-center justify-center text-[1.45cqh] font-bold ${
                      isStart
                        ? 'bg-sky-500/30 border-sky-400 text-sky-100'
                        : 'bg-slate-900 border-slate-700 text-slate-500'
                    }`}
                  >
                    {isStart ? 'B2' : '·'}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'arithmos_scale') {
    return (
      <div
        data-testid="diagram-arithmos-scale"
        className="rounded-[1.1cqh] bg-slate-950/95 border border-slate-700 px-[1.1cqw] py-[0.85cqh] space-y-[0.7cqh]"
      >
        <div className="text-[1.55cqh] font-bold text-amber-300 uppercase tracking-wider text-center">
          Carta Frammentata in Scala
        </div>
        <div className="grid grid-cols-2 gap-[0.8cqw]">
          <div className="rounded-[0.8cqh] bg-slate-900 border border-slate-800 px-[0.8cqw] py-[0.65cqh]">
            <div className="flex items-center justify-between text-[1.65cqh] text-slate-200 font-semibold mb-[0.45cqh]">
              <span>4 cm sulla carta</span>
              <span className="text-amber-300 font-bold">120 passi</span>
            </div>
            <div className="h-[1.5cqh] w-[30%] rounded-[0.4cqh] bg-amber-500" />
          </div>
          <div className="rounded-[0.8cqh] bg-slate-900 border border-slate-800 px-[0.8cqw] py-[0.65cqh]">
            <div className="flex items-center justify-between text-[1.65cqh] text-slate-200 font-semibold mb-[0.45cqh]">
              <span>14 cm sulla carta</span>
              <span className="text-sky-300 font-bold">? passi</span>
            </div>
            <div className="h-[1.5cqh] w-[96%] rounded-[0.4cqh] bg-sky-500/80 border border-sky-300" />
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'numeralia_expression') {
    return (
      <div
        data-testid="diagram-numeralia-expression"
        className="rounded-[1.1cqh] bg-slate-950/95 border border-slate-700 px-[1.1cqw] py-[0.85cqh] space-y-[0.75cqh]"
      >
        <div className="text-[1.55cqh] font-bold text-sky-300 uppercase tracking-wider text-center">
          Tavoletta dell’Abaco · Precedenza delle Operazioni
        </div>
        <div className="rounded-[0.85cqh] bg-slate-900 border border-slate-800 px-[1.0cqw] py-[0.85cqh] text-center font-mono text-[2.65cqh] font-bold text-amber-200 tracking-wide">
          3 × (14 − 6) + 28 ÷ 4
        </div>
        <div className="grid grid-cols-3 gap-[0.6cqw] text-center text-[1.55cqh] text-slate-300 font-semibold">
          <div className="rounded-[0.65cqh] bg-slate-900/90 border border-slate-800 py-[0.45cqh] px-[0.4cqw]">
            1° Parentesi ( )
          </div>
          <div className="rounded-[0.65cqh] bg-slate-900/90 border border-slate-800 py-[0.45cqh] px-[0.4cqw]">
            2° × e ÷
          </div>
          <div className="rounded-[0.65cqh] bg-slate-900/90 border border-slate-800 py-[0.45cqh] px-[0.4cqw]">
            3° + e −
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'numeralia_fractions') {
    return (
      <div
        data-testid="diagram-numeralia-fractions"
        className="rounded-[1.1cqh] bg-slate-950/95 border border-slate-700 px-[1.1cqw] py-[0.85cqh] space-y-[0.65cqh]"
      >
        <div className="text-[1.55cqh] font-bold text-sky-300 uppercase tracking-wider text-center">
          Vasca dei Canaletti · Somma di Frazioni
        </div>
        <div className="space-y-[0.6cqh]">
          <div>
            <div className="flex justify-between text-[1.65cqh] text-slate-200 font-semibold mb-[0.3cqh]">
              <span>Primo canaletto: 1/3 della vasca</span>
              <span className="text-sky-300">2 sesti</span>
            </div>
            <div className="grid grid-cols-6 gap-[0.25cqw]">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={`f1-${i}`}
                  className={`h-[1.85cqh] rounded-[0.35cqh] border ${
                    i < 2 ? 'bg-sky-500 border-sky-300' : 'bg-slate-900 border-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[1.65cqh] text-slate-200 font-semibold mb-[0.3cqh]">
              <span>Secondo canaletto: 1/6 della vasca</span>
              <span className="text-amber-300">1 sesto</span>
            </div>
            <div className="grid grid-cols-6 gap-[0.25cqw]">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={`f2-${i}`}
                  className={`h-[1.85cqh] rounded-[0.35cqh] border ${
                    i < 1 ? 'bg-amber-500 border-amber-300' : 'bg-slate-900 border-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'arithmos_percent') {
    return (
      <div
        data-testid="diagram-arithmos-percent"
        className="rounded-[1.1cqh] bg-slate-950/95 border border-slate-700 px-[1.1cqw] py-[0.85cqh] space-y-[0.65cqh]"
      >
        <div className="text-[1.55cqh] font-bold text-amber-300 uppercase tracking-wider text-center">
          Carico del Cantiere · Percentuale Mancante
        </div>
        <div className="rounded-[0.85cqh] bg-slate-900 border border-slate-800 px-[0.9cqw] py-[0.7cqh] space-y-[0.55cqh]">
          <div className="flex items-center justify-between text-[1.75cqh] font-semibold text-slate-200">
            <span>Consegna totale prevista</span>
            <span className="text-amber-300 font-bold">240 blocchi (100%)</span>
          </div>
          <div className="h-[2.4cqh] w-full rounded-[0.5cqh] overflow-hidden border border-slate-700 flex">
            <div
              className="h-full bg-emerald-500/85 flex items-center justify-center text-[1.45cqh] font-bold text-slate-950"
              style={{ width: '35%' }}
            >
              35% scaricati
            </div>
            <div
              className="h-full bg-amber-500/25 flex items-center justify-center text-[1.45cqh] font-bold text-amber-200"
              style={{ width: '65%' }}
            >
              65% mancanti (?)
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'arithmos_pythagoras') {
    return (
      <div
        data-testid="diagram-arithmos-pythagoras"
        className="rounded-[1.1cqh] bg-slate-950/95 border border-slate-700 px-[1.0cqw] py-[0.75cqh] flex flex-col items-center gap-[0.45cqh]"
      >
        <div className="text-[1.55cqh] font-bold text-amber-300 uppercase tracking-wider">
          Squadra di Pitagora · Triangolo Rettangolo
        </div>
        <svg
          viewBox="0 0 320 185"
          className="w-full max-h-[17.5cqh]"
          aria-label="Triangolo rettangolo con cateti 9 m e 12 m e ipotenusa incognita"
        >
          <polygon
            points="68,152 68,34 252,152"
            fill="rgba(245, 158, 11, 0.14)"
            stroke="#f59e0b"
            strokeWidth="3.5"
          />
          <polyline
            points="68,132 88,132 88,152"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.5"
          />
          <text x="54" y="96" textAnchor="end" fill="#e2e8f0" fontSize="15" fontWeight="bold">
            9 m
          </text>
          <text x="160" y="174" textAnchor="middle" fill="#e2e8f0" fontSize="15" fontWeight="bold">
            12 m
          </text>
          <text x="176" y="82" textAnchor="start" fill="#fde68a" fontSize="16" fontWeight="bold">
            c = ? m
          </text>
        </svg>
      </div>
    );
  }

  if (kind === 'enigmora_equation') {
    return (
      <div
        data-testid="diagram-enigmora-equation"
        className="rounded-[1.1cqh] bg-slate-950/95 border border-slate-700 px-[1.1cqw] py-[0.85cqh] space-y-[0.75cqh]"
      >
        <div className="text-[1.55cqh] font-bold text-violet-300 uppercase tracking-wider text-center">
          Equilibrio Simbolico · Equazione di Primo Grado
        </div>
        <div className="rounded-[0.85cqh] bg-slate-900 border border-slate-800 px-[1.0cqw] py-[0.85cqh] text-center font-mono text-[2.75cqh] font-bold text-violet-200 tracking-wide">
          3x − 7 = 2x + 5
        </div>
        <div className="grid grid-cols-2 gap-[0.6cqw] text-center text-[1.55cqh] text-slate-300 font-semibold">
          <div className="rounded-[0.65cqh] bg-slate-900/90 border border-slate-800 py-[0.45cqh] px-[0.5cqw]">
            1° Raggruppa le x a sinistra
          </div>
          <div className="rounded-[0.65cqh] bg-slate-900/90 border border-slate-800 py-[0.45cqh] px-[0.5cqw]">
            2° Raggruppa i numeri a destra
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'enigmora_volume') {
    return (
      <div
        data-testid="diagram-enigmora-volume"
        className="rounded-[1.1cqh] bg-slate-950/95 border border-slate-700 px-[1.0cqw] py-[0.75cqh] flex flex-col items-center gap-[0.45cqh]"
      >
        <div className="text-[1.55cqh] font-bold text-violet-300 uppercase tracking-wider">
          Blocco della Lanterna · Parallelepipedo Rettangolo
        </div>
        <svg
          viewBox="0 0 320 185"
          className="w-full max-h-[17.5cqh]"
          aria-label="Parallelepipedo rettangolo lungo 6 cm, largo 4 cm e alto 5 cm"
        >
          <polygon
            points="65,70 195,70 195,148 65,148"
            fill="rgba(167, 139, 250, 0.22)"
            stroke="#a78bfa"
            strokeWidth="2.8"
          />
          <polygon
            points="65,70 115,38 245,38 195,70"
            fill="rgba(196, 181, 253, 0.28)"
            stroke="#c4b5fd"
            strokeWidth="2.8"
          />
          <polygon
            points="195,70 245,38 245,116 195,148"
            fill="rgba(139, 92, 246, 0.18)"
            stroke="#a78bfa"
            strokeWidth="2.8"
          />
          <text x="130" y="170" textAnchor="middle" fill="#e2e8f0" fontSize="15" fontWeight="bold">
            6 cm
          </text>
          <text x="234" y="142" textAnchor="start" fill="#c4b5fd" fontSize="15" fontWeight="bold">
            4 cm
          </text>
          <text x="52" y="114" textAnchor="end" fill="#fde68a" fontSize="15" fontWeight="bold">
            5 cm
          </text>
        </svg>
      </div>
    );
  }

  const mapX = (x: number) => 44 + x * 48;
  const mapY = (y: number) => 176 - y * 17;
  return (
    <div
      data-testid="diagram-enigmora-cartesian"
      className="rounded-[1.1cqh] bg-slate-950/95 border border-slate-700 px-[1.0cqw] py-[0.75cqh] flex flex-col items-center gap-[0.45cqh]"
    >
      <div className="text-[1.55cqh] font-bold text-violet-300 uppercase tracking-wider">
        Piano Cartesiano · Retta y = 2x + 1
      </div>
      <svg
        viewBox="0 0 320 202"
        className="w-full max-h-[17.5cqh]"
        aria-label="Piano cartesiano con i punti A(1;3) e B(3;7) sulla retta y = 2x + 1"
      >
        {[0, 1, 2, 3, 4, 5].map((gx) => (
          <g key={`gx-${gx}`}>
            <line
              x1={mapX(gx)}
              y1={16}
              x2={mapX(gx)}
              y2={180}
              stroke="#1e293b"
              strokeWidth="1"
            />
            <text x={mapX(gx)} y={194} textAnchor="middle" fill="#94a3b8" fontSize="11">
              {gx}
            </text>
          </g>
        ))}
        {[0, 2, 4, 6, 8].map((gy) => (
          <g key={`gy-${gy}`}>
            <line
              x1={38}
              y1={mapY(gy)}
              x2={300}
              y2={mapY(gy)}
              stroke="#1e293b"
              strokeWidth="1"
            />
            <text x={28} y={mapY(gy) + 4} textAnchor="end" fill="#94a3b8" fontSize="11">
              {gy}
            </text>
          </g>
        ))}
        <line x1={mapX(0)} y1={14} x2={mapX(0)} y2={182} stroke="#64748b" strokeWidth="2" />
        <line x1={38} y1={mapY(0)} x2={302} y2={mapY(0)} stroke="#64748b" strokeWidth="2" />
        <line
          x1={mapX(0)}
          y1={mapY(1)}
          x2={mapX(4)}
          y2={mapY(9)}
          stroke="#a78bfa"
          strokeWidth="3"
        />
        <circle cx={mapX(1)} cy={mapY(3)} r="5.5" fill="#38bdf8" />
        <text x={mapX(1) + 9} y={mapY(3) + 4} fill="#e0f2fe" fontSize="12" fontWeight="bold">
          A(1; 3)
        </text>
        <circle cx={mapX(3)} cy={mapY(7)} r="5.5" fill="#38bdf8" />
        <text x={mapX(3) + 9} y={mapY(7) + 4} fill="#e0f2fe" fontSize="12" fontWeight="bold">
          B(3; 7)
        </text>
        <circle cx={mapX(2)} cy={mapY(5)} r="5.5" fill="#fbbf24" stroke="#0f172a" strokeWidth="2" />
        <text x={mapX(2) + 9} y={mapY(5) + 4} fill="#fde68a" fontSize="12" fontWeight="bold">
          M(?; ?)
        </text>
      </svg>
    </div>
  );
};

export const KeypadModal: React.FC<KeypadModalProps> = ({
  puzzle,
  objectName,
  objectDescription,
  objectConsoleType,
  isSolved = false,
  canToggleOpen = false,
  objectState = 'default',
  onToggleOpen,
  initialProgress,
  onProgressChange,
  onSolved,
  exercisePlaceId,
  exercisePlaceName,
  exerciseAdventureName,
  exerciseSurfaceKind,
  exerciseSurfaceLabel,
  exerciseConsoleType,
  exerciseSlotConfigs,
  exerciseDeck = [],
  exerciseSolvedIndices = [],
  exerciseDrafts = {},
  exerciseMeta,
  onExerciseMetaChange,
  onExerciseDraftChange,
  onExerciseSlotSolved,
  usableItemAction,
  usableItemFeedback,
  onClose,
}) => {
  const hasPuzzle = Boolean(puzzle);
  const hasExercises = Boolean(exercisePlaceId && exerciseDeck.length > 0);
  const [activeMode, setActiveMode] = useState<'puzzle' | 'exercises'>(() =>
    hasPuzzle ? 'puzzle' : 'exercises'
  );

  // Stato enigma di storia (MAP_PUZZLES)
  const [puzzleInput, setPuzzleInput] = useState<string>(() => initialProgress?.input ?? '');
  const [showPuzzleHint, setShowPuzzleHint] = useState<boolean>(() =>
    Boolean(initialProgress?.hintOpened)
  );
  const [puzzleHintLevel, setPuzzleHintLevel] = useState<1 | 2 | 3>(
    () => initialProgress?.selectedHintLevel ?? puzzle?.difficultyLevel ?? 1
  );
  const didMountPuzzleRef = React.useRef(false);

  // Stato esercizi ordinati per luogo (Nucleo 3x L1 + 3x L2, Approfondimenti 2x L3)
  const initialSlotIndex = useMemo(() => {
    if (
      exerciseMeta &&
      Number.isInteger(exerciseMeta.activeSlotIndex) &&
      exerciseMeta.activeSlotIndex >= 0 &&
      exerciseMeta.activeSlotIndex < exerciseDeck.length
    ) {
      return exerciseMeta.activeSlotIndex;
    }
    const firstUnsolved = exerciseDeck.findIndex(
      (slot) => !exerciseSolvedIndices.includes(slot.slotIndex)
    );
    return firstUnsolved >= 0 ? firstUnsolved : 0;
  }, [exerciseDeck, exerciseMeta, exerciseSolvedIndices]);

  const [activeSlotIdx, setActiveSlotIdx] = useState<number>(initialSlotIndex);
  const [exerciseInput, setExerciseInput] = useState<string>(() => {
    if (!exercisePlaceId) return '';
    return exerciseDrafts[makeExerciseDraftKey(exercisePlaceId, initialSlotIndex)] ?? '';
  });
  const exerciseInputRef = React.useRef<string>(exerciseInput);
  exerciseInputRef.current = exerciseInput;
  const [showExerciseHint, setShowExerciseHint] = useState<boolean>(() =>
    Boolean(exerciseMeta?.hintOpened)
  );
  const [exerciseHintLevel, setExerciseHintLevel] = useState<1 | 2 | 3>(
    () =>
      exerciseMeta?.selectedHintLevel ??
      exerciseDeck[initialSlotIndex]?.difficultyLevel ??
      1
  );
  const [justCompletedSlotMsg, setJustCompletedSlotMsg] = useState<string | null>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const currentSlot = exerciseDeck[activeSlotIdx] ?? exerciseDeck[0];
  const isCurrentSlotSolved = Boolean(
    currentSlot && exerciseSolvedIndices.includes(currentSlot.slotIndex)
  );

  const hasAnyExerciseDraft = useMemo(() => {
    if (!exercisePlaceId) return false;
    return Object.entries(exerciseDrafts).some(
      ([k, val]) => k.startsWith(`${exercisePlaceId}::`) && val.length > 0
    );
  }, [exerciseDrafts, exercisePlaceId]);

  const placeExProgress = useMemo(() => {
    if (!exercisePlaceId || exerciseDeck.length === 0) return null;
    return getPlaceExerciseProgress(
      exercisePlaceId,
      exerciseDeck[0].adventureId,
      exerciseSolvedIndices,
      hasAnyExerciseDraft
    );
  }, [exercisePlaceId, exerciseDeck, exerciseSolvedIndices, hasAnyExerciseDraft]);

  const solvedCount = placeExProgress?.solvedCount ?? 0;
  const totalExercises = exerciseDeck.length;
  const progressPercent = placeExProgress?.percent ?? 0;
  const completed70 = placeExProgress?.completed70 ?? false;

  const activeSurfaceKind: PuzzleSurfaceKind =
    activeMode === 'puzzle' && puzzle
      ? puzzle.surfaceKind
      : exerciseSurfaceKind ?? puzzle?.surfaceKind ?? 'stone_slab';

  const activeSurfaceLabel =
    activeMode === 'puzzle' && puzzle
      ? puzzle.surfaceLabel
      : exerciseSurfaceLabel ?? puzzle?.surfaceLabel ?? 'Lastra delle Prove';

  const activeSlotConfig =
    activeMode === 'exercises' && currentSlot
      ? exerciseSlotConfigs?.[currentSlot.slotNumber]
      : undefined;

  const activeConsoleType: ObjectConsoleType =
    activeMode === 'puzzle' && puzzle
      ? puzzle.consoleType ?? objectConsoleType
      : activeSlotConfig?.consoleType ??
        exerciseConsoleType ??
        objectConsoleType ??
        puzzle?.consoleType ??
        'parchment_keypad';

  const activeConsoleConfig: ObjectConsoleConfig | undefined =
    activeMode === 'puzzle' && puzzle
      ? puzzle.interactionConfig
      : activeSlotConfig?.config;

  const surfaceStyles = getSurfaceFrameClasses(activeSurfaceKind);

  // Salvataggio continuo bozza enigma di storia
  useEffect(() => {
    if (!puzzle) return;
    if (!didMountPuzzleRef.current) {
      didMountPuzzleRef.current = true;
      return;
    }
    if (!isSolved) {
      onProgressChange?.(puzzle.id, {
        input: puzzleInput,
        hintOpened: showPuzzleHint,
        selectedHintLevel: puzzleHintLevel,
      });
    }
  }, [puzzleInput, showPuzzleHint, puzzleHintLevel, isSolved, puzzle, onProgressChange]);

  const selectExerciseSlot = (nextIdx: number) => {
    if (!exercisePlaceId || !exerciseDeck[nextIdx]) return;
    if (currentSlot && !isCurrentSlotSolved) {
      onExerciseDraftChange?.(exercisePlaceId, currentSlot.slotIndex, exerciseInput);
    }
    setActiveSlotIdx(nextIdx);
    const nextSlot = exerciseDeck[nextIdx];
    const savedDraft =
      exerciseDrafts[makeExerciseDraftKey(exercisePlaceId, nextSlot.slotIndex)] ?? '';
    exerciseInputRef.current = savedDraft;
    setExerciseInput(savedDraft);
    setExerciseHintLevel(nextSlot.difficultyLevel);
    onExerciseMetaChange?.(exercisePlaceId, {
      activeSlotIndex: nextIdx,
      selectedHintLevel: nextSlot.difficultyLevel,
    });
    setErrorMsg(null);
    setJustCompletedSlotMsg(null);
  };

  const activeInput = activeMode === 'puzzle' ? puzzleInput : exerciseInput;
  const setActiveInput = (updater: string | ((prev: string) => string)) => {
    if (activeMode === 'puzzle') {
      setPuzzleInput(updater);
      return;
    }
    const next =
      typeof updater === 'function' ? updater(exerciseInputRef.current) : updater;
    exerciseInputRef.current = next;
    setExerciseInput(next);
    if (exercisePlaceId && currentSlot && !isCurrentSlotSolved) {
      onExerciseDraftChange?.(exercisePlaceId, currentSlot.slotIndex, next);
    }
  };

  const handleConsoleChange = (nextValue: string) => {
    setErrorMsg(null);
    setJustCompletedSlotMsg(null);
    setActiveInput(nextValue);
  };

  const handleReturnToScene = () => {
    if (puzzle && !isSolved) {
      onProgressChange?.(puzzle.id, {
        input: puzzleInput,
        hintOpened: showPuzzleHint,
        selectedHintLevel: puzzleHintLevel,
      });
    }
    if (exercisePlaceId && currentSlot) {
      onExerciseMetaChange?.(exercisePlaceId, {
        activeSlotIndex: activeSlotIdx,
        hintOpened: showExerciseHint,
        selectedHintLevel: exerciseHintLevel,
      });
      if (!isCurrentSlotSolved) {
        onExerciseDraftChange?.(exercisePlaceId, currentSlot.slotIndex, exerciseInput);
      }
    }
    onClose();
  };

  const handleSubmit = () => {
    const rawCandidate =
      activeConsoleType === 'analog_dial'
        ? normalizeAnalogDialValue(activeInput)
        : activeInput;

    if (activeMode === 'puzzle' && puzzle) {
      if (isSolved) return;
      if (!rawCandidate.trim()) {
        setErrorMsg('Imposta una risposta sulla console dell’oggetto prima di confermare.');
        return;
      }
      if (isPuzzleAnswerCorrect(puzzle, rawCandidate)) {
        onSolved?.(puzzle);
      } else {
        setErrorMsg('Non è ancora la risposta giusta: leggi la spinta e riprova!');
        if (!showPuzzleHint) {
          setShowPuzzleHint(true);
          setPuzzleHintLevel(1);
        }
      }
      return;
    }

    if (activeMode === 'exercises' && exercisePlaceId && currentSlot) {
      if (isCurrentSlotSolved) return;
      if (!rawCandidate.trim()) {
        setErrorMsg('Imposta una risposta sulla console dell’oggetto prima di confermare.');
        return;
      }
      if (checkExerciseAnswer(currentSlot.puzzle, rawCandidate)) {
        setErrorMsg(null);
        onExerciseSlotSolved?.(exercisePlaceId, currentSlot.slotIndex, currentSlot);
        const nextSolvedCount = exerciseSolvedIndices.includes(currentSlot.slotIndex)
          ? solvedCount
          : solvedCount + 1;
        const nextPercent = Math.round((nextSolvedCount / totalExercises) * 100);
        setJustCompletedSlotMsg(
          `Prova ${currentSlot.slotNumber} (Livello ${currentSlot.difficultyLevel}) completata! Avanzamento: ${nextSolvedCount}/${totalExercises} (${nextPercent}%).`
        );
      } else {
        setErrorMsg('Risposta non corretta: leggi la spinta qui sopra e riprova!');
        if (!showExerciseHint) {
          setShowExerciseHint(true);
          setExerciseHintLevel(1);
          onExerciseMetaChange?.(exercisePlaceId, {
            activeSlotIndex: activeSlotIdx,
            hintOpened: true,
            selectedHintLevel: 1,
          });
        }
      }
    }
  };

  const isActiveModeSolved =
    activeMode === 'puzzle' ? isSolved : isCurrentSlotSolved;

  const keypadMode =
    activeMode === 'puzzle' && puzzle ? puzzle.keypadMode : 'numeric';

  const expectedSteleTokens = useMemo(() => {
    if (activeMode === 'puzzle' && puzzle) {
      return puzzle.acceptedAnswers
        .map((ans) => normalizePuzzleAnswer(ans))
        .filter((tok) => /^[0-9]+$/.test(tok));
    }
    if (activeMode === 'exercises' && currentSlot) {
      const tok = normalizeMathAnswerToken(currentSlot.puzzle.correctAnswer);
      return /^[0-9]+$/.test(tok) ? [tok] : [];
    }
    return [];
  }, [activeMode, puzzle, currentSlot]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleReturnToScene();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const nextUnsolvedIndex = exerciseDeck.findIndex(
    (s, idx) => idx > activeSlotIdx && !exerciseSolvedIndices.includes(s.slotIndex)
  );
  const fallbackUnsolvedIndex = exerciseDeck.findIndex(
    (s) => !exerciseSolvedIndices.includes(s.slotIndex)
  );
  const recommendedNextIndex =
    nextUnsolvedIndex >= 0 ? nextUnsolvedIndex : fallbackUnsolvedIndex;

  const renderIntegratedConsole = () => {
    if (isActiveModeSolved) return null;
    switch (activeConsoleType) {
      case 'stele_digits':
        return (
          <SteleDigitsConsole
            value={activeInput}
            expectedTokens={expectedSteleTokens}
            errorMsg={errorMsg}
            onChange={handleConsoleChange}
            onSubmit={handleSubmit}
            onClearError={() => setErrorMsg(null)}
          />
        );
      case 'analog_dial':
        return (
          <AnalogDialConsole
            value={activeInput}
            errorMsg={errorMsg}
            onChange={handleConsoleChange}
            onSubmit={handleSubmit}
            onClearError={() => setErrorMsg(null)}
          />
        );
      case 'chalkboard_tiles':
        return (
          <ChalkboardTilesConsole
            value={activeInput}
            errorMsg={errorMsg}
            onChange={handleConsoleChange}
            onSubmit={handleSubmit}
            onClearError={() => setErrorMsg(null)}
          />
        );
      case 'combination_lock':
        return (
          <CombinationLockConsole
            value={activeInput}
            errorMsg={errorMsg}
            onChange={handleConsoleChange}
            onSubmit={handleSubmit}
            onClearError={() => setErrorMsg(null)}
          />
        );
      case 'fraction_pie':
        return (
          <FractionPieConsole
            value={activeInput}
            config={activeConsoleConfig}
            errorMsg={errorMsg}
            onChange={handleConsoleChange}
            onSubmit={handleSubmit}
            onClearError={() => setErrorMsg(null)}
          />
        );
      case 'number_line':
        return (
          <NumberLineConsole
            value={activeInput}
            config={activeConsoleConfig}
            errorMsg={errorMsg}
            onChange={handleConsoleChange}
            onSubmit={handleSubmit}
            onClearError={() => setErrorMsg(null)}
          />
        );
      case 'balance_scale':
        return (
          <BalanceScaleConsole
            value={activeInput}
            config={activeConsoleConfig}
            errorMsg={errorMsg}
            onChange={handleConsoleChange}
            onSubmit={handleSubmit}
            onClearError={() => setErrorMsg(null)}
          />
        );
      case 'coordinate_grid':
        return (
          <CoordinateGridConsole
            value={activeInput}
            config={activeConsoleConfig}
            errorMsg={errorMsg}
            onChange={handleConsoleChange}
            onSubmit={handleSubmit}
            onClearError={() => setErrorMsg(null)}
          />
        );
      case 'order_tiles':
        return (
          <OrderTilesConsole
            value={activeInput}
            config={activeConsoleConfig}
            errorMsg={errorMsg}
            onChange={handleConsoleChange}
            onSubmit={handleSubmit}
            onClearError={() => setErrorMsg(null)}
          />
        );
      case 'measure_ruler':
        return (
          <MeasureRulerConsole
            value={activeInput}
            config={activeConsoleConfig}
            errorMsg={errorMsg}
            onChange={handleConsoleChange}
            onSubmit={handleSubmit}
            onClearError={() => setErrorMsg(null)}
          />
        );
      case 'data_table':
        return (
          <DataTableConsole
            value={activeInput}
            config={activeConsoleConfig}
            errorMsg={errorMsg}
            onChange={handleConsoleChange}
            onSubmit={handleSubmit}
            onClearError={() => setErrorMsg(null)}
          />
        );
      case 'parchment_keypad':
      default:
        return (
          <ParchmentKeypadConsole
            value={activeInput}
            keypadMode={keypadMode}
            errorMsg={errorMsg}
            onChange={handleConsoleChange}
            onSubmit={handleSubmit}
            onClearError={() => setErrorMsg(null)}
          />
        );
    }
  };

  return (
    <div
      role="region"
      aria-labelledby="keypad-puzzle-title"
      data-testid="keypad-modal"
      className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center pt-[8.0cqh] pb-[1.2cqh]"
    >
      {/* Superficie integrata dell'oggetto di gioco con la propria console incorporata */}
      <section
        data-testid="in-world-game-surface"
        data-surface-kind={activeSurfaceKind}
        data-console-type={activeConsoleType}
        className={`pointer-events-auto relative w-[56cqw] max-h-[82cqh] overflow-y-auto rounded-[1.5cqh] px-[1.4cqw] py-[0.95cqh] flex flex-col gap-[0.6cqh] ${surfaceStyles.container}`}
      >
        <header className="flex items-start justify-between gap-[0.9cqw]">
          <div className="min-w-0 space-y-[0.25cqh]">
            <div className="flex flex-wrap items-center gap-[0.45cqw]">
              <span
                className={`px-[0.65cqw] py-[0.16cqh] rounded-[0.55cqh] border text-[1.4cqh] font-bold uppercase tracking-wider ${surfaceStyles.badge}`}
              >
                {activeSurfaceLabel}
              </span>
              <span
                data-testid="object-console-type-badge"
                className="px-[0.55cqw] py-[0.14cqh] rounded-[0.55cqh] bg-slate-900/75 border border-amber-400/45 text-amber-200 text-[1.32cqh] font-semibold"
              >
                {CONSOLE_TYPE_LABELS[activeConsoleType]}
              </span>

              {canToggleOpen && onToggleOpen && (
                <button
                  type="button"
                  onClick={onToggleOpen}
                  className={`min-h-[3.5cqh] px-[0.7cqw] rounded-[0.6cqh] border text-[1.4cqh] font-semibold flex items-center gap-[0.3cqw] cursor-pointer ${surfaceStyles.hintBtn}`}
                >
                  <LockOpen className="w-[1.5cqh] h-[1.5cqh]" aria-hidden="true" />
                  <span>{objectState === 'open' ? 'Chiudi sportello' : 'Apri sportello'}</span>
                </button>
              )}

              {usableItemAction && (
                <button
                  type="button"
                  onClick={usableItemAction.onUse}
                  data-testid="surface-use-item-btn"
                  className="min-h-[3.5cqh] px-[0.8cqw] rounded-[0.6cqh] bg-amber-500 hover:bg-amber-400 border border-amber-300 text-slate-950 text-[1.45cqh] font-bold flex items-center gap-[0.3cqw] cursor-pointer shadow-sm"
                >
                  <Sparkles className="w-[1.5cqh] h-[1.5cqh]" aria-hidden="true" />
                  <span>Usa {usableItemAction.itemName}</span>
                </button>
              )}
            </div>

            <h2
              id="keypad-puzzle-title"
              className={`font-display text-[2.4cqh] font-bold leading-tight ${surfaceStyles.title}`}
            >
              {activeMode === 'puzzle' && puzzle
                ? `${objectName} — ${puzzle.title}`
                : `${objectName} — Prove di ${exercisePlaceName ?? 'Terrarkana'}`}
            </h2>
            <p
              data-testid="surface-object-description"
              className={`text-[1.65cqh] leading-snug ${surfaceStyles.desc}`}
            >
              {usableItemFeedback ?? objectDescription}
            </p>
          </div>

          <button
            type="button"
            onClick={handleReturnToScene}
            data-testid="back-to-scene-btn"
            className={`min-h-[4.6cqh] px-[0.95cqw] rounded-[0.9cqh] border text-[1.68cqh] font-bold flex items-center gap-[0.35cqw] shrink-0 cursor-pointer shadow-sm ${surfaceStyles.backBtn}`}
          >
            <ArrowLeft className="w-[1.75cqh] h-[1.75cqh]" aria-hidden="true" />
            <span>Torna alla scena</span>
          </button>
        </header>

        {/* Selettore compatto quando l'oggetto integra sia l'enigma di storia sia la sequenza degli 8 esercizi */}
        {hasPuzzle && hasExercises && (
          <div className="flex items-center gap-[0.55cqw] pt-[0.15cqh]">
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setActiveMode('puzzle');
              }}
              data-testid="puzzle-mode-tab"
              className={`min-h-[3.8cqh] px-[0.9cqw] rounded-[0.7cqh] border text-[1.5cqh] font-bold cursor-pointer ${
                activeMode === 'puzzle' ? surfaceStyles.slotActive : surfaceStyles.slotIdle
              }`}
            >
              Enigma del Luogo
            </button>
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setActiveMode('exercises');
              }}
              data-testid="exercise-mode-tab"
              className={`min-h-[3.8cqh] px-[0.9cqw] rounded-[0.7cqh] border text-[1.5cqh] font-bold cursor-pointer ${
                activeMode === 'exercises' ? surfaceStyles.slotActive : surfaceStyles.slotIdle
              }`}
            >
              Prove del Luogo ({solvedCount}/{totalExercises})
            </button>
          </div>
        )}

        {activeMode === 'puzzle' && puzzle ? (
          <>
            {activeConsoleType !== 'coordinate_grid' && (
              <PuzzleDiagram kind={puzzle.diagramKind} />
            )}

            {isSolved ? (
              <div
                data-testid="puzzle-solved-badge"
                className="rounded-[1.0cqh] bg-emerald-950/92 border border-emerald-500/65 px-[1.2cqw] py-[0.85cqh] text-emerald-100 flex items-center gap-[0.65cqw]"
              >
                <CheckCircle2 className="w-[2.3cqh] h-[2.3cqh] text-emerald-300 shrink-0" aria-hidden="true" />
                <div className="space-y-[0.18cqh]">
                  <div className="text-[1.8cqh] font-bold text-emerald-200">
                    {puzzle.rewardItemId.startsWith('mappa_')
                      ? 'Mappa già conquistata'
                      : 'Enigma già risolto'}
                  </div>
                  <div className="text-[1.65cqh] text-emerald-100/95 leading-snug">
                    {puzzle.successFeedback}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <p className={`text-[1.85cqh] leading-snug font-semibold ${surfaceStyles.prompt}`}>
                  {puzzle.prompt}
                </p>

                <div className="space-y-[0.5cqh]">
                  <button
                    type="button"
                    data-testid="puzzle-hint-btn"
                    onClick={() => {
                      if (!showPuzzleHint) {
                        setShowPuzzleHint(true);
                        setPuzzleHintLevel(1);
                      } else if (puzzleHintLevel < 3) {
                        setPuzzleHintLevel((prev) => (prev === 1 ? 2 : 3));
                      } else {
                        setShowPuzzleHint(false);
                      }
                    }}
                    className={`min-h-[3.9cqh] px-[0.9cqw] rounded-[0.8cqh] border text-[1.6cqh] font-semibold flex items-center gap-[0.4cqw] cursor-pointer ${surfaceStyles.hintBtn}`}
                  >
                    <HelpCircle className="w-[1.7cqh] h-[1.7cqh]" aria-hidden="true" />
                    <span>
                      {!showPuzzleHint
                        ? 'Chiedi un aiuto'
                        : puzzleHintLevel === 1
                        ? 'Chiedi un aiuto (Indizio)'
                        : puzzleHintLevel === 2
                        ? 'Chiedi un aiuto (Soluzione guidata)'
                        : 'Nascondi aiuto'}
                    </span>
                  </button>

                  {showPuzzleHint && (() => {
                    const hints = getPuzzleHintsByDifficulty(puzzle);
                    const activeHint = hints[puzzleHintLevel];
                    return (
                      <div
                        data-testid="puzzle-hint-box"
                        className={`rounded-[0.85cqh] border px-[0.95cqw] py-[0.65cqh] text-[1.58cqh] leading-snug space-y-[0.4cqh] ${surfaceStyles.hintBox}`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-[0.5cqw]">
                          <span className="font-bold">
                            {activeHint.characterName} · {activeHint.tierLabel ?? HINT_TIER_LABELS[puzzleHintLevel]}
                          </span>
                          <div className="flex items-center gap-[0.3cqw]">
                            {([1, 2, 3] as const).map((lvl) => (
                              <button
                                key={lvl}
                                type="button"
                                data-testid={`puzzle-hint-level-${lvl}`}
                                onClick={() => setPuzzleHintLevel(lvl)}
                                className={`min-h-[3.2cqh] px-[0.6cqw] rounded-[0.55cqh] border text-[1.35cqh] font-bold cursor-pointer ${
                                  puzzleHintLevel === lvl
                                    ? surfaceStyles.slotActive
                                    : surfaceStyles.slotIdle
                                }`}
                              >
                                {HINT_TIER_LABELS[lvl]}
                              </button>
                            ))}
                          </div>
                        </div>
                        <p>{activeHint.text}</p>
                      </div>
                    );
                  })()}
                </div>
              </>
            )}
          </>
        ) : currentSlot ? (
          <div className="space-y-[0.65cqh]" data-testid="exercise-deck-panel">
            {/* Riga progressione: Nucleo (6) + Approfondimenti (2), stato e soglia 70% */}
            <div className="flex flex-wrap items-center justify-between gap-[0.55cqw] rounded-[0.95cqh] bg-slate-950/90 border border-slate-700/80 px-[0.9cqw] py-[0.6cqh]">
              <div className="flex flex-wrap items-center gap-[0.4cqw]">
                <span
                  data-testid="exercise-level-badge"
                  className="px-[0.6cqw] py-[0.18cqh] rounded-[0.55cqh] bg-amber-500/20 border border-amber-400/55 text-amber-200 text-[1.42cqh] font-bold"
                >
                  {exerciseAdventureName ?? currentSlot.adventureId} · Livello {currentSlot.difficultyLevel}
                </span>
                <span
                  data-testid="exercise-section-badge"
                  className={`px-[0.55cqw] py-[0.18cqh] rounded-[0.55cqh] border text-[1.4cqh] font-bold ${
                    currentSlot.sectionKind === 'nucleo'
                      ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-200'
                      : 'bg-violet-500/15 border-violet-400/45 text-violet-200'
                  }`}
                >
                  {currentSlot.sectionKind === 'nucleo' ? 'Nucleo' : 'Approfondimento'}
                </span>
                <span
                  data-testid="exercise-topic-badge"
                  className="px-[0.6cqw] py-[0.18cqh] rounded-[0.55cqh] bg-sky-500/15 border border-sky-400/45 text-sky-200 text-[1.42cqh] font-semibold"
                >
                  {currentSlot.topicTag}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-[0.5cqw]">
                {placeExProgress && (
                  <span
                    data-testid="exercise-status-badge"
                    className={`px-[0.55cqw] py-[0.16cqh] rounded-[0.55cqh] border text-[1.4cqh] font-bold ${
                      placeExProgress.status === 'completato'
                        ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                        : placeExProgress.status === 'in_corso'
                        ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                        : 'bg-slate-900 border-slate-600 text-slate-300'
                    }`}
                  >
                    {placeExProgress.statusLabel}
                  </span>
                )}
                <div
                  data-testid="exercise-progress-badge"
                  className={`text-[1.48cqh] font-bold ${
                    completed70 ? 'text-emerald-300' : 'text-slate-200'
                  }`}
                >
                  {solvedCount}/{totalExercises} ({progressPercent}% · Soglia {COMPLETION_THRESHOLD_PERCENT}%
                  {completed70 ? ' raggiunta' : ''})
                </div>
              </div>
            </div>

            {placeExProgress && (
              <div className="flex flex-wrap items-center justify-between gap-[0.5cqw] text-[1.42cqh] text-slate-300 px-[0.3cqw]">
                <span data-testid="exercise-nucleo-badge">
                  Nucleo: {placeExProgress.nucleoSolved}/{placeExProgress.nucleoTotal}
                </span>
                <span data-testid="exercise-approfondimenti-badge">
                  Approfondimenti: {placeExProgress.approfondimentiSolved}/{placeExProgress.approfondimentiTotal}
                </span>
              </div>
            )}

            {/* Selettore ordinato degli 8 esercizi del luogo */}
            <div className="grid grid-cols-8 gap-[0.35cqw]">
              {exerciseDeck.map((slot, idx) => {
                const slotSolved = exerciseSolvedIndices.includes(slot.slotIndex);
                const isSelected = idx === activeSlotIdx;
                return (
                  <button
                    key={slot.generatorId + '_' + slot.slotNumber}
                    type="button"
                    data-testid={`exercise-slot-btn-${slot.slotNumber}`}
                    data-difficulty-level={slot.difficultyLevel}
                    onClick={() => selectExerciseSlot(idx)}
                    className={`min-h-[3.7cqh] rounded-[0.65cqh] border px-[0.25cqw] flex items-center justify-center gap-[0.2cqw] text-[1.42cqh] font-bold cursor-pointer ${
                      isSelected
                        ? surfaceStyles.slotActive
                        : slotSolved
                        ? surfaceStyles.slotSolved
                        : surfaceStyles.slotIdle
                    }`}
                    title={`Esercizio ${slot.slotNumber} · Livello ${slot.difficultyLevel} (${slot.topicTag})`}
                  >
                    {slotSolved && <Check className="w-[1.35cqh] h-[1.35cqh] shrink-0" aria-hidden="true" />}
                    <span>{slot.slotNumber}·L{slot.difficultyLevel}</span>
                  </button>
                );
              })}
            </div>

            {/* Problema scritto sulla superficie dell'oggetto */}
            <div className="rounded-[0.95cqh] bg-slate-950/92 border border-slate-700 px-[1.05cqw] py-[0.8cqh] space-y-[0.55cqh]">
              <div className="text-[1.45cqh] font-bold uppercase tracking-wider text-slate-400">
                Esercizio {currentSlot.slotNumber} di {totalExercises}
              </div>
              <p
                data-testid="exercise-question-text"
                className="text-[1.82cqh] leading-snug font-semibold text-slate-100"
              >
                {formatMathText(currentSlot.puzzle.questionItalian)}
              </p>
              {currentSlot.puzzle.mathExpressionLatex && (
                <div
                  data-testid="exercise-math-box"
                  className="rounded-[0.75cqh] bg-slate-900 border border-slate-700 px-[0.9cqw] py-[0.55cqh] text-center font-mono text-[2.3cqh] font-bold text-amber-200 tracking-wide"
                >
                  {formatMathText(currentSlot.puzzle.mathExpressionLatex)}
                </div>
              )}
            </div>

            {justCompletedSlotMsg && (
              <div
                data-testid="exercise-slot-feedback"
                className="rounded-[0.85cqh] bg-emerald-950/90 border border-emerald-500/70 px-[1.0cqw] py-[0.55cqh] text-[1.6cqh] font-semibold text-emerald-100"
              >
                {justCompletedSlotMsg}
              </div>
            )}

            {isCurrentSlotSolved ? (
              <div
                data-testid="exercise-solved-badge"
                className="rounded-[0.95cqh] bg-emerald-950/92 border border-emerald-500/65 px-[1.1cqw] py-[0.7cqh] text-emerald-100 flex items-center justify-between gap-[0.8cqw]"
              >
                <div className="flex items-center gap-[0.55cqw]">
                  <CheckCircle2 className="w-[2.1cqh] h-[2.1cqh] text-emerald-300 shrink-0" aria-hidden="true" />
                  <span className="text-[1.72cqh] font-bold text-emerald-200">
                    Prova {currentSlot.slotNumber} già superata
                  </span>
                </div>
                {recommendedNextIndex >= 0 && recommendedNextIndex !== activeSlotIdx && (
                  <button
                    type="button"
                    onClick={() => selectExerciseSlot(recommendedNextIndex)}
                    data-testid="next-exercise-btn"
                    className="min-h-[3.9cqh] px-[0.95cqw] rounded-[0.75cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 text-[1.55cqh] font-bold flex items-center gap-[0.35cqw] cursor-pointer"
                  >
                    <span>Prossimo esercizio</span>
                    <ArrowRight className="w-[1.6cqh] h-[1.6cqh]" aria-hidden="true" />
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-[0.5cqh]">
                <button
                  type="button"
                  data-testid="exercise-hint-btn"
                  onClick={() => {
                    let nextOpen = showExerciseHint;
                    let nextLevel: 1 | 2 | 3 = exerciseHintLevel;
                    if (!showExerciseHint) {
                      nextOpen = true;
                      nextLevel = 1;
                    } else if (exerciseHintLevel < 3) {
                      nextOpen = true;
                      nextLevel = exerciseHintLevel === 1 ? 2 : 3;
                    } else {
                      nextOpen = false;
                    }
                    setShowExerciseHint(nextOpen);
                    setExerciseHintLevel(nextLevel);
                    if (exercisePlaceId) {
                      onExerciseMetaChange?.(exercisePlaceId, {
                        activeSlotIndex: activeSlotIdx,
                        hintOpened: nextOpen,
                        selectedHintLevel: nextLevel,
                      });
                    }
                  }}
                  className={`min-h-[3.9cqh] px-[0.9cqw] rounded-[0.8cqh] border text-[1.58cqh] font-semibold flex items-center gap-[0.4cqw] cursor-pointer ${surfaceStyles.hintBtn}`}
                >
                  <HelpCircle className="w-[1.7cqh] h-[1.7cqh]" aria-hidden="true" />
                  <span>
                    {!showExerciseHint
                      ? 'Chiedi un aiuto'
                      : exerciseHintLevel === 1
                      ? 'Chiedi un aiuto (Indizio)'
                      : exerciseHintLevel === 2
                      ? 'Chiedi un aiuto (Soluzione guidata)'
                      : 'Nascondi aiuto'}
                  </span>
                </button>

                {showExerciseHint && exercisePlaceId && (() => {
                  const placeHints = getPlaceHintsByDifficulty(exercisePlaceId);
                  const activePlaceHint = placeHints[exerciseHintLevel];
                  const guidedSteps =
                    exerciseHintLevel === 3
                      ? currentSlot.puzzle.explanationStepsItalian.slice(
                          0,
                          Math.max(0, currentSlot.puzzle.explanationStepsItalian.length - 1)
                        )
                      : [];
                  return (
                    <div
                      data-testid="exercise-hint-box"
                      className={`rounded-[0.85cqh] border px-[0.95cqw] py-[0.65cqh] text-[1.55cqh] leading-snug space-y-[0.4cqh] ${surfaceStyles.hintBox}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-[0.5cqw]">
                        <span data-testid="exercise-hint-character" className="font-bold">
                          {activePlaceHint.characterName} · {activePlaceHint.tierLabel ?? HINT_TIER_LABELS[exerciseHintLevel]}
                        </span>
                        <div className="flex items-center gap-[0.3cqw]">
                          {([1, 2, 3] as const).map((lvl) => (
                            <button
                              key={lvl}
                              type="button"
                              data-testid={`exercise-hint-level-${lvl}`}
                              onClick={() => {
                                setExerciseHintLevel(lvl);
                                onExerciseMetaChange?.(exercisePlaceId, {
                                  activeSlotIndex: activeSlotIdx,
                                  hintOpened: true,
                                  selectedHintLevel: lvl,
                                });
                              }}
                              className={`min-h-[3.2cqh] px-[0.6cqw] rounded-[0.55cqh] border text-[1.35cqh] font-bold cursor-pointer ${
                                exerciseHintLevel === lvl
                                  ? surfaceStyles.slotActive
                                  : surfaceStyles.slotIdle
                              }`}
                            >
                              {HINT_TIER_LABELS[lvl]}
                            </button>
                          ))}
                        </div>
                      </div>
                      <p data-testid="exercise-hint-text">{activePlaceHint.text}</p>
                      {exerciseHintLevel === 2 && currentSlot.puzzle.hintItalian && (
                        <p className="text-[1.45cqh] opacity-90 border-t border-current/20 pt-[0.35cqh]">
                          {formatMathText(currentSlot.puzzle.hintItalian)}
                        </p>
                      )}
                      {exerciseHintLevel === 3 && guidedSteps.length > 0 && (
                        <div className="text-[1.45cqh] opacity-95 border-t border-current/20 pt-[0.35cqh] space-y-[0.2cqh]">
                          {guidedSteps.map((step, i) => (
                            <p key={i}>
                              {i + 1}. {formatMathText(step)}
                            </p>
                          ))}
                          <p className="font-semibold italic">
                            Ora completa tu l’ultimo passaggio!
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        ) : null}
        {renderIntegratedConsole()}
      </section>
    </div>
  );
};
