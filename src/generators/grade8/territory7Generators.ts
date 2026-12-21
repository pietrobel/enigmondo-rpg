import { IGenerator, GeneratedPuzzle, Difficulty } from '../../core/types.ts';
import { PRNG } from '../../core/prng.ts';
import { generateNumericDistractors } from '../mathUtils.ts';

// 1. Radice Quadrata Esatta di Quadrati Perfetti
export const g8RadiciQuadratePerfette: IGenerator = {
  id: 'g8_radici_quadrate_perfette',
  nameItalian: 'Radici Quadrate di Quadrati Perfetti',
  adventureId: 'arithmos',
  placeId: 'terrazza_pitagora',
  difficultyLevel: 1,
  topicTag: 'radice quadrata',
  gradeLevel: 7,
  curriculumCode: 'IN12-G7-NUM-03',
  descriptionItalian: 'Calcolare la radice quadrata esatta di un quadrato perfetto.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());

    let n: number;
    if (difficulty === 'EASY') n = prng.nextRange(2, 9);
    else if (difficulty === 'MEDIUM') n = prng.nextRange(8, 15);
    else n = prng.nextRange(12, 20);

    const square = n * n;

    return {
      id: `puzzle_g8_sqrt_stima_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g8_radici_quadrate_perfette',
      adventureId: 'arithmos',
      placeId: 'terrazza_pitagora',
      difficultyLevel: 1,
      topicTag: 'radice quadrata',
      gradeLevel: 7,
      difficulty,
      curriculumCode: 'IN12-G7-NUM-03',
      questionItalian: `Calcola la radice quadrata esatta del numero ${square}:`,
      mathExpressionLatex: `\\sqrt{${square}} = ?`,
      correctAnswer: String(n),
      distractors: generateNumericDistractors(n, prng, 3),
      explanationStepsItalian: [
        `La radice quadrata di ${square} è quel numero positivo che elevato al quadrato dà ${square}.`,
        `Poiché ${n} × ${n} = ${square}, si ha √${square} = ${n}.`,
      ],
    };
  },
};

// 2. Stima della Radice Quadrata per Difetto tra Due Interi Consecutivi
export const g8StimaRadiciIrrazionali: IGenerator = {
  id: 'g8_stima_radici_irrazionali',
  nameItalian: 'Stima della Radice Quadrata',
  adventureId: 'arithmos',
  placeId: 'terrazza_pitagora',
  difficultyLevel: 2,
  topicTag: 'radice quadrata',
  gradeLevel: 7,
  curriculumCode: 'IN12-G7-NUM-03',
  descriptionItalian: 'Individuare l’approssimazione intera per difetto di una radice quadrata.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    let n: number;
    if (difficulty === 'EASY') n = prng.nextRange(3, 6);
    else if (difficulty === 'MEDIUM') n = prng.nextRange(6, 10);
    else n = prng.nextRange(9, 13);

    const lowSquare = n * n;
    const highSquare = (n + 1) * (n + 1);
    const rad = prng.nextRange(lowSquare + 1, highSquare - 1);

    return {
      id: `puzzle_g8_sqrt_est_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g8_stima_radici_irrazionali',
      adventureId: 'arithmos',
      placeId: 'terrazza_pitagora',
      difficultyLevel: 2,
      topicTag: 'radice quadrata',
      gradeLevel: 7,
      difficulty,
      curriculumCode: 'IN12-G7-NUM-03',
      questionItalian: `Qual è il più grande numero intero minore di √${rad} (approssimazione intera per difetto)?`,
      mathExpressionLatex: `\\lfloor \\sqrt{${rad}} \\rfloor = ?`,
      correctAnswer: String(n),
      distractors: generateNumericDistractors(n, prng, 2),
      explanationStepsItalian: [
        `Troviamo i due quadrati perfetti consecutivi che racchiudono ${rad}:`,
        `${lowSquare} < ${rad} < ${highSquare}, ovvero ${n}² < ${rad} < ${n + 1}².`,
        `Quindi ${n} < √${rad} < ${n + 1}: l'intero per difetto è ${n}.`,
      ],
    };
  },
};

