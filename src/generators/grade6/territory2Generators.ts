import { IGenerator, GeneratedPuzzle, Difficulty } from '../../core/types.ts';
import { PRNG } from '../../core/prng.ts';
import { formatFraction, simplifyFraction, generateFractionDistractors, generateNumericDistractors } from '../mathUtils.ts';

// 1. Riconoscimento del tipo di frazione (Propria, Impropria, Apparente)
export const g6TipoFrazione: IGenerator = {
  id: 'g6_tipo_frazione',
  nameItalian: 'Frazioni Proprie, Improprie e Apparenti',
  adventureId: 'numeralia',
  placeId: 'ponte_multipli',
  difficultyLevel: 1,
  topicTag: 'frazioni di base',
  gradeLevel: 6,
  curriculumCode: 'IN12-G6-NUM-04',
  descriptionItalian: 'Valore delle frazioni apparenti e limiti delle frazioni proprie.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const askApparent = difficulty === 'EASY' || prng.nextFloat() > 0.4;

    if (askApparent) {
      const den = prng.nextRange(2, 8);
      const mult = prng.nextRange(2, 6);
      const num = den * mult;
      return {
        id: `puzzle_g6_frac_type_${prng.initialSeed}_${prng.nextInt32()}`,
        puzzleTypeId: 'g6_tipo_frazione',
        adventureId: 'numeralia',
        placeId: 'ponte_multipli',
        difficultyLevel: 1,
        topicTag: 'frazioni di base',
        gradeLevel: 6,
        difficulty,
        curriculumCode: 'IN12-G6-NUM-04',
        questionItalian: `La frazione ${num}/${den} è una frazione apparente: a quale numero naturale intero corrisponde?`,
        mathExpressionLatex: `\\frac{${num}}{${den}} = ?`,
        correctAnswer: String(mult),
        distractors: generateNumericDistractors(mult, prng, 2),
        explanationStepsItalian: [
          `Una frazione è apparente quando il numeratore (${num}) è un multiplo esatto del denominatore (${den}).`,
          `Eseguendo la divisione ${num} : ${den} si ottiene l'intero ${mult}.`,
        ],
        visualHintType: 'fraction-bars',
      };
    }

    const den = prng.nextRange(4, 14);
    const maxProperNum = den - 1;
    return {
      id: `puzzle_g6_frac_type_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g6_tipo_frazione',
      adventureId: 'numeralia',
      placeId: 'ponte_multipli',
      difficultyLevel: 1,
      topicTag: 'frazioni di base',
      gradeLevel: 6,
      difficulty,
      curriculumCode: 'IN12-G6-NUM-04',
      questionItalian: `In una frazione propria avente denominatore ${den}, qual è il massimo numeratore intero possibile?`,
      correctAnswer: String(maxProperNum),
      distractors: generateNumericDistractors(maxProperNum, prng, 2),
      explanationStepsItalian: [
        `Una frazione è propria quando il numeratore è strettamente minore del denominatore (${den}).`,
        `Il numero intero più grande minore di ${den} è ${maxProperNum}.`,
      ],
      visualHintType: 'fraction-bars',
    };
  },
};

// 2. Frazioni Equivalenti e Semplificazione
export const g6FrazioniEquivalenti: IGenerator = {
  id: 'g6_frazioni_equivalenti',
  nameItalian: 'Semplificazione ai Minimi Termini',
  adventureId: 'numeralia',
  placeId: 'ponte_multipli',
  difficultyLevel: 2,
  topicTag: 'frazioni di base',
  gradeLevel: 6,
  curriculumCode: 'IN12-G6-NUM-04',
  descriptionItalian: 'Ridurre una frazione ai minimi termini.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    let factor = 2;
    let bNum = 1;
    let bDen = 2;

    if (difficulty === 'EASY') {
      factor = prng.choice([2, 3, 5]);
      bNum = prng.choice([1, 2, 3]);
      bDen = prng.choice([4, 5, 7]);
    } else if (difficulty === 'MEDIUM') {
      factor = prng.choice([4, 6, 7, 8]);
      bNum = prng.choice([3, 5, 7]);
      bDen = prng.choice([4, 6, 8, 9]);
    } else {
      factor = prng.choice([9, 12, 14, 15]);
      bNum = prng.choice([4, 5, 7, 9]);
      bDen = prng.choice([11, 13, 16, 20]);
    }

    const [simpNum, simpDen] = simplifyFraction(bNum, bDen);
    const num = simpNum * factor;
    const den = simpDen * factor;
    const answer = formatFraction(simpNum, simpDen);

    return {
      id: `puzzle_g6_frac_simp_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g6_frazioni_equivalenti',
      adventureId: 'numeralia',
      placeId: 'ponte_multipli',
      difficultyLevel: 2,
      topicTag: 'frazioni di base',
      gradeLevel: 6,
      difficulty,
      curriculumCode: 'IN12-G6-NUM-04',
      questionItalian: `Riduci ai minimi termini la seguente frazione (scrivi a/b):`,
      mathExpressionLatex: `\\frac{${num}}{${den}}`,
      correctAnswer: answer,
      distractors: generateFractionDistractors(simpNum, simpDen, prng),
      explanationStepsItalian: [
        `1. Troviamo il Massimo Comune Divisore tra ${num} e ${den}, che è ${factor}.`,
        `2. Dividiamo sia il numeratore che il denominatore per ${factor}:`,
        `   (${num} : ${factor}) / (${den} : ${factor}) = ${answer}.`,
      ],
      visualHintType: 'fraction-bars',
    };
  },
};

