import { IGenerator, GeneratedPuzzle, Difficulty } from '../../core/types.ts';
import { PRNG } from '../../core/prng.ts';
import { generateNumericDistractors } from '../mathUtils.ts';

// 1. Proprietà Fondamentale delle Proporzioni
export const g7ProprietaProporzioni: IGenerator = {
  id: 'g7_proprieta_proporzioni',
  nameItalian: 'Proprietà Fondamentale delle Proporzioni',
  adventureId: 'arithmos',
  placeId: 'agora_rapporti',
  difficultyLevel: 2,
  topicTag: 'proporzioni',
  gradeLevel: 7,
  curriculumCode: 'IN12-G7-REL-01',
  descriptionItalian: 'Applicare la proprietà fondamentale: il prodotto dei medi è uguale al prodotto degli estremi.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const a = prng.nextRange(2, 6);
    const k = prng.nextRange(2, 5);
    const b = a * k;
    const c = prng.nextRange(3, 8);
    const d = c * k;
    const prodMedi = b * c;

    return {
      id: `puzzle_g7_prop_ver_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g7_proprieta_proporzioni',
      adventureId: 'arithmos',
      placeId: 'agora_rapporti',
      difficultyLevel: 2,
      topicTag: 'proporzioni',
      gradeLevel: 7,
      difficulty,
      curriculumCode: 'IN12-G7-REL-01',
      questionItalian: `Nella proporzione ${a} : ${b} = ${c} : d, il prodotto dei medi vale ${prodMedi}. Quanto vale l'estremo d affinché la proporzione sia valida?`,
      mathExpressionLatex: `${a} : ${b} = ${c} : d`,
      correctAnswer: String(d),
      distractors: generateNumericDistractors(d, prng, 3),
      explanationStepsItalian: [
        `Proprietà Fondamentale delle proporzioni: in ogni proporzione il prodotto degli estremi è uguale al prodotto dei medi (${prodMedi}).`,
        `Quindi ${a} × d = ${prodMedi}, da cui d = ${prodMedi} : ${a} = ${d}.`,
      ],
      visualHintType: 'proportion-balance',
    };
  },
};

