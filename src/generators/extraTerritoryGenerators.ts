import { IGenerator, GeneratedPuzzle, Difficulty } from '../core/types.ts';
import { PRNG } from '../core/prng.ts';
import { generateNumericDistractors } from './mathUtils.ts';
import { buildNonogramCampaignStage } from '../components/games/nonogramData.ts';

// ==========================================
// TERRITORY 10: IL SANTUARIO DEL SUDOKU & QUADRATI
// ==========================================

export const g6SudokuMini: IGenerator = {
  id: 'g6_sudoku_mini_4x4',
  nameItalian: 'Mini-Sudoku delle Cifre 4×4',
  adventureId: 'chora',
  placeId: 'santuario_sudoku',
  difficultyLevel: 1,
  topicTag: 'logica deduttiva',
  gradeLevel: 6,
  category: 'SUDOKU_4X4',
  curriculumCode: 'IN12-G6-LOG-01',
  descriptionItalian: 'Completa la cella incognita rispettando la regola del Sudoku 4×4 (cifre da 1 a 4).',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    // Pre-calculated valid 4x4 mini-sudokus with unique solution
    const boards = [
      {
        grid: [
          [1, 2, 3, 4],
          [3, 4, 1, 2],
          [2, 1, 4, 3],
          [4, 3, 2, 1],
        ],
      },
      {
        grid: [
          [2, 3, 4, 1],
          [4, 1, 2, 3],
          [3, 2, 1, 4],
          [1, 4, 3, 2],
        ],
      },
      {
        grid: [
          [4, 1, 2, 3],
          [2, 3, 1, 4],
          [1, 4, 3, 2],
          [3, 2, 4, 1],
        ],
      },
    ];
    const b = prng.choice(boards);
    const row = prng.nextRange(0, 3);
    const col = prng.nextRange(0, 3);
    const val = b.grid[row][col];

    const distractors: [string, string, string] = [
      String(((val % 4) + 1)),
      String((((val + 1) % 4) + 1)),
      String((((val + 2) % 4) + 1)),
    ];

    const puzzleGrid: (number | null)[][] = b.grid.map((r) => [...r]);
    puzzleGrid[row][col] = null;

    return {
      id: `puz_sudoku_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g6_sudoku_mini_4x4',
      adventureId: 'chora',
      placeId: 'santuario_sudoku',
      difficultyLevel: 1,
      topicTag: 'logica deduttiva',
      gradeLevel: 6,
      difficulty,
      category: 'SUDOKU_4X4',
      curriculumCode: 'IN12-G6-LOG-01',
      questionItalian: `In un Mini-Sudoku 4×4 ogni riga, colonna e riquadro 2×2 deve contenere i numeri 1, 2, 3 e 4 senza ripetizioni. Nella riga ${row + 1}, colonna ${col + 1} quale numero deve essere inserito?`,
      correctAnswer: String(val),
      distractors,
      explanationStepsItalian: [
        `1. Osserva i numeri già presenti nella riga ${row + 1} e nella colonna ${col + 1}.`,
        `2. Escludi i numeri già utilizzati nel medesimo settore 2×2.`,
        `3. L'unica cifra che rispetta tutti i vincoli di non ripetizione è ${val}.`,
      ],
      gameData: {
        grid: puzzleGrid,
        targetRow: row,
        targetCol: col,
      },
    };
  },
};

