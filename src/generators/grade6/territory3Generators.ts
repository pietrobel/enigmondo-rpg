import { IGenerator, GeneratedPuzzle, Difficulty } from '../../core/types.ts';
import { PRNG } from '../../core/prng.ts';
import { generateNumericDistractors } from '../mathUtils.ts';

// 1. Angoli Complementari, Supplementari ed Esplementari
export const g6Angoli: IGenerator = {
  id: 'g6_angoli_complementari_supplementari',
  nameItalian: 'Angoli Complementari e Supplementari',
  adventureId: 'numeralia',
  placeId: 'ponte_multipli',
  difficultyLevel: 1,
  topicTag: 'angoli',
  gradeLevel: 6,
  curriculumCode: 'IN12-G6-GEO-01',
  descriptionItalian: 'Calcolare l\'ampiezza dell\'angolo complementare o supplementare.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const isComplementary = difficulty === 'EASY' ? true : prng.nextFloat() > 0.5;
    const targetSum = isComplementary ? 90 : 180;
    const typeLabel = isComplementary ? 'complementare' : 'supplementare';

    const givenAngle = prng.nextRange(15, targetSum - 15);
    const answer = targetSum - givenAngle;

    const candidates = [
      answer + 10,
      answer > 10 ? answer - 10 : answer + 20,
      answer + 25,
      answer > 25 ? answer - 25 : answer + 35,
      targetSum === 90 ? 180 - givenAngle : Math.abs(90 - givenAngle) + 5,
    ];
    const valid = candidates.filter((c) => c !== answer && c > 0);
    const unique = Array.from(new Set(valid));
    while (unique.length < 3) {
      unique.push(answer + unique.length * 12 + 7);
    }
    const distractors = [
      `${unique[0]}°`,
      `${unique[1]}°`,
      `${unique[2]}°`,
    ] as [string, string, string];

    return {
      id: `puzzle_g6_ang_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g6_angoli_complementari_supplementari',
      adventureId: 'numeralia',
      placeId: 'ponte_multipli',
      difficultyLevel: 1,
      topicTag: 'angoli',
      gradeLevel: 6,
      difficulty,
      curriculumCode: 'IN12-G6-GEO-01',
      questionItalian: `Un angolo misura ${givenAngle}°. Qual è l'ampiezza in gradi del suo angolo ${typeLabel}?`,
      correctAnswer: `${answer}°`,
      distractors,
      explanationStepsItalian: [
        `Due angoli si dicono ${typeLabel}i quando la loro somma è esattamente ${targetSum}°.`,
        `Per trovare l'angolo incognito sottraiamo: ${targetSum}° - ${givenAngle}° = ${answer}°.`,
      ],
      visualHintType: 'triangle-sides',
    };
  },
};

// 2. Disuguaglianza Triangolare
export const g6DisuguaglianzaTriangolare: IGenerator = {
  id: 'g6_disuguaglianza_triangolare',
  nameItalian: 'Disuguaglianza Triangolare',
  adventureId: 'numeralia',
  placeId: 'ponte_multipli',
  difficultyLevel: 2,
  topicTag: 'triangoli',
  gradeLevel: 6,
  curriculumCode: 'IN12-G6-GEO-02',
  descriptionItalian: 'Determinare il massimo lato intero compatibile con la disuguaglianza triangolare.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const a = prng.nextRange(4, 9);
    const b = prng.nextRange(5, 11);
    const maxThirdSide = a + b - 1;

    return {
      id: `puzzle_g6_tri_ineq_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g6_disuguaglianza_triangolare',
      adventureId: 'numeralia',
      placeId: 'ponte_multipli',
      difficultyLevel: 2,
      topicTag: 'triangoli',
      gradeLevel: 6,
      difficulty,
      curriculumCode: 'IN12-G6-GEO-02',
      questionItalian: `Due lati di un triangolo misurano ${a} cm e ${b} cm. Qual è la massima lunghezza intera (in cm) che può avere il terzo lato?`,
      correctAnswer: String(maxThirdSide),
      distractors: generateNumericDistractors(maxThirdSide, prng, 2),
      explanationStepsItalian: [
        `Per la disuguaglianza triangolare, ogni lato deve essere strettamente minore della somma degli altri due.`,
        `Somma dei due lati noti: ${a} + ${b} = ${a + b} cm.`,
        `La massima misura intera strettamente minore di ${a + b} è ${maxThirdSide} cm.`,
      ],
      visualHintType: 'triangle-sides',
    };
  },
};

// 3. Perimetro di Poligoni
export const g6PerimetroPoligoni: IGenerator = {
  id: 'g6_perimetro_poligoni',
  nameItalian: 'Perimetro di Poligoni Regolari',
  adventureId: 'numeralia',
  placeId: 'ponte_multipli',
  difficultyLevel: 2,
  topicTag: 'poligoni',
  gradeLevel: 6,
  curriculumCode: 'IN12-G6-GEO-03',
  descriptionItalian: 'Calcolare il perimetro di un poligono regolare o inverso.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const polygon = prng.choice([
      { name: 'pentagono regolare', sides: 5 },
      { name: 'esagono regolare', sides: 6 },
      { name: 'ottagono regolare', sides: 8 },
      { name: 'triangolo equilatero', sides: 3 },
      { name: 'rombo', sides: 4 },
    ]);

    const sideLen = prng.nextRange(4, 15);
    const perimeter = polygon.sides * sideLen;

    return {
      id: `puzzle_g6_perim_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g6_perimetro_poligoni',
      adventureId: 'numeralia',
      placeId: 'ponte_multipli',
      difficultyLevel: 2,
      topicTag: 'poligoni',
      gradeLevel: 6,
      difficulty,
      curriculumCode: 'IN12-G6-GEO-03',
      questionItalian: `Calcola il perimetro in cm di un ${polygon.name} avente il lato di ${sideLen} cm:`,
      correctAnswer: `${perimeter} cm`,
      distractors: [
        `${perimeter + polygon.sides} cm`,
        `${perimeter - polygon.sides} cm`,
        `${sideLen * 2} cm`,
      ],
      explanationStepsItalian: [
        `Un ${polygon.name} possiede ${polygon.sides} lati congruenti (di uguale lunghezza).`,
        `La formula del perimetro è: 2p = numero lati \\times lunghezza lato`,
        `2p = ${polygon.sides} \\times ${sideLen} = ${perimeter} cm.`,
      ],
    };
  },
};