// 2. Calcolo del Termine Incognito (x)
export const g7TermineIncognito: IGenerator = {
  id: 'g7_termine_incognito_proporzione',
  nameItalian: 'Calcolo dell\'Incognita x',
  adventureId: 'arithmos',
  placeId: 'agora_rapporti',
  difficultyLevel: 2,
  topicTag: 'proporzioni',
  gradeLevel: 7,
  curriculumCode: 'IN12-G7-REL-01',
  descriptionItalian: 'Risolvere per x in una proporzione: x : a = b : c oppure a : x = b : c.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const mult = prng.nextRange(2, 6);
    const baseNum = prng.nextRange(3, 9);
    const otherFactor = prng.nextRange(2, 7);

    const a = baseNum;
    const b = baseNum * mult;
    const c = otherFactor;
    const d = otherFactor * mult;

    const expr = `${a} : x = ${c} : ${d}`;
    const answer = b;

    return {
      id: `puzzle_g7_prop_x_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g7_termine_incognito_proporzione',
      adventureId: 'arithmos',
      placeId: 'agora_rapporti',
      difficultyLevel: 2,
      topicTag: 'proporzioni',
      gradeLevel: 7,
      difficulty,
      curriculumCode: 'IN12-G7-REL-01',
      questionItalian: `Trova il valore del termine incognito nella seguente proporzione:`,
      mathExpressionLatex: expr,
      correctAnswer: String(answer),
      distractors: generateNumericDistractors(answer, prng),
      explanationStepsItalian: [
        `Poiché x è un medio della proporzione, la regola stabilisce che:`,
        `x = \\frac{\\text{prodotto degli estremi}}{\\text{altro medio}}`,
        `x = \\frac{${a} \\times ${d}}{${c}} = \\frac{${a * d}}{${c}} = ${answer}.`,
      ],
      visualHintType: 'proportion-balance',
    };
  },
};

// 3. Percentuali Dirette e Sconti
export const g7PercentualiSconti: IGenerator = {
  id: 'g7_calcolo_percentuali_sconti',
  nameItalian: 'Percentuali e Sconti Reali',
  adventureId: 'arithmos',
  placeId: 'molo_bilance',
  difficultyLevel: 2,
  topicTag: 'sconti',
  gradeLevel: 7,
  curriculumCode: 'IN12-G7-REL-02',
  descriptionItalian: 'Calcolare lo sconto percentuale o il prezzo finale.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const originalPrice = prng.choice([40, 50, 60, 80, 100, 120, 150, 200]);
    const discountPercent = prng.choice([10, 15, 20, 25, 30, 40, 50]);

    const discountAmount = (originalPrice * discountPercent) / 100;
    const finalPrice = originalPrice - discountAmount;

    const rawCandidates = [
      finalPrice + 10,
      finalPrice > 10 ? finalPrice - 10 : finalPrice + 15,
      finalPrice + 25,
      finalPrice > 25 ? finalPrice - 20 : finalPrice + 35,
      discountAmount !== finalPrice ? discountAmount : finalPrice + 12,
    ];
    const unique = Array.from(new Set(rawCandidates.filter((v) => v !== finalPrice && v > 0)));
    while (unique.length < 3) {
      unique.push(finalPrice + unique.length * 8 + 6);
    }
    const distractors = [
      `${unique[0]} monete`,
      `${unique[1]} monete`,
      `${unique[2]} monete`,
    ] as [string, string, string];

    return {
      id: `puzzle_g7_pct_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g7_calcolo_percentuali_sconti',
      adventureId: 'arithmos',
      placeId: 'molo_bilance',
      difficultyLevel: 2,
      topicTag: 'sconti',
      gradeLevel: 7,
      difficulty,
      curriculumCode: 'IN12-G7-REL-02',
      questionItalian: `Un mantello costa normalmente ${originalPrice} monete. Durante la festa di Summaterra viene applicato uno sconto del ${discountPercent}%. Quante monete costa dopo lo sconto?`,
      correctAnswer: `${finalPrice} monete`,
      distractors,
      explanationStepsItalian: [
        `1. Calcola l'ammontare dello sconto:`,
        `   Sconto = (${originalPrice} \\times ${discountPercent}) / 100 = ${discountAmount} monete.`,
        `2. Sottrai lo sconto dal prezzo originario:`,
        `   Prezzo finale = ${originalPrice} - ${discountAmount} = ${finalPrice} monete.`,
      ],
    };
  },
};