export const g6PiramidiNumeriche: IGenerator = {
  id: 'g6_piramidi_numeriche',
  nameItalian: 'Piramidi delle Somme',
  adventureId: 'numeralia',
  placeId: 'sanctuarium_numerorum',
  difficultyLevel: 1,
  topicTag: 'operazioni e proprietà',
  gradeLevel: 6,
  curriculumCode: 'IN12-G6-NUM-05',
  descriptionItalian: 'Ogni mattone è la somma dei due mattoni sottostanti. Trova la pietra di volta.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const b1 = prng.nextRange(3, 10);
    const b2 = prng.nextRange(2, 9);
    const b3 = prng.nextRange(4, 12);
    const m1 = b1 + b2;
    const m2 = b2 + b3;
    const top = m1 + m2;

    const distractors = generateNumericDistractors(top, 3, prng) as [string, string, string];

    return {
      id: `puz_pyr_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g6_piramidi_numeriche',
      adventureId: 'numeralia',
      placeId: 'sanctuarium_numerorum',
      difficultyLevel: 1,
      topicTag: 'operazioni e proprietà',
      gradeLevel: 6,
      difficulty,
      curriculumCode: 'IN12-G6-NUM-05',
      questionItalian: `In una piramide numerica, ogni blocco superiore è dato dalla somma dei due mattoni su cui poggia. Se la base ha i blocchi [${b1}, ${b2}, ${b3}], qual è il valore sulla cima?`,
      correctAnswer: String(top),
      distractors,
      explanationStepsItalian: [
        `1. Calcola il mattone intermedio di sinistra: ${b1} + ${b2} = ${m1}.`,
        `2. Calcola il mattone intermedio di destra: ${b2} + ${b3} = ${m2}.`,
        `3. Somma i due mattoni intermedi per la cima: ${m1} + ${m2} = ${top}.`,
      ],
    };
  },
};

export const g6SequenzeFigurative: IGenerator = {
  id: 'g6_sequenze_figurative',
  nameItalian: 'Sequenze Geometriche e Pattern',
  adventureId: 'numeralia',
  placeId: 'bosco_pietre_incise',
  difficultyLevel: 2,
  topicTag: 'numeri naturali',
  gradeLevel: 6,
  category: 'NUMBER_SEQUENCE',
  curriculumCode: 'IN12-G6-REL-03',
  descriptionItalian: 'Individua la regola di accrescimento di una figura geometrica e calcola il termine n.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const step = prng.nextRange(3, 7);
    const start = prng.nextRange(2, 6);
    const terms = [start, start + step, start + 2 * step, start + 3 * step];
    const target = start + 4 * step;

    const distractors = generateNumericDistractors(target, prng, 3) as [string, string, string];

    return {
      id: `puz_seq_fig_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g6_sequenze_figurative',
      adventureId: 'numeralia',
      placeId: 'bosco_pietre_incise',
      difficultyLevel: 2,
      topicTag: 'numeri naturali',
      gradeLevel: 6,
      difficulty,
      category: 'NUMBER_SEQUENCE',
      curriculumCode: 'IN12-G6-REL-03',
      questionItalian: `Un mosaico di piastrelle cresce con la seguente successione: ${terms.join(', ')}, ... Quale sarà il numero di tessere del 5° livello?`,
      correctAnswer: String(target),
      distractors,
      explanationStepsItalian: [
        `1. Calcola la differenza costante tra ogni livello: (${terms[1]} - ${terms[0]}) = +${step}.`,
        `2. Applica la regola al quarto livello: ${terms[3]} + ${step} = ${target}.`,
      ],
      gameData: {
        sequence: terms,
        answer: target,
        terms: [...terms, '?'],
        stepRule: `Aggiungi +${step} tessere ad ogni livello`,
        missingIndex: 4,
      },
    };
  },
};

