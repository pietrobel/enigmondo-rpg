import { IGenerator, GeneratedPuzzle, Difficulty } from '../../core/types.ts';
import { PRNG } from '../../core/prng.ts';
import { generateNumericDistractors } from '../mathUtils.ts';

// 1. Somma Algebrica di Numeri Interi Relativi
export const g7SommaAlgebricaInteri: IGenerator = {
  id: 'g7_somma_algebrica_interi',
  nameItalian: 'Somma Algebrica di Numeri Interi',
  adventureId: 'enigmora',
  placeId: 'osservatorio_trama',
  difficultyLevel: 1,
  topicTag: 'numeri relativi',
  gradeLevel: 8,
  curriculumCode: 'IN12-G7-NUM-01',
  descriptionItalian: 'Addizione e sottrazione di numeri relativi con parentesi.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    let a = prng.nextRange(-12, 12);
    if (a === 0) a = 5;
    let b = prng.nextRange(-15, 15);
    if (b === 0) b = -7;
    let c = prng.nextRange(-10, 10);
    if (c === 0) c = 3;

    let expr: string;
    let answer: number;

    if (difficulty === 'EASY') {
      expr = `(${a > 0 ? '+' + a : a}) + (${b > 0 ? '+' + b : b})`;
      answer = a + b;
    } else if (difficulty === 'MEDIUM') {
      expr = `(${a > 0 ? '+' + a : a}) - (${b > 0 ? '+' + b : b}) + (${c > 0 ? '+' + c : c})`;
      answer = a - b + c;
    } else {
      const inner = b + c;
      const bracket = a - inner;
      expr = `- [(${a > 0 ? '+' + a : a}) - (${b > 0 ? '+' + b : b} + ${c > 0 ? '+' + c : c})]`;
      answer = -bracket;
    }

    return {
      id: `puzzle_g7_alg_sum_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g7_somma_algebrica_interi',
      adventureId: 'enigmora',
      placeId: 'osservatorio_trama',
      difficultyLevel: 1,
      topicTag: 'numeri relativi',
      gradeLevel: 8,
      difficulty,
      curriculumCode: 'IN12-G7-NUM-01',
      questionItalian: 'Risolvi la seguente somma algebrica tra numeri interi relativi:',
      mathExpressionLatex: expr,
      correctAnswer: String(answer),
      distractors: generateNumericDistractors(answer, prng),
      explanationStepsItalian: [
        `1. Elimina le parentesi applicando la regola dei segni:`,
        `   + davanti alla parentesi lascia inalterato il segno interno.`,
        `   - davanti alla parentesi inverte il segno di ciascun termine interno.`,
        `2. Esegui la somma algebrica raggruppando i positivi e i negativi: risultato finale = ${answer}.`,
      ],
    };
  },
};

// 2. Prodotto e Quoziente di Interi Relativi (Regola dei Segni)
export const g7ProdottoInteriSegno: IGenerator = {
  id: 'g7_prodotto_interi_segno',
  nameItalian: 'Moltiplicazione e Divisione con Segno',
  adventureId: 'enigmora',
  placeId: 'osservatorio_trama',
  difficultyLevel: 1,
  topicTag: 'numeri relativi',
  gradeLevel: 8,
  curriculumCode: 'IN12-G7-NUM-01',
  descriptionItalian: 'Regola dei segni: (+)*(+)=+, (-)*(-)=+, (+)*(-)=-.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const a = prng.nextRange(2, 9) * prng.choice([-1, 1]);
    const b = prng.nextRange(2, 8) * prng.choice([-1, 1]);
    const c = prng.nextRange(2, 5) * prng.choice([-1, 1]);

    const isThreeFactors = difficulty === 'HARD';
    let expr: string;
    let answer: number;

    if (!isThreeFactors) {
      expr = `(${a > 0 ? '+' + a : a}) \\times (${b > 0 ? '+' + b : b})`;
      answer = a * b;
    } else {
      expr = `(${a > 0 ? '+' + a : a}) \\times (${b > 0 ? '+' + b : b}) \\times (${c > 0 ? '+' + c : c})`;
      answer = a * b * c;
    }

    return {
      id: `puzzle_g7_mult_rel_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g7_prodotto_interi_segno',
      adventureId: 'enigmora',
      placeId: 'osservatorio_trama',
      difficultyLevel: 1,
      topicTag: 'numeri relativi',
      gradeLevel: 8,
      difficulty,
      curriculumCode: 'IN12-G7-NUM-01',
      questionItalian: 'Calcola il prodotto tenendo conto dei segni:',
      mathExpressionLatex: expr,
      correctAnswer: String(answer),
      distractors: generateNumericDistractors(answer, prng),
      explanationStepsItalian: [
        `Regola dei segni nella moltiplicazione:`,
        `Fattori concordi (entrambi + o entrambi -) danno segno POSITIVO (+).`,
        `Fattori discordi (uno + e uno -) danno segno NEGATIVO (-).`,
        `Il prodotto dei valori assoluti con il segno corretto dà ${answer}.`,
      ],
    };
  },
};

