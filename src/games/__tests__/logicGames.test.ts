/**
 * Automated Test Suite for the 12 Logic Games & 5 Logic Engines (Chora ton Ainigmaton & Minigames)
 *
 * Verifies:
 * 1. Handcrafted level structural & mathematical/logical solution validity for all 12 logic games.
 * 2. Deterministic seeded generation (Mulberry32 PRNG) across repeated calls with the same seed.
 * 3. Variation across distinct seeds and validity of procedurally generated solutions & clues.
 */

import { HANDCRAFTED_SEQUENCE_LEVELS, generateProceduralSequence, buildSequenceCampaignStage } from '../../components/games/sequenceData.ts';
import { HANDCRAFTED_MATRIX_LEVELS, generateProceduralMatrix, buildMatrixCampaignStage, MatrixFigure } from '../../components/games/matrixData.ts';
import { HANDCRAFTED_EQUATION_LEVELS, generateProceduralVisualEquation, buildVisualEquationCampaignStage, EquationRowModel } from '../../components/games/visualEquationData.ts';
import { HANDCRAFTED_BALANCE_LEVELS, generateProceduralBalanceScale, buildBalanceCampaignStage } from '../../components/games/balanceData.ts';
import { HANDCRAFTED_MAGIC_SQUARE_LEVELS, generateProceduralMagicSquare, buildMagicSquareCampaignStage } from '../../components/games/magicSquareData.ts';
import { HANDCRAFTED_MATCHSTICK_LEVELS, generateProceduralMatchstick, buildMatchstickCampaignStage, DIGIT_SEGMENTS_MAP } from '../../components/games/matchstickData.ts';
import { HANDCRAFTED_CODE_LEVELS, generateProceduralSecretCode, buildSecretCodeCampaignStage } from '../../components/games/secretCodeData.ts';
import { HANDCRAFTED_SUDOKU_LEVELS, generateProceduralSudoku, buildSudokuCampaignStage } from '../../components/games/sudokuData.ts';
import {
  HANDCRAFTED_NONOGRAM_LEVELS,
  generateProceduralNonogram,
  buildNonogramCampaignStage,
  calculateRowClues,
  calculateColClues,
  isLineSatisfied,
  CellState,
  NonogramLevel,
} from '../../components/games/nonogramData.ts';
import { g8NonogramPixelCartesio } from '../../generators/extraTerritoryGenerators.ts';
import {
  HANDCRAFTED_TANGRAM_LEVELS,
  ALL_TANGRAM_FIGURES,
  ALL_SEVEN_TANGRAM_PIECES,
  generateProceduralTangram,
  buildTangramCampaignStage,
  TANGRAM_PIECES_CATALOG,
  getTransformedPiecePoints,
  polygonsOverlap,
} from '../../components/games/tangramData.ts';
import { HANDCRAFTED_FIVE_HOUSES_LEVELS, generateProceduralFiveHouses, buildFiveHousesCampaignStage } from '../../components/games/fiveHousesData.ts';
import { HANDCRAFTED_MAZE_LEVELS, generateProceduralLogicMaze, buildGridMazeStage, verifyGridMazeSolvable, LogicMazeLevel } from '../../components/games/logicMazeData.ts';
import { HANDCRAFTED_MARKET_LEVELS, computeMarketCartSummary } from '../../components/games/marketData.ts';

import { generateBalancePuzzle } from '../balance/balanceEngine.ts';
import { generateMagicSquare } from '../magicSquare/magicSquareEngine.ts';
import { generateMatchstickPuzzle } from '../matchsticks/matchstickEngine.ts';
import { generateNumberSequence } from '../numberSequences/sequenceEngine.ts';
import { generateVisualEquation } from '../visualEquations/visualEquationEngine.ts';
import { Difficulty } from '../../core/types.ts';

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`[ASSERTION FAILED]: ${msg}`);
  }
}

function stableStringify(val: unknown): string {
  return JSON.stringify(val);
}

function evalSimpleEquation(eq: string): { valid: boolean; lhs: number; rhs: number } {
  const clean = eq.trim();
  const eqMatch = clean.match(/^(\d+)\s*([+-])\s*(\d+)\s*=\s*(-?\d+)$/);
  if (!eqMatch) {
    throw new Error(`Invalid equation format: "${eq}"`);
  }
  const a = Number(eqMatch[1]);
  const op = eqMatch[2];
  const b = Number(eqMatch[3]);
  const rhs = Number(eqMatch[4]);
  const lhs = op === '+' ? a + b : a - b;
  return { valid: lhs === rhs, lhs, rhs };
}

function countMatchsticks(eq: string): number {
  let count = 0;
  for (const ch of eq.replace(/\s+/g, '')) {
    if (ch >= '0' && ch <= '9') {
      count += DIGIT_SEGMENTS_MAP[ch].filter(Boolean).length;
    } else if (ch === '+') {
      count += 2;
    } else if (ch === '-') {
      count += 1;
    } else if (ch === '=') {
      count += 2;
    }
  }
  return count;
}

function canSubsetSum(weights: number[], target: number): boolean {
  if (target === 0) return true;
  if (target < 0) return false;
  const dp = new Array<boolean>(target + 1).fill(false);
  dp[0] = true;
  for (const w of weights) {
    for (let s = target; s >= w; s--) {
      if (dp[s - w]) dp[s] = true;
    }
  }
  return dp[target];
}

