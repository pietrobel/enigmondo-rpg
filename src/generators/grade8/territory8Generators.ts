import { IGenerator, GeneratedPuzzle, Difficulty } from '../../core/types.ts';
import { PRNG } from '../../core/prng.ts';
import { generateNumericDistractors } from '../mathUtils.ts';

// 1. Somma di Monomi Simili
export const g8SommaMonomiSimili: IGenerator = {
  id: 'g8_somma_monomi_simili',
  nameItalian: 'Somma Algebrica di Monomi Simili',
  adventureId: 'enigmora',
  placeId: 'osservatorio_trama',
  difficultyLevel: 2,
  topicTag: 'monomi',
  gradeLevel: 8,
  curriculumCode: 'IN12-G8-REL-01',
  descriptionItalian: 'Sommare o sottrarre monomi con la stessa parte letterale.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const letter = prng.choice(['a', 'x', 'y', 'b']);
    const c1 = prng.nextRange(2, 7);
    const c2 = prng.nextRange(2, 8) * prng.choice([-1, 1]);
    let c3 = prng.nextRange(1, 5) * prng.choice([-1, 1]);

    let coeffSum = c1 + c2 + c3;
    if (coeffSum === 0) {
      c3 += 3;
      coeffSum = c1 + c2 + c3;
    }

    const expr = `${c1}${letter} ${c2 > 0 ? '+ ' + c2 : '- ' + Math.abs(c2)}${letter} ${c3 > 0 ? '+ ' + c3 : '- ' + Math.abs(c3)}${letter}`;

    return {
      id: `puzzle_g8_mono_sum_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g8_somma_monomi_simili',
      adventureId: 'enigmora',
      placeId: 'osservatorio_trama',
      difficultyLevel: 2,
      topicTag: 'monomi',
      gradeLevel: 8,
      difficulty,
      curriculumCode: 'IN12-G8-REL-01',
      questionItalian: `Riduci i monomi simili (${expr} = k·${letter}). Qual è il coefficiente numerico k risultante?`,
      mathExpressionLatex: `${expr} = k\\,${letter}`,
      correctAnswer: String(coeffSum),
      distractors: generateNumericDistractors(coeffSum, prng, 2),
      explanationStepsItalian: [
        `I monomi sono simili perché hanno la stessa identica parte letterale (${letter}).`,
        `Per sommarli, si sommano algebricamente i coefficienti numerici:`,
        `k = ${c1} ${c2 > 0 ? '+ ' + c2 : '- ' + Math.abs(c2)} ${c3 > 0 ? '+ ' + c3 : '- ' + Math.abs(c3)} = ${coeffSum}.`,
      ],
    };
  },
};

// 2. Prodotto di Monomi
export const g8ProdottoMonomiPolinomi: IGenerator = {
  id: 'g8_prodotto_monomi_polinomi',
  nameItalian: 'Prodotto di Monomi',
  adventureId: 'enigmora',
  placeId: 'osservatorio_trama',
  difficultyLevel: 2,
  topicTag: 'monomi',
  gradeLevel: 8,
  curriculumCode: 'IN12-G8-REL-01',
  descriptionItalian: 'Moltiplicare due monomi: prodotto dei coefficienti e somma degli esponenti per ogni lettera.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const c1 = prng.nextRange(2, 6) * prng.choice([-1, 1]);
    const c2 = prng.nextRange(2, 5) * prng.choice([-1, 1]);
    const exp1 = prng.nextRange(1, 3);
    const exp2 = prng.nextRange(1, 3);

    const prodCoeff = c1 * c2;
    const prodExp = exp1 + exp2;

    const m1Str = `${c1 > 0 ? c1 : '(' + c1 + ')'}x${exp1 > 1 ? '^' + exp1 : ''}`;
    const m2Str = `${c2 > 0 ? c2 : '(' + c2 + ')'}x${exp2 > 1 ? '^' + exp2 : ''}`;

    return {
      id: `puzzle_g8_mono_prod_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g8_prodotto_monomi_polinomi',
      adventureId: 'enigmora',
      placeId: 'osservatorio_trama',
      difficultyLevel: 2,
      topicTag: 'monomi',
      gradeLevel: 8,
      difficulty,
      curriculumCode: 'IN12-G8-REL-01',
      questionItalian: `Eseguendo il prodotto (${m1Str}) × (${m2Str}) si ottiene k·x^${prodExp}. Quanto vale il coefficiente numerico k?`,
      mathExpressionLatex: `${m1Str} \\times ${m2Str} = k\\,x^{${prodExp}}`,
      correctAnswer: String(prodCoeff),
      distractors: generateNumericDistractors(prodCoeff, prng, 4),
      explanationStepsItalian: [
        `1. Moltiplica tra loro i coefficienti numerici: ${c1} × ${c2} = ${prodCoeff}`,
        `2. Somma gli esponenti della parte letterale: x^${exp1} × x^${exp2} = x^${prodExp}`,
        `Il coefficiente risultante è k = ${prodCoeff}.`,
      ],
    };
  },
};

