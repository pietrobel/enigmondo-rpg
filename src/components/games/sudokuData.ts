import { PRNG } from '../../core/prng.ts';
import { LOGIC_LEVELS_PER_GAME, STAGES_PER_LOGIC_LEVEL } from '../../games/campaignTypes.ts';

export interface SudokuLevel {
  id: string;
  nameItalian: string;
  loreItalian: string;
  difficulty: 'Facile' | 'Medio' | 'Difficile';
  size: 4 | 6 | 9;
  boxWidth: number;
  boxHeight: number;
  initialGrid: (number | null)[][];
  solutionGrid: number[][];
  ruleExplanationItalian: string;
  hintItalian: string;
}

export const HANDCRAFTED_SUDOKU_LEVELS: SudokuLevel[] = [
  {
    id: 'sudoku_1_mini_4x4_introduttivo',
    nameItalian: "L'Atrio dei Quattro Pilastri (4×4)",
    loreItalian: 'Nelle prime sale di Hieron Arithmon, le cifre da 1 a 4 devono comparire una sola volta in ogni riga, colonna e riquadro 2×2.',
    difficulty: 'Facile',
    size: 4,
    boxWidth: 2,
    boxHeight: 2,
    initialGrid: [
      [1, 2, 3, 4],
      [3, 4, 1, 2],
      [2, 1, 4, null],
      [4, 3, 2, null],
    ],
    solutionGrid: [
      [1, 2, 3, 4],
      [3, 4, 1, 2],
      [2, 1, 4, 3],
      [4, 3, 2, 1],
    ],
    ruleExplanationItalian: "Nella 3ª riga ci sono [2, 1, 4]: manca solo il 3. Nella 4ª riga ci sono [4, 3, 2]: manca solo l'1.",
    hintItalian: 'Guarda la terza riga: ci sono già 1, 2 e 4. Quale numero da 1 a 4 manca?',
  },
  {
    id: 'sudoku_2_mini_4x4_quattro_vuote',
    nameItalian: 'La Crociera di Delfi (4×4)',
    loreItalian: 'Le quattro caselle angolari attendono le cifre giuste per armonizzare le linee.',
    difficulty: 'Facile',
    size: 4,
    boxWidth: 2,
    boxHeight: 2,
    initialGrid: [
      [null, 2, 3, 4],
      [3, null, 1, 2],
      [2, 1, null, 3],
      [4, 3, 2, null],
    ],
    solutionGrid: [
      [1, 2, 3, 4],
      [3, 4, 1, 2],
      [2, 1, 4, 3],
      [4, 3, 2, 1],
    ],
    ruleExplanationItalian: 'Riga 1: manca 1. Riga 2: manca 4. Riga 3: manca 4. Riga 4: manca 1.',
    hintItalian: 'In ciascuna riga manca un solo numero: leggile una alla volta.',
  },
  {
    id: 'sudoku_3_mini_4x4_sei_vuote',
    nameItalian: 'Il Quadrato di Apollo (4×4)',
    loreItalian: 'Sei caselle vuote si incrociano tra colonne e riquadri 2×2.',
    difficulty: 'Facile',
    size: 4,
    boxWidth: 2,
    boxHeight: 2,
    initialGrid: [
      [1, null, null, 4],
      [null, 4, 1, null],
      [2, 1, 4, 3],
      [4, null, 2, null],
    ],
    solutionGrid: [
      [1, 2, 3, 4],
      [3, 4, 1, 2],
      [2, 1, 4, 3],
      [4, 3, 2, 1],
    ],
    ruleExplanationItalian: "Nella 4ª riga mancano 3 e 1: in colonna 2 c'è già 1, quindi 3 in C2 e 1 in C4.",
    hintItalian: 'Usa la 3ª riga già completa per escludere numeri nelle colonne.',
  },
  {
    id: 'sudoku_4_mini_4x4_variante',
    nameItalian: 'Il Santuario di Eleusi (4×4)',
    loreItalian: 'Una diversa distribuzione delle quattro cifre primordiali.',
    difficulty: 'Facile',
    size: 4,
    boxWidth: 2,
    boxHeight: 2,
    initialGrid: [
      [2, 3, 4, 1],
      [4, null, 2, 3],
      [3, 2, null, 4],
      [1, 4, 3, 2],
    ],
    solutionGrid: [
      [2, 3, 4, 1],
      [4, 1, 2, 3],
      [3, 2, 1, 4],
      [1, 4, 3, 2],
    ],
    ruleExplanationItalian: 'Riga 2 e Riga 3 mancano entrambe della cifra 1.',
    hintItalian: 'Osserva la seconda e la terza riga: manca la medesima cifra.',
  },
  {
    id: 'sudoku_5_junior_6x6_intro',
    nameItalian: "L'Esagono di Pitagora (6×6)",
    loreItalian: 'Griglia 6×6 con cifre da 1 a 6 e riquadri 2×3.',
    difficulty: 'Medio',
    size: 6,
    boxWidth: 3,
    boxHeight: 2,
    initialGrid: [
      [1, 2, 3, 4, 5, 6],
      [4, 5, 6, 1, 2, 3],
      [2, 3, 1, 5, 6, 4],
      [5, 6, 4, 2, 3, 1],
      [3, 1, 2, 6, 4, null],
      [6, 4, 5, 3, 1, null],
    ],
    solutionGrid: [
      [1, 2, 3, 4, 5, 6],
      [4, 5, 6, 1, 2, 3],
      [2, 3, 1, 5, 6, 4],
      [5, 6, 4, 2, 3, 1],
      [3, 1, 2, 6, 4, 5],
      [6, 4, 5, 3, 1, 2],
    ],
    ruleExplanationItalian: 'Nella 5ª riga manca il 5; nella 6ª riga manca il 2.',
    hintItalian: 'Le righe 5 e 6 hanno una sola casella mancante ciascuna.',
  },
  {
    id: 'sudoku_6_junior_6x6_quattro_vuote',
    nameItalian: 'Le Colonne del Partenone (6×6)',
    loreItalian: 'Nei blocchi 2×3 del tempio, quattro cifre attendono il loro posto.',
    difficulty: 'Medio',
    size: 6,
    boxWidth: 3,
    boxHeight: 2,
    initialGrid: [
      [1, null, 3, 4, 5, 6],
      [4, 5, 6, 1, null, 3],
      [2, 3, 1, 5, 6, 4],
      [5, 6, 4, 2, 3, 1],
      [3, 1, 2, 6, 4, null],
      [6, 4, 5, 3, 1, null],
    ],
    solutionGrid: [
      [1, 2, 3, 4, 5, 6],
      [4, 5, 6, 1, 2, 3],
      [2, 3, 1, 5, 6, 4],
      [5, 6, 4, 2, 3, 1],
      [3, 1, 2, 6, 4, 5],
      [6, 4, 5, 3, 1, 2],
    ],
    ruleExplanationItalian: 'Riga 1: manca 2. Riga 2: manca 2. Riga 5: manca 5. Riga 6: manca 2.',
    hintItalian: 'Controlla ogni riga da 1 a 6.',
  },
  {
    id: 'sudoku_7_junior_6x6_medio',
    nameItalian: 'Il Labirinto delle Sei Vie (6×6)',
    loreItalian: 'Incrocio di righe e colonne con settori 2×3.',
    difficulty: 'Medio',
    size: 6,
    boxWidth: 3,
    boxHeight: 2,
    initialGrid: [
      [1, 2, 3, 4, null, 6],
      [4, null, 6, 1, 2, 3],
      [2, 3, null, 5, 6, 4],
      [5, 6, 4, null, 3, 1],
      [3, 1, 2, 6, 4, null],
      [6, 4, 5, 3, 1, null],
    ],
    solutionGrid: [
      [1, 2, 3, 4, 5, 6],
      [4, 5, 6, 1, 2, 3],
      [2, 3, 1, 5, 6, 4],
      [5, 6, 4, 2, 3, 1],
      [3, 1, 2, 6, 4, 5],
      [6, 4, 5, 3, 1, 2],
    ],
    ruleExplanationItalian: 'Ogni riga manca di una sola cifra: R1=5, R2=5, R3=1, R4=2, R5=5, R6=2.',
    hintItalian: 'Esamina ciascuna riga singolarmente.',
  },
  {
    id: 'sudoku_8_junior_6x6_blocchi',
    nameItalian: 'Il Sigillo dei Sei Saggi (6×6)',
    loreItalian: 'Una sfida articolata dove i settori 2×3 guidano la deduzione.',
    difficulty: 'Medio',
    size: 6,
    boxWidth: 3,
    boxHeight: 2,
    initialGrid: [
      [null, 2, 3, 4, 5, null],
      [4, null, 6, 1, null, 3],
      [2, 3, 1, 5, 6, 4],
      [5, 6, 4, 2, 3, 1],
      [3, null, 2, 6, null, 5],
      [null, 4, 5, 3, 1, null],
    ],
    solutionGrid: [
      [1, 2, 3, 4, 5, 6],
      [4, 5, 6, 1, 2, 3],
      [2, 3, 1, 5, 6, 4],
      [5, 6, 4, 2, 3, 1],
      [3, 1, 2, 6, 4, 5],
      [6, 4, 5, 3, 1, 2],
    ],
    ruleExplanationItalian: 'Incrociando colonne centrali e riquadri si ottiene la soluzione unica.',
    hintItalian: 'Parti dalle colonne con meno caselle vuote.',
  },
  {
    id: 'sudoku_9_classico_9x9_intro',
    nameItalian: 'La Grande Griglia di Euclide (9×9)',
    loreItalian: 'Sudoku classico 9×9: cifre da 1 a 9 in ogni riga, colonna e riquadro 3×3.',
    difficulty: 'Difficile',
    size: 9,
    boxWidth: 3,
    boxHeight: 3,
    initialGrid: [
      [5, 3, 4, 6, 7, 8, 9, 1, 2],
      [6, 7, 2, 1, 9, 5, 3, 4, 8],
      [1, 9, 8, 3, 4, 2, 5, 6, 7],
      [8, 5, 9, 7, 6, 1, 4, 2, 3],
      [4, 2, 6, 8, 5, 3, 7, 9, 1],
      [7, 1, 3, 9, 2, 4, 8, 5, 6],
      [9, 6, 1, 5, 3, 7, 2, 8, 4],
      [2, 8, 7, 4, 1, 9, 6, 3, 5],
      [3, 4, 5, 2, 8, 6, 1, null, null],
    ],
    solutionGrid: [
      [5, 3, 4, 6, 7, 8, 9, 1, 2],
      [6, 7, 2, 1, 9, 5, 3, 4, 8],
      [1, 9, 8, 3, 4, 2, 5, 6, 7],
      [8, 5, 9, 7, 6, 1, 4, 2, 3],
      [4, 2, 6, 8, 5, 3, 7, 9, 1],
      [7, 1, 3, 9, 2, 4, 8, 5, 6],
      [9, 6, 1, 5, 3, 7, 2, 8, 4],
      [2, 8, 7, 4, 1, 9, 6, 3, 5],
      [3, 4, 5, 2, 8, 6, 1, 7, 9],
    ],
    ruleExplanationItalian: 'Nella 9ª riga mancano solo 7 e 9.',
    hintItalian: "Guarda l'ultima riga in basso e controlla la colonna 8.",
  },
  {
    id: 'sudoku_10_classico_9x9_quadrante',
    nameItalian: "L'Acropoli di Polis (9×9)",
    loreItalian: "L'ultimo quadrante 3×3 attende le sei pietre angolari.",
    difficulty: 'Difficile',
    size: 9,
    boxWidth: 3,
    boxHeight: 3,
    initialGrid: [
      [5, 3, 4, 6, 7, 8, 9, 1, 2],
      [6, 7, 2, 1, 9, 5, 3, 4, 8],
      [1, 9, 8, 3, 4, 2, 5, 6, 7],
      [8, 5, 9, 7, 6, 1, 4, 2, 3],
      [4, 2, 6, 8, 5, 3, 7, 9, 1],
      [7, 1, 3, 9, 2, 4, 8, 5, 6],
      [9, 6, 1, 5, 3, 7, 2, null, null],
      [2, 8, 7, 4, 1, 9, null, 3, null],
      [3, 4, 5, 2, 8, 6, 1, null, null],
    ],
    solutionGrid: [
      [5, 3, 4, 6, 7, 8, 9, 1, 2],
      [6, 7, 2, 1, 9, 5, 3, 4, 8],
      [1, 9, 8, 3, 4, 2, 5, 6, 7],
      [8, 5, 9, 7, 6, 1, 4, 2, 3],
      [4, 2, 6, 8, 5, 3, 7, 9, 1],
      [7, 1, 3, 9, 2, 4, 8, 5, 6],
      [9, 6, 1, 5, 3, 7, 2, 8, 4],
      [2, 8, 7, 4, 1, 9, 6, 3, 5],
      [3, 4, 5, 2, 8, 6, 1, 7, 9],
    ],
    ruleExplanationItalian: 'Incrociando colonne verticali e righe orizzontali si completano 8, 4, 6, 5, 7, 9.',
    hintItalian: 'Guarda la colonna 7: manca solo il 6.',
  },
  {
    id: 'sudoku_11_mini_diagonale',
    nameItalian: 'La Diagonale Sacra (4×4)',
    loreItalian: 'Una tavola 4×4 con gli angoli celati.',
    difficulty: 'Facile',
    size: 4,
    boxWidth: 2,
    boxHeight: 2,
    initialGrid: [
      [null, 1, 4, null],
      [4, 3, 2, 1],
      [1, 2, 3, 4],
      [null, 4, 1, null],
    ],
    solutionGrid: [
      [2, 1, 4, 3],
      [4, 3, 2, 1],
      [1, 2, 3, 4],
      [3, 4, 1, 2],
    ],
    ruleExplanationItalian: 'Riga 1: 2 e 3. Riga 4: 3 e 2.',
    hintItalian: 'Controlla la prima colonna per decidere tra 2 e 3 nella riga 1.',
  },
  {
    id: 'sudoku_12_sfida_architetti',
    nameItalian: 'Il Trono di Crono (6×6)',
    loreItalian: 'La prova culminante di Hieron Arithmon.',
    difficulty: 'Difficile',
    size: 6,
    boxWidth: 3,
    boxHeight: 2,
    initialGrid: [
      [null, 2, 3, 4, null, 6],
      [4, 5, null, null, 2, 3],
      [2, null, 1, 5, 6, null],
      [null, 6, 4, 2, null, 1],
      [3, 1, null, null, 4, 5],
      [6, null, 5, 3, 1, null],
    ],
    solutionGrid: [
      [1, 2, 3, 4, 5, 6],
      [4, 5, 6, 1, 2, 3],
      [2, 3, 1, 5, 6, 4],
      [5, 6, 4, 2, 3, 1],
      [3, 1, 2, 6, 4, 5],
      [6, 4, 5, 3, 1, 2],
    ],
    ruleExplanationItalian: 'Scansione progressiva di righe, colonne e blocchi 2×3.',
    hintItalian: 'Parti dalle righe o colonne con più cifre già visibili.',
  },
];

