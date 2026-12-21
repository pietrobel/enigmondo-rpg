import { PRNG } from '../../core/prng.ts';
import { LOGIC_LEVELS_PER_GAME, STAGES_PER_LOGIC_LEVEL } from '../../games/campaignTypes.ts';

export type CellState = 0 | 1 | 2; // 0 = EMPTY, 1 = FILLED, 2 = CROSSED

export interface NonogramLevel {
  id: string;
  nameItalian: string;
  loreItalian: string;
  difficulty: 'Facile' | 'Medio' | 'Difficile';
  width: number;
  height: number;
  solution: boolean[][];
  rowClues: number[][];
  colClues: number[][];
  totalFilled: number;
}

export function calculateLineClues(line: boolean[]): number[] {
  const clues: number[] = [];
  let currentRun = 0;
  for (const cell of line) {
    if (cell) currentRun++;
    else if (currentRun > 0) {
      clues.push(currentRun);
      currentRun = 0;
    }
  }
  if (currentRun > 0) clues.push(currentRun);
  return clues.length > 0 ? clues : [0];
}

export function calculateRowClues(grid: boolean[][]): number[][] {
  return grid.map((row) => calculateLineClues(row));
}

export function calculateColClues(grid: boolean[][]): number[][] {
  const height = grid.length;
  if (height === 0) return [];
  const width = grid[0].length;
  const colClues: number[][] = [];
  for (let c = 0; c < width; c++) {
    const col: boolean[] = [];
    for (let r = 0; r < height; r++) col.push(grid[r][c]);
    colClues.push(calculateLineClues(col));
  }
  return colClues;
}

export function isLineSatisfied(userLineCells: CellState[], expectedClues: number[]): boolean {
  const boolLine = userLineCells.map((c) => c === 1);
  const actualClues = calculateLineClues(boolLine);
  if (actualClues.length !== expectedClues.length) return false;
  for (let i = 0; i < actualClues.length; i++) {
    if (actualClues[i] !== expectedClues[i]) return false;
  }
  return true;
}

function createLevel(
  id: string,
  nameItalian: string,
  loreItalian: string,
  difficulty: 'Facile' | 'Medio' | 'Difficile',
  asciiArt: string[]
): NonogramLevel {
  const height = asciiArt.length;
  const width = asciiArt[0]?.length ?? 0;
  const solution: boolean[][] = [];
  let totalFilled = 0;

  for (let r = 0; r < height; r++) {
    if (asciiArt[r].length !== width) {
      throw new Error(`Nonogram level "${id}" row ${r} length ${asciiArt[r].length} !== width ${width}`);
    }
    const row: boolean[] = [];
    for (let c = 0; c < width; c++) {
      const isFilled = asciiArt[r][c] === '#';
      row.push(isFilled);
      if (isFilled) totalFilled++;
    }
    solution.push(row);
  }

  return {
    id,
    nameItalian,
    loreItalian,
    difficulty,
    width,
    height,
    solution,
    rowClues: calculateRowClues(solution),
    colClues: calculateColClues(solution),
    totalFilled,
  };
}