// 3. Somma e Sottrazione di Frazioni
export const g6SommaFrazioni: IGenerator = {
  id: 'g6_somma_frazioni',
  nameItalian: 'Somma e Sottrazione di Frazioni',
  adventureId: 'arithmos',
  placeId: 'agora_rapporti',
  difficultyLevel: 1,
  topicTag: 'operazioni con le frazioni',
  gradeLevel: 7,
  curriculumCode: 'IN12-G7-NUM-05',
  descriptionItalian: 'Addizione o sottrazione con denominatori diversi.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    let n1 = 1, d1 = 2, n2 = 1, d2 = 3;
    const isSum = prng.nextFloat() > 0.4;

    if (difficulty === 'EASY') {
      d1 = prng.choice([2, 3, 4]);
      d2 = prng.choice([3, 4, 5]);
      n1 = 1;
      n2 = 1;
    } else if (difficulty === 'MEDIUM') {
      d1 = prng.choice([4, 6, 8]);
      d2 = prng.choice([3, 5, 6]);
      n1 = prng.choice([1, 3]);
      n2 = prng.choice([1, 2]);
    } else {
      d1 = prng.choice([6, 9, 12]);
      d2 = prng.choice([8, 10, 15]);
      n1 = prng.choice([2, 5, 7]);
      n2 = prng.choice([1, 3, 4]);
    }

    if (!isSum && n1 / d1 <= n2 / d2) {
      n1 = d1;
    }

    const opSymbol = isSum ? '+' : '-';
    const commonDen = d1 * d2;
    const numResult = isSum ? (n1 * d2 + n2 * d1) : (n1 * d2 - n2 * d1);
    const [sNum, sDen] = simplifyFraction(numResult, commonDen);
    const answer = formatFraction(sNum, sDen);

    return {
      id: `puzzle_g6_frac_add_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g6_somma_frazioni',
      adventureId: 'arithmos',
      placeId: 'agora_rapporti',
      difficultyLevel: 1,
      topicTag: 'operazioni con le frazioni',
      gradeLevel: 7,
      difficulty,
      curriculumCode: 'IN12-G7-NUM-05',
      questionItalian: `Calcola il risultato espresso in forma irriducibile (a/b o intero):`,
      mathExpressionLatex: `\\frac{${n1}}{${d1}} ${opSymbol} \\frac{${n2}}{${d2}}`,
      correctAnswer: answer,
      distractors: generateFractionDistractors(sNum, sDen, prng),
      explanationStepsItalian: [
        `1. Trova il minimo comune denominatore tra ${d1} e ${d2}.`,
        `2. Riscrivi le frazioni con lo stesso denominatore: (${n1 * d2} ${opSymbol} ${n2 * d1}) / ${commonDen}`,
        `3. Esegui l'operazione al numeratore e semplifica ai minimi termini ottenendo ${answer}.`,
      ],
      visualHintType: 'fraction-bars',
    };
  },
};