export function countSudokuSolutions(
  initial: (number | null)[][],
  size: number,
  boxW: number,
  boxH: number,
  limit = 2
): number {
  const board = initial.map((row) => row.map((v) => v ?? 0));
  let solutions = 0;

  const isValid = (r: number, c: number, val: number): boolean => {
    for (let i = 0; i < size; i++) {
      if (board[r][i] === val || board[i][c] === val) return false;
    }
    const br = Math.floor(r / boxH) * boxH;
    const bc = Math.floor(c / boxW) * boxW;
    for (let rr = 0; rr < boxH; rr++) {
      for (let cc = 0; cc < boxW; cc++) {
        if (board[br + rr][bc + cc] === val) return false;
      }
    }
    return true;
  };

  const search = () => {
    if (solutions >= limit) return;
    // Pick empty cell with fewest candidates (MRV heuristic) for speed on 9x9
    let bestR = -1;
    let bestC = -1;
    let bestCands: number[] = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (board[r][c] === 0) {
          const cands: number[] = [];
          for (let v = 1; v <= size; v++) {
            if (isValid(r, c, v)) cands.push(v);
          }
          if (cands.length === 0) return;
          if (bestR === -1 || cands.length < bestCands.length) {
            bestR = r;
            bestC = c;
            bestCands = cands;
            if (cands.length === 1) break;
          }
        }
      }
      if (bestR !== -1 && bestCands.length === 1) break;
    }
    if (bestR === -1) {
      solutions++;
      return;
    }
    for (const v of bestCands) {
      board[bestR][bestC] = v;
      search();
      board[bestR][bestC] = 0;
      if (solutions >= limit) return;
    }
  };

  search();
  return solutions;
}

