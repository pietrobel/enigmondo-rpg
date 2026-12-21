import { CharacterDifficultyHint, PuzzleData } from '../types.ts';
import { areEquivalentFractions, getPlaceHintsByDifficulty } from './curriculumRegistry.ts';

export const MAP_PUZZLES: Record<string, PuzzleData> = {
  puzzle_mappa_numeralia: {
    id: 'puzzle_mappa_numeralia',
    adventureId: 'numeralia',
    placeId: 'sanctuarium_numerorum',
    difficultyLevel: 1,
    topicTag: 'operazioni e proprietà',
    title: 'Enigma della Mappa di Numeralia',
    surfaceKind: 'stone_slab',
    surfaceLabel: 'Lastra incisa sulla meridiana',
    consoleType: 'coordinate_grid',
    interactionConfig: {
      gridMode: 'alphanumeric',
      cols: ['A', 'B', 'C', 'D', 'E', 'F'],
      rows: [1, 2, 3, 4, 5, 6],
      startCell: 'B2',
    },
    prompt:
      'Sulla lastra della meridiana è incisa la griglia di Numeralia (colonne da A a F, righe da 1 a 6). Parti dal cippo segnato in B2. Spostati di 1 + 2 colonne verso destra e scendi di 12 ÷ 4 righe verso il basso. Clicca la casella finale direttamente sulla griglia.',
    hint:
      'Prima calcola le due operazioni: 1 + 2 = 3 colonne a destra di B (cioè C, D, E), e 12 ÷ 4 = 3 righe sotto la riga 2.',
    diagramKind: 'numeralia_grid',
    keypadMode: 'alphanumeric_grid',
    acceptedAnswers: ['E5'],
    rewardItemId: 'mappa_numeralia',
    successFeedback:
      'Esatto! La lastra scatta su E5 e rivela la Mappa di Numeralia, ora aggiunta al tuo inventario!',
  },
  puzzle_mappa_arithmos: {
    id: 'puzzle_mappa_arithmos',
    adventureId: 'arithmos',
    placeId: 'agora_rapporti',
    difficultyLevel: 1,
    topicTag: 'proporzioni',
    title: 'Enigma della Mappa di Arithmos',
    surfaceKind: 'parchment',
    surfaceLabel: 'Pergamena sul piedistallo',
    consoleType: 'measure_ruler',
    interactionConfig: {
      min: 0,
      max: 500,
      step: 10,
      unit: 'passi',
      shapeLabel: 'Scala: 4 cm = 120 passi · Viale = 14 cm',
    },
    prompt:
      'La carta frammentata sul piedistallo mostra una scala di proporzione: 4 cm sulla pergamena corrispondono a 120 passi reali nella piazza. Quanti passi reali corrispondono a un viale lungo 14 cm sulla pergamena?',
    hint:
      'Trova prima quanti passi corrispondono a 1 cm (120 ÷ 4 = 30), poi moltiplica il risultato per 14.',
    diagramKind: 'arithmos_scale',
    keypadMode: 'numeric',
    acceptedAnswers: ['420'],
    rewardItemId: 'mappa_arithmos',
    successFeedback:
      'Proporzione perfetta! Il leggio si apre e ottieni la Mappa di Arithmos nel tuo inventario!',
  },
  puzzle_mappa_enigmora: {
    id: 'puzzle_mappa_enigmora',
    adventureId: 'enigmora',
    placeId: 'osservatorio_trama',
    difficultyLevel: 1,
    topicTag: 'piano cartesiano',
    title: 'Enigma della Mappa di Enigmora',
    surfaceKind: 'stone_slab',
    surfaceLabel: 'Lastra stellare incisa',
    consoleType: 'coordinate_grid',
    interactionConfig: {
      gridMode: 'cartesian',
      cartesianRange: 7,
    },
    prompt:
      'Sul piano cartesiano è tracciata la retta y = 2x + 1 che unisce i punti A(1; 3) e B(3; 7). Clicca il punto medio M tra A e B direttamente sul tavolo cartesiano.',
    hint:
      'La coordinata x del punto medio è (1 + 3) ÷ 2; la coordinata y è (3 + 7) ÷ 2.',
    diagramKind: 'enigmora_cartesian',
    keypadMode: 'coordinate',
    acceptedAnswers: ['2;5', '(2;5)'],
    rewardItemId: 'mappa_enigmora',
    successFeedback:
      'Coordinate esatte! Il piedistallo libera la Mappa di Enigmora, ora disponibile nel tuo inventario!',
  },
  puzzle_numeralia_espressione: {
    id: 'puzzle_numeralia_espressione',
    adventureId: 'numeralia',
    placeId: 'ponte_multipli',
    difficultyLevel: 2,
    topicTag: 'operazioni e proprietà',
    title: 'L’Abaco del Ponte',
    surfaceKind: 'chess_table',
    surfaceLabel: 'Tavolo dell’abaco inciso',
    consoleType: 'analog_dial',
    prompt:
      'Sulla pietra del ponte è scolpita un’espressione con parentesi e precedenze: 3 × (14 − 6) + 28 ÷ 4. Calcola il risultato e scrivilo sul tastierino.',
    hint:
      'Esegui prima l’operazione dentro la parentesi (14 − 6), poi la moltiplicazione e la divisione, infine somma i due risultati.',
    diagramKind: 'numeralia_expression',
    keypadMode: 'numeric',
    acceptedAnswers: ['31'],
    rewardItemId: 'gettone_abaco',
    successFeedback:
      'Calcolo perfetto: 31! L’abaco ruota e rilascia il Gettone dell’Abaco nel tuo inventario.',
    unlocksFlag: 'numeralia_abaco_risolto',
    clueSummary: 'Ponte dei Multipli (Numeralia): hai risolto l’Abaco di Pietra ottenendo 31.',
  },
  puzzle_numeralia_frazioni: {
    id: 'puzzle_numeralia_frazioni',
    adventureId: 'numeralia',
    placeId: 'ponte_multipli',
    difficultyLevel: 2,
    topicTag: 'frazioni di base',
    title: 'La Lapide delle Frazioni',
    surfaceKind: 'stone_slab',
    surfaceLabel: 'Pietra circolare incisa',
    consoleType: 'fraction_pie',
    interactionConfig: { totalSlices: 6 },
    prompt:
      'Due canaletti alimentano la fontana del ponte: il primo riempie 1/3 della vasca e il secondo riempie 1/6. Seleziona sulla pietra circolare le fette che rappresentano la frazione complessiva della vasca riempita.',
    hint:
      'Porta entrambe le frazioni allo stesso denominatore 6 (1/3 = 2/6), somma i numeratori e poi semplifica il risultato.',
    diagramKind: 'numeralia_fractions',
    keypadMode: 'numeric',
    acceptedAnswers: ['1/2'],
    rewardItemId: 'chiave_volta_numeralia',
    successFeedback:
      'Esatto, 1/2! La lapide si schiude e consegna la Chiave della Volta nel tuo inventario!',
  },
  puzzle_arithmos_percentuali: {
    id: 'puzzle_arithmos_percentuali',
    adventureId: 'arithmos',
    placeId: 'terrazza_pitagora',
    difficultyLevel: 2,
    topicTag: 'percentuali',
    title: 'La Colonna delle Percentuali',
    surfaceKind: 'parchment',
    surfaceLabel: 'Tabella del cantiere',
    consoleType: 'data_table',
    interactionConfig: {
      tableMode: 'abacus',
      tableHeaders: ['Centinaia', 'Decine', 'Unità'],
    },
    prompt:
      'Il cantiere della terrazza richiede 240 blocchi di marmo chiaro. La chiatta dal porto ne ha già scaricati il 35%. Quanti blocchi mancano ancora per completare la consegna?',
    hint:
      'Calcola il 35% di 240 (10% = 24, quindi 30% = 72 e 5% = 12, totale 84 scaricati) e sottrai 84 da 240; oppure calcola direttamente il 65% di 240.',
    diagramKind: 'arithmos_percent',
    keypadMode: 'numeric',
    acceptedAnswers: ['156'],
    rewardItemId: 'emblema_proporzioni',
    successFeedback:
      'Calcolo esatto: mancano 156 blocchi! La colonna libera l’Emblema delle Proporzioni nel tuo inventario.',
    unlocksFlag: 'arithmos_percentuali_risolto',
    clueSummary:
      'Terrazza di Pitagora (Arithmos): hai completato la Colonna delle Percentuali trovando 156 blocchi mancanti.',
  },
  puzzle_arithmos_pitagora: {
    id: 'puzzle_arithmos_pitagora',
    adventureId: 'arithmos',
    placeId: 'terrazza_pitagora',
    difficultyLevel: 3,
    topicTag: 'Pitagora',
    title: 'La Tavola di Pitagora',
    surfaceKind: 'chalkboard',
    surfaceLabel: 'Squadra e righello di Pitagora',
    consoleType: 'measure_ruler',
    interactionConfig: {
      min: 0,
      max: 25,
      step: 1,
      unit: 'm',
      shapeLabel: 'Triangolo rettangolo: cateti 9 m e 12 m',
    },
    prompt:
      'Per tendere una fune diagonale tra due pilastri della terrazza, i costruttori formano un triangolo rettangolo con i cateti lunghi 9 metri e 12 metri. Quanti metri è lunga l’ipotenusa?',
    hint:
      'Applica il Teorema di Pitagora: somma i quadrati dei due cateti (9² + 12² = 81 + 144 = 225) e calcola la radice quadrata di 225.',
    diagramKind: 'arithmos_pythagoras',
    keypadMode: 'numeric',
    acceptedAnswers: ['15'],
    rewardItemId: 'chiave_equilibrio_arithmos',
    successFeedback:
      'Perfetto, 15 metri! La tavola si apre e ti consegna la Chiave dell’Equilibrio nel tuo inventario!',
  },
  puzzle_enigmora_equazione: {
    id: 'puzzle_enigmora_equazione',
    adventureId: 'enigmora',
    placeId: 'faro_coordinate',
    difficultyLevel: 2,
    topicTag: 'equazioni di primo grado',
    title: 'Il Quadrante delle Equazioni',
    surfaceKind: 'combination_door',
    surfaceLabel: 'Bilancia delle equazioni',
    consoleType: 'balance_scale',
    interactionConfig: {
      balanceVariableLabel: 'x',
      balanceLeftCoeff: 3,
      balanceLeftConstant: -7,
      balanceRightCoeff: 2,
      balanceRightValue: 5,
      min: 0,
      max: 30,
      weights: [1, 2, 5, 10],
    },
    prompt:
      'Sulla bilancia del faro è incisa l’equazione 3x − 7 = 2x + 5. Aggiungi o rimuovi pesi per trovare il valore di x che mette i piatti in equilibrio.',
    hint:
      'Porta i termini con la x a sinistra e i numeri a destra cambiando segno: 3x − 2x = 5 + 7.',
    diagramKind: 'enigmora_equation',
    keypadMode: 'numeric',
    acceptedAnswers: ['12'],
    rewardItemId: 'prisma_astrale',
    successFeedback:
      'Esatto, x = 12! Il quadrante rilascia il Prisma Astrale nel tuo inventario.',
    unlocksFlag: 'enigmora_equazione_risolta',
    clueSummary:
      'Faro delle Coordinate (Enigmora): hai risolto il Quadrante delle Equazioni trovando x = 12.',
  },
  puzzle_enigmora_volume: {
    id: 'puzzle_enigmora_volume',
    adventureId: 'enigmora',
    placeId: 'faro_coordinate',
    difficultyLevel: 3,
    topicTag: 'poliedri',
    title: 'L’Altare dei Volumi',
    surfaceKind: 'stone_slab',
    surfaceLabel: 'Lastra di pietra e cristallo',
    consoleType: 'analog_dial',
    prompt:
      'Per bilanciare la lanterna del faro serve un blocco di cristallo a forma di parallelepipedo rettangolo lungo 6 cm, largo 4 cm e alto 5 cm. Qual è il suo volume in centimetri cubi?',
    hint:
      'Il volume di un parallelepipedo rettangolo si ottiene moltiplicando le tre dimensioni tra loro: lunghezza × larghezza × altezza.',
    diagramKind: 'enigmora_volume',
    keypadMode: 'numeric',
    acceptedAnswers: ['120'],
    rewardItemId: 'chiave_stelle_enigmora',
    successFeedback:
      'Volume perfetto: 120 cm³! L’altare libera la Chiave delle Stelle nel tuo inventario!',
  },
};

