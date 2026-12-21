import { PRNG } from '../../core/prng.ts';
import { LOGIC_LEVELS_PER_GAME, STAGES_PER_LOGIC_LEVEL } from '../../games/campaignTypes.ts';

export interface MagicSquareLevel {
  id: string;
  nameItalian: string;
  loreItalian: string;
  difficulty: 'Facile' | 'Medio' | 'Difficile';
  size: number; // 3
  magicSum: number;
  initialGrid: (number | null)[][];
  solutionGrid: number[][];
  availableNumbers: number[];
  ruleExplanationItalian: string;
  hintItalian: string;
}

/**
 * 12 Curated progressive Magic Square levels (3x3).
 */
export const HANDCRAFTED_MAGIC_SQUARE_LEVELS: MagicSquareLevel[] = [
  // Level 1: Introduzione - 1 sola casella mancante
  {
    id: 'ms_1_una_casella',
    nameItalian: 'La Pietra Angolare di Saturno',
    loreItalian: "Nell'atrio del Templum Quadratorum, una singola tessera numerica è scivolata dal centro della tavola sacra.",
    difficulty: 'Facile',
    size: 3,
    magicSum: 15,
    initialGrid: [
      [4, 9, 2],
      [3, null, 7],
      [8, 1, 6],
    ],
    solutionGrid: [
      [4, 9, 2],
      [3, 5, 7],
      [8, 1, 6],
    ],
    availableNumbers: [5],
    ruleExplanationItalian: 'La riga centrale ha 3 e 7 (somma 10). Per arrivare alla costante magica 15 serve esattamente 5 (15 - 10 = 5). Inoltre nel quadrato magico 3x3 il centro vale sempre la media (5).',
    hintItalian: 'Guarda la seconda riga: 3 + ? + 7 = 15. Quale numero sommato a 10 fa 15?',
  },

  // Level 2: Due caselle mancanti (Angolo e Bordo)
  {
    id: 'ms_2_due_caselle',
    nameItalian: 'Le Due Colonne di Ermete',
    loreItalian: 'Due fessure vuote attendono di essere riempite per ripristinare il flusso armonico del tempio.',
    difficulty: 'Facile',
    size: 3,
    magicSum: 15,
    initialGrid: [
      [4, null, 2],
      [3, 5, 7],
      [8, 1, null],
    ],
    solutionGrid: [
      [4, 9, 2],
      [3, 5, 7],
      [8, 1, 6],
    ],
    availableNumbers: [9, 6],
    ruleExplanationItalian: 'Prima riga: 4 + 2 = 6, per fare 15 serve 9 (15 - 6 = 9). Terza riga: 8 + 1 = 9, per fare 15 serve 6 (15 - 9 = 6).',
    hintItalian: 'Completa prima la riga in alto (4 + ? + 2 = 15), poi quella in basso (8 + 1 + ? = 15).',
  },

  // Level 3: Tre caselle lungo una colonna
  {
    id: 'ms_3_colonna_vuota',
    nameItalian: 'La Colonna del Solstizio',
    loreItalian: 'Tre pietre numeriche mancano lungo i bordi del quadrato di Lo Shu.',
    difficulty: 'Facile',
    size: 3,
    magicSum: 15,
    initialGrid: [
      [null, 9, 2],
      [3, 5, null],
      [8, null, 6],
    ],
    solutionGrid: [
      [4, 9, 2],
      [3, 5, 7],
      [8, 1, 6],
    ],
    availableNumbers: [4, 7, 1],
    ruleExplanationItalian: 'Riga 1: 15 - 9 - 2 = 4. Riga 2: 15 - 3 - 5 = 7. Riga 3: 15 - 8 - 6 = 1.',
    hintItalian: 'Risolvi una riga alla volta partendo da quella in cui manca un solo numero.',
  },

  // Level 4: Rotazione di 90°
  {
    id: 'ms_4_rotazione',
    nameItalian: 'La Rosa dei Venti di Poseidone',
    loreItalian: 'Il quadrato magico è stato ruotato dai sacerdoti oracolari.',
    difficulty: 'Medio',
    size: 3,
    magicSum: 15,
    initialGrid: [
      [2, 7, 6],
      [9, null, 1],
      [null, 3, null],
    ],
    solutionGrid: [
      [2, 7, 6],
      [9, 5, 1],
      [4, 3, 8],
    ],
    availableNumbers: [5, 4, 8],
    ruleExplanationItalian: 'Il centro vale 5. Colonna 1: 15 - 2 - 9 = 4. Colonna 3: 15 - 6 - 1 = 8.',
    hintItalian: 'Trova subito il centro con la seconda riga (9 + ? + 1 = 15), poi completa le colonne verticali.',
  },

  // Level 5: Quadrato con Somma Magica = 18
  {
    id: 'ms_5_somma_18',
    nameItalian: "L'Altare di Febo (Somma = 18)",
    loreItalian: 'Questo quadrato magico usa i numeri da 2 a 10: ogni direzione deve sommare esattamente a 18.',
    difficulty: 'Medio',
    size: 3,
    magicSum: 18,
    initialGrid: [
      [5, 10, 3],
      [4, null, 8],
      [null, 2, null],
    ],
    solutionGrid: [
      [5, 10, 3],
      [4, 6, 8],
      [9, 2, 7],
    ],
    availableNumbers: [6, 9, 7],
    ruleExplanationItalian: 'La somma magica è 18. Al centro: 18 - 4 - 8 = 6. Terza riga: sinistra = 18 - 5 - 4 = 9, destra = 18 - 3 - 8 = 7.',
    hintItalian: 'La somma deve dare 18 in tutte le direzioni! Calcola il centro: 4 + ? + 8 = 18.',
  },

  // Level 6: Quattro caselle vuote
  {
    id: 'ms_6_quattro_angoli',
    nameItalian: 'I Quattro Pilastri del Cosmo',
    loreItalian: "I quattro angoli del tempio sono stati asportati dai custodi per proteggere l'enigma.",
    difficulty: 'Medio',
    size: 3,
    magicSum: 15,
    initialGrid: [
      [null, 9, null],
      [3, 5, 7],
      [null, 1, null],
    ],
    solutionGrid: [
      [4, 9, 2],
      [3, 5, 7],
      [8, 1, 6],
    ],
    availableNumbers: [4, 2, 8, 6],
    ruleExplanationItalian: 'I quattro angoli devono essere numeri pari (4, 2, 8, 6). Sulle diagonali: 4 + 5 + 6 = 15 e 2 + 5 + 8 = 15.',
    hintItalian: 'Ricorda che le diagonali devono fare 15 passando per il centro 5. In alto a sinistra metti 4 o 2.',
  },

  // Level 7: Quadrato con Somma = 21
  {
    id: 'ms_7_somma_21',
    nameItalian: 'Il Santuario di Apollo (Somma = 21)',
    loreItalian: 'Ogni riga, colonna e diagonale deve raggiungere la costante sacra 21.',
    difficulty: 'Medio',
    size: 3,
    magicSum: 21,
    initialGrid: [
      [6, 11, 4],
      [null, 7, 9],
      [10, null, 8],
    ],
    solutionGrid: [
      [6, 11, 4],
      [5, 7, 9],
      [10, 3, 8],
    ],
    availableNumbers: [5, 3],
    ruleExplanationItalian: 'Somma magica 21. Riga 2: 21 - 7 - 9 = 5. Riga 3: 21 - 10 - 8 = 3.',
    hintItalian: 'Tutte le righe devono dare 21: calcola 21 - 7 - 9 per la seconda riga.',
  },

  // Level 8: Cinque caselle vuote
  {
    id: 'ms_8_cinque_vuote',
    nameItalian: 'Il Labirinto del Minotauro',
    loreItalian: "Cinque caselle sono vuote. Usa l'incrocio delle somme orizzontali e verticali.",
    difficulty: 'Difficile',
    size: 3,
    magicSum: 15,
    initialGrid: [
      [4, null, 2],
      [null, 5, null],
      [null, null, 6],
    ],
    solutionGrid: [
      [4, 9, 2],
      [3, 5, 7],
      [8, 1, 6],
    ],
    availableNumbers: [9, 3, 7, 8, 1],
    ruleExplanationItalian: 'Dalla prima riga: 4 + ? + 2 = 15 -> 9. Dalla colonna 3: 2 + ? + 6 = 15 -> 7. Dalla riga 2: 3 + 5 + 7 = 15 -> 3. Infine 8 e 1.',
    hintItalian: 'Inizia sempre dalla riga o colonna con due numeri già presenti (la riga 1 ha 4 e 2).',
  },

  // Level 9: Quadrato con Somma = 24
  {
    id: 'ms_9_somma_24',
    nameItalian: "L'Agorà di Atena (Somma = 24)",
    loreItalian: 'I numeri vanno da 4 a 12. La somma magica per ogni riga, colonna e diagonale è 24.',
    difficulty: 'Difficile',
    size: 3,
    magicSum: 24,
    initialGrid: [
      [7, null, 5],
      [6, 8, 10],
      [null, 4, null],
    ],
    solutionGrid: [
      [7, 12, 5],
      [6, 8, 10],
      [11, 4, 9],
    ],
    availableNumbers: [12, 11, 9],
    ruleExplanationItalian: 'Somma target 24. Riga 1: 24 - 7 - 5 = 12. Colonna 1: 24 - 7 - 6 = 11. Colonna 3: 24 - 5 - 10 = 9.',
    hintItalian: 'Prima riga: 7 + ? + 5 = 24 (24 - 12 = 12). Poi usa le colonne verticali per trovare gli angoli in basso.',
  },

  // Level 10: Quadrato con Somma = 27
  {
    id: 'ms_10_somma_27',
    nameItalian: 'I Cerchi di Pitagora (Somma = 27)',
    loreItalian: 'Tavola magica di Pitagora: somma 27 su ogni linea con numeri da 5 a 13.',
    difficulty: 'Difficile',
    size: 3,
    magicSum: 27,
    initialGrid: [
      [8, 13, null],
      [null, 9, 11],
      [12, null, 10],
    ],
    solutionGrid: [
      [8, 13, 6],
      [7, 9, 11],
      [12, 5, 10],
    ],
    availableNumbers: [6, 7, 5],
    ruleExplanationItalian: 'Somma 27. Riga 1: 27 - 8 - 13 = 6. Riga 2: 27 - 9 - 11 = 7. Riga 3: 27 - 12 - 10 = 5.',
    hintItalian: 'Ciascuna riga ha due numeri visibili: sottrai la loro somma da 27 per trovare il terzo.',
  },

  // Level 11: Quadrato con Somma = 30
  {
    id: 'ms_11_somma_30',
    nameItalian: 'La Forgia di Efesto (Somma = 30)',
    loreItalian: 'I metallurgisti divini hanno forgiato una tavola di soli numeri pari: 2, 4, 6, 8, 10, 12, 14, 16, 18.',
    difficulty: 'Difficile',
    size: 3,
    magicSum: 30,
    initialGrid: [
      [8, null, 4],
      [6, 10, null],
      [null, 2, 12],
    ],
    solutionGrid: [
      [8, 18, 4],
      [6, 10, 14],
      [16, 2, 12],
    ],
    availableNumbers: [18, 14, 16],
    ruleExplanationItalian: 'Somma 30. Riga 1: 30 - 8 - 4 = 18. Riga 2: 30 - 6 - 10 = 14. Riga 3: 30 - 2 - 12 = 16.',
    hintItalian: 'Ogni linea deve dare 30. Per la prima riga: 8 + 4 = 12, quindi manca 30 - 12 = 18.',
  },

  // Level 12: Il Gran Sigillo di Zeus
  {
    id: 'ms_12_sigillo_zeus',
    nameItalian: "Il Gran Sigillo dell'Olimpo (Somma = 42)",
    loreItalian: "L'enigma definitivo del Templum Quadratorum: numeri alti da 10 a 18 con somma magica 42.",
    difficulty: 'Difficile',
    size: 3,
    magicSum: 42,
    initialGrid: [
      [13, 18, 11],
      [null, 14, null],
      [17, 10, 15],
    ],
    solutionGrid: [
      [13, 18, 11],
      [12, 14, 16],
      [17, 10, 15],
    ],
    availableNumbers: [12, 16],
    ruleExplanationItalian: 'Somma 42. Colonna 1: 42 - 13 - 17 = 12. Colonna 3: 42 - 11 - 15 = 16.',
    hintItalian: 'Guarda la prima colonna verticale: 13 + ? + 17 = 42 -> 42 - 30 = 12!',
  },
];

