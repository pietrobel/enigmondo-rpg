import { IGenerator, GeneratedPuzzle, Difficulty } from '../../core/types.ts';
import { PRNG } from '../../core/prng.ts';
import { generateNumericDistractors } from '../mathUtils.ts';

// 1. Terne Pitagoriche Fondamentali
export const g7TernePitagoriche: IGenerator = {
  id: 'g7_terne_pitagoriche',
  nameItalian: 'Riconoscimento Terne Pitagoriche',
  adventureId: 'arithmos',
  placeId: 'terrazza_pitagora',
  difficultyLevel: 2,
  topicTag: 'Pitagora',
  gradeLevel: 7,
  curriculumCode: 'IN12-G7-GEO-02',
  descriptionItalian: 'Verifica della relazione a^2 + b^2 = c^2 per numeri interi.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const baseTriples = [
      [3, 4, 5],
      [5, 12, 13],
      [8, 15, 17],
      [7, 24, 25],
      [9, 40, 41],
    ];

    const mult = difficulty === 'EASY' ? 1 : prng.choice([1, 2, 3]);
    const triple = prng.choice(baseTriples).map((v) => v * mult);
    const [a, b, c] = triple;

    return {
      id: `puzzle_g7_pyth_triple_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g7_terne_pitagoriche',
      adventureId: 'arithmos',
      placeId: 'terrazza_pitagora',
      difficultyLevel: 2,
      topicTag: 'Pitagora',
      gradeLevel: 7,
      difficulty,
      curriculumCode: 'IN12-G7-GEO-02',
      questionItalian: `Completa la terna pitagorica (${a}, ${b}, c) calcolando il valore intero c che verifica a² + b² = c²:`,
      correctAnswer: String(c),
      distractors: generateNumericDistractors(c, prng, 2),
      explanationStepsItalian: [
        `Una terna (a, b, c) è pitagorica se a² + b² = c².`,
        `${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, quindi c = √${c * c} = ${c}.`,
      ],
      visualHintType: 'triangle-sides',
    };
  },
};

// 2. Calcolo Ipotenusa e Cateto
export const g7CalcoloIpotenusaCateto: IGenerator = {
  id: 'g7_calcolo_ipotenusa_cateto',
  nameItalian: 'Calcolo di Ipotenusa o Cateto',
  adventureId: 'arithmos',
  placeId: 'terrazza_pitagora',
  difficultyLevel: 2,
  topicTag: 'Pitagora',
  gradeLevel: 7,
  curriculumCode: 'IN12-G7-GEO-02',
  descriptionItalian: 'Applicazione diretta del Teorema di Pitagora c = sqrt(a^2 + b^2) o a = sqrt(c^2 - b^2).',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const triples = [
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
      [9, 12, 15],
      [12, 16, 20],
      [15, 20, 25],
    ];

    const [a, b, c] = prng.choice(triples);
    const findHypotenuse = prng.nextFloat() > 0.5;

    let question: string;
    let answer: number;
    let steps: string[];

    if (findHypotenuse) {
      question = `In un triangolo rettangolo i due cateti misurano ${a} cm e ${b} cm. Quanto misura l'ipotenusa in cm?`;
      answer = c;
      steps = [
        `Formula del Teorema di Pitagora per l'ipotenusa: i = \\sqrt{c_1^2 + c_2^2}`,
        `i = \\sqrt{${a}^2 + ${b}^2} = \\sqrt{${a * a} + ${b * b}} = \\sqrt{${c * c}} = ${c} cm.`,
      ];
    } else {
      question = `In un triangolo rettangolo l'ipotenusa misura ${c} cm e un cateto misura ${a} cm. Calcola la lunghezza in cm dell'altro cateto:`;
      answer = b;
      steps = [
        `Formula del Teorema di Pitagora per il cateto: c_2 = \\sqrt{i^2 - c_1^2}`,
        `c_2 = \\sqrt{${c}^2 - ${a}^2} = \\sqrt{${c * c} - ${a * a}} = \\sqrt{${b * b}} = ${b} cm.`,
      ];
    }

    return {
      id: `puzzle_g7_pyth_calc_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g7_calcolo_ipotenusa_cateto',
      adventureId: 'arithmos',
      placeId: 'terrazza_pitagora',
      difficultyLevel: 2,
      topicTag: 'Pitagora',
      gradeLevel: 7,
      difficulty,
      curriculumCode: 'IN12-G7-GEO-02',
      questionItalian: question,
      correctAnswer: `${answer} cm`,
      distractors: [
        `${answer + 2} cm`,
        `${answer - 2 > 0 ? answer - 2 : answer + 4} cm`,
        `${answer + 5} cm`,
      ],
      explanationStepsItalian: steps,
      visualHintType: 'triangle-sides',
    };
  },
};

// 3. Pitagora applicato al Rettangolo e Quadrato (Diagonale)
export const g7PitagoraRettangoloQuadrato: IGenerator = {
  id: 'g7_pitagora_rettangolo_quadrato',
  nameItalian: 'Diagonale di Rettangolo e Quadrato',
  adventureId: 'arithmos',
  placeId: 'terrazza_pitagora',
  difficultyLevel: 3,
  topicTag: 'Pitagora',
  gradeLevel: 7,
  curriculumCode: 'IN12-G7-GEO-02',
  descriptionItalian: 'Calcolare la diagonale di un rettangolo avente base e altezza note.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const triples = [
      [8, 15, 17],
      [12, 16, 20],
      [7, 24, 25],
      [20, 21, 29],
    ];

    const [base, height, diag] = prng.choice(triples);

    return {
      id: `puzzle_g7_pyth_rect_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g7_pitagora_rettangolo_quadrato',
      adventureId: 'arithmos',
      placeId: 'terrazza_pitagora',
      difficultyLevel: 3,
      topicTag: 'Pitagora',
      gradeLevel: 7,
      difficulty,
      curriculumCode: 'IN12-G7-GEO-02',
      questionItalian: `Un portale rettangolare ha la base di ${base} m e l'altezza di ${height} m. Quanti metri misura la sua diagonale?`,
      correctAnswer: `${diag} m`,
      distractors: [`${diag + 3} m`, `${diag - 3} m`, `${base + height} m`],
      explanationStepsItalian: [
        `La diagonale divide il rettangolo in due triangoli rettangoli congruenti i cui cateti sono la base e l'altezza del rettangolo.`,
        `d = \\sqrt{b^2 + h^2} = \\sqrt{${base}^2 + ${height}^2} = \\sqrt{${base * base} + ${height * height}} = \\sqrt{${diag * diag}} = ${diag} m.`,
      ],
      visualHintType: 'triangle-sides',
    };
  },
};