// 4. Somma Angoli Interni di un Poligono
export const g6SommaAngoliInterni: IGenerator = {
  id: 'g6_somma_angoli_interni',
  nameItalian: 'Somma degli Angoli Interni',
  adventureId: 'numeralia',
  placeId: 'ponte_multipli',
  difficultyLevel: 3,
  topicTag: 'poligoni',
  gradeLevel: 6,
  curriculumCode: 'IN12-G6-GEO-02',
  descriptionItalian: 'Calcolare la somma degli angoli interni di un poligono con n lati.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const nSides = prng.choice([3, 4, 5, 6, 7, 8]);
    const names: Record<number, string> = {
      3: 'triangolo',
      4: 'quadrilatero',
      5: 'pentagono',
      6: 'esagono',
      7: 'ettagono',
      8: 'ottagono',
    };

    const sum = (nSides - 2) * 180;

    return {
      id: `puzzle_g6_ang_sum_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g6_somma_angoli_interni',
      adventureId: 'numeralia',
      placeId: 'ponte_multipli',
      difficultyLevel: 3,
      topicTag: 'poligoni',
      gradeLevel: 6,
      difficulty,
      curriculumCode: 'IN12-G6-GEO-02',
      questionItalian: `Qual è la somma in gradi degli angoli interni di un ${names[nSides]} (${nSides} lati)?`,
      correctAnswer: `${sum}°`,
      distractors: Array.from(
        new Set(
          [`${sum + 180}°`, `${sum - 180 || 90}°`, `${nSides * 90}°`, `${sum + 360}°`, `${(nSides - 1) * 180}°`].filter(
            (d) => d !== `${sum}°`
          )
        )
      ).slice(0, 3) as [string, string, string],
      explanationStepsItalian: [
        `La formula generale per la somma degli angoli interni di un poligono di n lati è:`,
        `S = (n - 2) \\times 180°`,
        `Per un ${names[nSides]} (n = ${nSides}):`,
        `S = (${nSides} - 2) \\times 180° = ${nSides - 2} \\times 180° = ${sum}°.`,
      ],
    };
  },
};

// 5. Conversioni Metriche Lineari
export const g6ConversioniMetriche: IGenerator = {
  id: 'g6_conversioni_metriche',
  nameItalian: 'Equivalenze del Sistema Metrico',
  adventureId: 'numeralia',
  placeId: 'sanctuarium_numerorum',
  difficultyLevel: 2,
  topicTag: 'segmenti',
  gradeLevel: 6,
  curriculumCode: 'IN12-G6-GEO-03',
  descriptionItalian: 'Eseguire equivalenze tra m, dm, cm, mm e km.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const conversions = [
      { val: 4.5, from: 'm', to: 'cm', res: '450 cm', d1: '45 cm', d2: '4500 cm', d3: '0.45 cm' },
      { val: 1200, from: 'm', to: 'km', res: '1.2 km', d1: '12 km', d2: '0.12 km', d3: '120 km' },
      { val: 78, from: 'dm', to: 'mm', res: '7800 mm', d1: '780 mm', d2: '7.8 mm', d3: '78000 mm' },
      { val: 350, from: 'cm', to: 'm', res: '3.5 m', d1: '35 m', d2: '0.35 m', d3: '3500 m' },
      { val: 0.85, from: 'km', to: 'm', res: '850 m', d1: '85 m', d2: '8500 m', d3: '8.5 m' },
    ];

    const chosen = prng.choice(conversions);

    return {
      id: `puzzle_g6_equiv_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g6_conversioni_metriche',
      adventureId: 'numeralia',
      placeId: 'sanctuarium_numerorum',
      difficultyLevel: 2,
      topicTag: 'segmenti',
      gradeLevel: 6,
      difficulty,
      curriculumCode: 'IN12-G6-GEO-03',
      questionItalian: `Esegui la seguente equivalenza: quanti ${chosen.to} sono ${chosen.val} ${chosen.from}?`,
      correctAnswer: chosen.res,
      distractors: [chosen.d1, chosen.d2, chosen.d3],
      explanationStepsItalian: [
        `Scala delle unità di lunghezza: km - hm - dam - m - dm - cm - mm.`,
        `Ogni gradino verso destra moltiplica per 10; ogni gradino verso sinistra divide per 10.`,
        `Pertanto ${chosen.val} ${chosen.from} corrispondono esattamente a ${chosen.res}.`,
      ],
    };
  },
};

export const territory3Generators = [
  g6Angoli,
  g6DisuguaglianzaTriangolare,
  g6PerimetroPoligoni,
  g6SommaAngoliInterni,
  g6ConversioniMetriche,
];
