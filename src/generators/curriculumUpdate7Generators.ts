import {
  Difficulty,
  GeneratedPuzzle,
  GeneratorAdventureId,
  GeneratorDifficultyLevel,
  GradeLevel,
  IGenerator,
} from '../core/types.ts';
import { PRNG } from '../core/prng.ts';
import {
  formatFraction,
  gcd,
  generateFractionDistractors,
  generateNumericDistractors,
  simplifyFraction,
} from './mathUtils.ts';

function withMeta(
  gen: {
    id: string;
    nameItalian: string;
    adventureId: GeneratorAdventureId;
    placeId: string;
    difficultyLevel: GeneratorDifficultyLevel;
    topicTag: string;
    gradeLevel: GradeLevel;
    curriculumCode: string;
    descriptionItalian: string;
  },
  build: (difficulty: Difficulty, prng: PRNG) => Omit<
    GeneratedPuzzle,
    'id' | 'puzzleTypeId' | 'adventureId' | 'placeId' | 'difficultyLevel' | 'topicTag' | 'gradeLevel' | 'difficulty' | 'curriculumCode'
  >
): IGenerator {
  return {
    ...gen,
    generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
      const prng = new PRNG(seed ?? Date.now());
      const body = build(difficulty, prng);
      return {
        id: `puz_${gen.id}_${prng.initialSeed}_${prng.nextInt32()}`,
        puzzleTypeId: gen.id,
        adventureId: gen.adventureId,
        placeId: gen.placeId,
        difficultyLevel: gen.difficultyLevel,
        topicTag: gen.topicTag,
        gradeLevel: gen.gradeLevel,
        difficulty,
        curriculumCode: gen.curriculumCode,
        ...body,
      };
    },
  };
}

// ============================================================
// NUMERALIA (Insiemi, N, Operazioni, Enti geometrici, Segmenti, Potenze, Dati, Triangoli)
// ============================================================

export const numInsiemiCardinalita = withMeta(
  {
    id: 'num_insiemi_cardinalita',
    nameItalian: 'Insiemi e Cardinalità',
    adventureId: 'numeralia',
    placeId: 'sanctuarium_numerorum',
    difficultyLevel: 1,
    topicTag: 'insiemi',
    gradeLevel: 6,
    curriculumCode: 'U7-NUM-INS-01',
    descriptionItalian: 'Operazioni di unione e intersezione tra insiemi finiti.',
  },
  (difficulty, prng) => {
    const start = prng.nextRange(1, 5);
    const setA = [start, start + 2, start + 4, start + 6];
    const setB = [start + 2, start + 6, start + 8, start + 10];
    const isIntersection = difficulty === 'EASY' || prng.nextFloat() > 0.5;
    const inter = setA.filter((x) => setB.includes(x));
    const unionSet = Array.from(new Set([...setA, ...setB]));
    const ans = isIntersection ? inter.length : unionSet.length;

    return {
      questionItalian: isIntersection
        ? `Dati gli insiemi A = {${setA.join('; ')}} e B = {${setB.join('; ')}}, quanti elementi appartengono all'intersezione A ∩ B?`
        : `Dati gli insiemi A = {${setA.join('; ')}} e B = {${setB.join('; ')}}, quanti elementi distinti appartengono all'unione A ∪ B?`,
      correctAnswer: String(ans),
      distractors: generateNumericDistractors(ans, prng, 2),
      hintItalian: isIntersection
        ? 'L’intersezione contiene solo gli elementi presenti in entrambi gli insiemi.'
        : 'L’unione raccoglie tutti gli elementi di A e B contando una sola volta quelli in comune.',
      explanationStepsItalian: isIntersection
        ? [
            `Elementi comuni tra A e B: {${inter.join('; ')}}.`,
            `Il numero totale di elementi (cardinalità) è ${ans}.`,
          ]
        : [
            `Elementi dell’unione A ∪ B senza ripetizioni: {${unionSet.join('; ')}}.`,
            `La cardinalità dell’unione è ${ans}.`,
          ],
    };
  }
);

export const numNaturaliValorePosizionale = withMeta(
  {
    id: 'num_naturali_valore_posizionale',
    nameItalian: 'Numeri Naturali e Valore Posizionale',
    adventureId: 'numeralia',
    placeId: 'sanctuarium_numerorum',
    difficultyLevel: 1,
    topicTag: 'numeri naturali',
    gradeLevel: 6,
    curriculumCode: 'U7-NUM-NAT-01',
    descriptionItalian: 'Valore posizionale delle cifre, successivo e precedente nei numeri naturali.',
  },
  (difficulty, prng) => {
    const thousands = prng.nextRange(2, 8);
    const hundreds = prng.nextRange(1, 9);
    const tens = prng.nextRange(1, 9);
    const ones = prng.nextRange(1, 8);
    const number = thousands * 1000 + hundreds * 100 + tens * 10 + ones;

    if (difficulty === 'EASY') {
      const answer = hundreds * 100;
      return {
        questionItalian: `Nel numero naturale ${number}, quale valore esatto rappresenta la cifra delle centinaia (${hundreds})?`,
        correctAnswer: String(answer),
        distractors: [String(hundreds), String(hundreds * 10), String(hundreds * 1000)],
        hintItalian: 'Ogni cifra delle centinaia vale 100 unità.',
        explanationStepsItalian: [
          `In ${number}, la cifra ${hundreds} occupa il posto delle centinaia.`,
          `Il suo valore posizionale è ${hundreds} × 100 = ${answer}.`,
        ],
      };
    }

    const succ = number + 1;
    const prec = number - 1;
    const ans = succ + prec;
    return {
      questionItalian: `Calcola la somma tra il precedente e il successivo del numero naturale ${number}:`,
      correctAnswer: String(ans),
      distractors: generateNumericDistractors(ans, prng, 4),
      hintItalian: 'Il precedente è n − 1 e il successivo è n + 1: la loro somma equivale a 2 × n.',
      explanationStepsItalian: [
        `Precedente = ${prec}; Successivo = ${succ}.`,
        `Somma = ${prec} + ${succ} = ${ans}.`,
      ],
    };
  }
);

export const numEntiGeometriciFondamentali = withMeta(
  {
    id: 'num_enti_geometrici_fondamentali',
    nameItalian: 'Enti Geometrici Fondamentali',
    adventureId: 'numeralia',
    placeId: 'sanctuarium_numerorum',
    difficultyLevel: 2,
    topicTag: 'enti geometrici',
    gradeLevel: 6,
    curriculumCode: 'U7-NUM-GEO-01',
    descriptionItalian: 'Punti, rette, semirette e numero massimo di rette passanti per n punti.',
  },
  (difficulty, prng) => {
    if (difficulty === 'EASY' || difficulty === 'MEDIUM') {
      const points = prng.nextRange(3, 7);
      const rays = points * 2;
      return {
        questionItalian: `Su una retta vengono segnati ${points} punti distinti. Quante semirette complessive hanno origine in questi punti?`,
        correctAnswer: String(rays),
        distractors: generateNumericDistractors(rays, prng, 2),
        hintItalian: 'Ogni punto segnato su una retta la divide in due semirette opposte.',
        explanationStepsItalian: [
          `Da ciascuno dei ${points} punti partono 2 semirette con versi opposti.`,
          `Numero totale di semirette = ${points} × 2 = ${rays}.`,
        ],
      };
    }

    const n = prng.choice([4, 5, 6]);
    const lines = (n * (n - 1)) / 2;
    return {
      questionItalian: `Nel piano ci sono ${n} punti a tre a tre non allineati. Quante rette distinte passano per le coppie di questi punti?`,
      correctAnswer: String(lines),
      distractors: generateNumericDistractors(lines, prng, 2),
      hintItalian: 'Per ogni coppia di punti passa una sola retta: calcola n × (n − 1) ÷ 2.',
      explanationStepsItalian: [
        `Per due punti distinti passa una e una sola retta.`,
        `Numero di coppie possibili: (${n} × ${n - 1}) ÷ 2 = ${lines} rette.`,
      ],
    };
  }
);