// 4. Prodotto e Quoziente di Frazioni
export const g6ProdottoFrazioni: IGenerator = {
  id: 'g6_prodotto_frazioni',
  nameItalian: 'Moltiplicazione e Divisione di Frazioni',
  adventureId: 'arithmos',
  placeId: 'agora_rapporti',
  difficultyLevel: 2,
  topicTag: 'operazioni con le frazioni',
  gradeLevel: 7,
  curriculumCode: 'IN12-G7-NUM-05',
  descriptionItalian: 'Prodotto e quoziente con semplificazione a croce.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const isMult = prng.nextFloat() > 0.4;
    const n1 = prng.nextRange(2, 6);
    const d1 = prng.nextRange(3, 8);
    const n2 = prng.nextRange(2, 7);
    const d2 = prng.nextRange(3, 9);

    const opSymbol = isMult ? '\\times' : ':';
    let resNum: number, resDen: number;

    if (isMult) {
      resNum = n1 * n2;
      resDen = d1 * d2;
    } else {
      resNum = n1 * d2;
      resDen = d1 * n2;
    }

    const [sNum, sDen] = simplifyFraction(resNum, resDen);
    const answer = formatFraction(sNum, sDen);

    return {
      id: `puzzle_g6_frac_mult_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g6_prodotto_frazioni',
      adventureId: 'arithmos',
      placeId: 'agora_rapporti',
      difficultyLevel: 2,
      topicTag: 'operazioni con le frazioni',
      gradeLevel: 7,
      difficulty,
      curriculumCode: 'IN12-G7-NUM-05',
      questionItalian: `Risolvi e riduci ai minimi termini (scrivi a/b o intero):`,
      mathExpressionLatex: `\\frac{${n1}}{${d1}} ${opSymbol} \\frac{${n2}}{${d2}}`,
      correctAnswer: answer,
      distractors: generateFractionDistractors(sNum, sDen, prng),
      explanationStepsItalian: isMult
        ? [
            `1. Moltiplica i numeratori tra loro: ${n1} \\times ${n2} = ${n1 * n2}`,
            `2. Moltiplica i denominatori tra loro: ${d1} \\times ${d2} = ${d1 * d2}`,
            `3. Semplifica la frazione risultante ai minimi termini: ${answer}.`,
          ]
        : [
            `1. Trasforma la divisione in moltiplicazione per la frazione reciproca: ( ${n1}/${d1} ) \\times ( ${d2}/${n2} )`,
            `2. Moltiplica numeratori e denominatori: (${n1 * d2}) / (${d1 * n2})`,
            `3. Semplifica ai minimi termini: ${answer}.`,
          ],
      visualHintType: 'fraction-bars',
    };
  },
};

// 5. Problema con le Frazioni (Frazione di Quantità)
export const g6FrazioneQuantita: IGenerator = {
  id: 'g6_frazione_quantita',
  nameItalian: 'Frazione di una Quantità',
  adventureId: 'numeralia',
  placeId: 'ponte_multipli',
  difficultyLevel: 2,
  topicTag: 'frazioni di base',
  gradeLevel: 6,
  curriculumCode: 'IN12-G6-NUM-05',
  descriptionItalian: 'Calcolare la frazione di un numero dato in un contesto narrativo.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const den = prng.choice([3, 4, 5, 6, 8]);
    const num = prng.nextRange(1, den - 1);
    const unitValue = prng.choice([5, 8, 12, 15, 20, 25]);
    const total = den * unitValue;
    const answer = num * unitValue;

    const contexts = [
      { item: 'sacchetti di grano magico', role: 'il fornaio reale' },
      { item: 'fiale di elisir della conoscenza', role: "l'alchimista di Summaterra" },
      { item: 'monete di bronzo dorato', role: 'il tesoriere del regno' },
      { item: 'pergamene antiche', role: 'il bibliotecario imperiale' },
    ];
    const ctx = prng.choice(contexts);

    return {
      id: `puzzle_g6_frac_word_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g6_frazione_quantita',
      adventureId: 'numeralia',
      placeId: 'ponte_multipli',
      difficultyLevel: 2,
      topicTag: 'frazioni di base',
      gradeLevel: 6,
      difficulty,
      curriculumCode: 'IN12-G6-NUM-05',
      questionItalian: `${ctx.role} possiede in tutto ${total} ${ctx.item}. Ne dona i ${num}/${den} ai viandanti del castello. Quanti ${ctx.item} ha donato?`,
      correctAnswer: String(answer),
      distractors: generateNumericDistractors(answer, prng, 5),
      explanationStepsItalian: [
        `1. Troviamo il valore di una singola unità frazionaria (1/${den}):`,
        `   ${total} : ${den} = ${unitValue}`,
        `2. Moltiplichiamo l'unità frazionaria per il numeratore (${num}):`,
        `   ${unitValue} \\times ${num} = ${answer}`,
        `Quindi i ${num}/${den} di ${total} corrispondono a ${answer}.`,
      ],
    };
  },
};

export const territory2Generators = [
  g6TipoFrazione,
  g6FrazioniEquivalenti,
  g6SommaFrazioni,
  g6ProdottoFrazioni,
  g6FrazioneQuantita,
];