// 4. Pitagora applicato al Triangolo Isoscele (Altezza)
export const g7PitagoraTriangoloIsoscele: IGenerator = {
  id: 'g7_pitagora_triangolo_isoscele',
  nameItalian: 'Altezza del Triangolo Isoscele',
  adventureId: 'arithmos',
  placeId: 'terrazza_pitagora',
  difficultyLevel: 3,
  topicTag: 'Pitagora',
  gradeLevel: 7,
  curriculumCode: 'IN12-G7-GEO-02',
  descriptionItalian: 'Calcolare l\'altezza del triangolo isoscele dividendo la base a metà.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const triples = [
      [6, 8, 10],
      [5, 12, 13],
      [8, 15, 17],
      [9, 12, 15],
    ];

    const [halfBase, height, lato] = prng.choice(triples);
    const base = halfBase * 2;

    return {
      id: `puzzle_g7_pyth_iso_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g7_pitagora_triangolo_isoscele',
      adventureId: 'arithmos',
      placeId: 'terrazza_pitagora',
      difficultyLevel: 3,
      topicTag: 'Pitagora',
      gradeLevel: 7,
      difficulty,
      curriculumCode: 'IN12-G7-GEO-02',
      questionItalian: `Un triangolo isoscele ha la base di ${base} cm e il lato obliquo di ${lato} cm. Calcola l'altezza in cm relativa alla base:`,
      correctAnswer: `${height} cm`,
      distractors: [`${height + 2} cm`, `${height - 2} cm`, `${lato - halfBase} cm`],
      explanationStepsItalian: [
        `L'altezza di un triangolo isoscele cade perpendicolare nel punto medio della base, dividendola in due segmenti di ${base} : 2 = ${halfBase} cm.`,
        `Applicando Pitagora al triangolo rettangolo formato da mezza base, altezza e lato obliquo:`,
        `h = \\sqrt{\\text{lato}^2 - (\\text{base}/2)^2} = \\sqrt{${lato}^2 - ${halfBase}^2} = \\sqrt{${lato * lato} - ${halfBase * halfBase}} = \\sqrt{${height * height}} = ${height} cm.`,
      ],
      visualHintType: 'triangle-sides',
    };
  },
};