export const g6QuadratiMagiciFondamenti: IGenerator = {
  id: 'g6_quadrati_magici_fondamenti',
  nameItalian: 'Quadrato Magico di Base',
  adventureId: 'chora',
  placeId: 'santuario_quadrati',
  difficultyLevel: 1,
  topicTag: 'logica aritmetica',
  gradeLevel: 6,
  category: 'MAGIC_SQUARE',
  curriculumCode: 'IN12-G6-LOG-02',
  descriptionItalian: 'Risolvi la cella incognita di un quadrato magico 3×3 con costante magica nota.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const magicSum = 15;
    // Standard Lo Shu base
    const missing = 6;
    const distractors = generateNumericDistractors(missing, prng, 3) as [string, string, string];

    return {
      id: `puz_qm_base_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g6_quadrati_magici_fondamenti',
      adventureId: 'chora',
      placeId: 'santuario_quadrati',
      difficultyLevel: 1,
      topicTag: 'logica aritmetica',
      gradeLevel: 6,
      difficulty,
      category: 'MAGIC_SQUARE',
      curriculumCode: 'IN12-G6-LOG-02',
      questionItalian: `In un quadrato magico 3×3 la somma di ogni riga è ${magicSum}. Se la prima riga contiene i numeri 8, 1 e la tessera misteriosa X, qual è il valore di X?`,
      correctAnswer: String(missing),
      distractors,
      explanationStepsItalian: [
        `1. Somma i numeri noti della riga: 8 + 1 = 9.`,
        `2. Sottrai dalla costante magica: ${magicSum} - 9 = ${missing}.`,
      ],
      gameData: {
        grid: [
          [8, 1, null],
          [3, 5, 7],
          [4, 9, 2],
        ],
        magicSum,
      },
    };
  },
};

// ==========================================
// TERRITORY 11: LA CONTRADA DELLE CINQUE CASE
// ==========================================

export const g7DeduzioneCinqueCase: IGenerator = {
  id: 'g7_deduzione_cinque_case',
  nameItalian: 'L\'Enigma delle Case Colorate',
  adventureId: 'chora',
  placeId: 'santuario_cinque_case',
  difficultyLevel: 2,
  topicTag: 'logica deduttiva',
  gradeLevel: 7,
  category: 'FIVE_HOUSES',
  curriculumCode: 'IN12-G7-LOG-01',
  descriptionItalian: 'Risolvi una relazione deduttiva di vicinato, colori e mestieri basata su indizi logici.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    return {
      id: `puz_5case_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g7_deduzione_cinque_case',
      adventureId: 'chora',
      placeId: 'santuario_cinque_case',
      difficultyLevel: 2,
      topicTag: 'logica deduttiva',
      gradeLevel: 7,
      difficulty,
      category: 'FIVE_HOUSES',
      curriculumCode: 'IN12-G7-LOG-01',
      questionItalian: `In una via di Summaterra ci sono 4 case allineate (Blu, Rossa, Verde, Gialla).
- Nella casa Blu vive il Fabbro con il suo Gufo fedele.
- Nella casa Rossa vive l'Alchimista con la sua Volpe scaltra.
- Il Mercante vive nella casa Gialla e alleva un Falco reale.
- La casa Verde si trova subito a destra della Rossa ed è abitata dal Botanico.
I 4 animali della via sono Gufo, Volpe, Falco e Lince. Quale animale abita nella casa Verde insieme al Botanico?`,
      correctAnswer: 'Lince',
      distractors: ['Gufo', 'Falco', 'Volpe'],
      explanationStepsItalian: [
        `REGOLA DI DEDUZIONE PER ESCLUSIONE: Esaminiamo le associazioni certe tra abitanti, case e animali.`,
        `ANALISI DEGLI ABITANTI: Il Fabbro (casa Blu) possiede il Gufo, l'Alchimista (casa Rossa) la Volpe, e il Mercante (casa Gialla) il Falco.`,
        `CALCOLO DELL'ESCLUSIONE: Dei 4 animali (Gufo, Volpe, Falco, Lince), i primi 3 sono già assegnati alle prime tre case.`,
        `CONCLUSIONE: L'unico animale rimasto per la casa Verde del Botanico è necessariamente la Lince.`,
      ],
      gameData: {
        houses: [
          { number: 1, colorName: 'Blu', colorHex: '#3b82f6', profession: 'Fabbro', pet: 'Gufo' },
          { number: 2, colorName: 'Rossa', colorHex: '#ef4444', profession: 'Alchimista', pet: 'Volpe' },
          { number: 3, colorName: 'Verde', colorHex: '#10b981', profession: 'Botanico', pet: 'Lince', isMysteryPet: true },
          { number: 4, colorName: 'Gialla', colorHex: '#f59e0b', profession: 'Mercante', pet: 'Falco' },
        ],
        clues: [
          'Il Fabbro vive nella casa Blu con il Gufo.',
          'L\'Alchimista vive nella casa Rossa con la Volpe.',
          'Il Mercante vive nella casa Gialla con il Falco.',
          'La casa Verde è subito a destra della Rossa ed è la dimora del Botanico.',
        ],
      },
    };
  },
};

