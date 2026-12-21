import { PRNG } from '../../core/prng.ts';
import { GeneratedPuzzle, Difficulty } from '../../core/types.ts';

export interface MatchstickPuzzleConfig {
  initialEquation: string; // e.g. "6 + 4 = 4"
  correctEquation: string; // e.g. "0 + 4 = 4"
  explanation: string;
  distractors: [string, string, string];
  matchesToMove: number;
}

const MATCHSTICK_PUZZLE_BANK: MatchstickPuzzleConfig[] = [
  {
    initialEquation: '6 + 4 = 4',
    correctEquation: '0 + 4 = 4',
    matchesToMove: 1,
    explanation: 'Sposta il fiammifero centrale del 6 in alto a destra per formare uno 0: otteniamo 0 + 4 = 4!',
    distractors: ['8 - 4 = 2', '6 - 4 = 2', '5 + 4 = 9'],
  },
  {
    initialEquation: '5 + 7 = 2',
    correctEquation: '9 - 7 = 2',
    matchesToMove: 1,
    explanation: 'Prendi il fiammifero verticale del "+" (trasformandolo in "-") e aggiungilo al 5 per farlo diventare 9: otteniamo 9 - 7 = 2!',
    distractors: ['5 + 1 = 6', '3 + 7 = 10', '5 - 7 = -2'],
  },
  {
    initialEquation: '5 + 3 = 6',
    correctEquation: '9 - 3 = 6',
    matchesToMove: 1,
    explanation: 'Prendi il fiammifero verticale del "+" (che diventa "-") e aggiungilo al 5 per trasformarlo in 9: otteniamo 9 - 3 = 6!',
    distractors: ['5 + 5 = 10', '3 + 3 = 8', '8 - 3 = 5'],
  },
  {
    initialEquation: '6 + 3 = 8',
    correctEquation: '6 + 2 = 8',
    matchesToMove: 1,
    explanation: 'Sposta un fiammifero del 3 (da basso-destra a basso-sinistra) per trasformarlo in 2: otteniamo 6 + 2 = 8!',
    distractors: ['8 - 3 = 5', '8 + 0 = 8', '5 + 3 = 8'],
  },
  {
    initialEquation: '7 + 1 = 0',
    correctEquation: '7 - 7 = 0',
    matchesToMove: 1,
    explanation: 'Prendi il fiammifero verticale del "+" trasformandolo in "-" e posizionalo in cima all\'1 per formare un 7: 7 - 7 = 0!',
    distractors: ['1 + 1 = 2', '7 + 0 = 7', '0 + 1 = 1'],
  },
  {
    initialEquation: '6 - 4 = 9',
    correctEquation: '5 + 4 = 9',
    matchesToMove: 1,
    explanation: 'Prendi un fiammifero dal 6 (che diventa 5) e posizionalo sul "-" per farlo diventare un "+": 5 + 4 = 9!',
    distractors: ['6 + 4 = 10', '9 - 4 = 5', '6 - 2 = 4'],
  },
  {
    initialEquation: '9 - 5 = 6',
    correctEquation: '9 - 3 = 6',
    matchesToMove: 1,
    explanation: 'Sposta il fiammifero superiore sinistro del 5 sul lato destro per trasformarlo in 3: otteniamo 9 - 3 = 6!',
    distractors: ['8 - 5 = 3', '9 + 5 = 14', '6 - 5 = 1'],
  },
  {
    initialEquation: '3 + 6 = 8',
    correctEquation: '2 + 6 = 8',
    matchesToMove: 1,
    explanation: 'Sposta un fiammifero del 3 (da basso-destra a basso-sinistra) per trasformarlo in un 2: 2 + 6 = 8!',
    distractors: ['4 + 4 = 8', '2 + 2 = 4', '8 - 2 = 6'],
  },
];

export function generateMatchstickPuzzle(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
  const prng = new PRNG(seed ?? Date.now());
  const puzzle = prng.choice(MATCHSTICK_PUZZLE_BANK);

  return {
    id: `matchstick_${prng.initialSeed}_${prng.nextInt32()}`,
    puzzleTypeId: 'game_puzzle_fiammiferi',
    gradeLevel: difficulty === 'EASY' ? 6 : difficulty === 'MEDIUM' ? 7 : 8,
    difficulty,
    category: 'MATCHSTICK_PUZZLE',
    curriculumCode: 'LOG-MATCH-01',
    questionItalian: `L'uguaglianza con i fiammiferi è errata: ${puzzle.initialEquation}. Quale uguaglianza corretta si ottiene spostando esattamente ${puzzle.matchesToMove} fiammifero?`,
    correctAnswer: puzzle.correctEquation,
    distractors: puzzle.distractors,
    explanationStepsItalian: [
      `Equazione iniziale: ${puzzle.initialEquation}`,
      puzzle.explanation,
      `Uguaglianza corretta verificata: ${puzzle.correctEquation}`,
    ],
    gameData: {
      initialEquation: puzzle.initialEquation,
      correctEquation: puzzle.correctEquation,
      matchesToMove: puzzle.matchesToMove,
    },
  };
}