function permuteSolvedSudoku(
  base: number[][],
  size: 4 | 6 | 9,
  boxW: number,
  boxH: number,
  prng: PRNG
): number[][] {
  // Relabel digits
  const digits = prng.shuffle(Array.from({ length: size }, (_, i) => i + 1));
  let grid = base.map((row) => row.map((v) => digits[v - 1]));

  // Shuffle rows within bands and columns within stacks
  const bands = size / boxH;
  const rowOrder: number[] = [];
  const bandOrder = prng.shuffle(Array.from({ length: bands }, (_, i) => i));
  for (const b of bandOrder) {
    const inner = prng.shuffle(Array.from({ length: boxH }, (_, i) => b * boxH + i));
    rowOrder.push(...inner);
  }
  grid = rowOrder.map((r) => [...grid[r]]);

  const stacks = size / boxW;
  const colOrder: number[] = [];
  const stackOrder = prng.shuffle(Array.from({ length: stacks }, (_, i) => i));
  for (const s of stackOrder) {
    const inner = prng.shuffle(Array.from({ length: boxW }, (_, i) => s * boxW + i));
    colOrder.push(...inner);
  }
  return grid.map((row) => colOrder.map((c) => row[c]));
}

const BASE_4X4 = [
  [1, 2, 3, 4],
  [3, 4, 1, 2],
  [2, 1, 4, 3],
  [4, 3, 2, 1],
];

