import { PRNG } from '../../core/prng.ts';
import { generateNumericDistractors } from '../../generators/mathUtils.ts';
import { GeneratedPuzzle, Difficulty } from '../../core/types.ts';

export function generateNumberSequence(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
  const prng = new PRNG(seed ?? Date.now());

  let seq: number[] = [];
  let answer: number = 0;
  let ruleDesc = '';

  const type = prng.choice(['ARITHMETIC', 'GEOMETRIC', 'FIBONACCI', 'SQUARES']);

  if (type === 'ARITHMETIC') {
    const start = prng.nextRange(2, 20);
    const step = prng.choice([3, 4, 6, 7, 8, 9, 12]);
    seq = [start, start + step, start + 2 * step, start + 3 * step, start + 4 * step];
    answer = start + 5 * step;
    ruleDesc = `La sequenza aggiunge sempre +${step} al termine precedente.`;
  } else if (type === 'GEOMETRIC') {
    const start = prng.choice([2, 3, 5]);
    const mult = prng.choice([2, 3]);
    seq = [start, start * mult, start * mult * mult, start * Math.pow(mult, 3)];
    answer = start * Math.pow(mult, 4);
    ruleDesc = `La sequenza moltiplica per ×${mult} ogni numero successivo.`;
  } else if (type === 'FIBONACCI') {
    const a = prng.nextRange(1, 4);
    const b = prng.nextRange(2, 5);
    const c = a + b;
    const d = b + c;
    const e = c + d;
    seq = [a, b, c, d, e];
    answer = d + e;
    ruleDesc = 'Regola di Fibonacci: ciascun termine è uguale alla somma dei due numeri precedenti.';
  } else {
    // SQUARES
    const start = prng.nextRange(2, 5);
    seq = [start * start, (start + 1) * (start + 1), (start + 2) * (start + 2), (start + 3) * (start + 3)];
    answer = (start + 4) * (start + 4);
    ruleDesc = 'Sequenza dei quadrati perfetti di numeri consecutivi.';
  }

  const steps = [
    `Analizziamo i termini della successione: [${seq.join(', ')}, ?]`,
    ruleDesc,
    `Calcolando il termine successivo: ${answer}.`,
  ];

  return {
    id: `seq_${prng.initialSeed}_${prng.nextInt32()}`,
    puzzleTypeId: 'game_sequenze_numeriche',
    gradeLevel: difficulty === 'EASY' ? 6 : difficulty === 'MEDIUM' ? 7 : 8,
    difficulty,
    category: 'NUMBER_SEQUENCE',
    curriculumCode: 'NUM-SEQ-01',
    questionItalian: `Scopri la regola logica e individua il numero mancante nella successione: [ ${seq.join(', ')}, ? ]`,
    correctAnswer: String(answer),
    distractors: generateNumericDistractors(answer, prng, 4),
    explanationStepsItalian: steps,
    gameData: {
      sequence: seq,
      answer,
      ruleDesc,
      initialLevelIndex: difficulty === 'EASY' ? 0 : difficulty === 'MEDIUM' ? 3 : 8,
    },
  };
}