export const numSegmentiSommaDifferenza = withMeta(
  {
    id: 'num_segmenti_somma_differenza',
    nameItalian: 'Segmenti: Somma e Differenza',
    adventureId: 'numeralia',
    placeId: 'sanctuarium_numerorum',
    difficultyLevel: 2,
    topicTag: 'segmenti',
    gradeLevel: 6,
    curriculumCode: 'U7-NUM-SEG-01',
    descriptionItalian: 'Calcolo della lunghezza di segmenti a partire da somma e differenza o multipli.',
  },
  (difficulty, prng) => {
    if (difficulty === 'HARD') {
      const minor = prng.nextRange(6, 15);
      const mult = prng.choice([3, 4]);
      const major = minor * mult;
      const sum = major + minor;
      return {
        questionItalian: `La somma di due segmenti AB e CD misura ${sum} cm e il segmento AB è ${mult} volte il segmento CD. Quanto misura in cm il segmento maggiore AB? (scrivi solo il numero)`,
        correctAnswer: String(major),
        distractors: generateNumericDistractors(major, prng, 3),
        hintItalian: `La somma corrisponde a ${mult} + 1 = ${mult + 1} parti uguali al segmento minore CD.`,
        explanationStepsItalian: [
          `Dividi la somma per il totale delle parti: CD = ${sum} ÷ ${mult + 1} = ${minor} cm.`,
          `AB = ${minor} × ${mult} = ${major} cm.`,
        ],
      };
    }

    const cd = prng.nextRange(8, 22);
    const diff = prng.nextRange(4, 14);
    const ab = cd + diff;
    const sum = ab + cd;
    return {
      questionItalian: `La somma di due segmenti AB e CD misura ${sum} cm e la loro differenza è ${diff} cm. Quanto misura in cm il segmento maggiore AB? (scrivi solo il numero)`,
      correctAnswer: String(ab),
      distractors: generateNumericDistractors(ab, prng, 3),
      hintItalian: 'Il segmento maggiore vale (Somma + Differenza) ÷ 2.',
      explanationStepsItalian: [
        `Somma + Differenza = ${sum} + ${diff} = ${sum + diff} cm.`,
        `Segmento maggiore AB = ${sum + diff} ÷ 2 = ${ab} cm.`,
      ],
    };
  }
);

export const numPotenzeValore = withMeta(
  {
    id: 'num_potenze_valore',
    nameItalian: 'Calcolo di Potenze Naturali',
    adventureId: 'numeralia',
    placeId: 'bosco_pietre_incise',
    difficultyLevel: 1,
    topicTag: 'potenze',
    gradeLevel: 6,
    curriculumCode: 'U7-NUM-POT-01',
    descriptionItalian: 'Calcolare potenze ed espressioni semplici con potenze nei numeri naturali.',
  },
  (difficulty, prng) => {
    if (difficulty === 'EASY') {
      const base = prng.choice([2, 3, 4, 5, 6]);
      const exp = base === 2 ? prng.choice([3, 4, 5]) : prng.choice([2, 3]);
      const val = Math.pow(base, exp);
      return {
        questionItalian: `Calcola il valore della potenza ${base}^${exp}:`,
        correctAnswer: String(val),
        distractors: generateNumericDistractors(val, prng, 4),
        hintItalian: `Moltiplica la base ${base} per se stessa ${exp} volte.`,
        explanationStepsItalian: [
          `${base}^${exp} significa moltiplicare ${exp} fattori uguali a ${base}.`,
          `Il risultato esatto è ${val}.`,
        ],
      };
    }

    const b1 = prng.choice([2, 3, 4]);
    const e1 = 3;
    const b2 = prng.choice([5, 6, 7]);
    const ans = Math.pow(b1, e1) + b2 * b2;
    return {
      questionItalian: `Calcola la somma di potenze: ${b1}^${e1} + ${b2}²`,
      correctAnswer: String(ans),
      distractors: generateNumericDistractors(ans, prng, 5),
      hintItalian: 'Esegui prima ciascuna potenza separatamente, poi somma i risultati.',
      explanationStepsItalian: [
        `${b1}^${e1} = ${Math.pow(b1, e1)} e ${b2}² = ${b2 * b2}.`,
        `Somma finale: ${Math.pow(b1, e1)} + ${b2 * b2} = ${ans}.`,
      ],
    };
  }
);

export const numRaccoltaDatiFrequenza = withMeta(
  {
    id: 'num_raccolta_dati_frequenza',
    nameItalian: 'Raccolta Dati e Tabelle di Frequenza',
    adventureId: 'numeralia',
    placeId: 'bosco_pietre_incise',
    difficultyLevel: 1,
    topicTag: 'raccolta e rappresentazione di dati',
    gradeLevel: 6,
    curriculumCode: 'U7-NUM-DAT-01',
    descriptionItalian: 'Lettura di frequenze assolute e completamento di dati raccolti in tabella.',
  },
  (_difficulty, prng) => {
    const pini = prng.nextRange(8, 16);
    const querce = prng.nextRange(6, 14);
    const cipressi = prng.nextRange(5, 12);
    const olmi = prng.nextRange(4, 10);
    const total = pini + querce + cipressi + olmi;

    return {
      questionItalian: `Nella tabella di censimento del bosco sono registrati ${total} alberi: ${pini} pini, ${querce} querce, ${cipressi} cipressi e i restanti olmi. Qual è la frequenza degli olmi?`,
      correctAnswer: String(olmi),
      distractors: generateNumericDistractors(olmi, prng, 2),
      hintItalian: 'Sottrai dal totale degli alberi la somma delle frequenze già note.',
      explanationStepsItalian: [
        `Alberi già contati: ${pini} + ${querce} + ${cipressi} = ${pini + querce + cipressi}.`,
        `Frequenza degli olmi: ${total} − ${pini + querce + cipressi} = ${olmi}.`,
      ],
    };
  }
);