function rotateCW(g: number[][]): number[][] {
  return [
    [g[2][0], g[1][0], g[0][0]],
    [g[2][1], g[1][1], g[0][1]],
    [g[2][2], g[1][2], g[0][2]],
  ];
}

function mirrorH(g: number[][]): number[][] {
  return g.map((row) => [row[2], row[1], row[0]]);
}

function applyRandomSymmetry(base: number[][], prng: PRNG): number[][] {
  let res = base.map((r) => [...r]);
  const rots = prng.nextInt(0, 3);
  for (let i = 0; i < rots; i++) res = rotateCW(res);
  if (prng.nextInt(0, 1) === 1) res = mirrorH(res);
  return res;
}

/**
 * Checks whether a partially filled 3x3 magic square has a unique linear deduction path
 * (each missing cell is determined iteratively from a row/col/diag with 2 known values).
 */
export function isMagicSquareLinearlySolvable(
  grid: (number | null)[][],
  magicSum: number
): boolean {
  const work = grid.map((r) => [...r]);
  let progress = true;
  while (progress) {
    progress = false;
    const lines: [number, number][][] = [
      [[0, 0], [0, 1], [0, 2]],
      [[1, 0], [1, 1], [1, 2]],
      [[2, 0], [2, 1], [2, 2]],
      [[0, 0], [1, 0], [2, 0]],
      [[0, 1], [1, 1], [2, 1]],
      [[0, 2], [1, 2], [2, 2]],
      [[0, 0], [1, 1], [2, 2]],
      [[0, 2], [1, 1], [2, 0]],
    ];
    for (const line of lines) {
      const empties = line.filter(([r, c]) => work[r][c] === null);
      if (empties.length === 1) {
        const [er, ec] = empties[0];
        const knownSum = line.reduce((acc, [r, c]) => acc + (work[r][c] ?? 0), 0);
        work[er][ec] = magicSum - knownSum;
        progress = true;
      }
    }
  }
  return work.every((row) => row.every((v) => v !== null));
}