export const g7FiammiferiEquazioni: IGenerator = {
  id: 'g7_fiammiferi_equazioni',
  nameItalian: 'Equazioni con Segmenti & Fiammiferi',
  adventureId: 'chora',
  placeId: 'santuario_fiammiferi',
  difficultyLevel: 2,
  topicTag: 'logica geometrica',
  gradeLevel: 7,
  category: 'MATCHSTICK_PUZZLE',
  curriculumCode: 'IN12-G7-LOG-02',
  descriptionItalian: 'Deduci quanti fiammiferi servono per comporre catene di figure geometriche con lati in comune.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const triangles = prng.nextRange(3, 6);
    // Triangoli adiacenti in catena: 3 per il primo, poi +2 per ciascuno successivo
    const matchesNeeded = 3 + (triangles - 1) * 2;
    const distractors = generateNumericDistractors(matchesNeeded, prng, 3) as [string, string, string];

    return {
      id: `puz_fiamm_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g7_fiammiferi_equazioni',
      adventureId: 'chora',
      placeId: 'santuario_fiammiferi',
      difficultyLevel: 2,
      topicTag: 'logica geometrica',
      gradeLevel: 7,
      difficulty,
      category: 'MATCHSTICK_PUZZLE',
      curriculumCode: 'IN12-G7-LOG-02',
      questionItalian: `Per costruire 1 triangolo servono 3 fiammiferi. Per costruire una fila di ${triangles} triangoli adiacenti (che condividono un lato comune), quanti fiammiferi sono necessari in totale?`,
      correctAnswer: String(matchesNeeded),
      distractors,
      explanationStepsItalian: [
        `REGOLA DEI LATI CONDIVISI: Quando disponiamo figure geometriche a catena, ogni nuova figura condivide uno dei suoi lati con la precedente.`,
        `ANALISI DEL 1° TRIANGOLO: Il primo triangolo è completo e isolato, quindi richiede 3 lati distinti (3 fiammiferi).`,
        `TRIANGOLI SUCCESSIVI: Per ciascuno dei restanti ${triangles - 1} triangoli occorrono solo 2 nuovi fiammiferi (il terzo lato è quello già esistente).`,
        `CALCOLO FORMULA: 3 + (${triangles} - 1) × 2 = 3 + ${(triangles - 1) * 2} = ${matchesNeeded} fiammiferi in totale.`,
      ],
      gameData: {
        trianglesCount: triangles,
        matchesNeeded: matchesNeeded,
        initialEquation: `${triangles} triangoli adiacenti`,
        matchesToMove: 0,
      },
    };
  },
};

export const g7MatriceSimmetrie: IGenerator = {
  id: 'g7_matrice_simmetrie',
  nameItalian: 'Matrici di Figure e Rotazioni',
  adventureId: 'chora',
  placeId: 'santuario_matrici',
  difficultyLevel: 2,
  topicTag: 'simmetria e rotazioni',
  gradeLevel: 7,
  category: 'LOGIC_MATRIX',
  curriculumCode: 'IN12-G7-SPA-04',
  descriptionItalian: 'Deduci l\'angolo di rotazione e la simmetria mancante in una matrice 2×2.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    return {
      id: `puz_matr_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g7_matrice_simmetrie',
      adventureId: 'chora',
      placeId: 'santuario_matrici',
      difficultyLevel: 2,
      topicTag: 'simmetria e rotazioni',
      gradeLevel: 7,
      difficulty,
      category: 'LOGIC_MATRIX',
      curriculumCode: 'IN12-G7-SPA-04',
      questionItalian: `In una matrice logica 2×2, una freccia runica ruota in senso orario: 0°, 90°, 180°. Quale orientamento assumerà nella quarta casella per completare il ciclo?`,
      correctAnswer: '270° (Verso sinistra)',
      distractors: ['360° (Verso l\'alto)', '180° (Verso il basso)', '45° (In diagonale)'],
      explanationStepsItalian: [
        `1. La rotazione applicata è di 90° in senso orario ad ogni passaggio.`,
        `2. Partendo da 180° (verso il basso): 180° + 90° = 270° (verso sinistra).`,
      ],
      gameData: {
        initialLevelIndex: difficulty === 'EASY' ? 0 : difficulty === 'MEDIUM' ? 3 : 8,
        cells: [
          [{ glyph: '▲', rotation: 0 }, { glyph: '▲', rotation: 90 }],
          [{ glyph: '▲', rotation: 180 }, { glyph: '▲', rotation: 270, isTarget: true }],
        ],
        ruleHint: 'Rotazione oraria regolare di 90°',
      },
    };
  },
};