export const numTriangoliPerimetroAngoli = withMeta(
  {
    id: 'num_triangoli_perimetro_angoli',
    nameItalian: 'Triangoli: Lati e Angoli',
    adventureId: 'numeralia',
    placeId: 'ponte_multipli',
    difficultyLevel: 3,
    topicTag: 'triangoli',
    gradeLevel: 6,
    curriculumCode: 'U7-NUM-TRI-01',
    descriptionItalian: 'Proprietà di angoli e perimetri di triangoli isosceli e scaleni.',
  },
  (difficulty, prng) => {
    if (difficulty === 'EASY') {
      const angA = prng.choice([40, 50, 55, 65]);
      const angB = prng.choice([45, 60, 70]);
      const angC = 180 - angA - angB;
      return {
        questionItalian: `In un triangolo due angoli interni misurano ${angA}° e ${angB}°. Quanti gradi misura il terzo angolo? (scrivi solo il numero)`,
        correctAnswer: String(angC),
        distractors: generateNumericDistractors(angC, prng, 5),
        hintItalian: 'La somma degli angoli interni di qualunque triangolo è sempre 180°.',
        explanationStepsItalian: [
          `Somma dei due angoli noti: ${angA}° + ${angB}° = ${angA + angB}°.`,
          `Terzo angolo = 180° − ${angA + angB}° = ${angC}°.`,
        ],
      };
    }

    const base = prng.nextRange(8, 16);
    const lato = prng.nextRange(10, 22);
    const perimeter = base + 2 * lato;
    return {
      questionItalian: `Un triangolo isoscele ha il perimetro di ${perimeter} cm e la base lunga ${base} cm. Quanti cm misura ciascun lato obliquo? (scrivi solo il numero)`,
      correctAnswer: String(lato),
      distractors: generateNumericDistractors(lato, prng, 3),
      hintItalian: 'Sottrai la base dal perimetro e poi dividi per 2 i due lati obliqui uguali.',
      explanationStepsItalian: [
        `Somma dei due lati obliqui: ${perimeter} − ${base} = ${perimeter - base} cm.`,
        `Ciascun lato obliquo: ${perimeter - base} ÷ 2 = ${lato} cm.`,
      ],
    };
  }
);

// ============================================================
// ARITHMOS (Rapporti, Decimali, Frazioni generatrici, Espressioni frazionarie, Percentuali, Interessi, Media/Moda/Mediana, Quadrilateri, Equiestensione, Isometrie)
// ============================================================

export const ariRapportiSemplici = withMeta(
  {
    id: 'ari_rapporti_semplici',
    nameItalian: 'Rapporti tra Grandezze',
    adventureId: 'arithmos',
    placeId: 'agora_rapporti',
    difficultyLevel: 1,
    topicTag: 'rapporti',
    gradeLevel: 7,
    curriculumCode: 'U7-ARI-RAP-01',
    descriptionItalian: 'Calcolare il rapporto tra due numeri espresso come numero o frazione irriducibile.',
  },
  (_difficulty, prng) => {
    const k = prng.nextRange(2, 6);
    const n1 = prng.choice([2, 3, 4, 5]);
    const n2 = prng.choice([3, 5, 7, 8]);
    const a = n1 * k;
    const b = n2 * k;
    const ans = formatFraction(a, b);
    return {
      questionItalian: `Nell'Agorà vengono pesati due blocchi da ${a} kg e ${b} kg. Qual è il rapporto ${a} : ${b} ridotto ai minimi termini (scrivi a/b oppure numero intero)?`,
      correctAnswer: ans,
      distractors: generateFractionDistractors(a, b, prng),
      hintItalian: 'Dividi entrambi i termini del rapporto per il loro Massimo Comune Divisore.',
      explanationStepsItalian: [
        `Dividi ${a} e ${b} per MCD(${a}, ${b}) = ${gcd(a, b)}.`,
        `Il rapporto semplificato è ${ans}.`,
      ],
    };
  }
);

export const ariDecimaliLimitatiPeriodici = withMeta(
  {
    id: 'ari_decimali_limitati_periodici',
    nameItalian: 'Decimali Limitati e Periodici',
    adventureId: 'arithmos',
    placeId: 'agora_rapporti',
    difficultyLevel: 1,
    topicTag: 'decimali limitati e periodici',
    gradeLevel: 7,
    curriculumCode: 'U7-ARI-DEC-01',
    descriptionItalian: 'Trasformazione di frazioni decimali o periodiche nella corrispondente forma decimale.',
  },
  (_difficulty, prng) => {
    const cases = [
      { num: 3, den: 4, dec: '0,75', dist: ['0,34', '0,25', '1,25'] as [string, string, string] },
      { num: 2, den: 5, dec: '0,4', dist: ['0,25', '0,52', '2,5'] as [string, string, string] },
      { num: 3, den: 8, dec: '0,375', dist: ['0,38', '0,35', '0,75'] as [string, string, string] },
      { num: 7, den: 20, dec: '0,35', dist: ['0,72', '0,035', '3,5'] as [string, string, string] },
      { num: 5, den: 4, dec: '1,25', dist: ['1,5', '0,8', '1,45'] as [string, string, string] },
    ];
    const picked = prng.choice(cases);
    return {
      questionItalian: `Trasforma la frazione ${picked.num}/${picked.den} nel corrispondente numero decimale limitato (usa la virgola):`,
      correctAnswer: picked.dec,
      distractors: picked.dist,
      hintItalian: 'Esegui la divisione numeratore ÷ denominatore.',
      explanationStepsItalian: [
        `Dividi ${picked.num} per ${picked.den}.`,
        `${picked.num} ÷ ${picked.den} = ${picked.dec}.`,
      ],
    };
  }
);

export const ariFrazioneGeneratrice = withMeta(
  {
    id: 'ari_frazione_generatrice',
    nameItalian: 'Frazioni Generatrici',
    adventureId: 'arithmos',
    placeId: 'agora_rapporti',
    difficultyLevel: 2,
    topicTag: 'frazioni generatrici',
    gradeLevel: 7,
    curriculumCode: 'U7-ARI-GEN-01',
    descriptionItalian: 'Ricavare la frazione generatrice ridotta di decimali limitati o periodici.',
  },
  (_difficulty, prng) => {
    const cases = [
      { label: '0,6 (decimale limitato)', num: 3, den: 5, rule: '6/10 semplificato per 2' },
      { label: '0,35 (decimale limitato)', num: 7, den: 20, rule: '35/100 semplificato per 5' },
      { label: '0,(3) cioè 0,333... (periodico semplice)', num: 1, den: 3, rule: '3/9 semplificato per 3' },
      { label: '0,(6) cioè 0,666... (periodico semplice)', num: 2, den: 3, rule: '6/9 semplificato per 3' },
      { label: '1,(2) cioè 1,222... (periodico semplice)', num: 11, den: 9, rule: '(12 − 1)/9 = 11/9' },
      { label: '0,1(6) cioè 0,1666... (periodico misto)', num: 1, den: 6, rule: '(16 − 1)/90 = 15/90 = 1/6' },
    ];
    const chosen = prng.choice(cases);
    const ans = formatFraction(chosen.num, chosen.den);
    return {
      questionItalian: `Determina la frazione generatrice ridotta ai minimi termini del numero ${chosen.label} (scrivi nella forma a/b):`,
      correctAnswer: ans,
      distractors: generateFractionDistractors(chosen.num, chosen.den, prng),
      hintItalian: 'Per i decimali limitati metti 1 seguito da tanti zeri; per i periodici metti un 9 per ogni cifra del periodo al denominatore.',
      explanationStepsItalian: [
        `Applicando la regola della frazione generatrice: ${chosen.rule}.`,
        `Risultato ridotto ai minimi termini: ${ans}.`,
      ],
    };
  }
);