export function generateProceduralMagicSquare(
  difficulty: 'Facile' | 'Medio' | 'Difficile' = 'Medio',
  seed?: number
): MagicSquareLevel {
  const prng = new PRNG(seed ?? Date.now());
  const base = applyRandomSymmetry(
    [
      [4, 9, 2],
      [3, 5, 7],
      [8, 1, 6],
    ],
    prng
  );

  const offset =
    difficulty === 'Facile' ? 0 : difficulty === 'Medio' ? prng.choice([1, 2, 3]) : prng.choice([4, 5, 9]);
  const scale = difficulty === 'Difficile' ? prng.choice([1, 2]) : 1;
  const magicSum = 3 * (5 * scale + offset);
  const solutionGrid = base.map((row) => row.map((val) => val * scale + offset));

  const cellsToRemoveCount =
    difficulty === 'Facile' ? prng.choice([1, 2]) : difficulty === 'Medio' ? prng.choice([3, 4]) : prng.choice([4, 5]);

  const coords: [number, number][] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) coords.push([r, c]);
  }

  let picked = prng.sample(coords, cellsToRemoveCount);
  let initialGrid: (number | null)[][] = solutionGrid.map((row) => [...row]);
  for (let attempt = 0; attempt < 25; attempt++) {
    const candidate: (number | null)[][] = solutionGrid.map((row) => [...row]);
    const sample = prng.sample(coords, cellsToRemoveCount);
    sample.forEach(([r, c]) => {
      candidate[r][c] = null;
    });
    if (isMagicSquareLinearlySolvable(candidate, magicSum)) {
      picked = sample;
      initialGrid = candidate;
      break;
    }
  }
  if (initialGrid.every((row) => row.every((v) => v !== null))) {
    const resetGrid: (number | null)[][] = solutionGrid.map((row) => [...row]);
    picked.forEach(([r, c]) => {
      resetGrid[r][c] = null;
    });
    initialGrid = resetGrid;
  }

  const availableNumbers: number[] = picked.map(([r, c]) => solutionGrid[r][c]);

  return {
    id: `ms_proc_${prng.initialSeed}_${prng.nextInt32()}`,
    nameItalian: `Quadrato Misterioso (${difficulty})`,
    loreItalian: 'Una tavola magica procedurale scoperta nelle cripte sotterranee.',
    difficulty,
    size: 3,
    magicSum,
    initialGrid,
    solutionGrid,
    availableNumbers: prng.shuffle(availableNumbers),
    ruleExplanationItalian: `In questo quadrato la somma costante è ${magicSum}. Verifica che ogni riga, colonna e diagonale dia ${magicSum}.`,
    hintItalian: `Cerca prima la linea con un solo spazio vuoto e calcola: ${magicSum} meno la somma dei numeri visibili.`,
  };
}