// 3. Proprietà delle Potenze a Basi Uguali (Numeralia)
export const g7ProprietaPotenzeBasiUguali: IGenerator = {
  id: 'g7_proprieta_potenze_basi_uguali',
  nameItalian: 'Proprietà delle Potenze',
  adventureId: 'numeralia',
  placeId: 'bosco_pietre_incise',
  difficultyLevel: 2,
  topicTag: 'potenze',
  gradeLevel: 6,
  curriculumCode: 'IN12-G6-NUM-02',
  descriptionItalian: 'Prodotto, quoziente e potenza di potenza con basi uguali.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const base = prng.choice([2, 3, 5, 7]);
    const exp1 = prng.nextRange(3, 7);
    const exp2 = prng.nextRange(2, 4);

    const type = prng.choice(['PROD', 'QUOT', 'POW']);
    let expr: string;
    let finalExp: number;
    let explanation: string;

    if (type === 'PROD') {
      expr = `${base}^{${exp1}} \\times ${base}^{${exp2}}`;
      finalExp = exp1 + exp2;
      explanation = `Prodotto di potenze con stessa base: si mantiene la base (${base}) e si SOMMANO gli esponenti (${exp1} + ${exp2} = ${finalExp}).`;
    } else if (type === 'QUOT') {
      const topExp = exp1 + exp2;
      expr = `${base}^{${topExp}} : ${base}^{${exp2}}`;
      finalExp = topExp - exp2;
      explanation = `Quoziente di potenze con stessa base: si mantiene la base (${base}) e si SOTTRAGGONO gli esponenti (${topExp} - ${exp2} = ${finalExp}).`;
    } else {
      expr = `(${base}^{${exp2}})^{${exp1}}`;
      finalExp = exp2 * exp1;
      explanation = `Potenza di potenza: si mantiene la base (${base}) e si MOLTIPLICANO gli esponenti (${exp2} \\times ${exp1} = ${finalExp}).`;
    }

    return {
      id: `puzzle_g7_pow_prop_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g7_proprieta_potenze_basi_uguali',
      adventureId: 'numeralia',
      placeId: 'bosco_pietre_incise',
      difficultyLevel: 2,
      topicTag: 'potenze',
      gradeLevel: 6,
      difficulty,
      curriculumCode: 'IN12-G6-NUM-02',
      questionItalian: `Applicando le proprietà delle potenze, l'espressione ${expr} equivale a ${base}^k. Quanto vale l'esponente k?`,
      mathExpressionLatex: `${expr} = ${base}^k`,
      correctAnswer: String(finalExp),
      distractors: generateNumericDistractors(finalExp, prng, 2),
      explanationStepsItalian: [
        explanation,
        `Il risultato è quindi ${base}^${finalExp}, cioè k = ${finalExp}.`,
      ],
    };
  },
};

// 4. Potenze con Base Negativa (Enigmora)
export const g7PotenzeBaseNegativa: IGenerator = {
  id: 'g7_potenze_esponente_negativo_segno',
  nameItalian: 'Potenze con Base Negativa',
  adventureId: 'enigmora',
  placeId: 'osservatorio_trama',
  difficultyLevel: 3,
  topicTag: 'numeri relativi',
  gradeLevel: 8,
  curriculumCode: 'IN12-G8-NUM-02',
  descriptionItalian: 'Segno del risultato di una potenza avente base negativa ed esponente pari o dispari.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const base = -prng.choice([2, 3, 4, 5]);
    const exp = prng.choice([2, 3, 4, 5]);
    const isEven = exp % 2 === 0;

    const answer = Math.pow(base, exp);

    return {
      id: `puzzle_g7_neg_pow_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g7_potenze_esponente_negativo_segno',
      adventureId: 'enigmora',
      placeId: 'osservatorio_trama',
      difficultyLevel: 3,
      topicTag: 'numeri relativi',
      gradeLevel: 8,
      difficulty,
      curriculumCode: 'IN12-G8-NUM-02',
      questionItalian: 'Calcola il valore esatto della potenza:',
      mathExpressionLatex: `(${base})^{${exp}}`,
      correctAnswer: String(answer),
      distractors: generateNumericDistractors(answer, prng),
      explanationStepsItalian: [
        `Regola delle potenze con base negativa:`,
        isEven
          ? `L'esponente (${exp}) è PARI: un numero negativo elevato a potenza pari dà sempre risultato POSITIVO (+).`
          : `L'esponente (${exp}) è DISPARI: un numero negativo elevato a potenza dispari conserva il segno NEGATIVO (-).`,
        `Calcolando il valore assoluto ${Math.abs(base)}^${exp} = ${Math.abs(answer)}, il risultato finale è ${answer}.`,
      ],
    };
  },
};