export const ariEspressioniFrazionarie = withMeta(
  {
    id: 'ari_espressioni_frazionarie',
    nameItalian: 'Espressioni Frazionarie',
    adventureId: 'arithmos',
    placeId: 'agora_rapporti',
    difficultyLevel: 3,
    topicTag: 'espressioni frazionarie',
    gradeLevel: 7,
    curriculumCode: 'U7-ARI-EXP-01',
    descriptionItalian: 'Espressioni con somma e prodotto di frazioni ridotte ai minimi termini.',
  },
  (_difficulty, prng) => {
    const cases = [
      { expr: '(1/2 + 1/3) × 3/5', num: 1, den: 2, step: '(5/6) × 3/5 = 15/30 = 1/2' },
      { expr: '(3/4 − 1/2) × 4/3', num: 1, den: 3, step: '(1/4) × 4/3 = 1/3' },
      { expr: '(2/3 + 1/6) ÷ 5/4', num: 2, den: 3, step: '(5/6) × 4/5 = 4/6 = 2/3' },
      { expr: '(5/6 − 1/3) × 6/5', num: 3, den: 5, step: '(1/2) × 6/5 = 3/5' },
    ];
    const picked = prng.choice(cases);
    const ans = formatFraction(picked.num, picked.den);
    return {
      questionItalian: `Calcola il valore dell'espressione frazionaria e riducilo ai minimi termini (scrivi a/b): ${picked.expr}`,
      correctAnswer: ans,
      distractors: generateFractionDistractors(picked.num, picked.den, prng),
      hintItalian: 'Esegui prima l’operazione dentro la parentesi trovando il denominatore comune.',
      explanationStepsItalian: [
        `Risoluzione passo per passo: ${picked.step}.`,
        `Risultato finale: ${ans}.`,
      ],
    };
  }
);

export const ariPercentualeBase = withMeta(
  {
    id: 'ari_percentuale_base',
    nameItalian: 'Calcolo Percentuale di Base',
    adventureId: 'arithmos',
    placeId: 'molo_bilance',
    difficultyLevel: 1,
    topicTag: 'percentuali',
    gradeLevel: 7,
    curriculumCode: 'U7-ARI-PCT-01',
    descriptionItalian: 'Calcolare una percentuale di una quantità o trovare la percentuale corrispondente.',
  },
  (_difficulty, prng) => {
    const pct = prng.choice([10, 15, 20, 25, 30, 40]);
    const whole = prng.choice([60, 80, 100, 120, 200]);
    const part = (whole * pct) / 100;
    return {
      questionItalian: `Un carico del porto contiene ${whole} casse di spezie. Il ${pct}% del carico è composto da cannella. Quante casse di cannella ci sono?`,
      correctAnswer: String(part),
      distractors: generateNumericDistractors(part, prng, 4),
      hintItalian: `Moltiplica ${whole} per ${pct} e dividi per 100.`,
      explanationStepsItalian: [
        `${pct}% di ${whole} = (${whole} × ${pct}) ÷ 100.`,
        `Risultato: ${part} casse.`,
      ],
    };
  }
);

export const ariMedia = withMeta(
  {
    id: 'ari_media',
    nameItalian: 'Media Aritmetica',
    adventureId: 'arithmos',
    placeId: 'molo_bilance',
    difficultyLevel: 1,
    topicTag: 'media',
    gradeLevel: 7,
    curriculumCode: 'U7-ARI-MED-01',
    descriptionItalian: 'Calcolare la media aritmetica di una serie di misure.',
  },
  (_difficulty, prng) => {
    const base = prng.nextRange(8, 16);
    const values = [base - 3, base - 1, base + 1, base + 3];
    const sum = values.reduce((a, b) => a + b, 0);
    return {
      questionItalian: `Quattro sacchi pesati sulla stadera segnano [${values.join('; ')}] kg. Qual è la media aritmetica dei pesi in kg? (scrivi solo il numero)`,
      correctAnswer: String(base),
      distractors: generateNumericDistractors(base, prng, 2),
      hintItalian: 'Somma tutti i valori e dividi il risultato per il numero di dati (4).',
      explanationStepsItalian: [
        `Somma dei pesi: ${values.join(' + ')} = ${sum}.`,
        `Media = ${sum} ÷ 4 = ${base} kg.`,
      ],
    };
  }
);

export const ariModa = withMeta(
  {
    id: 'ari_moda',
    nameItalian: 'Moda Statistica',
    adventureId: 'arithmos',
    placeId: 'molo_bilance',
    difficultyLevel: 1,
    topicTag: 'moda',
    gradeLevel: 7,
    curriculumCode: 'U7-ARI-MOD-01',
    descriptionItalian: 'Individuare il valore con la frequenza massima in un insieme di dati.',
  },
  (_difficulty, prng) => {
    const modeVal = prng.nextRange(6, 15);
    const others = [modeVal - 2, modeVal + 3, modeVal + 1, modeVal - 4];
    const data = prng.shuffle([modeVal, modeVal, modeVal, ...others]);
    return {
      questionItalian: `Nel registro giornaliero delle consegne al molo compaiono i valori [${data.join('; ')}]. Qual è la MODA di questi dati?`,
      correctAnswer: String(modeVal),
      distractors: generateNumericDistractors(modeVal, prng, 2),
      hintItalian: 'La moda è il dato che compare con maggiore frequenza nella lista.',
      explanationStepsItalian: [
        `Contando le presenze, ${modeVal} compare 3 volte mentre tutti gli altri valori compaiono una sola volta.`,
        `La moda è dunque ${modeVal}.`,
      ],
    };
  }
);

export const ariMediana = withMeta(
  {
    id: 'ari_mediana',
    nameItalian: 'Mediana Statistica',
    adventureId: 'arithmos',
    placeId: 'molo_bilance',
    difficultyLevel: 2,
    topicTag: 'mediana',
    gradeLevel: 7,
    curriculumCode: 'U7-ARI-MEDN-01',
    descriptionItalian: 'Determinare il valore centrale di una distribuzione ordinata.',
  },
  (_difficulty, prng) => {
    const mid = prng.nextRange(10, 20);
    const sorted = [mid - 6, mid - 2, mid, mid + 3, mid + 7];
    const scrambled = prng.shuffle([...sorted]);
    return {
      questionItalian: `Ordina in senso crescente i seguenti cinque pesi registrati al molo: [${scrambled.join('; ')}] e determina la MEDIANA:`,
      correctAnswer: String(mid),
      distractors: generateNumericDistractors(mid, prng, 2),
      hintItalian: 'Dopo aver ordinato i 5 numeri dal più piccolo al più grande, la mediana è il 3° numero.',
      explanationStepsItalian: [
        `Sequenza ordinata: [${sorted.join(' < ')}].`,
        `Il valore che occupa la posizione centrale (3° su 5) è ${mid}.`,
      ],
    };
  }
);

