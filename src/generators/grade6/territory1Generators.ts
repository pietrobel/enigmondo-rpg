import { IGenerator, GeneratedPuzzle, Difficulty } from '../../core/types.ts';
import { PRNG } from '../../core/prng.ts';
import { gcd, lcm, primeFactors, generateNumericDistractors } from '../mathUtils.ts';

// 1. Espressioni Aritmetiche con parentesi
export const g6EspressioniAritmetiche: IGenerator = {
  id: 'g6_espressioni_aritmetiche',
  nameItalian: 'Espressioni con Parentesi',
  adventureId: 'numeralia',
  placeId: 'sanctuarium_numerorum',
  difficultyLevel: 3,
  topicTag: 'operazioni e proprietà',
  gradeLevel: 6,
  curriculumCode: 'IN12-G6-NUM-01',
  descriptionItalian: 'Risoluzione di espressioni aritmetiche rispettando le priorità operative.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    let a: number, b: number, c: number, d: number;
    let exprText: string;
    let answer: number;
    let steps: string[];

    if (difficulty === 'EASY') {
      a = prng.nextRange(3, 8);
      b = prng.nextRange(2, 5);
      c = prng.nextRange(2, 6);
      // (a + b) * c
      exprText = `(${a} + ${b}) \\times ${c}`;
      answer = (a + b) * c;
      steps = [
        `1. Risolvi prima la parentesi tonda: (${a} + ${b}) = ${a + b}`,
        `2. Moltiplica il risultato per ${c}: ${a + b} \\times ${c} = ${answer}`,
      ];
    } else if (difficulty === 'MEDIUM') {
      b = prng.nextRange(2, 6);
      c = prng.nextRange(3, 7);
      d = prng.nextRange(2, Math.max(3, b * c - 3));
      const actualInner = b * c - d;
      // Nel Livello I (Aritmetica naturale) i numeri negativi non si usano: garantiamo a > actualInner
      a = actualInner + prng.nextRange(5, 20);
      exprText = `${a} - (${b} \\times ${c} - ${d})`;
      answer = a - actualInner;
      steps = [
        `1. Risolvi prima la moltiplicazione dentro la parentesi tonda: ${b} × ${c} = ${b * c}`,
        `2. Completa la parentesi tonda: ${b * c} - ${d} = ${actualInner}`,
        `3. Sottrai il risultato da ${a}: ${a} - ${actualInner} = ${answer}`,
      ];
    } else {
      a = prng.nextRange(2, 5);
      b = prng.nextRange(10, 20);
      c = prng.nextRange(2, 4);
      d = prng.nextRange(3, 6);
      // a * [b - (c * d)] + 10
      const prod = c * d;
      const innerDiff = Math.abs(b - prod) + 2;
      const base = prod + innerDiff;
      exprText = `${a} \\times [${base} - (${c} \\times ${d})] + 10`;
      const insideBrackets = base - prod;
      answer = a * insideBrackets + 10;
      steps = [
        `1. Risolvi la parentesi tonda: ${c} \\times ${d} = ${prod}`,
        `2. Risolvi la parentesi quadra: ${base} - ${prod} = ${insideBrackets}`,
        `3. Esegui la moltiplicazione: ${a} \\times ${insideBrackets} = ${a * insideBrackets}`,
        `4. Addiziona 10: ${a * insideBrackets} + 10 = ${answer}`,
      ];
    }

    return {
      id: `puzzle_g6_expr_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g6_espressioni_aritmetiche',
      adventureId: 'numeralia',
      placeId: 'sanctuarium_numerorum',
      difficultyLevel: 3,
      topicTag: 'operazioni e proprietà',
      gradeLevel: 6,
      difficulty,
      curriculumCode: 'IN12-G6-NUM-01',
      questionItalian: 'Calcola il valore corretto della seguente espressione aritmetica:',
      mathExpressionLatex: exprText,
      correctAnswer: String(answer),
      distractors: generateNumericDistractors(answer, prng),
      explanationStepsItalian: steps,
    };
  },
};

// 2. Criteri di Divisibilità
export const g6CriteriDivisibilita: IGenerator = {
  id: 'g6_criteri_divisibilita',
  nameItalian: 'Criteri di Divisibilità',
  adventureId: 'numeralia',
  placeId: 'bosco_pietre_incise',
  difficultyLevel: 1,
  topicTag: 'divisibilità',
  gradeLevel: 6,
  curriculumCode: 'IN12-G6-NUM-02',
  descriptionItalian: 'Riconoscimento della divisibilità per 2, 3, 5, 9, 10.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    let divisor = 3;
    if (difficulty === 'EASY') divisor = prng.choice([2, 3, 5]);
    else if (difficulty === 'MEDIUM') divisor = prng.choice([3, 9]);
    else divisor = prng.choice([3, 4, 9]);

    const hundreds = prng.nextRange(2, 8);
    const tens = prng.nextRange(1, 8);
    let maskedText = '';
    let minDigit = 0;

    if (divisor === 2) {
      // Numero 3*1? No: ultima cifra mancante (con >0 chiediamo cifra piu piccola non nulla o pari positiva -> 2, oppure * come ultima cifra > 0)
      maskedText = `${hundreds}${tens}*`;
      // La più piccola cifra diversa da 0 che rende il numero divisibile per 2 è 2; chiediamo la più piccola cifra positiva (1..9)
      minDigit = 2;
    } else if (divisor === 5) {
      maskedText = `${hundreds}${tens}*`;
      minDigit = 5; // più piccola cifra diversa da 0 divisibile per 5
    } else if (divisor === 4) {
      // tens* divisibile per 4: scegliamo tens dispari così solo 2 o 6, e smallest > 0 è 2
      const oddTens = prng.choice([1, 3, 5, 7]);
      maskedText = `${hundreds}${oddTens}*`;
      minDigit = 2;
    } else {
      // divisor 3 or 9: * in mezzo così anche 0 è valido se multiplo, ma chiediamo la più piccola cifra tra 1 e 9
      const last = prng.nextRange(1, 8);
      maskedText = `${hundreds}*${last}`;
      const baseSum = hundreds + last;
      minDigit = 1;
      for (let d = 1; d <= 9; d++) {
        if ((baseSum + d) % divisor === 0) {
          minDigit = d;
          break;
        }
      }
    }

    const distractors: string[] = [];
    for (let d = 1; d <= 9 && distractors.length < 3; d++) {
      if (d !== minDigit) {
        if (divisor === 2 && d % 2 === 0) continue;
        if (divisor === 5 && d % 5 === 0) continue;
        if (divisor === 4 && d === 6) continue;
        if ((divisor === 3 || divisor === 9) && d === minDigit) continue;
        distractors.push(String(d));
      }
    }
    while (distractors.length < 3) {
      const cand = ((minDigit + distractors.length + 1) % 9) + 1;
      if (cand !== minDigit && !distractors.includes(String(cand))) {
        distractors.push(String(cand));
      }
    }

    let explanation = '';
    if (divisor === 3 || divisor === 9) {
      explanation = `Un numero è divisibile per ${divisor} se la somma delle sue cifre è multiplo di ${divisor}. Sostituendo * con ${minDigit} in ${maskedText}, la somma diventa divisibile per ${divisor}.`;
    } else if (divisor === 2) {
      explanation = `Un numero è divisibile per 2 se la sua ultima cifra è pari. La più piccola cifra tra 1 e 9 è ${minDigit}.`;
    } else if (divisor === 5) {
      explanation = `Un numero è divisibile per 5 se termina con 0 o 5. Tra 1 e 9 l'unica cifra valida è ${minDigit}.`;
    } else {
      explanation = `Un numero è divisibile per 4 se le ultime due cifre formano un multiplo di 4. Con * = ${minDigit} il numero termina con ${maskedText.slice(-2).replace('*', String(minDigit))}, che è multiplo di 4.`;
    }

    return {
      id: `puzzle_g6_div_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g6_criteri_divisibilita',
      adventureId: 'numeralia',
      placeId: 'bosco_pietre_incise',
      difficultyLevel: 1,
      topicTag: 'divisibilità',
      gradeLevel: 6,
      difficulty,
      curriculumCode: 'IN12-G6-NUM-02',
      questionItalian: `Nel numero ${maskedText}, qual è la più piccola cifra tra 1 e 9 da mettere al posto di * affinché il numero sia divisibile per ${divisor}?`,
      correctAnswer: String(minDigit),
      distractors: [distractors[0], distractors[1], distractors[2]],
      explanationStepsItalian: [
        `Regola del divisore ${divisor}:`,
        explanation,
        `Pertanto la cifra più piccola richiesta è ${minDigit}.`,
      ],
    };
  },
};

// 3. Scomposizione in Fattori Primi
export const g6ScomposizionePrimi: IGenerator = {
  id: 'g6_scomposizione_primi',
  nameItalian: 'Scomposizione in Fattori Primi',
  adventureId: 'numeralia',
  placeId: 'bosco_pietre_incise',
  difficultyLevel: 2,
  topicTag: 'numeri primi',
  gradeLevel: 6,
  curriculumCode: 'IN12-G6-NUM-02',
  descriptionItalian: 'Fattorizzazione in numeri primi.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    let primesToUse: number[];

    if (difficulty === 'EASY') {
      primesToUse = prng.choice([
        [2, 2, 3], // 12 -> max 3
        [2, 3, 3], // 18 -> max 3
        [2, 2, 5], // 20 -> max 5
        [2, 3, 5], // 30 -> max 5
        [2, 2, 7], // 28 -> max 7
      ]);
    } else if (difficulty === 'MEDIUM') {
      primesToUse = prng.choice([
        [2, 2, 3, 5], // 60 -> max 5
        [3, 3, 7], // 63 -> max 7
        [2, 3, 11], // 66 -> max 11
        [2, 5, 7], // 70 -> max 7
        [2, 2, 11], // 44 -> max 11
      ]);
    } else {
      primesToUse = prng.choice([
        [2, 2, 3, 7], // 84 -> max 7
        [2, 3, 3, 7], // 126 -> max 7
        [2, 5, 11], // 110 -> max 11
        [3, 5, 7], // 105 -> max 7
        [2, 3, 13], // 78 -> max 13
      ]);
    }

    const n = primesToUse.reduce((acc, v) => acc * v, 1);
    const maxPrime = Math.max(...primesToUse);
    const countMap: Record<number, number> = {};
    for (const p of primesToUse) {
      countMap[p] = (countMap[p] || 0) + 1;
    }

    const correctFactorStr = Object.entries(countMap)
      .map(([prime, exp]) => (exp > 1 ? `${prime}^${exp}` : `${prime}`))
      .join(' × ');

    const primePool = [2, 3, 5, 7, 11, 13, 17, 19].filter((p) => p !== maxPrime);
    const distractors = prng.sample(primePool, 3).map(String) as [string, string, string];

    return {
      id: `puzzle_g6_fact_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g6_scomposizione_primi',
      adventureId: 'numeralia',
      placeId: 'bosco_pietre_incise',
      difficultyLevel: 2,
      topicTag: 'numeri primi',
      gradeLevel: 6,
      difficulty,
      curriculumCode: 'IN12-G6-NUM-02',
      questionItalian: `Scomponi in fattori primi il numero ${n}: qual è il fattore primo più grande che compare nella scomposizione?`,
      mathExpressionLatex: `${n} = ?`,
      correctAnswer: String(maxPrime),
      distractors,
      explanationStepsItalian: [
        `1. Eseguiamo le divisioni successive per i numeri primi (2, 3, 5, 7...):`,
        `Fattori primi ottenuti: ${primesToUse.join(', ')} (${n} = ${correctFactorStr})`,
        `2. Il numero primo maggiore nella scomposizione è ${maxPrime}.`,
      ],
      visualHintType: 'factor-tree',
    };
  },
};