export function getPuzzleById(puzzleId: string): PuzzleData | undefined {
  return MAP_PUZZLES[puzzleId];
}

export function normalizePuzzleAnswer(raw: string): string {
  return raw.trim().replace(/\s+/g, '').toUpperCase();
}

export function isPuzzleAnswerCorrect(puzzle: PuzzleData, userInput: string): boolean {
  const normalized = normalizePuzzleAnswer(userInput);
  if (!normalized) return false;
  return puzzle.acceptedAnswers.some((ans) => {
    const cleanAns = normalizePuzzleAnswer(ans);
    return cleanAns === normalized || areEquivalentFractions(normalized, cleanAns);
  });
}

export function getPuzzleHintsByDifficulty(
  puzzle: PuzzleData
): Record<1 | 2 | 3, CharacterDifficultyHint> {
  const placeHints = puzzle.placeId
    ? getPlaceHintsByDifficulty(puzzle.placeId)
    : getPlaceHintsByDifficulty('sanctuarium_numerorum');
  return {
    1: {
      ...placeHints[1],
      tier: 'spinta',
      tierLabel: 'Spinta',
    },
    2: {
      ...placeHints[2],
      tier: 'indizio',
      tierLabel: 'Indizio',
      text: puzzle.hint || placeHints[2].text,
    },
    3: {
      ...placeHints[3],
      tier: 'soluzione_guidata',
      tierLabel: 'Soluzione guidata',
      text: `${placeHints[3].text} (Suggerimento del meccanismo: ${puzzle.hint})`,
    },
  };
}