const BASE_6X6 = [
  [1, 2, 3, 4, 5, 6],
  [4, 5, 6, 1, 2, 3],
  [2, 3, 1, 5, 6, 4],
  [5, 6, 4, 2, 3, 1],
  [3, 1, 2, 6, 4, 5],
  [6, 4, 5, 3, 1, 2],
];

const BASE_9X9 = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
];

function carveUniqueSudoku(
  solutionGrid: number[][],
  size: 4 | 6 | 9,
  boxW: number,
  boxH: number,
  targetBlanks: number,
  prng: PRNG
): (number | null)[][] {
  const puzzle: (number | null)[][] = solutionGrid.map((r) => [...r]);
  const coords: [number, number][] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) coords.push([r, c]);
  }
  const order = prng.shuffle(coords);
  let removed = 0;
  for (const [r, c] of order) {
    if (removed >= targetBlanks) break;
    const backup = puzzle[r][c];
    puzzle[r][c] = null;
    if (countSudokuSolutions(puzzle, size, boxW, boxH, 2) === 1) {
      removed++;
    } else {
      puzzle[r][c] = backup;
    }
  }
  return puzzle;
}

export function generateProceduralSudoku(
  difficulty: 'Facile' | 'Medio' | 'Difficile' = 'Medio',
  seed?: number
): SudokuLevel {
  const prng = new PRNG(seed ?? Date.now());
  const size: 4 | 6 | 9 = difficulty === 'Difficile' ? 6 : 4;
  const boxW = size === 4 ? 2 : 3;
  const boxH = 2;
  const solutionGrid = permuteSolvedSudoku(size === 4 ? BASE_4X4 : BASE_6X6, size, boxW, boxH, prng);
  const blanks = difficulty === 'Facile' ? 4 : difficulty === 'Medio' ? 7 : 12;
  const initialGrid = carveUniqueSudoku(solutionGrid, size, boxW, boxH, blanks, prng);

  return {
    id: `sudoku_proc_${prng.initialSeed}_${prng.nextInt32()}`,
    nameItalian: `Sudoku del Tempio ${size}×${size} (${difficulty})`,
    loreItalian: 'Una griglia sacra procedurale a soluzione unica.',
    difficulty,
    size,
    boxWidth: boxW,
    boxHeight: boxH,
    initialGrid,
    solutionGrid,
    ruleExplanationItalian: `Tutte le righe, colonne e blocchi ${boxH}×${boxW} contengono le cifre da 1 a ${size} senza ripetizioni.`,
    hintItalian: 'Cerca la riga, colonna o riquadro con meno caselle vuote.',
  };
}