export const ariInteresseSemplice = withMeta(
  {
    id: 'ari_interesse_semplice',
    nameItalian: 'Interesse Semplice',
    adventureId: 'arithmos',
    placeId: 'molo_bilance',
    difficultyLevel: 3,
    topicTag: 'interessi',
    gradeLevel: 7,
    curriculumCode: 'U7-ARI-INT-01',
    descriptionItalian: 'Calcolare l’interesse semplice maturato da un capitale in n anni.',
  },
  (_difficulty, prng) => {
    const capital = prng.choice([400, 500, 600, 800, 1000]);
    const rate = prng.choice([3, 4, 5, 6]);
    const years = prng.choice([2, 3]);
    const interest = (capital * rate * years) / 100;
    return {
      questionItalian: `Un mercante deposita ${capital} monete presso la banca del porto al tasso d'interesse semplice annuo del ${rate}%. Quante monete di interesse matura dopo ${years} anni?`,
      correctAnswer: String(interest),
      distractors: generateNumericDistractors(interest, prng, 5),
      hintItalian: 'Usa la formula I = (Capitale × Tasso × Anni) ÷ 100.',
      explanationStepsItalian: [
        `I = (${capital} × ${rate} × ${years}) ÷ 100.`,
        `Interesse maturato = ${interest} monete.`,
      ],
    };
  }
);

export const ariQuadrilateriProprieta = withMeta(
  {
    id: 'ari_quadrilateri_proprieta',
    nameItalian: 'Proprietà dei Quadrilateri',
    adventureId: 'arithmos',
    placeId: 'terrazza_pitagora',
    difficultyLevel: 1,
    topicTag: 'quadrilateri',
    gradeLevel: 7,
    curriculumCode: 'U7-ARI-QUAD-01',
    descriptionItalian: 'Somma degli angoli interni dei quadrilateri e lati opposti.',
  },
  (_difficulty, prng) => {
    const a1 = prng.choice([70, 80, 95, 100]);
    const a2 = prng.choice([75, 85, 110]);
    const a3 = prng.choice([80, 90, 105]);
    const a4 = 360 - a1 - a2 - a3;
    return {
      questionItalian: `Tre angoli interni di un quadrilatero misurano ${a1}°, ${a2}° e ${a3}°. Quanti gradi misura il quarto angolo? (scrivi solo il numero)`,
      correctAnswer: String(a4),
      distractors: generateNumericDistractors(a4, prng, 5),
      hintItalian: 'La somma degli angoli interni di qualsiasi quadrilatero convesso è sempre 360°.',
      explanationStepsItalian: [
        `Somma dei tre angoli noti: ${a1}° + ${a2}° + ${a3}° = ${a1 + a2 + a3}°.`,
        `Quarto angolo = 360° − ${a1 + a2 + a3}° = ${a4}°.`,
      ],
    };
  }
);

export const ariEquiestensione = withMeta(
  {
    id: 'ari_equiestensione',
    nameItalian: 'Equiestensione di Figure Piane',
    adventureId: 'arithmos',
    placeId: 'terrazza_pitagora',
    difficultyLevel: 1,
    topicTag: 'equiestensione',
    gradeLevel: 7,
    curriculumCode: 'U7-ARI-EQUI-01',
    descriptionItalian: 'Figure piane equiestese (con la stessa area).',
  },
  (_difficulty, prng) => {
    const side = prng.choice([6, 8, 10, 12]);
    const area = side * side;
    const rectBase = prng.choice([4, 8, 12, 16].filter((b) => area % b === 0 && b !== side)) || side / 2;
    const rectH = area / rectBase;
    return {
      questionItalian: `Un quadrato di marmo ha il lato di ${side} cm ed è EQUIESTESO (ha la stessa area) a un rettangolo avente la base di ${rectBase} cm. Quanti cm misura l'altezza del rettangolo?`,
      correctAnswer: String(rectH),
      distractors: generateNumericDistractors(rectH, prng, 2),
      hintItalian: 'Calcola prima l’area del quadrato (lato × lato), poi dividila per la base del rettangolo.',
      explanationStepsItalian: [
        `Area del quadrato = ${side} × ${side} = ${area} cm².`,
        `Poiché le figure sono equiestese, Altezza rettangolo = ${area} ÷ ${rectBase} = ${rectH} cm.`,
      ],
    };
  }
);

export const ariIsometrieMisure = withMeta(
  {
    id: 'ari_isometrie_misure',
    nameItalian: 'Isometrie nel Piano',
    adventureId: 'arithmos',
    placeId: 'terrazza_pitagora',
    difficultyLevel: 2,
    topicTag: 'isometrie',
    gradeLevel: 7,
    curriculumCode: 'U7-ARI-ISO-01',
    descriptionItalian: 'Invarianza di lati, angoli, perimetri e aree nelle isometrie (traslazione, rotazione, simmetria).',
  },
  (_difficulty, prng) => {
    const a = prng.nextRange(6, 12);
    const b = prng.nextRange(7, 14);
    const c = prng.nextRange(8, 15);
    const perim = a + b + c;
    return {
      questionItalian: `Un triangolo con i lati di ${a} cm, ${b} cm e ${c} cm subisce prima una traslazione di 5 cm e poi una rotazione di 90°. Quanti cm misura il perimetro della figura trasformata?`,
      correctAnswer: String(perim),
      distractors: generateNumericDistractors(perim, prng, 3),
      hintItalian: 'Traslazioni, rotazioni e simmetrie assiali sono isometrie: conservano invariate tutte le lunghezze e i perimetri.',
      explanationStepsItalian: [
        `Le isometrie lasciano inalterate le dimensioni della figura.`,
        `Il perimetro del triangolo trasformato resta uguale a ${a} + ${b} + ${c} = ${perim} cm.`,
      ],
    };
  }
);

// ============================================================
// ENIGMORA (Calcolo letterale, Polinomi, Prodotti notevoli, Similitudine, Circonferenza, Poligoni inscritti/circoscritti, Probabilità composta, Retta y=mx+q, Poliedri, Solidi di rotazione, Densità)
// ============================================================

export const eniCalcoloLetteraleValore = withMeta(
  {
    id: 'eni_calcolo_letterale_valore',
    nameItalian: 'Valore di Espressioni Letterali',
    adventureId: 'enigmora',
    placeId: 'osservatorio_trama',
    difficultyLevel: 1,
    topicTag: 'calcolo letterale',
    gradeLevel: 8,
    curriculumCode: 'U7-ENI-LET-01',
    descriptionItalian: 'Sostituire valori numerici relativi alle lettere in un’espressione letterale.',
  },
  (_difficulty, prng) => {
    const k1 = prng.nextRange(2, 5);
    const k2 = prng.nextRange(2, 4);
    const c = prng.nextRange(1, 8);
    const a = prng.choice([-3, -2, 2, 3, 4]);
    const b = prng.choice([-2, -1, 1, 3]);
    const val = k1 * a - k2 * b + c;
    return {
      questionItalian: `Calcola il valore numerico dell'espressione letterale E = ${k1}a − ${k2}b + ${c} quando a = ${a} e b = ${b}:`,
      correctAnswer: String(val),
      distractors: generateNumericDistractors(val, prng, 3),
      hintItalian: 'Sostituisci con attenzione i numeri relativi usando le parentesi prima di moltiplicare.',
      explanationStepsItalian: [
        `E = ${k1}·(${a}) − ${k2}·(${b}) + ${c} = ${k1 * a} + ${-k2 * b} + ${c}.`,
        `Valore finale E = ${val}.`,
      ],
    };
  }
);