export const g7BilanceRelazioni: IGenerator = {
  id: 'g7_bilance_relazioni',
  nameItalian: 'Bilance Logiche a Due Piatti',
  adventureId: 'chora',
  placeId: 'santuario_bilancia',
  difficultyLevel: 1,
  topicTag: 'equilibri logici',
  gradeLevel: 7,
  category: 'BALANCE_SCALE',
  curriculumCode: 'IN12-G7-REL-04',
  descriptionItalian: 'Deduci il peso incognito sostituendo elementi in equilibrio.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const sphereWeight = prng.nextRange(3, 8);
    const cubeWeight = sphereWeight * 2;
    const total = 2 * cubeWeight + sphereWeight;

    const distractors = generateNumericDistractors(cubeWeight, prng, 3) as [string, string, string];

    return {
      id: `puz_bil_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g7_bilance_relazioni',
      adventureId: 'chora',
      placeId: 'santuario_bilancia',
      difficultyLevel: 1,
      topicTag: 'equilibri logici',
      gradeLevel: 7,
      difficulty,
      category: 'BALANCE_SCALE',
      curriculumCode: 'IN12-G7-REL-04',
      questionItalian: `Su una bilancia in equilibrio, 1 Cubo d'oro pesa esattamente quanto 2 Sfere di bronzo. Se 1 Sfera pesa ${sphereWeight} kg, quanto pesa 1 Cubo?`,
      correctAnswer: `${cubeWeight} kg`,
      distractors: distractors.map((d) => `${d} kg`) as [string, string, string],
      explanationStepsItalian: [
        `1. Relazione di equivalenza: 1 Cubo = 2 Sfere.`,
        `2. Peso di una sfera = ${sphereWeight} kg.`,
        `3. Peso del cubo = 2 × ${sphereWeight} = ${cubeWeight} kg.`,
      ],
      gameData: {
        itemA: { name: 'Cubo', emoji: '📦', weight: cubeWeight },
        itemB: { name: 'Sfera', emoji: '🔮', weight: sphereWeight },
        total1: 2 * sphereWeight,
        total2: total,
      },
    };
  },
};

// ==========================================
// TERRITORY 12: IL LABIRINTO DI SOMMATERRA (BOSS FINALE)
// ==========================================

export const g8LabirintoPorteLogiche: IGenerator = {
  id: 'g8_labirinto_porte_logiche',
  nameItalian: 'Le Porte del Labirinto Logico',
  adventureId: 'chora',
  placeId: 'santuario_labirinto',
  difficultyLevel: 3,
  topicTag: 'logica booleana',
  gradeLevel: 8,
  category: 'LOGIC_MAZE',
  curriculumCode: 'IN12-G8-LOG-01',
  descriptionItalian: 'Determina quale porta attraversare in base alle condizioni booleane E / O / NON.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    return {
      id: `puz_porte_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g8_labirinto_porte_logiche',
      adventureId: 'chora',
      placeId: 'santuario_labirinto',
      difficultyLevel: 3,
      topicTag: 'logica booleana',
      gradeLevel: 8,
      difficulty,
      category: 'LOGIC_MAZE',
      curriculumCode: 'IN12-G8-LOG-01',
      questionItalian: `Un guardiano del labirinto afferma: "La porta d'oro mente sempre, mentre la porta di diamante dice sempre la verità". La porta d'oro dice: "Dietro questa porta c'è il tesoro". Quale porta devi aprire per trovare il tesoro sicuro?`,
      correctAnswer: 'La Porta di Diamante',
      distractors: ['La Porta d\'Oro', 'Nessuna delle due', 'Entrambe contemporaneamente'],
      explanationStepsItalian: [
        `1. Sappiamo che la porta d'oro mente sempre.`,
        `2. Poiché la porta d'oro dice che il tesoro è dietro di sé, questa affermazione è falsa: il tesoro NON è dietro la porta d'oro.`,
        `3. Di conseguenza, il tesoro si trova necessariamente dietro la Porta di Diamante.`,
      ],
      gameData: {
        doors: [
          {
            name: 'Porta d\'Oro',
            gateType: 'NOT',
            status: 'FALSE',
            statement: 'Dietro questa porta si trova il tesoro custodito.',
          },
          {
            name: 'Porta di Diamante',
            gateType: 'VERITÀ',
            status: 'TRUE',
            statement: 'La porta d\'oro mente sempre e dice il falso.',
            leadsToVault: true,
          },
        ],
        ruleSummary: 'La porta d\'oro dice sempre il falso, la porta di diamante dice il vero',
      },
    };
  },
};