// 3. Equazioni Lineari Base (ax = b)
export const g8EquazioniLineariBase: IGenerator = {
  id: 'g8_equazioni_lineari_base',
  nameItalian: 'Equazioni Lineari Elementari',
  adventureId: 'enigmora',
  placeId: 'scogliera_segnali',
  difficultyLevel: 1,
  topicTag: 'equazioni di primo grado',
  gradeLevel: 8,
  curriculumCode: 'IN12-G8-REL-02',
  descriptionItalian: 'Risolvere per x applicando il secondo principio di equivalenza.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const xVal = prng.nextRange(2, 9) * prng.choice([-1, 1]);
    const a = prng.nextRange(2, 8) * prng.choice([-1, 1]);
    const b = a * xVal;

    const expr = `${a}x = ${b}`;

    return {
      id: `puzzle_g8_eq_base_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g8_equazioni_lineari_base',
      adventureId: 'enigmora',
      placeId: 'scogliera_segnali',
      difficultyLevel: 1,
      topicTag: 'equazioni di primo grado',
      gradeLevel: 8,
      difficulty,
      curriculumCode: 'IN12-G8-REL-02',
      questionItalian: `Trova il valore dell'incognita x nell'equazione lineare ${expr}:`,
      mathExpressionLatex: expr,
      correctAnswer: String(xVal),
      distractors: generateNumericDistractors(xVal, prng, 3),
      explanationStepsItalian: [
        `Applichiamo il 2° Principio di Equivalenza: dividiamo entrambi i membri per il coefficiente di x (${a}):`,
        `x = ${b} / ${a} = ${xVal}.`,
      ],
    };
  },
};

// 4. Equazioni con Termini da Raggruppare (ax + b = cx + d)
export const g8EquazioniRaggruppamento: IGenerator = {
  id: 'g8_equazioni_lineari_raggruppamento',
  nameItalian: 'Equazioni con Trasporto di Termini',
  adventureId: 'enigmora',
  placeId: 'scogliera_segnali',
  difficultyLevel: 2,
  topicTag: 'equazioni di primo grado',
  gradeLevel: 8,
  curriculumCode: 'IN12-G8-REL-02',
  descriptionItalian: 'Applicare la regola del trasporto per isolare l\'incognita al primo membro.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const xVal = prng.nextRange(2, 7) * prng.choice([-1, 1]);
    const a = prng.nextRange(3, 7);
    const c = prng.nextRange(1, a - 1);
    const d = prng.nextRange(2, 10);
    const b = d - (a - c) * xVal;

    const expr = `${a}x ${b >= 0 ? '+ ' + b : '- ' + Math.abs(b)} = ${c}x + ${d}`;

    return {
      id: `puzzle_g8_eq_transp_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g8_equazioni_lineari_raggruppamento',
      adventureId: 'enigmora',
      placeId: 'scogliera_segnali',
      difficultyLevel: 2,
      topicTag: 'equazioni di primo grado',
      gradeLevel: 8,
      difficulty,
      curriculumCode: 'IN12-G8-REL-02',
      questionItalian: `Risolvi l'equazione ${expr} e trova il valore di x:`,
      mathExpressionLatex: expr,
      correctAnswer: String(xVal),
      distractors: generateNumericDistractors(xVal, prng, 3),
      explanationStepsItalian: [
        `1. Applica la regola del trasporto: ${a}x - ${c}x = ${d} ${b >= 0 ? '- ' + b : '+ ' + Math.abs(b)}`,
        `2. Riduci i termini simili: ${a - c}x = ${(a - c) * xVal}`,
        `3. Dividi per ${a - c}: x = ${xVal}.`,
      ],
    };
  },
};

// 5. Problema Modellizzabile con Equazione di 1° Grado
export const g8ProblemaConEquazione: IGenerator = {
  id: 'g8_problema_con_equazione',
  nameItalian: 'Problemi Modellizzabili con Equazioni',
  adventureId: 'enigmora',
  placeId: 'scogliera_segnali',
  difficultyLevel: 3,
  topicTag: 'equazioni di primo grado',
  gradeLevel: 8,
  curriculumCode: 'IN12-G8-REL-02',
  descriptionItalian: 'Tradurre un testo verbale in equazione e trovare l\'incognita.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const xVal = prng.nextRange(4, 15);
    const mult = prng.choice([2, 3, 4]);
    const addVal = prng.choice([5, 8, 10, 12]);
    const total = mult * xVal + addVal;

    const multWord = mult === 2 ? 'il doppio' : mult === 3 ? 'il triplo' : 'il quadruplo';

    return {
      id: `puzzle_g8_eq_word_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g8_problema_con_equazione',
      adventureId: 'enigmora',
      placeId: 'scogliera_segnali',
      difficultyLevel: 3,
      topicTag: 'equazioni di primo grado',
      gradeLevel: 8,
      difficulty,
      curriculumCode: 'IN12-G8-REL-02',
      questionItalian: `Un guardiano dichiara: "Aggiungendo ${addVal} monete a ${multWord} delle monete che ho nella mia borsa, ottengo esattamente ${total} monete". Quante monete ha nella borsa?`,
      correctAnswer: String(xVal),
      distractors: generateNumericDistractors(xVal, prng, 3),
      explanationStepsItalian: [
        `1. Indichiamo con x il numero di monete nella borsa.`,
        `2. Traduciamo il testo in equazione: ${mult}x + ${addVal} = ${total}`,
        `3. Risolviamo l'equazione: ${mult}x = ${total} - ${addVal} = ${total - addVal}`,
        `4. x = ${total - addVal} / ${mult} = ${xVal}. Il guardiano possiede ${xVal} monete.`,
      ],
    };
  },
};

export const territory8Generators = [
  g8SommaMonomiSimili,
  g8ProdottoMonomiPolinomi,
  g8EquazioniLineariBase,
  g8EquazioniRaggruppamento,
  g8ProblemaConEquazione,
];