export const eniPolinomiGradoValore = withMeta(
  {
    id: 'eni_polinomi_grado_valore',
    nameItalian: 'Polinomi: Riduzione e Valore',
    adventureId: 'enigmora',
    placeId: 'osservatorio_trama',
    difficultyLevel: 2,
    topicTag: 'polinomi',
    gradeLevel: 8,
    curriculumCode: 'U7-ENI-POL-01',
    descriptionItalian: 'Somma algebrica di polinomi e valutazione per un valore dato di x.',
  },
  (_difficulty, prng) => {
    const a = prng.nextRange(2, 5);
    const b = prng.nextRange(1, 6);
    const c = prng.nextRange(1, 4);
    const d = prng.nextRange(2, 5);
    const x = prng.choice([-2, 2, 3]);
    const p1 = a * x * x + b * x;
    const p2 = c * x * x - d;
    const ans = p1 + p2;
    return {
      questionItalian: `Dati i polinomi P(x) = ${a}x² + ${b}x e Q(x) = ${c}x² − ${d}, calcola il valore numerico della somma P(x) + Q(x) per x = ${x}:`,
      correctAnswer: String(ans),
      distractors: generateNumericDistractors(ans, prng, 4),
      hintItalian: 'Puoi prima sommare i termini simili di P(x) e Q(x) ottenendo (a+c)x² + bx − d, poi sostituire x.',
      explanationStepsItalian: [
        `P(x) + Q(x) = (${a + c})x² + ${b}x − ${d}.`,
        `Per x = ${x}: (${a + c})·(${x}²) + ${b}·(${x}) − ${d} = ${ans}.`,
      ],
    };
  }
);

export const eniProdottiNotevoli = withMeta(
  {
    id: 'eni_prodotti_notevoli',
    nameItalian: 'Prodotti Notevoli',
    adventureId: 'enigmora',
    placeId: 'osservatorio_trama',
    difficultyLevel: 3,
    topicTag: 'prodotti notevoli',
    gradeLevel: 8,
    curriculumCode: 'U7-ENI-NOT-01',
    descriptionItalian: 'Quadrato di binomio e somma per differenza (a + b)(a − b) = a² − b².',
  },
  (_difficulty, prng) => {
    const useDiffSquares = prng.nextFloat() > 0.45;
    if (useDiffSquares) {
      const a = prng.choice([10, 20, 30, 40]);
      const b = prng.nextRange(1, 5);
      const ans = a * a - b * b;
      return {
        questionItalian: `Applica il prodotto notevole somma per differenza (A + B)(A − B) = A² − B² per calcolare rapidamente ${a + b} × ${a - b} (= (${a}+${b})(${a}−${b})):`,
        correctAnswer: String(ans),
        distractors: generateNumericDistractors(ans, prng, 6),
        hintItalian: `Calcola ${a}² − ${b}².`,
        explanationStepsItalian: [
          `(${a} + ${b})(${a} − ${b}) = ${a}² − ${b}² = ${a * a} − ${b * b}.`,
          `Risultato esatto = ${ans}.`,
        ],
      };
    }

    const a = prng.nextRange(2, 6);
    const middleCoeff = 2 * a;
    return {
      questionItalian: `Sviluppando il quadrato di binomio (x + ${a})² = x² + k·x + ${a * a}, qual è il coefficiente k del termine di primo grado (doppio prodotto)?`,
      correctAnswer: String(middleCoeff),
      distractors: generateNumericDistractors(middleCoeff, prng, 2),
      hintItalian: 'Nel quadrato di binomio il doppio prodotto vale 2 × 1 × a.',
      explanationStepsItalian: [
        `(x + ${a})² = x² + 2·${a}·x + ${a}² = x² + ${middleCoeff}x + ${a * a}.`,
        `Il coefficiente k vale ${middleCoeff}.`,
      ],
    };
  }
);

export const eniSimilitudineLati = withMeta(
  {
    id: 'eni_similitudine_lati',
    nameItalian: 'Similitudine e Rapporto tra Aree',
    adventureId: 'enigmora',
    placeId: 'scogliera_segnali',
    difficultyLevel: 1,
    topicTag: 'similitudine',
    gradeLevel: 8,
    curriculumCode: 'U7-ENI-SIM-01',
    descriptionItalian: 'Rapporto di similitudine k tra lati, perimetri e k² tra aree.',
  },
  (difficulty, prng) => {
    const k = prng.choice([2, 3, 4]);
    const lato1 = prng.nextRange(4, 9);
    const lato2 = lato1 * k;
    if (difficulty === 'HARD') {
      const area1 = prng.choice([6, 8, 10, 12]);
      const area2 = area1 * k * k;
      return {
        questionItalian: `Due triangoli simili hanno il rapporto di similitudine tra i lati k = ${k}. Se il triangolo più piccolo ha area ${area1} cm², quanti cm² misura l'area del triangolo più grande?`,
        correctAnswer: String(area2),
        distractors: generateNumericDistractors(area2, prng, 6),
        hintItalian: 'In due figure simili con rapporto tra i lati k, il rapporto tra le aree vale k².',
        explanationStepsItalian: [
          `Rapporto tra le aree = k² = ${k}² = ${k * k}.`,
          `Area grande = ${area1} × ${k * k} = ${area2} cm².`,
        ],
      };
    }

    return {
      questionItalian: `Due poligoni simili hanno rapporto di similitudine k = ${k}. Un lato del primo poligono misura ${lato1} cm: quanti cm misura il lato corrispondente del secondo poligono ingrandito?`,
      correctAnswer: String(lato2),
      distractors: generateNumericDistractors(lato2, prng, 3),
      hintItalian: `Moltiplica il lato noto per il rapporto di similitudine k = ${k}.`,
      explanationStepsItalian: [
        `In due figure simili con rapporto k = ${k}, ogni lato si ottiene moltiplicando il corrispondente per k.`,
        `Lato corrispondente = ${lato1} × ${k} = ${lato2} cm.`,
      ],
    };
  }
);

export const eniCirconferenzaCerchio = withMeta(
  {
    id: 'eni_circonferenza_cerchio',
    nameItalian: 'Circonferenza e Cerchio',
    adventureId: 'enigmora',
    placeId: 'scogliera_segnali',
    difficultyLevel: 2,
    topicTag: 'circonferenza e cerchio',
    gradeLevel: 8,
    curriculumCode: 'U7-ENI-CIR-01',
    descriptionItalian: 'Lunghezza della circonferenza (2πr) e area del cerchio (πr²).',
  },
  (_difficulty, prng) => {
    const r = prng.nextRange(3, 9);
    const askArea = prng.nextFloat() > 0.5;
    if (askArea) {
      const coeff = r * r;
      return {
        questionItalian: `Un disco di segnale circolare ha il raggio r = ${r} cm. Esprimendo la sua AREA nella forma esatta k·π cm², quanto vale il coefficiente k?`,
        correctAnswer: String(coeff),
        distractors: generateNumericDistractors(coeff, prng, 4),
        hintItalian: 'L’area del cerchio vale A = π · r².',
        explanationStepsItalian: [
          `A = π · (${r})² = ${coeff}·π cm².`,
          `Il valore di k richiesto è ${coeff}.`,
        ],
      };
    }

    const coeff = 2 * r;
    return {
      questionItalian: `Una circonferenza sulla torre ha raggio r = ${r} cm. Esprimendo la sua lunghezza come C = k·π cm, quanto vale k?`,
      correctAnswer: String(coeff),
      distractors: generateNumericDistractors(coeff, prng, 3),
      hintItalian: 'La circonferenza si calcola con C = 2 · π · r.',
      explanationStepsItalian: [
        `C = 2 · π · ${r} = ${coeff}·π cm.`,
        `Il coefficiente k vale ${coeff}.`,
      ],
    };
  }
);