export const g8CodiceSegretoColori: IGenerator = {
  id: 'g8_codice_segreto_colori',
  nameItalian: 'Decifrazione del Codice Segreto',
  adventureId: 'chora',
  placeId: 'santuario_codice',
  difficultyLevel: 2,
  topicTag: 'logica combinatoria',
  gradeLevel: 8,
  category: 'SECRET_CODE',
  curriculumCode: 'IN12-G8-LOG-02',
  descriptionItalian: 'Deduci la sequenza corretta incrociando indizi di posizione e correttezza.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const digits = [prng.nextRange(1, 4), prng.nextRange(5, 7), prng.nextRange(8, 9)];
    const code = digits.join('');
    const distractors = [
      `${digits[1]}${digits[0]}${digits[2]}`,
      `${digits[0]}${digits[2]}${digits[1]}`,
      `${digits[2]}${digits[1]}${digits[0]}`,
    ] as [string, string, string];

    const unusedPool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !digits.includes(d));
    const u0 = unusedPool[0];
    const u1 = unusedPool[1];
    const u2 = unusedPool[2];

    return {
      id: `puz_cod_seg_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g8_codice_segreto_colori',
      adventureId: 'chora',
      placeId: 'santuario_codice',
      difficultyLevel: 2,
      topicTag: 'logica combinatoria',
      gradeLevel: 8,
      difficulty,
      category: 'SECRET_CODE',
      curriculumCode: 'IN12-G8-LOG-02',
      questionItalian: `Un forziere runico ha una combinazione di 3 cifre distinte: la prima cifra è ${digits[0]}, la somma delle prime due cifre è ${digits[0] + digits[1]} e l'ultima cifra è ${digits[2]}. Qual è il codice segreto?`,
      correctAnswer: code,
      distractors,
      explanationStepsItalian: [
        `1. Prima cifra: ${digits[0]}.`,
        `2. Seconda cifra: (${digits[0] + digits[1]}) - ${digits[0]} = ${digits[1]}.`,
        `3. Terza cifra: ${digits[2]}.`,
        `4. Codice unito: ${code}.`,
      ],
      gameData: {
        codeLength: 3,
        secretCode: code,
        clues: [
          { guess: `${digits[0]} ${u0} ${u1}`, correctPositions: 1, wrongPositions: 0 },
          { guess: `${u2} ${digits[0]} ${digits[1]}`, correctPositions: 0, wrongPositions: 2 },
          { guess: `${u0} ${u1} ${digits[2]}`, correctPositions: 1, wrongPositions: 0 },
          { guess: `${digits[2]} ${digits[1]} ${u2}`, correctPositions: 1, wrongPositions: 1 },
        ],
        hintRule: `Cifre vincolate: prima = ${digits[0]}, somma prime due = ${digits[0] + digits[1]}, ultima = ${digits[2]}`,
      },
    };
  },
};