// 5. Notazione Scientifica di Base (Numeralia)
export const g7NotazioneScientifica: IGenerator = {
  id: 'g7_notazione_scientifica',
  nameItalian: 'Notazione Scientifica di Base',
  adventureId: 'numeralia',
  placeId: 'bosco_pietre_incise',
  difficultyLevel: 2,
  topicTag: 'notazione scientifica di base',
  gradeLevel: 6,
  curriculumCode: 'IN12-G6-NUM-02',
  descriptionItalian: 'Scrivere grandi numeri in notazione scientifica a × 10^k.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const mantissa = prng.choice([2.5, 3.8, 4.2, 5.1, 7.6, 9.4]);
    const exp = prng.nextRange(4, 7);
    const standardNumber = mantissa * Math.pow(10, exp);
    const mantissaIt = String(mantissa).replace('.', ',');

    return {
      id: `puzzle_g7_sci_not_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g7_notazione_scientifica',
      adventureId: 'numeralia',
      placeId: 'bosco_pietre_incise',
      difficultyLevel: 2,
      topicTag: 'notazione scientifica di base',
      gradeLevel: 6,
      difficulty,
      curriculumCode: 'IN12-G6-NUM-02',
      questionItalian: `Scrivendo il numero ${standardNumber.toLocaleString('it-IT')} in notazione scientifica (${mantissaIt} × 10^k), quanto vale l'esponente k?`,
      mathExpressionLatex: `${standardNumber.toLocaleString('it-IT')} = ${mantissaIt} \\times 10^k`,
      correctAnswer: String(exp),
      distractors: generateNumericDistractors(exp, prng, 2),
      explanationStepsItalian: [
        `Un numero è scritto in notazione scientifica se ha la forma a × 10^k, dove 1 ≤ a < 10 e k è un numero naturale.`,
        `Spostando la virgola a sinistra di ${exp} posizioni otteniamo la mantissa ${mantissaIt}.`,
        `Pertanto l'esponente k vale ${exp}.`,
      ],
    };
  },
};

export const territory4Generators = [
  g7SommaAlgebricaInteri,
  g7ProdottoInteriSegno,
  g7ProprietaPotenzeBasiUguali,
  g7PotenzeBaseNegativa,
  g7NotazioneScientifica,
];