// 4. Calcolo del MCD (Massimo Comune Divisore)
export const g6CalcoloMCD: IGenerator = {
  id: 'g6_calcolo_mcd',
  nameItalian: 'Massimo Comune Divisore (MCD)',
  adventureId: 'numeralia',
  placeId: 'bosco_pietre_incise',
  difficultyLevel: 3,
  topicTag: 'MCD e mcm',
  gradeLevel: 6,
  curriculumCode: 'IN12-G6-NUM-03',
  descriptionItalian: 'Calcolo del MCD tra due o tre numeri.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    let a: number, b: number;

    if (difficulty === 'EASY') {
      const base = prng.choice([2, 3, 4, 5, 6]);
      a = base * prng.choice([2, 3]);
      b = base * prng.choice([4, 5]);
    } else if (difficulty === 'MEDIUM') {
      const base = prng.choice([6, 8, 9, 12]);
      a = base * prng.choice([2, 3, 5]);
      b = base * prng.choice([3, 4, 5]);
      if (a === b) b += base;
    } else {
      const base = prng.choice([12, 14, 15, 18]);
      a = base * prng.choice([2, 4, 5]);
      b = base * prng.choice([3, 5, 7]);
      if (a === b) b += base;
    }

    const answer = gcd(a, b);

    return {
      id: `puzzle_g6_mcd_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g6_calcolo_mcd',
      adventureId: 'numeralia',
      placeId: 'bosco_pietre_incise',
      difficultyLevel: 3,
      topicTag: 'MCD e mcm',
      gradeLevel: 6,
      difficulty,
      curriculumCode: 'IN12-G6-NUM-03',
      questionItalian: `Determina il Massimo Comune Divisore MCD tra i numeri ${a} e ${b}:`,
      mathExpressionLatex: `\\text{MCD}(${a}, ${b}) = ?`,
      correctAnswer: String(answer),
      distractors: generateNumericDistractors(answer, prng),
      explanationStepsItalian: [
        `1. Scomponi in fattori primi entrambi i numeri:`,
        `   ${a} = ${primeFactors(a).join(' \\times ')},  ${b} = ${primeFactors(b).join(' \\times ')}`,
        `2. Il MCD è il prodotto dei soli fattori comuni presi una sola volta con l'esponente minore.`,
        `3. Dunque MCD(${a}, ${b}) = ${answer}.`,
      ],
    };
  },
};