// 3. Proprietà del Prodotto delle Radici Quadrate
export const g8ProprietaRadici: IGenerator = {
  id: 'g8_proprieta_radici_prodotto_quoziente',
  nameItalian: 'Proprietà del Prodotto di Radici',
  adventureId: 'arithmos',
  placeId: 'terrazza_pitagora',
  difficultyLevel: 2,
  topicTag: 'radice quadrata',
  gradeLevel: 7,
  curriculumCode: 'IN12-G7-NUM-03',
  descriptionItalian: 'Applicare la proprietà del prodotto √a × √b = √(a × b).',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const pairs =
      difficulty === 'EASY'
        ? [
            { a: 2, b: 8, prod: 16, res: 4 },
            { a: 3, b: 12, prod: 36, res: 6 },
            { a: 4, b: 9, prod: 36, res: 6 },
          ]
        : [
            { a: 2, b: 18, prod: 36, res: 6 },
            { a: 2, b: 50, prod: 100, res: 10 },
            { a: 3, b: 27, prod: 81, res: 9 },
            { a: 5, b: 20, prod: 100, res: 10 },
            { a: 8, b: 18, prod: 144, res: 12 },
          ];
    const chosen = prng.choice(pairs);

    return {
      id: `puzzle_g8_sqrt_prop_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g8_proprieta_radici_prodotto_quoziente',
      adventureId: 'arithmos',
      placeId: 'terrazza_pitagora',
      difficultyLevel: 2,
      topicTag: 'radice quadrata',
      gradeLevel: 7,
      difficulty,
      curriculumCode: 'IN12-G7-NUM-03',
      questionItalian: `Applica la proprietà √a × √b = √(a × b) per calcolare il valore esatto di √${chosen.a} × √${chosen.b}:`,
      mathExpressionLatex: `\\sqrt{${chosen.a}} \\times \\sqrt{${chosen.b}}`,
      correctAnswer: String(chosen.res),
      distractors: generateNumericDistractors(chosen.res, prng, 3),
      explanationStepsItalian: [
        `Proprietà del prodotto: √${chosen.a} × √${chosen.b} = √(${chosen.a} × ${chosen.b}) = √${chosen.prod}.`,
        `Poiché ${chosen.res}² = ${chosen.prod}, il risultato è ${chosen.res}.`,
      ],
    };
  },
};

// 4. Espressioni con Radici Quadrate
export const g8EspressioniConRadici: IGenerator = {
  id: 'g8_espressioni_con_radici',
  nameItalian: 'Espressioni sotto Radice Quadrata',
  adventureId: 'arithmos',
  placeId: 'terrazza_pitagora',
  difficultyLevel: 3,
  topicTag: 'radice quadrata',
  gradeLevel: 7,
  curriculumCode: 'IN12-G7-NUM-03',
  descriptionItalian: 'Semplificare l’espressione sotto il segno di radice quadrata.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const cases = [
      { a: 3, b: 4, sum: 25, root: 5 },
      { a: 6, b: 8, sum: 100, root: 10 },
      { a: 5, b: 12, sum: 169, root: 13 },
      { a: 8, b: 15, sum: 289, root: 17 },
    ];
    const chosen = difficulty === 'EASY' ? prng.choice(cases.slice(0, 2)) : prng.choice(cases);
    const extra = prng.nextRange(2, 8);
    const answer = chosen.root + extra;

    return {
      id: `puzzle_g8_sqrt_expr_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g8_espressioni_con_radici',
      adventureId: 'arithmos',
      placeId: 'terrazza_pitagora',
      difficultyLevel: 3,
      topicTag: 'radice quadrata',
      gradeLevel: 7,
      difficulty,
      curriculumCode: 'IN12-G7-NUM-03',
      questionItalian: `Esegui prima le operazioni sotto radice, poi completa la somma: √(${chosen.a}² + ${chosen.b}²) + ${extra}`,
      mathExpressionLatex: `\\sqrt{${chosen.a}^2 + ${chosen.b}^2} + ${extra}`,
      correctAnswer: String(answer),
      distractors: generateNumericDistractors(answer, prng, 3),
      explanationStepsItalian: [
        `1. Sotto radice: ${chosen.a}² + ${chosen.b}² = ${chosen.a * chosen.a} + ${chosen.b * chosen.b} = ${chosen.sum}.`,
        `2. √${chosen.sum} = ${chosen.root}.`,
        `3. Somma esterna: ${chosen.root} + ${extra} = ${answer}.`,
      ],
    };
  },
};

// 5. Quadrati Perfetti e Radici Quadrate Razionali
export const g8RazionaliVsIrrazionali: IGenerator = {
  id: 'g8_razionali_vs_irrazionali',
  nameItalian: 'Somma di Radici Quadrate Esatte',
  adventureId: 'arithmos',
  placeId: 'terrazza_pitagora',
  difficultyLevel: 2,
  topicTag: 'radice quadrata',
  gradeLevel: 7,
  curriculumCode: 'IN12-G7-NUM-03',
  descriptionItalian: 'Calcolare somme di radici quadrate esatte di quadrati perfetti.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const r1 = prng.nextRange(3, 9);
    const r2 = prng.nextRange(4, 12);
    const ans = r1 + r2;

    return {
      id: `puzzle_g8_num_set_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g8_razionali_vs_irrazionali',
      adventureId: 'arithmos',
      placeId: 'terrazza_pitagora',
      difficultyLevel: 2,
      topicTag: 'radice quadrata',
      gradeLevel: 7,
      difficulty,
      curriculumCode: 'IN12-G7-NUM-03',
      questionItalian: `Calcola il valore numerico dell'espressione √${r1 * r1} + √${r2 * r2}:`,
      mathExpressionLatex: `\\sqrt{${r1 * r1}} + \\sqrt{${r2 * r2}}`,
      correctAnswer: String(ans),
      distractors: generateNumericDistractors(ans, prng, 3),
      explanationStepsItalian: [
        `Estraiamo ciascuna radice quadrata: √${r1 * r1} = ${r1} e √${r2 * r2} = ${r2}.`,
        `Sommiamo i due numeri naturali: ${r1} + ${r2} = ${ans}.`,
      ],
    };
  },
};

export const territory7Generators = [
  g8RadiciQuadratePerfette,
  g8StimaRadiciIrrazionali,
  g8ProprietaRadici,
  g8EspressioniConRadici,
  g8RazionaliVsIrrazionali,
];