export const HANDCRAFTED_NONOGRAM_LEVELS: NonogramLevel[] = [
  createLevel('nono_1_cuore', 'Cuore di Rubino', 'Il simbolo della passione per la conoscenza nella Chora.', 'Facile', ['.#.#.', '#####', '#####', '.###.', '..#..']),
  createLevel('nono_2_calice', "Calice dell'Elisir", "La coppa dell'Accademia.", 'Facile', ['#...#', '#####', '.###.', '..#..', '.###.']),
  createLevel('nono_3_chiave', 'Chiave dei Portali', 'Un congegno bronzeo per le cripte di Polis ton Ainigmaton.', 'Facile', ['.###.', '#.#.#', '.###.', '..#..', '..##.']),
  createLevel('nono_4_stella', 'Stella dei Navigatori', "L'astro che guida i nocchieri.", 'Facile', ['..#..', '.###.', '#####', '.###.', '..#..']),
  createLevel('nono_5_vascello', 'Vascello delle Onde', 'La trireme verso il porto di Polis.', 'Medio', ['...#..', '..##..', '.###..', '######', '.####.', '#.##.#']),
  createLevel('nono_6_spada', "Spada dell'Aretè", 'La lama della ragione.', 'Medio', ['....##', '...##.', '..##..', '###...', '.#....', '#.#...']),
  createLevel('nono_7_corona', 'Corona dei Sapienti', "Il diadema d'alloro e oro.", 'Medio', ['..#.#..', '#.#.#.#', '#######', '#######', '#######', '.#####.', '.#####.']),
  createLevel('nono_8_ancora', 'Ancora di Poseidone', 'Simbolo di stabilità.', 'Medio', ['..###..', '..#.#..', '..###..', '#######', '..###..', '#.###.#', '.#####.']),
  createLevel('nono_9_gemma', 'Gemma di Archimede', 'Un prisma perfetto.', 'Medio', ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...']),
  createLevel('nono_10_tempio', 'Tempio delle Colonne (Pi)', 'Il colonnato ionico.', 'Difficile', ['########', '########', '..####..', '.##..##.', '.##..##.', '.##..##.', '.##..##.', '########']),
  createLevel('nono_11_castello', 'Castello di Cartesio', 'La rocca con merli e bastioni.', 'Difficile', ['#.#..#.#', '###..###', '########', '########', '###..###', '###..###', '###..###', '########']),
  createLevel('nono_12_civetta', 'Civetta di Atena', 'La messaggera della saggezza.', 'Difficile', ['.##..##.', '#..##..#', '#.#..#.#', '########', '########', '.######.', '..####..', '...##...']),
];

export function generateProceduralNonogram(size: 5 | 6 | 7 | 8 = 6, seed?: number): NonogramLevel {
  const prng = new PRNG(seed ?? Date.now());
  const grid: boolean[][] = [];
  const half = Math.ceil(size / 2);

  for (let r = 0; r < size; r++) {
    const row: boolean[] = new Array(size).fill(false);
    for (let c = 0; c < half; c++) {
      const isFilled = prng.nextFloat() > 0.42;
      row[c] = isFilled;
      row[size - 1 - c] = isFilled;
    }
    // Ensure no completely empty row ([0]) so every row actively participates in the grid
    if (!row.some(Boolean)) {
      const anchorCol = prng.nextRange(0, half - 1);
      row[anchorCol] = true;
      row[size - 1 - anchorCol] = true;
    }
    grid.push(row);
  }

  // Ensure no completely empty column ([0]) while preserving horizontal symmetry
  for (let c = 0; c < half; c++) {
    const hasColPixel = grid.some((row) => row[c]);
    if (!hasColPixel) {
      const anchorRow = prng.nextRange(0, size - 1);
      grid[anchorRow][c] = true;
      grid[anchorRow][size - 1 - c] = true;
    }
  }

  let totalFilled = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c]) totalFilled++;
    }
  }

  // Keep balanced pixel density (avoid near-empty or completely solid grids)
  if (totalFilled < size + 2) {
    const r = prng.nextRange(0, size - 1);
    const c = prng.nextRange(0, half - 1);
    grid[r][c] = true;
    grid[r][size - 1 - c] = true;
  } else if (totalFilled > size * size - size) {
    for (let r = 0; r < size; r++) {
      if (grid[r].every(Boolean)) {
        const c = (r + prng.nextRange(0, half - 1)) % half;
        // Only clear if column keeps at least one filled cell
        const colOthersLeft = grid.filter((row, rr) => rr !== r && row[c]).length;
        const rowLeft = grid[r].filter(Boolean).length - (c === size - 1 - c ? 1 : 2);
        if (colOthersLeft > 0 && rowLeft > 0) {
          grid[r][c] = false;
          grid[r][size - 1 - c] = false;
        }
      }
    }
  }

  totalFilled = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c]) totalFilled++;
    }
  }

  const titles = [
    'Sigillo Arcano',
    'Costellazione di Metone',
    'Blasone di Samo',
    'Mosaico Dorico',
    'Icona di Chora',
    'Stemma del Sapiente',
  ];

  return {
    id: `nono_proc_${size}x${size}_${prng.initialSeed}_${prng.nextInt32()}`,
    nameItalian: `${prng.choice(titles)} (${size}×${size})`,
    loreItalian: 'Una composizione procedurale generata sul telaio logico del Pixelarium.',
    difficulty: size <= 5 ? 'Facile' : size <= 7 ? 'Medio' : 'Difficile',
    width: size,
    height: size,
    solution: grid,
    rowClues: calculateRowClues(grid),
    colClues: calculateColClues(grid),
    totalFilled,
  };
}

/**
 * Deterministic 10-level × 8-stage Nonogram campaign (5x5 L1-4, 6x6 L5-6, 7x7 L7, 8x8 L8-10 Guardian).
 */
export function buildNonogramCampaignStage(
  levelNumber: number,
  stageNumber: number,
  customSeed?: number
): NonogramLevel {
  const lvl = Math.max(1, Math.min(LOGIC_LEVELS_PER_GAME, levelNumber));
  const stg = Math.max(1, Math.min(STAGES_PER_LOGIC_LEVEL, stageNumber));
  const seed = customSeed ?? (907000 + lvl * 157 + stg * 43);
  const size: 5 | 6 | 7 | 8 = lvl <= 4 ? 5 : lvl <= 6 ? 6 : lvl === 7 ? 7 : 8;

  // Include all 12 handcrafted emblems cleanly at matching dimensions (5x5 L1, 6x6 L5, 7x7 L7, 8x8 L10)
  if (lvl === 1 && stg <= 4 && customSeed === undefined) {
    return HANDCRAFTED_NONOGRAM_LEVELS[stg - 1];
  }
  if (lvl === 5 && stg <= 2 && customSeed === undefined) {
    return HANDCRAFTED_NONOGRAM_LEVELS[3 + stg]; // indices 4, 5 (6x6)
  }
  if (lvl === 7 && stg <= 3 && customSeed === undefined) {
    return HANDCRAFTED_NONOGRAM_LEVELS[5 + stg]; // indices 6, 7, 8 (7x7)
  }
  if (lvl === 10 && stg <= 3 && customSeed === undefined) {
    const base = HANDCRAFTED_NONOGRAM_LEVELS[8 + stg]; // indices 9, 10, 11 (8x8)
    return {
      ...base,
      nameItalian: `Guardiano Pixel · ${base.nameItalian}`,
    };
  }

  const generated = generateProceduralNonogram(size, seed);
  return {
    ...generated,
    id: `nono_c_l${lvl}_s${stg}_${seed}`,
    nameItalian:
      lvl === 10
        ? `Guardiano del Pixelarium (${size}×${size}) · Prova ${stg}`
        : `${generated.nameItalian.replace(/\s*\(\d+×\d+\)/, '')} · L${lvl}.${stg} (${size}×${size})`,
  };
}