export const eniPoligoniInscrittiCircoscritti = withMeta(
  {
    id: 'eni_poligoni_inscritti_circoscritti',
    nameItalian: 'Poligoni Inscritti e Circoscritti',
    adventureId: 'enigmora',
    placeId: 'scogliera_segnali',
    difficultyLevel: 2,
    topicTag: 'poligoni inscritti e circoscritti',
    gradeLevel: 8,
    curriculumCode: 'U7-ENI-INSC-01',
    descriptionItalian: 'Proprietà di esagono inscritto, triangoli in semicirconferenza e quadrilateri circoscritti.',
  },
  (_difficulty, prng) => {
    const mode = prng.choice(['HEX', 'QUAD_CIRC']);
    if (mode === 'HEX') {
      const r = prng.nextRange(4, 12);
      const perim = r * 6;
      return {
        questionItalian: `Un esagono regolare è INSCRITTO in una circonferenza di raggio r = ${r} cm. Sapendo che il lato dell'esagono regolare inscritto è uguale al raggio, quanti cm misura il suo perimetro?`,
        correctAnswer: String(perim),
        distractors: generateNumericDistractors(perim, prng, 6),
        hintItalian: 'Ogni lato dell’esagono regolare inscritto è lungo quanto r, e i lati sono 6.',
        explanationStepsItalian: [
          `Lato esagono regolare = raggio = ${r} cm.`,
          `Perimetro = 6 × ${r} = ${perim} cm.`,
        ],
      };
    }

    const a = prng.nextRange(6, 14);
    const c = prng.nextRange(7, 15);
    const b = prng.nextRange(5, Math.min(a + c - 2, 12));
    const d = a + c - b;
    return {
      questionItalian: `Un quadrilatero è CIRCOSCRITTO a una circonferenza: due suoi lati opposti misurano ${a} cm e ${c} cm, mentre un terzo lato misura ${b} cm. Quanti cm misura il quarto lato?`,
      correctAnswer: String(d),
      distractors: generateNumericDistractors(d, prng, 2),
      hintItalian: 'In ogni quadrilatero circoscritto a una circonferenza la somma dei due lati opposti è uguale (a + c = b + d).',
      explanationStepsItalian: [
        `Somma dei primi due lati opposti: ${a} + ${c} = ${a + c} cm.`,
        `Quarto lato = (${a + c}) − ${b} = ${d} cm.`,
      ],
    };
  }
);

export const eniProbabilitaComposta = withMeta(
  {
    id: 'eni_probabilita_composta',
    nameItalian: 'Probabilità Composta di Eventi Indipendenti',
    adventureId: 'enigmora',
    placeId: 'scogliera_segnali',
    difficultyLevel: 3,
    topicTag: 'probabilità',
    gradeLevel: 8,
    curriculumCode: 'U7-ENI-PRB-02',
    descriptionItalian: 'Probabilità congiunta P(A e B) = P(A) × P(B) su lanci ed estrazioni indipendenti.',
  },
  (_difficulty, prng) => {
    const cases = [
      {
        text: 'lanciando due monete eque entrambe diano TESTA',
        num: 1,
        den: 4,
        step: '(1/2) × (1/2) = 1/4',
      },
      {
        text: 'lanciando un dado a 6 facce esca un numero pari (1/2) e lanciando una moneta esca CROCE (1/2)',
        num: 1,
        den: 4,
        step: '(1/2) × (1/2) = 1/4',
      },
      {
        text: 'estraendo una biglia con reinserimento da un sacchetto con 1 rossa e 2 blu, escano DUE volte di fila una biglia rossa',
        num: 1,
        den: 9,
        step: '(1/3) × (1/3) = 1/9',
      },
      {
        text: 'lanciando un dado esca il 6 (1/6) e lanciando una moneta esca TESTA (1/2)',
        num: 1,
        den: 12,
        step: '(1/6) × (1/2) = 1/12',
      },
    ];
    const picked = prng.choice(cases);
    const ans = formatFraction(picked.num, picked.den);
    return {
      questionItalian: `Calcola la probabilità composta espressa in frazione irriducibile (a/b) che, ${picked.text}:`,
      correctAnswer: ans,
      distractors: generateFractionDistractors(picked.num, picked.den, prng),
      hintItalian: 'Per eventi indipendenti, la probabilità composta è il prodotto delle singole probabilità.',
      explanationStepsItalian: [
        `Moltiplichiamo le probabilità dei due eventi indipendenti: ${picked.step}.`,
        `Probabilità risultante: ${ans}.`,
      ],
    };
  }
);

export const eniRettaMxQValore = withMeta(
  {
    id: 'eni_retta_mx_q_valore',
    nameItalian: 'Equazione della Retta y = mx + q',
    adventureId: 'enigmora',
    placeId: 'faro_coordinate',
    difficultyLevel: 1,
    topicTag: 'retta y = mx + q',
    gradeLevel: 8,
    curriculumCode: 'U7-ENI-RET-01',
    descriptionItalian: 'Calcolare ordinata y, coefficiente angolare m o intercetta q sulla retta y = mx + q.',
  },
  (difficulty, prng) => {
    const m = prng.choice([-3, -2, 2, 3, 4]);
    const q = prng.nextRange(-5, 7);
    const x = prng.nextRange(2, 6);
    const y = m * x + q;

    if (difficulty === 'HARD') {
      const qStr = q >= 0 ? `+ ${q}` : `− ${Math.abs(q)}`;
      return {
        questionItalian: `La retta y = m·x ${qStr} passa per il punto P(${x}; ${y}). Quanto vale il coefficiente angolare m?`,
        correctAnswer: String(m),
        distractors: generateNumericDistractors(m, prng, 2),
        hintItalian: `Sostituisci x = ${x} e y = ${y} nell'equazione e ricava m = (y − q) ÷ x.`,
        explanationStepsItalian: [
          `${y} = m·(${x}) ${qStr} → ${x}·m = ${y - q}.`,
          `m = ${y - q} ÷ ${x} = ${m}.`,
        ],
      };
    }

    const qStr = q >= 0 ? `+ ${q}` : `− ${Math.abs(q)}`;
    return {
      questionItalian: `Considera la retta di equazione y = ${m}x ${qStr}. Qual è il valore dell'ordinata y quando x = ${x}?`,
      correctAnswer: String(y),
      distractors: generateNumericDistractors(y, prng, 4),
      hintItalian: `Sostituisci x = ${x} nell'equazione y = ${m}x ${qStr}.`,
      explanationStepsItalian: [
        `y = ${m}·(${x}) ${qStr} = ${m * x} ${qStr}.`,
        `Ordinata risultante: y = ${y}.`,
      ],
    };
  }
);