function validateMagicSquareGrid(grid: number[][], magicSum: number, label: string) {
  const n = grid.length;
  assert(n === 3, `${label}: expected 3x3 grid`);
  for (let r = 0; r < n; r++) {
    const rowSum = grid[r].reduce((a, b) => a + b, 0);
    assert(rowSum === magicSum, `${label}: row ${r} sum ${rowSum} !== ${magicSum}`);
  }
  for (let c = 0; c < n; c++) {
    let colSum = 0;
    for (let r = 0; r < n; r++) colSum += grid[r][c];
    assert(colSum === magicSum, `${label}: col ${c} sum ${colSum} !== ${magicSum}`);
  }
  const d1 = grid[0][0] + grid[1][1] + grid[2][2];
  const d2 = grid[0][2] + grid[1][1] + grid[2][0];
  assert(d1 === magicSum, `${label}: main diagonal sum ${d1} !== ${magicSum}`);
  assert(d2 === magicSum, `${label}: anti-diagonal sum ${d2} !== ${magicSum}`);
}

function validateSudokuSolution(
  solution: number[][],
  initial: (number | null)[][],
  size: number,
  boxW: number,
  boxH: number,
  label: string
) {
  assert(solution.length === size, `${label}: grid height mismatch`);
  for (let r = 0; r < size; r++) {
    assert(solution[r].length === size, `${label}: row ${r} width mismatch`);
    const rowSet = new Set(solution[r]);
    assert(rowSet.size === size, `${label}: duplicate in row ${r}`);
    for (let c = 0; c < size; c++) {
      const val = solution[r][c];
      assert(val >= 1 && val <= size, `${label}: out-of-range value ${val}`);
      if (initial[r][c] !== null) {
        assert(initial[r][c] === val, `${label}: initial hint mismatch at (${r},${c})`);
      }
    }
  }
  for (let c = 0; c < size; c++) {
    const colSet = new Set<number>();
    for (let r = 0; r < size; r++) colSet.add(solution[r][c]);
    assert(colSet.size === size, `${label}: duplicate in col ${c}`);
  }
  for (let br = 0; br < size; br += boxH) {
    for (let bc = 0; bc < size; bc += boxW) {
      const boxSet = new Set<number>();
      for (let r = 0; r < boxH; r++) {
        for (let c = 0; c < boxW; c++) {
          boxSet.add(solution[br + r][bc + c]);
        }
      }
      assert(boxSet.size === size, `${label}: duplicate in box (${br},${bc})`);
    }
  }
}

function evalVisualRow(row: EquationRowModel, valueById: Record<string, number>): number {
  let acc = valueById[row.items[0].itemId];
  for (let i = 0; i < row.operators.length; i++) {
    const nextVal = valueById[row.items[i + 1].itemId];
    const op = row.operators[i];
    if (op === '+') acc += nextVal;
    else if (op === '-') acc -= nextVal;
    else acc *= nextVal;
  }
  return acc;
}

function evaluateMastermindGuess(secret: string, guess: string): { correctPos: number; wrongPos: number } {
  const sArr = secret.split('');
  const gArr = guess.replace(/\s+/g, '').split('');
  let correctPos = 0;
  let wrongPos = 0;
  for (let i = 0; i < sArr.length; i++) {
    if (gArr[i] === sArr[i]) correctPos++;
    else if (sArr.includes(gArr[i])) wrongPos++;
  }
  return { correctPos, wrongPos };
}

function mazeCanReachSanctuary(level: LogicMazeLevel): boolean {
  const roomMap = new Map(level.rooms.map((r) => [r.id, r]));
  const visited = new Set<string>([level.initialRoomId]);
  const queue = [level.initialRoomId];

  while (queue.length > 0) {
    const currId = queue.shift()!;
    const room = roomMap.get(currId);
    if (!room) continue;
    if (room.isSanctuary) return true;
    for (const door of room.doors) {
      assert(roomMap.has(door.targetRoomId), `${level.id}: broken door target ${door.targetRoomId}`);
      if (door.isValidPath && !visited.has(door.targetRoomId)) {
        visited.add(door.targetRoomId);
        queue.push(door.targetRoomId);
      }
    }
  }
  return false;
}

function figuresMatch(a: MatrixFigure, b: MatrixFigure): boolean {
  return (
    a.glyph === b.glyph &&
    a.rotation === b.rotation &&
    a.fillType === b.fillType &&
    a.secondaryGlyph === b.secondaryGlyph
  );
}