export const g8NonogramPixelCartesio: IGenerator = {
  id: 'g8_nonogram_pixel_cartesio',
  nameItalian: 'Il Codice Pixel Nonogram',
  adventureId: 'chora',
  placeId: 'santuario_pixelarium',
  difficultyLevel: 3,
  topicTag: 'logica su griglia',
  gradeLevel: 8,
  category: 'NONOGRAM',
  curriculumCode: 'IN12-G8-DAT-04',
  descriptionItalian: 'Deduci quanti pixel scuri contiene una riga del Nonogram in base agli indizi numerici.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const levelNum = difficulty === 'EASY' ? 1 : difficulty === 'MEDIUM' ? 5 : 10;
    const stageNum = prng.nextRange(1, 8);
    const nonoLevel = buildNonogramCampaignStage(levelNum, stageNum);
    const rowIdx = prng.nextRange(0, nonoLevel.height - 1);
    const rowClues = nonoLevel.rowClues[rowIdx];
    const rowFilled = rowClues.reduce((sum, n) => sum + n, 0);
    const totalFilled = nonoLevel.totalFilled;
    const minSpan = rowFilled + Math.max(0, rowClues.length - 1);
    const maxCells = nonoLevel.width * nonoLevel.height;
    const distractorCandidates = [
      totalFilled - 2,
      totalFilled - 1,
      totalFilled + 1,
      totalFilled + 2,
      totalFilled + 3,
      totalFilled - 3,
    ].filter((n) => n >= 2 && n <= maxCells && n !== totalFilled);
    const distractors = prng
      .sample(distractorCandidates, 3)
      .map((n) => String(n)) as [string, string, string];

    return {
      id: `puz_nono_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g8_nonogram_pixel_cartesio',
      adventureId: 'chora',
      placeId: 'santuario_pixelarium',
      difficultyLevel: 3,
      topicTag: 'logica su griglia',
      gradeLevel: 8,
      difficulty,
      category: 'NONOGRAM',
      curriculumCode: 'IN12-G8-DAT-04',
      questionItalian: `Nel Pixelarium (${nonoLevel.width}×${nonoLevel.height} · ${nonoLevel.nameItalian}), compila la griglia del Nonogram annerendo i pixel e piazzando le crocette in base agli indizi di riga e colonna (es. riga ${rowIdx + 1}: [${rowClues.join(', ')}] su ${nonoLevel.width} caselle).`,
      correctAnswer: `${totalFilled} pixel (${nonoLevel.width}×${nonoLevel.height})`,
      distractors: distractors.map((d) => `${d} pixel (Schema non conforme)`) as [string, string, string],
      explanationStepsItalian: [
        `DIMENSIONE GRIGLIA (${nonoLevel.width}×${nonoLevel.height}): Ogni riga ha larghezza ${nonoLevel.width} e ogni colonna ha altezza ${nonoLevel.height}.`,
        `REGOLA DI INGOMBRO: Per la riga ${rowIdx + 1} con indizio [${rowClues.join(', ')}], servono ${rowFilled} pixel più ${Math.max(0, rowClues.length - 1)} spazi vuoti minimi = ${minSpan} ≤ ${nonoLevel.width} caselle.`,
        `DEDUZIONE LOGICA: Si parte dai blocchi più ampi o dagli incroci forzati, marcando con crocette (X) le caselle certamente vuote.`,
        `CONCLUSIONE: Il mosaico "${nonoLevel.nameItalian}" si completa con esattamente ${totalFilled} pixel scuri su ${nonoLevel.width * nonoLevel.height} caselle.`,
      ],
      gameData: {
        initialLevelIndex: levelNum - 1,
        gridWidth: nonoLevel.width,
        gridHeight: nonoLevel.height,
        targetRowClues: rowClues,
        targetRowLength: nonoLevel.width,
        filledTotal: totalFilled,
        previewName: nonoLevel.nameItalian,
      },
    };
  },
};

export const g8TangramComposizione: IGenerator = {
  id: 'g8_tangram_composizione',
  nameItalian: 'Il Laboratorio dei Tangram',
  adventureId: 'chora',
  placeId: 'santuario_tangram',
  difficultyLevel: 2,
  topicTag: 'equiestensione logica',
  gradeLevel: 8,
  category: 'TANGRAM',
  curriculumCode: 'IN12-G8-SPA-05',
  descriptionItalian: 'Scomposizione ed equiestensione delle figure piane del Tangram classico.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const totalArea = prng.nextRange(32, 64) * 2; // e.g. 64, 96, 128
    const smallTriangleArea = totalArea / 16;
    const distractors = generateNumericDistractors(smallTriangleArea, prng, 3) as [string, string, string];

    return {
      id: `puz_tang_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'g8_tangram_composizione',
      adventureId: 'chora',
      placeId: 'santuario_tangram',
      difficultyLevel: 2,
      topicTag: 'equiestensione logica',
      gradeLevel: 8,
      difficulty,
      category: 'TANGRAM',
      curriculumCode: 'IN12-G8-SPA-05',
      questionItalian: `Un quadrato Tangram tradizionale è composto da 7 pezzi geometrici e ha un'area complessiva di ${totalArea} cm². Sapendo che ciascuno dei due triangoli piccoli occupa esattamente 1/16 dell'area totale, qual è l'area di un triangolo piccolo?`,
      correctAnswer: `${smallTriangleArea} cm²`,
      distractors: distractors.map((d) => `${d} cm²`) as [string, string, string],
      explanationStepsItalian: [
        `REGOLA DELLE FRAZIONI GEOMETRICHE: Il quadrato del Tangram classico è diviso in 7 poligoni di proporzioni fisse rispetto all'area totale: 2 triangoli grandi (1/4 ciascuno), 1 triangolo medio (1/8), 1 quadrato (1/8), 1 parallelogramma (1/8) e 2 triangoli piccoli (1/16 ciascuno).`,
        `RELAZIONE AREA-FRAZIONE: Poiché il triangolo piccolo rappresenta 1/16 dell'area totale, per calcolarne la superficie si divide l'area totale per 16.`,
        `CALCOLO: ${totalArea} cm² ÷ 16 = ${smallTriangleArea} cm².`,
        `CONCLUSIONE: Ciascuno dei due triangoli piccoli ha un'area di esattamente ${smallTriangleArea} cm².`,
      ],
      gameData: {
        figureName: 'Quadrato Tangram Classico',
        piecesCount: 7,
        totalArea,
        smallTriangleArea,
      },
    };
  },
};