export const eniPoliedriVolumePrisma = withMeta(
  {
    id: 'eni_poliedri_volume_prisma',
    nameItalian: 'Poliedri: Prisma e Parallelepipedo',
    adventureId: 'enigmora',
    placeId: 'faro_coordinate',
    difficultyLevel: 1,
    topicTag: 'poliedri',
    gradeLevel: 8,
    curriculumCode: 'U7-ENI-SOL-01',
    descriptionItalian: 'Volume di un cubo o prisma retto (Area di base × Altezza).',
  },
  (_difficulty, prng) => {
    const a = prng.nextRange(3, 8);
    const b = prng.nextRange(2, 6);
    const h = prng.nextRange(4, 9);
    const vol = a * b * h;
    return {
      questionItalian: `Un prisma retto a base rettangolare (parallelepipedo) ha la base di ${a} cm × ${b} cm e altezza ${h} cm. Quanti cm³ misura il suo volume? (scrivi solo il numero)`,
      correctAnswer: String(vol),
      distractors: generateNumericDistractors(vol, prng, 8),
      hintItalian: 'Volume del prisma retto = Area di base × Altezza.',
      explanationStepsItalian: [
        `Area di base = ${a} × ${b} = ${a * b} cm².`,
        `Volume = ${a * b} × ${h} = ${vol} cm³.`,
      ],
    };
  }
);

export const eniPoliedriPiramide = withMeta(
  {
    id: 'eni_poliedri_piramide',
    nameItalian: 'Poliedri: Volume della Piramide',
    adventureId: 'enigmora',
    placeId: 'faro_coordinate',
    difficultyLevel: 2,
    topicTag: 'poliedri',
    gradeLevel: 8,
    curriculumCode: 'U7-ENI-SOL-02',
    descriptionItalian: 'Calcolo del volume di una piramide retta a base quadrata.',
  },
  (_difficulty, prng) => {
    const baseSide = prng.choice([3, 6, 9, 12]);
    const height = prng.nextRange(4, 10);
    const baseArea = baseSide * baseSide;
    const vol = (baseArea * height) / 3;
    return {
      questionItalian: `Una piramide retta a base quadrata ha lo spigolo di base di ${baseSide} cm e altezza ${height} cm. Quanti cm³ misura il suo volume? (scrivi solo il numero)`,
      correctAnswer: String(vol),
      distractors: generateNumericDistractors(vol, prng, 10),
      hintItalian: 'Il volume della piramide è un terzo del prodotto Area di base × Altezza: V = (Ab × h) ÷ 3.',
      explanationStepsItalian: [
        `Area di base = ${baseSide}² = ${baseArea} cm².`,
        `Volume = (${baseArea} × ${height}) ÷ 3 = ${vol} cm³.`,
      ],
    };
  }
);

export const eniSolidiRotazione = withMeta(
  {
    id: 'eni_solidi_rotazione',
    nameItalian: 'Solidi di Rotazione: Cilindro e Cono',
    adventureId: 'enigmora',
    placeId: 'faro_coordinate',
    difficultyLevel: 3,
    topicTag: 'solidi di rotazione',
    gradeLevel: 8,
    curriculumCode: 'U7-ENI-ROT-01',
    descriptionItalian: 'Volume di cilindro e cono espressi tramite il coefficiente di π.',
  },
  (_difficulty, prng) => {
    const isCone = prng.nextFloat() > 0.5;
    const r = prng.choice([3, 4, 6]);
    const h = isCone ? prng.choice([6, 9, 12]) : prng.nextRange(4, 8);
    const k = isCone ? (r * r * h) / 3 : r * r * h;
    return {
      questionItalian: isCone
        ? `Un cono di rotazione ha raggio r = ${r} cm e altezza h = ${h} cm. Esprimendo il suo volume come V = k·π cm³, quanto vale il numero k?`
        : `Un cilindro di rotazione ha raggio di base r = ${r} cm e altezza h = ${h} cm. Esprimendo il suo volume come V = k·π cm³, quanto vale il numero k?`,
      correctAnswer: String(k),
      distractors: generateNumericDistractors(k, prng, 8),
      hintItalian: isCone
        ? 'Volume del cono = (π · r² · h) ÷ 3.'
        : 'Volume del cilindro = π · r² · h.',
      explanationStepsItalian: isCone
        ? [
            `V = (π · ${r}² · ${h}) ÷ 3 = (${r * r * h} ÷ 3)·π = ${k}·π cm³.`,
            `Quindi k = ${k}.`,
          ]
        : [
            `V = π · ${r}² · ${h} = ${k}·π cm³.`,
            `Quindi k = ${k}.`,
          ],
    };
  }
);

export const eniDensitaMassaVolume = withMeta(
  {
    id: 'eni_densita_massa_volume',
    nameItalian: 'Densità, Massa e Volume',
    adventureId: 'enigmora',
    placeId: 'faro_coordinate',
    difficultyLevel: 3,
    topicTag: 'densità',
    gradeLevel: 8,
    curriculumCode: 'U7-ENI-DEN-01',
    descriptionItalian: 'Relazione fisica e geometrica d = m / V applicata a solidi.',
  },
  (_difficulty, prng) => {
    const density = prng.choice([2, 3, 5, 8]);
    const volume = prng.nextRange(10, 40);
    const mass = density * volume;
    const askDensity = prng.nextFloat() > 0.5;
    if (askDensity) {
      return {
        questionItalian: `Un prisma di cristallo ha massa ${mass} g e volume ${volume} cm³. Qual è la sua densità espressa in g/cm³? (scrivi solo il numero)`,
        correctAnswer: String(density),
        distractors: generateNumericDistractors(density, prng, 2),
        hintItalian: 'La densità è il rapporto tra massa e volume: d = m ÷ V.',
        explanationStepsItalian: [
          `La densità si calcola dividendo la massa per il volume: d = m ÷ V.`,
          `d = ${mass} ÷ ${volume} = ${density} g/cm³.`,
        ],
      };
    }

    return {
      questionItalian: `Un blocco d'ottone ha densità ${density} g/cm³ e volume ${volume} cm³. Quanti grammi misura la sua massa totale? (scrivi solo il numero)`,
      correctAnswer: String(mass),
      distractors: generateNumericDistractors(mass, prng, 10),
      hintItalian: 'Dalla formula d = m ÷ V si ricava m = d × V.',
      explanationStepsItalian: [
        `Dalla formula d = m ÷ V si ricava la formula inversa m = d × V.`,
        `m = ${density} × ${volume} = ${mass} g.`,
      ],
    };
  }
);

export const curriculumUpdate7Generators: IGenerator[] = [
  numInsiemiCardinalita,
  numNaturaliValorePosizionale,
  numEntiGeometriciFondamentali,
  numSegmentiSommaDifferenza,
  numPotenzeValore,
  numRaccoltaDatiFrequenza,
  numTriangoliPerimetroAngoli,
  ariRapportiSemplici,
  ariDecimaliLimitatiPeriodici,
  ariFrazioneGeneratrice,
  ariEspressioniFrazionarie,
  ariPercentualeBase,
  ariMedia,
  ariModa,
  ariMediana,
  ariInteresseSemplice,
  ariQuadrilateriProprieta,
  ariEquiestensione,
  ariIsometrieMisure,
  eniCalcoloLetteraleValore,
  eniPolinomiGradoValore,
  eniProdottiNotevoli,
  eniSimilitudineLati,
  eniCirconferenzaCerchio,
  eniPoligoniInscrittiCircoscritti,
  eniProbabilitaComposta,
  eniRettaMxQValore,
  eniPoliedriVolumePrisma,
  eniPoliedriPiramide,
  eniSolidiRotazione,
  eniDensitaMassaVolume,
];