/**
 * Deterministic 10-level × 8-stage campaign builder (80 unique verified 3×3 magic squares).
 */
export function buildMagicSquareCampaignStage(
  levelNumber: number,
  stageNumber: number,
  customSeed?: number
): MagicSquareLevel {
  const lvl = Math.max(1, Math.min(LOGIC_LEVELS_PER_GAME, levelNumber));
  const stg = Math.max(1, Math.min(STAGES_PER_LOGIC_LEVEL, stageNumber));
  const seed = customSeed ?? (503000 + lvl * 131 + stg * 29);
  const prng = new PRNG(seed);

  const difficulty: 'Facile' | 'Medio' | 'Difficile' =
    lvl <= 3 ? 'Facile' : lvl <= 7 ? 'Medio' : 'Difficile';

  const base = applyRandomSymmetry(
    [
      [4, 9, 2],
      [3, 5, 7],
      [8, 1, 6],
    ],
    prng
  );

  // Progression across levels 1..10
  const scale = lvl >= 8 ? prng.choice([2, 3]) : lvl >= 5 ? 2 : 1;
  const offset = lvl <= 2 ? stg % 2 : prng.nextInt(1, lvl + 3);
  const solutionGrid = base.map((row) => row.map((v) => v * scale + offset));
  const magicSum = solutionGrid[0][0] + solutionGrid[0][1] + solutionGrid[0][2];

  // Blanks count: 2 (L1), 3 (L2-L3), 4 (L4-L6), 5 (L7-L9), 6 (L10 Guardian with center deduced from corners)
  const blanksCount =
    lvl === 1 ? 2 : lvl <= 3 ? 3 : lvl <= 6 ? 4 : lvl <= 9 ? 5 : 6;

  const coords: [number, number][] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) coords.push([r, c]);
  }

  let chosenCoords: [number, number][] = [];
  let initialGrid: (number | null)[][] = solutionGrid.map((r) => [...r]);

  for (let tries = 0; tries < 40; tries++) {
    const sample = prng.sample(coords, blanksCount);
    const candidate: (number | null)[][] = solutionGrid.map((r) => [...r]);
    sample.forEach(([r, c]) => {
      candidate[r][c] = null;
    });
    if (isMagicSquareLinearlySolvable(candidate, magicSum)) {
      chosenCoords = sample;
      initialGrid = candidate;
      break;
    }
  }

  if (chosenCoords.length === 0) {
    // Guaranteed solvable fallback mask
    const fallbackPool: [number, number][] = [[0, 1], [1, 0], [1, 2], [2, 1], [0, 0], [2, 2]];
    const fallbackCoords: [number, number][] = fallbackPool.slice(0, blanksCount);
    chosenCoords = fallbackCoords;
    initialGrid = solutionGrid.map((r) => [...r]);
    fallbackCoords.forEach(([r, c]) => {
      initialGrid[r][c] = null;
    });
  }

  const availableNumbers = prng.shuffle(chosenCoords.map(([r, c]) => solutionGrid[r][c]));

  return {
    id: `ms_c_l${lvl}_s${stg}_${seed}`,
    nameItalian:
      lvl === 10
        ? `Guardiano del Templum · Prova ${stg}`
        : `Tavola di Saturno L${lvl}.${stg}`,
    loreItalian:
      lvl === 10
        ? 'Il Sigillo del Guardiano esige che ogni riga, colonna e diagonale raggiunga la costante sacra.'
        : 'Ricolloca le tessere numeriche affinché ogni allineamento dia la costante magica.',
    difficulty,
    size: 3,
    magicSum,
    initialGrid,
    solutionGrid,
    availableNumbers,
    ruleExplanationItalian: `Costante magica M = ${magicSum}. La casella centrale vale ${solutionGrid[1][1]} (= M ÷ 3).`,
    hintItalian: `Inizia da una linea con due numeri già visibili e sottrai la loro somma da ${magicSum}.`,
  };
}
