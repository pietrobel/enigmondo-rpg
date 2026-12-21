import { PRNG } from '../../core/prng.ts';
import { generateNumericDistractors } from '../../generators/mathUtils.ts';
import { GeneratedPuzzle, Difficulty } from '../../core/types.ts';

export interface MagicSquareData {
  grid: (number | null)[][]; // 3x3 grid, null represents '?'
  fullGrid: number[][];
  magicSum: number;
  missingRow: number;
  missingCol: number;
  missingValue: number;
}

export function generateMagicSquare(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
  const prng = new PRNG(seed ?? Date.now());

  // Base Lo Shu Magic Square (Magic Sum = 15)
  const base = [
    [8, 1, 6],
    [3, 5, 7],
    [4, 9, 2],
  ];

  // Variations: multiplier (k) and shift (s)
  // M = 15 * k + 3 * s
  let k = 1;
  let s = 0;

  if (difficulty === 'MEDIUM') {
    k = prng.choice([2, 3]);
    s = prng.choice([0, 1, 2]);
  } else if (difficulty === 'HARD') {
    k = prng.choice([2, 4, 5]);
    s = prng.choice([3, 5, 7]);
  }

  const fullGrid = base.map((row) => row.map((val) => val * k + s));
  const magicSum = 15 * k + 3 * s;

  // Pick one cell to hide
  const mRow = prng.nextRange(0, 2);
  const mCol = prng.nextRange(0, 2);
  const missingValue = fullGrid[mRow][mCol];

  // Grid with hidden cell
  const grid: (number | null)[][] = fullGrid.map((row, r) =>
    row.map((val, c) => (r === mRow && c === mCol ? null : val))
  );

  const answer = missingValue;

  // Calculation explanation: calculate sum of row or column containing missing cell
  const otherValuesInRow = fullGrid[mRow].filter((_, c) => c !== mCol);
  const sumOther = otherValuesInRow.reduce((a, b) => a + b, 0);

  const steps = [
    `In un Quadrato Magico 3×3, la somma di ogni riga, colonna e diagonale è costante: Somma Magica = ${magicSum}.`,
    `Considerando la riga ${mRow + 1}: la somma dei valori presenti è ${otherValuesInRow.join(' + ')} = ${sumOther}.`,
    `Per raggiungere la costante magica ${magicSum}: ${magicSum} - ${sumOther} = ${missingValue}.`,
    `Il numero mancante nella casella contrassegnata è ${missingValue}.`,
  ];

  return {
    id: `magic_sq_${prng.initialSeed}_${prng.nextInt32()}`,
    puzzleTypeId: 'game_quadrati_magici',
    gradeLevel: difficulty === 'EASY' ? 6 : difficulty === 'MEDIUM' ? 7 : 8,
    difficulty,
    category: 'MAGIC_SQUARE',
    curriculumCode: 'NUM-MAG-01',
    questionItalian: `Completa il Quadrato Magico (somma di ogni riga, colonna e diagonale = ${magicSum}): qual è il numero al posto del punto interrogativo?`,
    correctAnswer: String(answer),
    distractors: generateNumericDistractors(answer, prng, 3),
    explanationStepsItalian: steps,
    gameData: {
      grid,
      fullGrid,
      magicSum,
      missingRow: mRow,
      missingCol: mCol,
      missingValue,
    },
  };
}
