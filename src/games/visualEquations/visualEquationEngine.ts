import { PRNG } from '../../core/prng.ts';
import { generateNumericDistractors } from '../../generators/mathUtils.ts';
import { GeneratedPuzzle, Difficulty } from '../../core/types.ts';

export interface VisualEquationItem {
  id: string;
  name: string;
  emoji: string;
  value: number;
}

export interface EquationRow {
  items: { emoji: string; multiplier?: number; name: string }[];
  operator: '+' | '-' | '×';
  result: number;
}

export interface VisualEquationData {
  items: VisualEquationItem[];
  rows: EquationRow[];
  targetItem: VisualEquationItem;
  targetOperation?: {
    itemA: VisualEquationItem;
    itemB: VisualEquationItem;
    operator: '+' | '-' | '×';
  };
}

const FRUIT_ITEMS = [
  { id: 'mela', name: 'Mela', emoji: '🍎' },
  { id: 'banana', name: 'Banana', emoji: '🍌' },
  { id: 'pera', name: 'Pera', emoji: '🍐' },
  { id: 'uva', name: 'Grappolo d\'Uva', emoji: '🍇' },
  { id: 'arancia', name: 'Arancia', emoji: '🍊' },
  { id: 'fragola', name: 'Fragola', emoji: '🍓' },
  { id: 'ciliegia', name: 'Ciliegia', emoji: '🍒' },
  { id: 'anguria', name: 'Fetta d\'Anguria', emoji: '🍉' },
];

export function generateVisualEquation(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
  const prng = new PRNG(seed ?? Date.now());
  const selectedFruit = prng.sample(FRUIT_ITEMS, 3);

  let valA: number, valB: number, valC: number;

  if (difficulty === 'EASY') {
    valA = prng.choice([2, 4, 5, 6, 8, 10]);
    valB = prng.choice([3, 4, 5, 7]);
    valC = prng.choice([2, 3, 5, 6]);
  } else if (difficulty === 'MEDIUM') {
    valA = prng.choice([6, 8, 10, 12, 14]);
    valB = prng.choice([5, 7, 9, 11, 13]);
    valC = prng.choice([4, 6, 8, 15]);
  } else {
    valA = prng.choice([7, 9, 12, 15, 18]);
    valB = prng.choice([6, 8, 11, 14, 16]);
    valC = prng.choice([5, 7, 13, 17]);
  }

  const itemA: VisualEquationItem = { ...selectedFruit[0], value: valA };
  const itemB: VisualEquationItem = { ...selectedFruit[1], value: valB };
  const itemC: VisualEquationItem = { ...selectedFruit[2], value: valC };

  // Row 1: itemA + itemA = 2 * valA
  const row1: EquationRow = {
    items: [
      { emoji: itemA.emoji, name: itemA.name },
      { emoji: itemA.emoji, name: itemA.name },
    ],
    operator: '+',
    result: valA * 2,
  };

  // Row 2: itemA + itemB = valA + valB
  const row2: EquationRow = {
    items: [
      { emoji: itemA.emoji, name: itemA.name },
      { emoji: itemB.emoji, name: itemB.name },
    ],
    operator: '+',
    result: valA + valB,
  };

  // Row 3: itemB + itemC = valB + valC (or itemB * itemC in HARD)
  const isHardMult = difficulty === 'HARD';
  const row3: EquationRow = {
    items: [
      { emoji: itemB.emoji, name: itemB.name },
      { emoji: itemC.emoji, name: itemC.name },
    ],
    operator: isHardMult ? '×' : '+',
    result: isHardMult ? valB * valC : valB + valC,
  };

  // Target: find value of ItemC
  const answer = valC;

  const visualData: VisualEquationData = {
    items: [itemA, itemB, itemC],
    rows: [row1, row2, row3],
    targetItem: itemC,
  };

  const steps = [
    `1. Dalla 1ª riga: ${itemA.emoji} + ${itemA.emoji} = ${row1.result} ➔ Ciascuna ${itemA.name} vale ${row1.result} : 2 = ${valA}.`,
    `2. Dalla 2ª riga: ${itemA.emoji} (${valA}) + ${itemB.emoji} = ${row2.result} ➔ ${itemB.name} vale ${row2.result} - ${valA} = ${valB}.`,
    isHardMult
      ? `3. Dalla 3ª riga: ${itemB.emoji} (${valB}) × ${itemC.emoji} = ${row3.result} ➔ ${itemC.name} vale ${row3.result} : ${valB} = ${valC}.`
      : `3. Dalla 3ª riga: ${itemB.emoji} (${valB}) + ${itemC.emoji} = ${row3.result} ➔ ${itemC.name} vale ${row3.result} - ${valB} = ${valC}.`,
    `Quindi il valore cercato è ${valC}.`,
  ];

  return {
    id: `visual_eq_${prng.initialSeed}_${prng.nextInt32()}`,
    puzzleTypeId: 'game_equazioni_visive',
    gradeLevel: difficulty === 'EASY' ? 6 : difficulty === 'MEDIUM' ? 7 : 8,
    difficulty,
    category: 'VISUAL_EQUATION',
    curriculumCode: 'REL-VIS-01',
    questionItalian: `Osserva il sistema di equazioni con la frutta e trova il valore numerico di: ${itemC.emoji} (${itemC.name})`,
    correctAnswer: String(answer),
    distractors: generateNumericDistractors(answer, prng, 3),
    explanationStepsItalian: steps,
    gameData: visualData as unknown as Record<string, unknown>,
  };
}