// 5. Aree di Figure Quadrangolari (Rombo e Trapezio)
export const g7AreeFigureQuadrangolari: IGenerator = {
  id: 'g7_area_rombo_trapezio',
  nameItalian: 'Area del Rombo e del Trapezio',
  adventureId: 'arithmos',
  placeId: 'terrazza_pitagora',
  difficultyLevel: 2,
  topicTag: 'aree',
  gradeLevel: 7,
  curriculumCode: 'IN12-G7-GEO-01',
  descriptionItalian: 'Calcolo dell\'area con le diagonali o le basi.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const isRombo = prng.nextFloat() > 0.5;

    if (isRombo) {
      const d1 = prng.choice([10, 12, 14, 16, 20]);
      const d2 = prng.choice([6, 8, 10, 12, 15]);
      const area = (d1 * d2) / 2;
      const numDistractors = generateNumericDistractors(area, prng, 15);

      return {
        id: `puzzle_g7_area_romb_${prng.initialSeed}_${prng.nextInt32()}`,
        puzzleTypeId: 'g7_area_rombo_trapezio',
        adventureId: 'arithmos',
        placeId: 'terrazza_pitagora',
        difficultyLevel: 2,
        topicTag: 'aree',
        gradeLevel: 7,
        difficulty,
        curriculumCode: 'IN12-G7-GEO-01',
        questionItalian: `Un rombo ha le diagonali che misurano ${d1} cm e ${d2} cm. Quanti cm² misura la sua area?`,
        correctAnswer: `${area} cm²`,
        distractors: [
          `${numDistractors[0]} cm²`,
          `${numDistractors[1]} cm²`,
          `${numDistractors[2]} cm²`,
        ],
        explanationStepsItalian: [
          `Formula dell'area del rombo conoscendo le diagonali: A = (D \\times d) / 2`,
          `A = (${d1} \\times ${d2}) / 2 = ${d1 * d2} / 2 = ${area} cm².`,
        ],
      };
    } else {
      const b1 = prng.choice([14, 16, 18, 20]);
      const b2 = prng.choice([6, 8, 10, 12]);
      const h = prng.choice([5, 6, 8, 10]);
      const area = ((b1 + b2) * h) / 2;
      const numDistractors = generateNumericDistractors(area, prng, 15);

      return {
        id: `puzzle_g7_area_trap_${prng.initialSeed}_${prng.nextInt32()}`,
        puzzleTypeId: 'g7_area_rombo_trapezio',
        adventureId: 'arithmos',
        placeId: 'terrazza_pitagora',
        difficultyLevel: 2,
        topicTag: 'aree',
        gradeLevel: 7,
        difficulty,
        curriculumCode: 'IN12-G7-GEO-01',
        questionItalian: `Un bastione trapezoidale ha la base maggiore di ${b1} m, la base minore di ${b2} m e l'altezza di ${h} m. Quanti m² misura la sua superficie?`,
        correctAnswer: `${area} m²`,
        distractors: [
          `${numDistractors[0]} m²`,
          `${numDistractors[1]} m²`,
          `${numDistractors[2]} m²`,
        ],
        explanationStepsItalian: [
          `Formula dell'area del trapezio: A = [(B + b) \\times h] / 2`,
          `A = [(${b1} + ${b2}) \\times ${h}] / 2 = [${b1 + b2} \\times ${h}] / 2 = ${area} m².`,
        ],
      };
    }
  },
};

export const territory6Generators = [
  g7TernePitagoriche,
  g7CalcoloIpotenusaCateto,
  g7PitagoraRettangoloQuadrato,
  g7PitagoraTriangoloIsoscele,
  g7AreeFigureQuadrangolari,
];