export function runLogicGamesTests() {
  console.log('🧪 Running Terrarkana 12 Logic Games & Engines Automated Tests...');

  // 1. SEQUENZE NUMERICHE
  assert(HANDCRAFTED_SEQUENCE_LEVELS.length === 12, 'Expected 12 handcrafted sequence levels');
  for (const lvl of HANDCRAFTED_SEQUENCE_LEVELS) {
    assert(lvl.missingIndices.length >= 1, `${lvl.id}: missingIndices empty`);
    for (const idx of lvl.missingIndices) {
      const val = lvl.fullSequence[idx];
      assert(lvl.candidateStones.includes(val), `${lvl.id}: missing value ${val} not in candidateStones`);
    }
  }
  const seqA1 = generateProceduralSequence('Medio', 4242);
  const seqA2 = generateProceduralSequence('Medio', 4242);
  assert(stableStringify(seqA1) === stableStringify(seqA2), 'Sequence PRNG determinism failed');
  const seqSeeds = [101, 202, 303, 404, 505].map((s) => generateProceduralSequence('Difficile', s));
  assert(new Set(seqSeeds.map((x) => stableStringify(x.fullSequence))).size >= 2, 'Sequence seed variation failed');
  for (const lvl of seqSeeds) {
    for (const idx of lvl.missingIndices) {
      assert(lvl.candidateStones.includes(lvl.fullSequence[idx]), 'Procedural sequence missing answer in candidates');
    }
  }
  console.log('  ✓ 1/12 Sequenze Numeriche: 12 handcrafted + seeded procedural generation verified.');

  // 2. MATRICI LOGICHE
  assert(HANDCRAFTED_MATRIX_LEVELS.length === 12, 'Expected 12 handcrafted matrix levels');
  for (const lvl of HANDCRAFTED_MATRIX_LEVELS) {
    assert(lvl.grid.length === lvl.gridSize, `${lvl.id}: grid rows mismatch`);
    const targetCell = lvl.grid[lvl.targetRow][lvl.targetCol];
    assert(targetCell.isTarget === true, `${lvl.id}: target cell not flagged isTarget`);
    assert(figuresMatch(targetCell.figure, lvl.correctFigure), `${lvl.id}: correctFigure mismatch`);
    assert(lvl.candidateFigures.some((c) => figuresMatch(c, lvl.correctFigure)), `${lvl.id}: correctFigure missing from candidates`);
  }
  const matA1 = generateProceduralMatrix('Facile', 777);
  const matA2 = generateProceduralMatrix('Facile', 777);
  assert(stableStringify(matA1) === stableStringify(matA2), 'Matrix PRNG determinism failed');
  const matSeeds = [11, 22, 33, 44, 55].map((s) => generateProceduralMatrix('Medio', s));
  assert(new Set(matSeeds.map((x) => stableStringify(x.correctFigure))).size >= 2, 'Matrix seed variation failed');
  for (const lvl of matSeeds) {
    assert(figuresMatch(lvl.grid[lvl.targetRow][lvl.targetCol].figure, lvl.correctFigure), 'Procedural matrix target mismatch');
    assert(lvl.candidateFigures.some((c) => figuresMatch(c, lvl.correctFigure)), 'Procedural matrix missing candidate');
  }
  console.log('  ✓ 2/12 Matrici Logiche: 12 handcrafted + seeded procedural generation verified.');

  // 3. EQUAZIONI VISIVE
  assert(HANDCRAFTED_EQUATION_LEVELS.length === 12, 'Expected 12 handcrafted visual equation levels');
  for (const lvl of HANDCRAFTED_EQUATION_LEVELS) {
    const valMap = Object.fromEntries(lvl.items.map((it) => [it.id, it.trueValue]));
    for (const row of lvl.rows) {
      assert(evalVisualRow(row, valMap) === row.targetResult, `${lvl.id}: visual equation row evaluation failed`);
    }
    assert(valMap[lvl.targetQuestion.targetItemId] === lvl.targetQuestion.expectedAnswer, `${lvl.id}: expectedAnswer mismatch`);
  }
  const veqA1 = generateProceduralVisualEquation('Difficile', 909);
  const veqA2 = generateProceduralVisualEquation('Difficile', 909);
  assert(stableStringify(veqA1) === stableStringify(veqA2), 'VisualEquation PRNG determinism failed');
  const veqSeeds = [10, 20, 30, 40, 50].map((s) => generateProceduralVisualEquation('Medio', s));
  assert(new Set(veqSeeds.map((x) => x.targetQuestion.expectedAnswer)).size >= 2, 'VisualEquation seed variation failed');
  for (const lvl of veqSeeds) {
    const valMap = Object.fromEntries(lvl.items.map((it) => [it.id, it.trueValue]));
    for (const row of lvl.rows) {
      assert(evalVisualRow(row, valMap) === row.targetResult, 'Procedural visual equation row mismatch');
    }
    assert(valMap[lvl.targetQuestion.targetItemId] === lvl.targetQuestion.expectedAnswer, 'Procedural visual equation answer mismatch');
  }
  console.log('  ✓ 3/12 Equazioni Visive: 12 handcrafted + seeded procedural generation verified.');

  // 4. BILANCE
  assert(HANDCRAFTED_BALANCE_LEVELS.length === 12, 'Expected 12 handcrafted balance levels');
  for (const lvl of HANDCRAFTED_BALANCE_LEVELS) {
    const leftSum = lvl.leftPlateInitial.reduce((a, b) => a + b.weight, 0);
    const rightInit = lvl.rightPlateInitial.reduce((a, b) => a + b.weight, 0);
    assert(leftSum === lvl.targetQuestion.expectedWeight, `${lvl.id}: left weight ${leftSum} !== ${lvl.targetQuestion.expectedWeight}`);
    assert(
      canSubsetSum(
        lvl.availableWeights.map((w) => w.weight),
        leftSum - rightInit
      ),
      `${lvl.id}: cannot balance scale with availableWeights`
    );
  }
  const balA1 = generateProceduralBalanceScale('Medio', 314);
  const balA2 = generateProceduralBalanceScale('Medio', 314);
  assert(stableStringify(balA1) === stableStringify(balA2), 'Balance PRNG determinism failed');
  const balSeeds = [101, 202, 303, 404, 505, 606].map((s) => generateProceduralBalanceScale('Difficile', s));
  assert(new Set(balSeeds.map((x) => x.targetQuestion.expectedWeight)).size >= 2, 'Balance seed variation failed');
  for (const lvl of balSeeds) {
    const leftSum = lvl.leftPlateInitial.reduce((a, b) => a + b.weight, 0);
    const rightInit = lvl.rightPlateInitial.reduce((a, b) => a + b.weight, 0);
    assert(leftSum === lvl.targetQuestion.expectedWeight, 'Procedural balance weight mismatch');
    assert(canSubsetSum(lvl.availableWeights.map((w) => w.weight), leftSum - rightInit), 'Procedural balance unsolvable');
  }
  console.log('  ✓ 4/12 Bilancia del Mercante: 12 handcrafted + seeded procedural generation verified.');

  // 5. QUADRATI MAGICI
  assert(HANDCRAFTED_MAGIC_SQUARE_LEVELS.length === 12, 'Expected 12 handcrafted magic square levels');
  for (const lvl of HANDCRAFTED_MAGIC_SQUARE_LEVELS) {
    validateMagicSquareGrid(lvl.solutionGrid, lvl.magicSum, lvl.id);
    const missingVals: number[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (lvl.initialGrid[r][c] === null) missingVals.push(lvl.solutionGrid[r][c]);
        else assert(lvl.initialGrid[r][c] === lvl.solutionGrid[r][c], `${lvl.id}: initial/solution mismatch`);
      }
    }
    assert(
      stableStringify([...missingVals].sort((a, b) => a - b)) ===
        stableStringify([...lvl.availableNumbers].sort((a, b) => a - b)),
      `${lvl.id}: availableNumbers mismatch`
    );
  }
  const msA1 = generateProceduralMagicSquare('Difficile', 888);
  const msA2 = generateProceduralMagicSquare('Difficile', 888);
  assert(stableStringify(msA1) === stableStringify(msA2), 'MagicSquare PRNG determinism failed');
  const msSeeds = [11, 22, 33, 44, 55, 66].map((s) => generateProceduralMagicSquare('Medio', s));
  assert(new Set(msSeeds.map((x) => x.magicSum)).size >= 2, 'MagicSquare seed variation failed');
  for (const lvl of msSeeds) {
    validateMagicSquareGrid(lvl.solutionGrid, lvl.magicSum, 'proc_magic_square');
  }
  console.log('  ✓ 5/12 Quadrati Magici: 12 handcrafted + seeded procedural generation verified.');

  // 6. FIAMMIFERI
  assert(HANDCRAFTED_MATCHSTICK_LEVELS.length === 12, 'Expected 12 handcrafted matchstick levels');
  for (const lvl of HANDCRAFTED_MATCHSTICK_LEVELS) {
    const initEval = evalSimpleEquation(lvl.initialEquation);
    assert(!initEval.valid, `${lvl.id}: initialEquation should be initially false`);
    const baseSticks = countMatchsticks(lvl.initialEquation);
    assert(lvl.validEquations.length >= 1, `${lvl.id}: no validEquations`);
    for (const solEq of lvl.validEquations) {
      const solEval = evalSimpleEquation(solEq);
      assert(solEval.valid, `${lvl.id}: validEquation "${solEq}" does not hold`);
      assert(countMatchsticks(solEq) === baseSticks, `${lvl.id}: matchstick conservation failed on "${solEq}"`);
    }
  }
  const matchA1 = generateProceduralMatchstick('Medio', 515);
  const matchA2 = generateProceduralMatchstick('Medio', 515);
  assert(stableStringify(matchA1) === stableStringify(matchA2), 'Matchstick PRNG determinism failed');
  const matchSeeds = [1, 2, 3, 4, 5, 6, 7].map((s) => generateProceduralMatchstick('Difficile', s));
  assert(new Set(matchSeeds.map((x) => x.initialEquation)).size >= 2, 'Matchstick seed variation failed');
  for (const lvl of matchSeeds) {
    assert(!evalSimpleEquation(lvl.initialEquation).valid, 'Procedural matchstick initial should be false');
    for (const sol of lvl.validEquations) {
      assert(evalSimpleEquation(sol).valid, 'Procedural matchstick solution invalid');
    }
  }
  console.log('  ✓ 6/12 Fiammiferi: 12 handcrafted + seeded procedural generation verified.');

  // 7. CODICE SEGRETO
  assert(HANDCRAFTED_CODE_LEVELS.length === 12, 'Expected 12 handcrafted secret code levels');
  for (const lvl of HANDCRAFTED_CODE_LEVELS) {
    assert(lvl.secretCode.length === lvl.codeLength, `${lvl.id}: codeLength mismatch`);
    for (const clue of lvl.clues) {
      const ev = evaluateMastermindGuess(lvl.secretCode, clue.guess);
      assert(
        ev.correctPos === clue.correctPos && ev.wrongPos === clue.wrongPos,
        `${lvl.id}: clue "${clue.guess}" expected (${ev.correctPos},${ev.wrongPos}) got (${clue.correctPos},${clue.wrongPos})`
      );
    }
  }
  const codeA1 = generateProceduralSecretCode('Difficile', 999);
  const codeA2 = generateProceduralSecretCode('Difficile', 999);
  assert(stableStringify(codeA1) === stableStringify(codeA2), 'SecretCode PRNG determinism failed');
  const codeSeeds = [12, 34, 56, 78].map((s) => generateProceduralSecretCode('Medio', s));
  assert(new Set(codeSeeds.map((x) => x.secretCode)).size >= 2, 'SecretCode seed variation failed');
  for (const lvl of codeSeeds) {
    for (const clue of lvl.clues) {
      const ev = evaluateMastermindGuess(lvl.secretCode, clue.guess);
      assert(ev.correctPos === clue.correctPos && ev.wrongPos === clue.wrongPos, 'Procedural secret code clue mismatch');
    }
  }
  console.log('  ✓ 7/12 Codice Segreto: 12 handcrafted + seeded procedural generation verified.');

  // 8. SUDOKU (4x4, 6x6, 9x9)
  assert(HANDCRAFTED_SUDOKU_LEVELS.length === 12, 'Expected 12 handcrafted sudoku levels');
  for (const lvl of HANDCRAFTED_SUDOKU_LEVELS) {
    validateSudokuSolution(lvl.solutionGrid, lvl.initialGrid, lvl.size, lvl.boxWidth, lvl.boxHeight, lvl.id);
  }
  const sudA1 = generateProceduralSudoku('Difficile', 654);
  const sudA2 = generateProceduralSudoku('Difficile', 654);
  assert(stableStringify(sudA1) === stableStringify(sudA2), 'Sudoku PRNG determinism failed');
  const sudSeeds = [10, 20, 30, 40, 50].map((s) => generateProceduralSudoku('Medio', s));
  assert(new Set(sudSeeds.map((x) => stableStringify(x.initialGrid))).size >= 2, 'Sudoku seed variation failed');
  for (const lvl of sudSeeds) {
    validateSudokuSolution(lvl.solutionGrid, lvl.initialGrid, lvl.size, lvl.boxWidth, lvl.boxHeight, 'proc_sudoku');
  }
  console.log('  ✓ 8/12 Sudoku: 12 handcrafted (4x4/6x6/9x9) + seeded procedural generation verified.');

  // 9. NONOGRAM
  const verifyNonogramInvariants = (lvl: NonogramLevel, label: string) => {
    assert(lvl.width >= 5 && lvl.height >= 5, `${label}: invalid grid dimensions ${lvl.width}x${lvl.height}`);
    assert(lvl.solution.length === lvl.height, `${label}: solution height mismatch`);
    for (let r = 0; r < lvl.height; r++) {
      assert(lvl.solution[r].length === lvl.width, `${label}: row ${r} length mismatch`);
    }
    assert(lvl.rowClues.length === lvl.height, `${label}: rowClues count !== height`);
    assert(lvl.colClues.length === lvl.width, `${label}: colClues count !== width`);
    assert(stableStringify(calculateRowClues(lvl.solution)) === stableStringify(lvl.rowClues), `${label}: rowClues mismatch`);
    assert(stableStringify(calculateColClues(lvl.solution)) === stableStringify(lvl.colClues), `${label}: colClues mismatch`);

    let actualFilled = 0;
    for (let r = 0; r < lvl.height; r++) {
      const clues = lvl.rowClues[r];
      assert(clues.length > 0 && clues[0] > 0, `${label}: empty row ${r} [0] not allowed`);
      const minSpan = clues.reduce((s, v) => s + v, 0) + (clues.length - 1);
      assert(minSpan <= lvl.width, `${label}: row ${r} clue minSpan ${minSpan} > width ${lvl.width}`);
      const cells: CellState[] = lvl.solution[r].map((v) => (v ? 1 : 0));
      assert(isLineSatisfied(cells, clues), `${label}: row ${r} satisfaction check failed`);
      actualFilled += lvl.solution[r].filter(Boolean).length;
    }
    for (let c = 0; c < lvl.width; c++) {
      const clues = lvl.colClues[c];
      assert(clues.length > 0 && clues[0] > 0, `${label}: empty col ${c} [0] not allowed`);
      const minSpan = clues.reduce((s, v) => s + v, 0) + (clues.length - 1);
      assert(minSpan <= lvl.height, `${label}: col ${c} clue minSpan ${minSpan} > height ${lvl.height}`);
      const cells: CellState[] = lvl.solution.map((row) => (row[c] ? 1 : 0));
      assert(isLineSatisfied(cells, clues), `${label}: col ${c} satisfaction check failed`);
    }
    assert(actualFilled === lvl.totalFilled, `${label}: totalFilled ${lvl.totalFilled} !== actual ${actualFilled}`);
  };

  assert(HANDCRAFTED_NONOGRAM_LEVELS.length === 12, 'Expected 12 handcrafted nonogram levels');
  for (const lvl of HANDCRAFTED_NONOGRAM_LEVELS) {
    verifyNonogramInvariants(lvl, lvl.id);
  }
  const nonoA1 = generateProceduralNonogram(6, 321);
  const nonoA2 = generateProceduralNonogram(6, 321);
  assert(stableStringify(nonoA1) === stableStringify(nonoA2), 'Nonogram PRNG determinism failed');
  const nonoSeeds = [
    ...[100, 200, 300, 400].map((s) => generateProceduralNonogram(5, s)),
    generateProceduralNonogram(6, 555),
    generateProceduralNonogram(7, 666),
    generateProceduralNonogram(8, 777),
  ];
  assert(new Set(nonoSeeds.slice(0, 4).map((x) => stableStringify(x.solution))).size >= 2, 'Nonogram seed variation failed');
  for (const lvl of nonoSeeds) {
    verifyNonogramInvariants(lvl, lvl.id);
  }
  for (const diff of ['EASY', 'MEDIUM', 'HARD'] as const) {
    const puz = g8NonogramPixelCartesio.generate(diff, 12345);
    const gd = puz.gameData as {
      gridWidth: number;
      gridHeight: number;
      targetRowClues: number[];
      targetRowLength: number;
      filledTotal: number;
    };
    assert(gd.gridWidth === gd.targetRowLength, `g8NonogramPixelCartesio ${diff}: width/rowLength mismatch`);
    const span = gd.targetRowClues.reduce((s, v) => s + v, 0) + Math.max(0, gd.targetRowClues.length - 1);
    assert(span <= gd.targetRowLength, `g8NonogramPixelCartesio ${diff}: clue span ${span} > rowLength ${gd.targetRowLength}`);
    assert(gd.filledTotal > 0 && gd.filledTotal <= gd.gridWidth * gd.gridHeight, `g8NonogramPixelCartesio ${diff}: invalid filledTotal`);
  }
  console.log('  ✓ 9/12 Nonogram: 12 handcrafted + seeded procedural (5..8) + clue-dimension invariants verified.');

  // 10. TANGRAM
  assert(HANDCRAFTED_TANGRAM_LEVELS.length === 12, 'Expected 12 handcrafted tangram levels');
  assert(ALL_TANGRAM_FIGURES.length >= 17, 'Expected at least 17 classic 7-piece tangram figures');
  for (const lvl of ALL_TANGRAM_FIGURES) {
    assert(lvl.targetSlots.length === 7 && lvl.requiredPieceTypes.length === 7, `${lvl.id}: must use all 7 traditional pieces`);
    for (const reqPt of ALL_SEVEN_TANGRAM_PIECES) {
      assert(lvl.requiredPieceTypes.includes(reqPt), `${lvl.id}: missing piece ${reqPt}`);
    }
    const areaSum = lvl.requiredPieceTypes.reduce((sum, p) => sum + TANGRAM_PIECES_CATALOG[p].unitArea, 0);
    assert(areaSum === 16 && areaSum === lvl.totalAreaUnits, `${lvl.id}: area sum ${areaSum} !== 16`);
    const slotPolys: { id: string; pts: { x: number; y: number }[] }[] = [];
    for (const slot of lvl.targetSlots) {
      const pts = getTransformedPiecePoints(slot.pieceType, slot.targetX, slot.targetY, slot.targetRotation, slot.isFlipped);
      assert(pts.length >= 3, `${lvl.id}: invalid polygon vertices`);
      for (const pt of pts) {
        assert(Number.isFinite(pt.x) && Number.isFinite(pt.y), `${lvl.id}: non-finite vertex`);
        assert(pt.x >= 0 && pt.x <= 400 && pt.y >= 0 && pt.y <= 320, `${lvl.id}: vertex out of 400x320 board`);
      }
      slotPolys.push({ id: slot.slotId, pts });
    }
    for (let i = 0; i < slotPolys.length; i++) {
      for (let j = i + 1; j < slotPolys.length; j++) {
        assert(!polygonsOverlap(slotPolys[i].pts, slotPolys[j].pts), `${lvl.id}: overlap between ${slotPolys[i].id} and ${slotPolys[j].id}`);
      }
    }
  }
  const tanA1 = generateProceduralTangram(222);
  const tanA2 = generateProceduralTangram(222);
  assert(stableStringify(tanA1) === stableStringify(tanA2), 'Tangram PRNG determinism failed');
  const tanSeeds = [1, 2, 3, 4, 5, 6].map((s) => generateProceduralTangram(s));
  assert(new Set(tanSeeds.map((x) => x.figureMeaningItalian)).size >= 2, 'Tangram seed variation failed');
  console.log('  ✓ 10/12 Tangram: 17 classic 7-piece zero-overlap figures + seeded procedural generation verified.');

  // 11. ENIGMA DELLE 5 CASE (Einstein)
  assert(HANDCRAFTED_FIVE_HOUSES_LEVELS.length === 12, 'Expected 12 handcrafted five-houses levels');
  for (const lvl of HANDCRAFTED_FIVE_HOUSES_LEVELS) {
    assert(lvl.solution.length === lvl.houseCount, `${lvl.id}: solution count mismatch`);
    const colors = new Set(lvl.solution.map((h) => h.color));
    const profs = new Set(lvl.solution.map((h) => h.profession));
    const pets = new Set(lvl.solution.map((h) => h.pet));
    assert(colors.size === lvl.houseCount && profs.size === lvl.houseCount && pets.size === lvl.houseCount, `${lvl.id}: duplicate house attributes`);
    assert(Boolean(lvl.mysteryAnswer), `${lvl.id}: missing mysteryAnswer`);
    assert(lvl.clues.length >= 3, `${lvl.id}: too few clues`);
  }
  const fhA1 = generateProceduralFiveHouses(404);
  const fhA2 = generateProceduralFiveHouses(404);
  assert(stableStringify(fhA1) === stableStringify(fhA2), 'FiveHouses PRNG determinism failed');
  const fhSeeds = [10, 20, 30, 40, 50, 60].map((s) => generateProceduralFiveHouses(s));
  assert(new Set(fhSeeds.map((x) => x.mysteryQuestion)).size >= 2, 'FiveHouses seed variation failed');
  console.log('  ✓ 11/12 Cinque Case: 12 handcrafted + seeded procedural generation verified.');

  // 12. LABIRINTO DELLE PORTE LOGICHE
  assert(HANDCRAFTED_MAZE_LEVELS.length === 12, 'Expected 12 handcrafted maze levels');
  for (const lvl of HANDCRAFTED_MAZE_LEVELS) {
    assert(lvl.rooms.some((r) => r.id === lvl.initialRoomId), `${lvl.id}: missing initialRoomId`);
    assert(lvl.rooms.some((r) => r.isSanctuary === true), `${lvl.id}: missing sanctuary`);
    assert(mazeCanReachSanctuary(lvl), `${lvl.id}: no valid boolean path to sanctuary`);
  }
  const mazeA1 = generateProceduralLogicMaze(1234);
  const mazeA2 = generateProceduralLogicMaze(1234);
  assert(stableStringify(mazeA1) === stableStringify(mazeA2), 'LogicMaze PRNG determinism failed');
  const mazeSeeds = [11, 22, 33, 44, 55, 66].map((s) => generateProceduralLogicMaze(s));
  assert(new Set(mazeSeeds.map((x) => x.ruleExplanationItalian)).size >= 2, 'LogicMaze seed variation failed');
  for (const lvl of mazeSeeds) {
    assert(mazeCanReachSanctuary(lvl), 'Procedural maze unreachable sanctuary');
  }
  console.log('  ✓ 12/12 Labirinto Logico: 12 handcrafted + seeded procedural generation verified.');

  // 13. BONUS: 5 ENGINE GENERATORS IN src/games/*
  const engineDiffs: Difficulty[] = ['EASY', 'MEDIUM', 'HARD'];
  const engineFns = [
    generateBalancePuzzle,
    generateMagicSquare,
    generateMatchstickPuzzle,
    generateNumberSequence,
    generateVisualEquation,
  ];
  for (const fn of engineFns) {
    for (const d of engineDiffs) {
      const g1 = fn(d, 777);
      const g2 = fn(d, 777);
      assert(stableStringify(g1) === stableStringify(g2), `Engine ${fn.name} (${d}) determinism failed`);
      assert(Boolean(g1.correctAnswer), `Engine ${fn.name} (${d}) missing correctAnswer`);
      assert(g1.distractors.length === 3 && new Set(g1.distractors).size === 3, `Engine ${fn.name} (${d}) distractors invalid`);
      assert(!g1.distractors.includes(g1.correctAnswer), `Engine ${fn.name} (${d}) distractor matches answer`);
    }
  }
  console.log('  ✓ 5 Shared Logic Engines (src/games/*): determinism & distractors verified.');

  // 14. 10-LEVEL x 8-STAGE CAMPAIGNS FOR ALL 12 LOGIC GAMES
  for (let level = 1; level <= 10; level++) {
    const stagesToCheck = level === 1 || level === 10 ? [1, 2, 3, 4, 5, 6, 7, 8] : [1, 4, 8];
    for (const stage of stagesToCheck) {
      // 1) Sequence
      const seq1 = buildSequenceCampaignStage(level, stage);
      const seq2 = buildSequenceCampaignStage(level, stage);
      assert(stableStringify(seq1) === stableStringify(seq2), `Sequence L${level} S${stage} non-deterministic`);
      for (const idx of seq1.missingIndices) {
        assert(seq1.candidateStones.includes(seq1.fullSequence[idx]), `Sequence L${level} S${stage} answer missing`);
      }

      // 2) Matrix
      const mat1 = buildMatrixCampaignStage(level, stage);
      const mat2 = buildMatrixCampaignStage(level, stage);
      assert(stableStringify(mat1) === stableStringify(mat2), `Matrix L${level} S${stage} non-deterministic`);
      assert(mat1.candidateFigures.some((c) => figuresMatch(c, mat1.correctFigure)), `Matrix L${level} S${stage} answer missing`);

      // 3) Visual Equation
      const veq1 = buildVisualEquationCampaignStage(level, stage);
      const veq2 = buildVisualEquationCampaignStage(level, stage);
      assert(stableStringify(veq1) === stableStringify(veq2), `VisualEq L${level} S${stage} non-deterministic`);
      const veqMap = Object.fromEntries(veq1.items.map((it) => [it.id, it.trueValue]));
      assert(veqMap[veq1.targetQuestion.targetItemId] === veq1.targetQuestion.expectedAnswer, `VisualEq L${level} S${stage} answer mismatch`);

      // 4) Balance
      const bal1 = buildBalanceCampaignStage(level, stage);
      const bal2 = buildBalanceCampaignStage(level, stage);
      assert(stableStringify(bal1) === stableStringify(bal2), `Balance L${level} S${stage} non-deterministic`);
      const balLeft = bal1.leftPlateInitial.reduce((a, b) => a + b.weight, 0);
      assert(balLeft === bal1.targetQuestion.expectedWeight, `Balance L${level} S${stage} left mismatch`);

      // 5) Magic Square
      const ms1 = buildMagicSquareCampaignStage(level, stage);
      const ms2 = buildMagicSquareCampaignStage(level, stage);
      assert(stableStringify(ms1) === stableStringify(ms2), `MagicSquare L${level} S${stage} non-deterministic`);
      validateMagicSquareGrid(ms1.solutionGrid, ms1.magicSum, `MagicSquare L${level} S${stage}`);

      // 6) Matchstick
      const mt1 = buildMatchstickCampaignStage(level, stage);
      const mt2 = buildMatchstickCampaignStage(level, stage);
      assert(stableStringify(mt1) === stableStringify(mt2), `Matchstick L${level} S${stage} non-deterministic`);
      assert(mt1.validEquations.some((eq) => evalSimpleEquation(eq).valid), `Matchstick L${level} S${stage} no valid solution`);

      // 7) Secret Code
      const sc1 = buildSecretCodeCampaignStage(level, stage);
      const sc2 = buildSecretCodeCampaignStage(level, stage);
      assert(stableStringify(sc1) === stableStringify(sc2), `SecretCode L${level} S${stage} non-deterministic`);
      assert(sc1.secretCode.length === sc1.codeLength, `SecretCode L${level} S${stage} length mismatch`);

      // 8) Sudoku
      const sud1 = buildSudokuCampaignStage(level, stage);
      const sud2 = buildSudokuCampaignStage(level, stage);
      assert(stableStringify(sud1) === stableStringify(sud2), `Sudoku L${level} S${stage} non-deterministic`);
      validateSudokuSolution(sud1.solutionGrid, sud1.initialGrid, sud1.size, sud1.boxWidth, sud1.boxHeight, `Sudoku L${level} S${stage}`);

      // 9) Nonogram
      const nono1 = buildNonogramCampaignStage(level, stage);
      const nono2 = buildNonogramCampaignStage(level, stage);
      assert(stableStringify(nono1) === stableStringify(nono2), `Nonogram L${level} S${stage} non-deterministic`);
      const expectedNonoSize = level <= 4 ? 5 : level <= 6 ? 6 : level === 7 ? 7 : 8;
      assert(nono1.width === expectedNonoSize && nono1.height === expectedNonoSize, `Nonogram L${level} S${stage} size ${nono1.width}x${nono1.height} !== ${expectedNonoSize}x${expectedNonoSize}`);
      verifyNonogramInvariants(nono1, `Nonogram L${level} S${stage}`);

      // 10) Tangram
      const tan1 = buildTangramCampaignStage(level, stage);
      const tan2 = buildTangramCampaignStage(level, stage);
      assert(stableStringify(tan1) === stableStringify(tan2), `Tangram L${level} S${stage} non-deterministic`);
      assert(tan1.targetSlots.length === tan1.requiredPieceTypes.length, `Tangram L${level} S${stage} slot mismatch`);

      // 11) Five Houses
      const fh1 = buildFiveHousesCampaignStage(level, stage);
      const fh2 = buildFiveHousesCampaignStage(level, stage);
      assert(stableStringify(fh1) === stableStringify(fh2), `FiveHouses L${level} S${stage} non-deterministic`);
      assert(Boolean(fh1.mysteryAnswer), `FiveHouses L${level} S${stage} missing answer`);

      // 12) 2D Tile-Grid Boolean Logic Maze
      const mz1 = buildGridMazeStage(level, stage);
      const mz2 = buildGridMazeStage(level, stage);
      assert(stableStringify(mz1) === stableStringify(mz2), `GridMaze L${level} S${stage} non-deterministic`);
      assert(verifyGridMazeSolvable(mz1), `GridMaze L${level} S${stage} BFS solvability check failed`);
    }
  }
  console.log('  ✓ 12/12 Campaign Builders (Levels 1..10 × 8 stages, including Guardiano L10 & 2D Maze BFS): verified.');

  // 13. BOTTEGA REALE DI SUMMATERRA (12 Interactive Market Levels)
  assert(HANDCRAFTED_MARKET_LEVELS.length === 12, 'Expected 12 handcrafted Bottega Reale levels');
  for (const mLvl of HANDCRAFTED_MARKET_LEVELS) {
    assert(mLvl.hints.length === 3, `${mLvl.id}: expected 3 progressive hints`);
    const summary = computeMarketCartSummary(mLvl.items, mLvl.suggestedSolution);
    assert(Number.isInteger(summary.netTotal) && summary.netTotal > 0, `${mLvl.id}: netTotal must be positive integer`);
    if (mLvl.mode === 'EXACT_BUDGET') {
      assert(summary.netTotal === mLvl.targetTotal, `${mLvl.id}: suggested netTotal ${summary.netTotal} !== targetTotal ${mLvl.targetTotal}`);
    } else {
      assert(!!mLvl.requiredQuantities, `${mLvl.id}: missing requiredQuantities`);
      for (const [k, qty] of Object.entries(mLvl.requiredQuantities!)) {
        assert((mLvl.suggestedSolution[k] || 0) === qty, `${mLvl.id}: suggestedSolution mismatch for ${k}`);
      }
      assert(typeof mLvl.paidCoins === 'number' && mLvl.paidCoins >= summary.netTotal, `${mLvl.id}: paidCoins < netTotal`);
    }
  }
  console.log('  ✓ 13/13 Bottega Reale (12 Levels: exact budget, 3x2 offers, % discounts & change): verified.');
  console.log('✅ All logic games, Bottega Reale 12 levels, 10-level campaigns & 5 engine tests passed cleanly!');
}

runLogicGamesTests();