// 4. Problemi del Tre Semplice Diretto e Inverso
export const g7TreSemplice: IGenerator = {
  id: 'g7_tre_semplice_diretto_inverso',
  nameItalian: 'Proporzionalità Diretta e Inversa',
  adventureId: 'arithmos',
  placeId: 'agora_rapporti',
  difficultyLevel: 3,
  topicTag: 'proporzionalità diretta e inversa',
  gradeLevel: 7,
  curriculumCode: 'IN12-G7-REL-02',
  descriptionItalian: 'Proporzionalità diretta e inversa con grandezze concrete.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const isDirect = prng.nextFloat() > 0.4;
    let answer: number;
    let question: string;
    let steps: string[];

    if (isDirect) {
      const kg1 = prng.choice([2, 3, 4]);
      const costPerKg = prng.choice([4, 5, 6, 8]);
      const cost1 = kg1 * costPerKg;
      const kg2 = kg1 + prng.choice([2, 3, 5]);
      answer = kg2 * costPerKg;

      question = `Per produrre ${kg1} lingotti di bronzo occorrono ${cost1} libre di carbone. Quante libre occorreranno per fondere ${kg2} lingotti in proporzionalità diretta?`;
      steps = [
        `Le due grandezze sono direttamente proporzionali (più lingotti richiedono più carbone).`,
        `Impostiamo la proporzione: ${kg1} : ${cost1} = ${kg2} : x`,
        `x = (${cost1} \\times ${kg2}) / ${kg1} = ${answer} libre.`,
      ];
    } else {
      const workers1 = prng.choice([3, 4, 6]);
      const daysPerJob = prng.choice([6, 8, 12]);
      const totalManDays = workers1 * daysPerJob;
      const workers2 = prng.choice([2, totalManDays / 2, totalManDays / 3].filter((w) => w !== workers1 && totalManDays % w === 0)) || workers1 + 2;
      answer = totalManDays / workers2;

      question = `${workers1} artigiani impiegano ${daysPerJob} giorni per riparare il ponte. Quanti giorni impiegherebbero ${workers2} artigiani lavorando allo stesso ritmo (proporzionalità inversa)?`;
      steps = [
        `Le grandezze sono inversamente proporzionali (aumentando gli operai diminuiscono i giorni necessari).`,
        `Il prodotto tra le grandezze è costante: ${workers1} \\times ${daysPerJob} = ${totalManDays} uomo-giorni.`,
        `Nuovo tempo = ${totalManDays} : ${workers2} = ${answer} giorni.`,
      ];
    }

    return {
      id: `puzzle_g7_rule_three_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g7_tre_semplice_diretto_inverso',
      adventureId: 'arithmos',
      placeId: 'agora_rapporti',
      difficultyLevel: 3,
      topicTag: 'proporzionalità diretta e inversa',
      gradeLevel: 7,
      difficulty,
      curriculumCode: 'IN12-G7-REL-02',
      questionItalian: question,
      correctAnswer: String(answer),
      distractors: generateNumericDistractors(answer, prng),
      explanationStepsItalian: steps,
    };
  },
};

// 5. Scala di Riduzione Cartografica
export const g7ScalaRiduzione: IGenerator = {
  id: 'g7_scala_riduzione',
  nameItalian: 'Scale di Riduzione Cartografica',
  adventureId: 'arithmos',
  placeId: 'molo_bilance',
  difficultyLevel: 2,
  topicTag: 'rapporti',
  gradeLevel: 7,
  curriculumCode: 'IN12-G7-REL-02',
  descriptionItalian: 'Rapporto di scala 1 : N per convertire distanze su mappa in reali.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const scaleFactor = prng.choice([50000, 100000, 200000, 500000]);
    const cmOnMap = prng.choice([3, 4, 5, 8, 12]);

    const realCm = cmOnMap * scaleFactor;
    const realKm = realCm / 100000;

    return {
      id: `puzzle_g7_scale_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g7_scala_riduzione',
      adventureId: 'arithmos',
      placeId: 'molo_bilance',
      difficultyLevel: 2,
      topicTag: 'rapporti',
      gradeLevel: 7,
      difficulty,
      curriculumCode: 'IN12-G7-REL-02',
      questionItalian: `Sulla mappa del regno in scala 1 : ${scaleFactor.toLocaleString('it-IT')}, la distanza tra la Fortezza e il Borgo misura ${cmOnMap} cm. A quanti chilometri (km) effettivi corrisponde nel mondo reale?`,
      correctAnswer: `${realKm} km`,
      distractors: [
        `${realKm * 10} km`,
        `${realKm / 10} km`,
        `${realKm + 5} km`,
      ],
      explanationStepsItalian: [
        `1. Moltiplichiamo la misura sulla mappa per il denominatore della scala:`,
        `   Distanza reale in cm = ${cmOnMap} \\times ${scaleFactor.toLocaleString('it-IT')} = ${realCm.toLocaleString('it-IT')} cm.`,
        `2. Convertiamo i centimetri in chilometri (1 km = 100.000 cm):`,
        `   ${realCm.toLocaleString('it-IT')} : 100.000 = ${realKm} km.`,
      ],
    };
  },
};

export const territory5Generators = [
  g7ProprietaProporzioni,
  g7TermineIncognito,
  g7PercentualiSconti,
  g7TreSemplice,
  g7ScalaRiduzione,
];
