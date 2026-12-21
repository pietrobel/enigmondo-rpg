import { PRNG } from '../../core/prng.ts';
import { generateNumericDistractors } from '../../generators/mathUtils.ts';
import { GeneratedPuzzle, Difficulty } from '../../core/types.ts';

export interface BalanceScaleData {
  leftWeightDescription: string;
  rightWeightDescription: string;
  itemA: { name: string; emoji: string; weight: number };
  itemB: { name: string; emoji: string; weight: number };
  targetItem: { name: string; emoji: string; weight: number };
  equation1Text: string;
  equation2Text: string;
}

export function generateBalancePuzzle(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
  const prng = new PRNG(seed ?? Date.now());

  const items = [
    { name: 'Gemma Smeraldo', emoji: '💎' },
    { name: 'Lingotto d\'Oro', emoji: '🪙' },
    { name: 'Forziere Antico', emoji: '📦' },
    { name: 'Piramide d\'Argento', emoji: '🔺' },
    { name: 'Sfera Cristallina', emoji: '🔮' },
  ];

  const [item1, item2] = prng.sample(items, 2);

  let w1: number, w2: number;
  if (difficulty === 'EASY') {
    w2 = prng.choice([2, 3, 4, 5]);
    const mult = prng.choice([2, 3]);
    w1 = w2 * mult;
  } else if (difficulty === 'MEDIUM') {
    w2 = prng.choice([3, 4, 6, 7]);
    w1 = prng.choice([8, 10, 12, 14]);
  } else {
    w2 = prng.choice([5, 7, 9, 11]);
    w1 = prng.choice([13, 17, 19, 21]);
  }

  // Scale 1: 1 item1 + 2 item2 = total1
  const total1 = w1 + 2 * w2;
  // Scale 2: 1 item1 = ratio * item2 (or direct comparison)
  const total2 = 2 * w1 + w2;

  const answer = w1;

  const steps = [
    `Bilancia 1 in perfetto equilibrio: 1 ${item1.name} (${item1.emoji}) + 2 ${item2.name} (${item2.emoji}) pesano ${total1} kg.`,
    `Bilancia 2 in perfetto equilibrio: 2 ${item1.name} (${item1.emoji}) + 1 ${item2.name} (${item2.emoji}) pesano ${total2} kg.`,
    `Risolvendo il sistema di bilanciamento:`,
    `Moltiplicando la prima bilancia per 2 otteniamo: 2 ${item1.emoji} + 4 ${item2.emoji} = ${total1 * 2} kg.`,
    `Sottraendo la seconda bilancia: 3 ${item2.emoji} = ${total1 * 2 - total2} kg ➔ 1 ${item2.name} = ${w2} kg.`,
    `Sostituendo nella prima bilancia: 1 ${item1.name} = ${total1} - (2 × ${w2}) = ${w1} kg.`,
  ];

  return {
    id: `balance_${prng.initialSeed}_${prng.nextInt32()}`,
    puzzleTypeId: 'game_bilance_matematiche',
    gradeLevel: difficulty === 'EASY' ? 6 : difficulty === 'MEDIUM' ? 7 : 8,
    difficulty,
    category: 'BALANCE_SCALE',
    curriculumCode: 'REL-BAL-01',
    questionItalian: `Sulla Bilancia Reale: [1 ${item1.emoji} + 2 ${item2.emoji}] pesano ${total1} kg, mentre [2 ${item1.emoji} + 1 ${item2.emoji}] pesano ${total2} kg. Quanto pesa esattamente un singolo ${item1.name} (${item1.emoji})?`,
    correctAnswer: `${answer} kg`,
    distractors: Array.from(
      new Set(
        [
          `${answer + 2} kg`,
          `${answer - 2 > 0 ? answer - 2 : answer + 4} kg`,
          `${w2} kg`,
          `${answer + 6} kg`,
          `${answer + 3} kg`,
        ].filter((d) => d !== `${answer} kg`)
      )
    ).slice(0, 3) as [string, string, string],
    explanationStepsItalian: steps,
    gameData: {
      itemA: { ...item1, weight: w1 },
      itemB: { ...item2, weight: w2 },
      total1,
      total2,
    },
  };
}
