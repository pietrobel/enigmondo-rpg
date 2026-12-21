import { IGenerator, GeneratedPuzzle, Difficulty } from '../../core/types.ts';
import { PRNG } from '../../core/prng.ts';
import { formatFraction, generateFractionDistractors, generateNumericDistractors, simplifyFraction } from '../mathUtils.ts';

// 1. Piano Cartesiano e Quadranti
export const g8PianoCartesianoQuadranti: IGenerator = {
  id: 'g8_piano_cartesiano_quadranti',
  nameItalian: 'Coordinate Cartesiane e Quadranti',
  adventureId: 'enigmora',
  placeId: 'faro_coordinate',
  difficultyLevel: 1,
  topicTag: 'piano cartesiano',
  gradeLevel: 8,
  curriculumCode: 'IN12-G8-DAT-01',
  descriptionItalian: 'Identificare in quale quadrante (1, 2, 3 o 4) si trova un punto dato il segno di ascissa e ordinata.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const quad = prng.choice([1, 2, 3, 4]);
    let x: number, y: number;

    if (quad === 1) {
      x = prng.nextRange(2, 7);
      y = prng.nextRange(2, 7);
    } else if (quad === 2) {
      x = -prng.nextRange(2, 7);
      y = prng.nextRange(2, 7);
    } else if (quad === 3) {
      x = -prng.nextRange(2, 7);
      y = -prng.nextRange(2, 7);
    } else {
      x = prng.nextRange(2, 7);
      y = -prng.nextRange(2, 7);
    }

    const answer = String(quad);
    const distractors = ['1', '2', '3', '4'].filter((o) => o !== answer) as [string, string, string];

    return {
      id: `puzzle_g8_cart_quad_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g8_piano_cartesiano_quadranti',
      adventureId: 'enigmora',
      placeId: 'faro_coordinate',
      difficultyLevel: 1,
      topicTag: 'piano cartesiano',
      gradeLevel: 8,
      difficulty,
      curriculumCode: 'IN12-G8-DAT-01',
      questionItalian: `In quale quadrante (scrivi 1, 2, 3 oppure 4) del piano cartesiano si trova il punto P(${x}; ${y})?`,
      mathExpressionLatex: `P = (${x}, ${y})`,
      correctAnswer: answer,
      distractors,
      explanationStepsItalian: [
        `Analizziamo i segni delle coordinate del punto P(x; y):`,
        `Ascissa x = ${x} (${x > 0 ? 'positiva' : 'negativa'}), Ordinata y = ${y} (${y > 0 ? 'positiva' : 'negativa'}).`,
        `Il punto appartiene quindi al quadrante numero ${answer}.`,
      ],
      visualHintType: 'cartesian-point',
    };
  },
};

// 2. Distanza tra Due Punti nel Piano Cartesiano
export const g8DistanzaPuntiCartesiani: IGenerator = {
  id: 'g8_distanza_punti_cartesiani',
  nameItalian: 'Distanza tra Due Punti',
  adventureId: 'enigmora',
  placeId: 'faro_coordinate',
  difficultyLevel: 2,
  topicTag: 'piano cartesiano',
  gradeLevel: 8,
  curriculumCode: 'IN12-G8-DAT-01',
  descriptionItalian: 'Calcolare la distanza euclidea d = sqrt((x2 - x1)^2 + (y2 - y1)^2).',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const triples = [
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
    ];
    const [dx, dy, dist] = prng.choice(triples);

    const x1 = prng.nextRange(1, 4);
    const y1 = prng.nextRange(1, 4);
    const x2 = x1 + dx;
    const y2 = y1 + dy;

    return {
      id: `puzzle_g8_cart_dist_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g8_distanza_punti_cartesiani',
      adventureId: 'enigmora',
      placeId: 'faro_coordinate',
      difficultyLevel: 2,
      topicTag: 'piano cartesiano',
      gradeLevel: 8,
      difficulty,
      curriculumCode: 'IN12-G8-DAT-01',
      questionItalian: `Calcola la distanza tra i punti A(${x1}, ${y1}) e B(${x2}, ${y2}) nel piano cartesiano:`,
      mathExpressionLatex: `d(A, B) = ?`,
      correctAnswer: `${dist}`,
      distractors: generateNumericDistractors(dist, prng),
      explanationStepsItalian: [
        `Formula della distanza tra due punti nel piano cartesiano:`,
        `d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}`,
        `d = \\sqrt{(${x2} - ${x1})^2 + (${y2} - ${y1})^2} = \\sqrt{(${dx})^2 + (${dy})^2} = \\sqrt{${dx * dx} + ${dy * dy}} = \\sqrt{${dist * dist}} = ${dist}.`,
      ],
      visualHintType: 'cartesian-point',
    };
  },
};