/**
 * Deterministic 10-level × 8-stage Sudoku campaign (4x4 L1-4, 6x6 L5-7, 9x9 L8-10 Guardian) with guaranteed unique solutions.
 */
export function buildSudokuCampaignStage(
  levelNumber: number,
  stageNumber: number,
  customSeed?: number
): SudokuLevel {
  const lvl = Math.max(1, Math.min(LOGIC_LEVELS_PER_GAME, levelNumber));
  const stg = Math.max(1, Math.min(STAGES_PER_LOGIC_LEVEL, stageNumber));
  const seed = customSeed ?? (806000 + lvl * 151 + stg * 41);
  const prng = new PRNG(seed);

  let size: 4 | 6 | 9 = 4;
  let boxW = 2;
  let boxH = 2;
  let base = BASE_4X4;
  let blanks = 4;
  let difficulty: 'Facile' | 'Medio' | 'Difficile' = 'Facile';

  if (lvl <= 4) {
    size = 4;
    boxW = 2;
    boxH = 2;
    base = BASE_4X4;
    blanks = 3 + lvl; // 4..7 blanks on 4x4
    difficulty = 'Facile';
  } else if (lvl <= 7) {
    size = 6;
    boxW = 3;
    boxH = 2;
    base = BASE_6X6;
    blanks = 8 + (lvl - 4) * 3; // 11..17 blanks on 6x6
    difficulty = 'Medio';
  } else {
    size = 9;
    boxW = 3;
    boxH = 3;
    base = BASE_9X9;
    blanks = lvl === 8 ? 20 : lvl === 9 ? 28 : 36; // 9x9 including Level 10 Guardian
    difficulty = 'Difficile';
  }

  const solutionGrid = permuteSolvedSudoku(base, size, boxW, boxH, prng);
  const initialGrid = carveUniqueSudoku(solutionGrid, size, boxW, boxH, blanks, prng);

  return {
    id: `sudoku_c_l${lvl}_s${stg}_${seed}`,
    nameItalian:
      lvl === 10
        ? `Guardiano di Euclide (${size}×${size}) · Prova ${stg}`
        : `Griglia ${size}×${size} · L${lvl}.${stg}`,
    loreItalian: `Completa la griglia ${size}×${size} affinché ogni riga, colonna e riquadro ${boxH}×${boxW} contenga tutte le cifre da 1 a ${size}.`,
    difficulty,
    size,
    boxWidth: boxW,
    boxHeight: boxH,
    initialGrid,
    solutionGrid,
    ruleExplanationItalian: `Ogni riga, colonna e blocco contiene una sola volta i numeri da 1 a ${size}.`,
    hintItalian: 'Parti dai riquadri o dalle righe dove restano poche cifre da inserire.',
  };
}