export const genMercatoSommaterra: IGenerator = {
  id: 'game_mercato_sommaterra',
  nameItalian: 'Bottega & Mercato di Sommaterra',
  adventureId: 'arithmos',
  placeId: 'molo_bilance',
  difficultyLevel: 3,
  topicTag: 'sconti',
  gradeLevel: 7,
  category: 'MARKET_MATH',
  curriculumCode: 'REL-MKT-01',
  descriptionItalian: 'Risolvi problemi di spesa, percentuali di sconto e resto.',
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
    const prng = new PRNG(seed ?? Date.now());
    const discountPct = prng.choice([10, 20, 25, 50]);
    const stepBase = discountPct === 10 ? 10 : discountPct === 25 ? 4 : discountPct === 20 ? 5 : 2;
    const price1 = prng.nextRange(2, 6) * stepBase;
    const price2 = prng.nextRange(3, 8) * stepBase;
    const subtotal = price1 + price2;
    const discountVal = (subtotal * discountPct) / 100;
    const finalPrice = subtotal - discountVal;
    const distractors = generateNumericDistractors(finalPrice, prng, 3) as [string, string, string];

    return {
      id: `puz_mkt_${prng.initialSeed}_${prng.nextInt32()}`,
      puzzleTypeId: 'game_mercato_sommaterra',
      adventureId: 'arithmos',
      placeId: 'molo_bilance',
      difficultyLevel: 3,
      topicTag: 'sconti',
      gradeLevel: 7,
      difficulty,
      category: 'MARKET_MATH',
      curriculumCode: 'REL-MKT-01',
      questionItalian: `Nella Bottega Reale acquisti un'Ampolla di Mana (${price1} fiorini) e una Pergamena d'Oro (${price2} fiorini). Il mercante applica uno sconto del ${discountPct}% sul totale. Quanto paghi alla cassa?`,
      correctAnswer: `${finalPrice} fiorini`,
      distractors: distractors.map((d) => `${d} fiorini`) as [string, string, string],
      explanationStepsItalian: [
        `1. Calcola il totale lordo: ${price1} + ${price2} = ${subtotal} fiorini.`,
        `2. Calcola l'importo dello sconto: (${subtotal} × ${discountPct}) ÷ 100 = ${discountVal} fiorini.`,
        `3. Sottrai lo sconto: ${subtotal} - ${discountVal} = ${finalPrice} fiorini.`,
      ],
      gameData: {
        items: [
          { name: 'Ampolla di Mana', emoji: '🧪', unitPrice: price1, quantity: 1 },
          { name: 'Pergamena d\'Oro', emoji: '📜', unitPrice: price2, quantity: 1 },
        ],
        discountPercent: discountPct,
        budgetCoins: subtotal + 20,
      },
    };
  },
};

export const territory10Generators: IGenerator[] = [
  g6SudokuMini,
  g6PiramidiNumeriche,
  g6SequenzeFigurative,
  g6QuadratiMagiciFondamenti,
];

export const territory11Generators: IGenerator[] = [
  g7DeduzioneCinqueCase,
  g7FiammiferiEquazioni,
  g7MatriceSimmetrie,
  g7BilanceRelazioni,
];

export const territory12Generators: IGenerator[] = [
  g8LabirintoPorteLogiche,
  g8CodiceSegretoColori,
  g8NonogramPixelCartesio,
  g8TangramComposizione,
];