// 3. Coefficiente Angolare di Rette Parallele e Perpendicolari
export const g8RetteParallelePerpendicolari: IGenerator = {
  id: 'g8_rette_parallele_perpendicolari',
  nameItalian: 'Rette Parallele e Perpendicolari',
  adventureId: 'enigmora',
  placeId: 'faro_coordinate',
  difficultyLevel: 2,
  topicTag: 'retta y = mx + q',
  gradeLevel: 8,
  curriculumCode: 'IN12-G8-DAT-01',
  descriptionItalian: 'Coefficiente angolare m: rette parallele (m1 = m2) e perpendicolari (m1 * m2 = -1).',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const m = prng.choice([2, 3, 4, -2, -3]);
    const q1 = prng.nextRange(1, 6);
    const isParallelQuestion = prng.nextFloat() > 0.5;

    let answer: string;
    let distractors: [string, string, string];
    let steps: string[];

    if (isParallelQuestion) {
      answer = String(m);
      distractors = [
        String(-m),
        m > 0 ? `-1/${m}` : `1/${Math.abs(m)}`,
        String(m + 2),
      ];
      steps = [
        `Due rette sono parallele quando hanno lo STESSO coefficiente angolare (m₁ = m₂).`,
        `La retta data ha m = ${m}, quindi anche la parallela ha m' = ${m}.`,
      ];
    } else {
      const oppRecip = m > 0 ? `-1/${m}` : `1/${Math.abs(m)}`;
      answer = oppRecip;
      distractors = [
        String(m),
        String(-m),
        m > 0 ? `1/${m}` : `-1/${Math.abs(m)}`,
      ];
      steps = [
        `Due rette sono perpendicolari se il prodotto dei coefficienti angolari è -1 (m' = -1/m).`,
        `Dato m = ${m}, il coefficiente antireciproco è m' = ${oppRecip}.`,
      ];
    }

    const typeDesc = isParallelQuestion ? 'PARALLELA' : 'PERPENDICOLARE';

    return {
      id: `puzzle_g8_lines_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g8_rette_parallele_perpendicolari',
      adventureId: 'enigmora',
      placeId: 'faro_coordinate',
      difficultyLevel: 2,
      topicTag: 'retta y = mx + q',
      gradeLevel: 8,
      difficulty,
      curriculumCode: 'IN12-G8-DAT-01',
      questionItalian: `Data la retta r: y = ${m}x + ${q1}, quale valore ha il coefficiente angolare m' di una retta ${typeDesc} a r? (scrivi intero o a/b)`,
      mathExpressionLatex: `r: y = ${m}x + ${q1}`,
      correctAnswer: answer,
      distractors,
      explanationStepsItalian: steps,
    };
  },
};