// 5. Calcolo del mcm (minimo comune multiplo)
export const g6CalcoloMCM: IGenerator = {
  id: 'g6_calcolo_mcm',
  nameItalian: 'Minimo Comune Multiplo (mcm)',
  adventureId: 'numeralia',
  placeId: 'bosco_pietre_incise',
  difficultyLevel: 3,
  topicTag: 'MCD e mcm',
  gradeLevel: 6,
  curriculumCode: 'IN12-G6-NUM-03',
  descriptionItalian: 'Calcolo del mcm tra due numeri.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    let a: number, b: number;

    if (difficulty === 'EASY') {
      a = prng.choice([4, 6, 8]);
      b = prng.choice([3, 5, 6]);
      if (a === b) b = 9;
    } else if (difficulty === 'MEDIUM') {
      a = prng.choice([8, 10, 12, 15]);
      b = prng.choice([6, 9, 14, 18]);
      if (a === b) b = 20;
    } else {
      a = prng.choice([14, 18, 20, 24]);
      b = prng.choice([15, 21, 28, 30]);
      if (a === b) b = 32;
    }

    const answer = lcm(a, b);

    return {
      id: `puzzle_g6_mcm_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g6_calcolo_mcm',
      adventureId: 'numeralia',
      placeId: 'bosco_pietre_incise',
      difficultyLevel: 3,
      topicTag: 'MCD e mcm',
      gradeLevel: 6,
      difficulty,
      curriculumCode: 'IN12-G6-NUM-03',
      questionItalian: `Determina il minimo comune multiplo mcm tra i numeri ${a} e ${b}:`,
      mathExpressionLatex: `\\text{mcm}(${a}, ${b}) = ?`,
      correctAnswer: String(answer),
      distractors: generateNumericDistractors(answer, prng, 6),
      explanationStepsItalian: [
        `1. Scomponi in fattori primi:`,
        `   ${a} = ${primeFactors(a).join(' \\times ')},  ${b} = ${primeFactors(b).join(' \\times ')}`,
        `2. Il mcm è il prodotto di tutti i fattori primi comuni e non comuni, presi una sola volta con l'esponente maggiore.`,
        `3. Dunque mcm(${a}, ${b}) = ${answer}.`,
      ],
    };
  },
};

export const territory1Generators = [
  g6EspressioniAritmetiche,
  g6CriteriDivisibilita,
  g6ScomposizionePrimi,
  g6CalcoloMCD,
  g6CalcoloMCM,
];