// 4. Media, Mediana e Moda di un Insieme di Dati (Arithmos)
export const g8MediaMedianaModa: IGenerator = {
  id: 'g8_media_mediana_moda',
  nameItalian: 'Indici Statistici (Media, Mediana, Moda)',
  adventureId: 'arithmos',
  placeId: 'molo_bilance',
  difficultyLevel: 2,
  topicTag: 'media, moda, mediana',
  gradeLevel: 7,
  curriculumCode: 'IN12-G7-DAT-02',
  descriptionItalian: 'Calcolare la media aritmetica o individuare mediana e moda.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const measureType = prng.choice(['MEDIA', 'MEDIANA', 'MODA']);
    const base = prng.choice([5, 6, 7, 8]);
    const d1 = base;
    const d2 = base;
    const d3 = base - 2;
    const d4 = base + 3;
    const d5 = base + 4;
    const dataset = prng.shuffle([d1, d2, d3, d4, d5]);

    const sorted = [...dataset].sort((a, b) => a - b);
    const sum = dataset.reduce((a, b) => a + b, 0);
    const media = sum / dataset.length;
    const mediana = sorted[2];
    const moda = base;

    let answer: string;
    let question: string;
    let steps: string[];

    if (measureType === 'MEDIA') {
      answer = String(media);
      question = `Dato l'insieme di valori: [${dataset.join(', ')}], calcola la MEDIA ARITMETICA:`;
      steps = [
        `La media aritmetica si calcola sommando tutti i valori e dividendo per il loro numero (n = 5):`,
        `Somma = ${dataset.join(' + ')} = ${sum}`,
        `Media = ${sum} : 5 = ${media}.`,
      ];
    } else if (measureType === 'MEDIANA') {
      answer = String(mediana);
      question = `Dato l'insieme di valori: [${dataset.join(', ')}], determina la MEDIANA:`;
      steps = [
        `Per trovare la mediana, ordiniamo i dati in senso crescente:`,
        `[${sorted.join(', ')}]`,
        `Poiché il numero di elementi è dispari (5), la mediana è il valore che occupa la posizione centrale: ${mediana}.`,
      ];
    } else {
      answer = String(moda);
      question = `Dato l'insieme di valori: [${dataset.join(', ')}], determina la MODA:`;
      steps = [
        `La moda è il valore che si presenta con la frequenza più elevata.`,
        `Il valore ${moda} compare 2 volte, quindi la moda è ${moda}.`,
      ];
    }

    return {
      id: `puzzle_g8_stats_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g8_media_mediana_moda',
      adventureId: 'arithmos',
      placeId: 'molo_bilance',
      difficultyLevel: 2,
      topicTag: 'media, moda, mediana',
      gradeLevel: 7,
      difficulty,
      curriculumCode: 'IN12-G7-DAT-02',
      questionItalian: question,
      correctAnswer: answer,
      distractors: generateNumericDistractors(Number(answer) || 6, prng),
      explanationStepsItalian: steps,
    };
  },
};

// 5. Calcolo della Probabilità Classica (Enigmora)
export const g8ProbabilitaClassica: IGenerator = {
  id: 'g8_probabilita_classica',
  nameItalian: 'Calcolo della Probabilità Classica',
  adventureId: 'enigmora',
  placeId: 'scogliera_segnali',
  difficultyLevel: 1,
  topicTag: 'probabilità',
  gradeLevel: 8,
  curriculumCode: 'IN12-G8-DAT-02',
  descriptionItalian: 'Rapporto casi favorevoli / casi possibili.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const diceOrBag = prng.choice(['DICE', 'BAG']);

    if (diceOrBag === 'DICE') {
      const condition = prng.choice([
        { text: 'un numero pari', fav: 3, ans: '1/2', d: ['1/3', '1/6', '2/3'] },
        { text: 'un numero maggiore di 4 (ossia 5 o 6)', fav: 2, ans: '1/3', d: ['1/2', '1/6', '2/3'] },
        { text: 'il numero 6', fav: 1, ans: '1/6', d: ['1/2', '1/3', '5/6'] },
      ]);

      return {
        id: `puzzle_g8_prob_dice_${prng.initialSeed}_${prng.nextInt32()}`,
        puzzleTypeId: 'g8_probabilita_classica',
        adventureId: 'enigmora',
        placeId: 'scogliera_segnali',
        difficultyLevel: 1,
        topicTag: 'probabilità',
        gradeLevel: 8,
        difficulty,
        curriculumCode: 'IN12-G8-DAT-02',
        questionItalian: `Lanciando un dado a sei facce non truccato, qual è la probabilità ridotta ai minimi termini (scrivi a/b) di ottenere ${condition.text}?`,
        correctAnswer: condition.ans,
        distractors: [condition.d[0], condition.d[1], condition.d[2]],
        explanationStepsItalian: [
          `Formula classica di probabilità: P = (casi favorevoli) / (casi possibili)`,
          `Casi possibili: 6; casi favorevoli: ${condition.fav}.`,
          `P = ${condition.fav}/6 = ${condition.ans}.`,
        ],
      };
    } else {
      const red = prng.choice([3, 4, 5]);
      const blue = prng.choice([5, 6, 7]);
      const total = red + blue;
      const [sNum, sDen] = simplifyFraction(red, total);
      const ansFrac = formatFraction(sNum, sDen);

      return {
        id: `puzzle_g8_prob_bag_${prng.initialSeed}_${prng.nextInt32()}`,
        puzzleTypeId: 'g8_probabilita_classica',
        adventureId: 'enigmora',
        placeId: 'scogliera_segnali',
        difficultyLevel: 1,
        topicTag: 'probabilità',
        gradeLevel: 8,
        difficulty,
        curriculumCode: 'IN12-G8-DAT-02',
        questionItalian: `Un'urna contiene ${red} gemme rosse e ${blue} gemme blu. Estraendo a caso una gemma, qual è la probabilità ridotta (scrivi a/b) che sia rossa?`,
        correctAnswer: ansFrac,
        distractors: generateFractionDistractors(sNum, sDen, prng),
        explanationStepsItalian: [
          `Totale delle gemme possibili: ${red} + ${blue} = ${total}`,
          `Casi favorevoli (gemme rosse): ${red}`,
          `P(rossa) = ${red}/${total} = ${ansFrac}.`,
        ],
      };
    }
  },
};

export const territory9Generators = [
  g8PianoCartesianoQuadranti,
  g8DistanzaPuntiCartesiani,
  g8RetteParallelePerpendicolari,
  g8MediaMedianaModa,
  g8ProbabilitaClassica,
];
