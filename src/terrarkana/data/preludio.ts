import { areEquivalentFractions } from './curriculumRegistry.ts';
import {
  CharacterDifficultyHint,
  ObjectConsoleConfig,
  ObjectConsoleType,
  TerrarkanaSaveData,
} from '../types.ts';

export const PRELUDIO_COMPLETED_FLAG = 'preludio_completato';
export const PRELUDIO_SKIPPED_FLAG = 'preludio_test_superato';

export const PRELUDIO_DIARY_FRAGMENT =
  'Diario del Preludio — Porto e Scogliera: Sul pontile di partenza Nira e Timo hanno tarato la Bussola delle Maree Antiche, a bordo della barca hanno recuperato la Chiave di Ferro Antica e sulla lanterna della scogliera hanno acceso la pietra a cinque spicchi (3/5) per ottenere il Cristallo della Trama.';

export interface PreludioStageData {
  id: 'pontile' | 'barca' | 'lanterna' | 'sigillo_cristallo';
  locationLabel: string;
  title: string;
  narrativeSpeaker: string;
  narrativePortrait: string;
  narrativeText: string;
  rewardItemId: string;
  rewardItemName: string;
  rewardLine: string;
  consoleType: ObjectConsoleType;
  consoleConfig: ObjectConsoleConfig;
  exercisePrompt: string;
  hintText: string;
  hints: Record<1 | 2 | 3, CharacterDifficultyHint>;
  expectedAnswer: string;
  backdropClass: string;
}

export const PRELUDIO_STAGES: PreludioStageData[] = [
  {
    id: 'pontile',
    locationLabel: 'Pontile di Partenza',
    title: 'La Lastra delle Maree',
    narrativeSpeaker: 'Nira',
    narrativePortrait: 'assets/sprites/nira_ritratto.png',
    narrativeText:
      'All’alba Nira e Timo raggiungono il vecchio pontile di legno affacciato sul mare. Sotto una gomena arrotolata trovano la Bussola delle Maree Antiche: per sbloccarla bisogna segnare il livello più alto fra le tre maree incise sulla lastra del pontile.',
    rewardItemId: 'chiave_marea_chora',
    rewardItemName: 'Bussola delle Maree Antiche',
    rewardLine:
      'Nira: «L’ago ha tremato subito! Questa bussola ci porterà fino alla barca ormeggiata.»',
    consoleType: 'number_line',
    consoleConfig: {
      min: 1,
      max: 4,
      step: 0.1,
      unit: 'm',
    },
    exercisePrompt:
      'Sulla lastra del pontile sono segnate tre altezze di marea: 1,9 m · 2,6 m · 2,3 m. Posiziona il segnalino sulla colonna graduata in corrispondenza del valore maggiore.',
    hintText:
      'Confronta prima la parte intera prima della virgola, poi i decimi dopo la virgola per individuare il valore più alto.',
    hints: {
      1: {
        characterId: 'nira',
        characterName: 'Nira',
        tier: 'spinta',
        tierLabel: 'Spinta',
        text: 'Quale numero dovremmo confrontare per primo: la parte prima della virgola oppure quella dopo?',
      },
      2: {
        characterId: 'nira',
        characterName: 'Nira',
        tier: 'indizio',
        tierLabel: 'Indizio',
        text: 'Escludi subito il valore con parte intera più bassa, poi confronta i decimi dei due numeri rimasti.',
      },
      3: {
        characterId: 'nira',
        characterName: 'Nira',
        tier: 'soluzione_guidata',
        tierLabel: 'Soluzione guidata',
        text: 'Passo 1: 1,9 ha parte intera 1, mentre 2,6 e 2,3 hanno parte intera 2. Passo 2: confronta i decimi 6 e 3. Segna tu sulla colonna il maggiore dei due.',
      },
    },
    expectedAnswer: '2,6',
    backdropClass: 'from-sky-950 via-cyan-950 to-slate-950',
  },
  {
    id: 'barca',
    locationLabel: 'Barca Ormeggiata',
    title: 'Il Telaio della Vela',
    narrativeSpeaker: 'Timo',
    narrativePortrait: 'assets/sprites/timo_ritratto.png',
    narrativeText:
      'Seguendo l’ago della bussola, i due amici salgono sulla barca ormeggiata accanto al pontile. Sul fondo della stiva luccica la Chiave di Ferro Antica, legata al telaio rettangolare della vela. Prima di sciogliere il nodo, occorre misurare il perimetro del telaio.',
    rewardItemId: 'chiave_ferro_bosco',
    rewardItemName: 'Chiave di Ferro Antica',
    rewardLine:
      'Timo: «Presa! È fredda e pesante, ma la porteremo dritta alla torre della lanterna.»',
    consoleType: 'measure_ruler',
    consoleConfig: {
      min: 0,
      max: 40,
      step: 1,
      unit: 'm',
      shapeLabel: 'Telaio rettangolare: base 7 m · altezza 5 m',
    },
    exercisePrompt:
      'Il telaio rettangolare della vela è lungo 7 m e alto 5 m. Scorri il righello d’ottone fino a segnare il perimetro totale del telaio in metri.',
    hintText:
      'In un rettangolo i lati opposti sono uguali: somma base e altezza e moltiplica per due.',
    hints: {
      1: {
        characterId: 'timo',
        characterName: 'Timo',
        tier: 'spinta',
        tierLabel: 'Spinta',
        text: 'Ehi, un rettangolo ha solo due lati oppure quattro lati a due a due uguali?',
      },
      2: {
        characterId: 'timo',
        characterName: 'Timo',
        tier: 'indizio',
        tierLabel: 'Indizio',
        text: 'Somma la base con l’altezza e poi raddoppia il risultato per fare tutto il giro del telaio.',
      },
      3: {
        characterId: 'timo',
        characterName: 'Timo',
        tier: 'soluzione_guidata',
        tierLabel: 'Soluzione guidata',
        text: 'Passo 1: 7 + 5 = 12 m (metà del giro). Passo 2: moltiplica 12 per 2 e porta tu il righello sul numero giusto!',
      },
    },
    expectedAnswer: '24',
    backdropClass: 'from-teal-950 via-slate-900 to-amber-950/60',
  },
  {
    id: 'lanterna',
    locationLabel: 'Lanterna sulla Scogliera',
    title: 'Il Registro delle Lanterne',
    narrativeSpeaker: 'Nira',
    narrativePortrait: 'assets/sprites/nira_ritratto.png',
    narrativeText:
      'Risalendo il sentiero sulla scogliera, Nira e Timo raggiungono la torre della lanterna che guida le barche del porto. Per riaccendere il fuoco occorre completare il registro del custode nella tabella a colonne.',
    rewardItemId: 'sigillo_molo_numeralia',
    rewardItemName: 'Amuleto del Porto',
    rewardLine:
      'Nira: «Il registro torna alla perfezione! Ora possiamo accendere la pietra sulla cima.»',
    consoleType: 'data_table',
    consoleConfig: {
      tableMode: 'columns',
      tableHeaders: ['Centinaia', 'Decine', 'Unità'],
    },
    exercisePrompt:
      'Nel magazzino della lanterna arrivano 3 casse da 48 fiale d’olio ciascuna. Durante la tempesta ne vengono usate 18. Quante fiale restano? Compila le colonne della tabella.',
    hintText:
      'Prima trova il totale delle fiale nelle 3 casse, poi sottrai le fiale già usate durante la tempesta.',
    hints: {
      1: {
        characterId: 'nira',
        characterName: 'Nira',
        tier: 'spinta',
        tierLabel: 'Spinta',
        text: 'Prima di sottrarre le fiale usate, sai già quante fiale sono arrivate in tutto nelle 3 casse?',
      },
      2: {
        characterId: 'nira',
        characterName: 'Nira',
        tier: 'indizio',
        tierLabel: 'Indizio',
        text: 'Moltiplica il numero delle casse per le fiale in ogni cassa, poi togli le fiale consumate.',
      },
      3: {
        characterId: 'nira',
        characterName: 'Nira',
        tier: 'soluzione_guidata',
        tierLabel: 'Soluzione guidata',
        text: 'Passo 1: 3 × 48 = 144 fiale iniziali. Passo 2: prepara 144 − 18. Completa tu la sottrazione e scrivi le cifre in tabella.',
      },
    },
    expectedAnswer: '126',
    backdropClass: 'from-indigo-950 via-slate-900 to-amber-950/75',
  },
  {
    id: 'sigillo_cristallo',
    locationLabel: 'Cima della Scogliera',
    title: 'La Pietra dei Cinque Spicchi',
    narrativeSpeaker: 'Timo',
    narrativePortrait: 'assets/sprites/timo_ritratto.png',
    narrativeText:
      'Al centro della lanterna riposa una pietra circolare divisa in cinque parti uguali. È l’ultimo sigillo del Preludio: solo illuminandone tre quinti il Cristallo della Trama si risveglierà nelle mani di Nira e Timo!',
    rewardItemId: 'cristallo_trama_numeralia',
    rewardItemName: 'Cristallo della Trama',
    rewardLine:
      'Timo: «Guarda come brilla! Nira, adesso il Cristallo della Trama è pronto per Numeralia.»',
    consoleType: 'fraction_pie',
    consoleConfig: {
      totalSlices: 5,
    },
    exercisePrompt:
      'Seleziona direttamente sulla pietra circolare divisa in 5 fette uguali la parte corrispondente a 3/5.',
    hintText:
      'Il numero in basso indica quante fette compongono l’intera pietra, quello in alto quante fette vanno accese.',
    hints: {
      1: {
        characterId: 'timo',
        characterName: 'Timo',
        tier: 'spinta',
        tierLabel: 'Spinta',
        text: 'Guarda le fette della pietra: sono già divise tutte uguali, quante devi accenderne?',
      },
      2: {
        characterId: 'timo',
        characterName: 'Timo',
        tier: 'indizio',
        tierLabel: 'Indizio',
        text: 'Il numero sotto indica le 5 parti totali già pronte; il numero sopra ti dice quante selezionarne.',
      },
      3: {
        characterId: 'timo',
        characterName: 'Timo',
        tier: 'soluzione_guidata',
        tierLabel: 'Soluzione guidata',
        text: 'Accendi la prima fetta, poi la seconda, poi un’altra ancora finché in cima leggi il numero giusto sul totale di 5. Tocca tu l’ultima fetta!',
      },
    },
    expectedAnswer: '3/5',
    backdropClass: 'from-amber-950/80 via-indigo-950 to-slate-950',
  },
];

export interface PreludioEntryQuestion {
  id: string;
  label: string;
  prompt: string;
  expectedAnswer: string;
  kind: 'number_line' | 'measure_ruler' | 'fraction_pie';
  consoleConfig: ObjectConsoleConfig;
  placeholder: string;
}

export const PRELUDIO_ENTRY_TEST: PreludioEntryQuestion[] = [
  {
    id: 'test_decimale',
    label: 'Domanda 1 · Decimali sulla colonna graduata',
    prompt: 'Posiziona il segnalino sul numero maggiore tra 1,8 · 2,4 · 2,1.',
    expectedAnswer: '2,4',
    kind: 'number_line',
    consoleConfig: { min: 1, max: 3, step: 0.1, unit: 'm' },
    placeholder: '2,4',
  },
  {
    id: 'test_perimetro',
    label: 'Domanda 2 · Perimetro con il righello',
    prompt: 'Scorri il righello per segnare il perimetro (in metri) di un rettangolo lungo 6 m e alto 4 m.',
    expectedAnswer: '20',
    kind: 'measure_ruler',
    consoleConfig: {
      min: 0,
      max: 30,
      step: 1,
      unit: 'm',
      shapeLabel: 'Rettangolo: base 6 m · altezza 4 m',
    },
    placeholder: '20',
  },
  {
    id: 'test_frazione',
    label: 'Domanda 3 · Pietra circolare',
    prompt: 'Seleziona 3/5 sulla pietra circolare divisa in 5 fette uguali.',
    expectedAnswer: '3/5',
    kind: 'fraction_pie',
    consoleConfig: { totalSlices: 5 },
    placeholder: '3/5',
  },
];

export function checkPreludioAnswer(expected: string, actual: string): boolean {
  const cleanActual = actual.trim().replace(/\s+/g, '').replace('.', ',');
  const cleanExpected = expected.trim().replace(/\s+/g, '').replace('.', ',');
  if (!cleanActual) return false;
  if (cleanActual === cleanExpected) return true;
  if (areEquivalentFractions(cleanActual, cleanExpected)) return true;
  const numA = Number(cleanActual.replace(',', '.'));
  const numE = Number(cleanExpected.replace(',', '.'));
  if (Number.isFinite(numA) && Number.isFinite(numE)) {
    return Math.abs(numA - numE) < 1e-6;
  }
  return false;
}

export function applyPreludioCompletion(
  save: TerrarkanaSaveData,
  skippedByTest: boolean
): TerrarkanaSaveData {
  const nextFlags = {
    ...save.storyFlags,
    [PRELUDIO_COMPLETED_FLAG]: true,
    ...(skippedByTest ? { [PRELUDIO_SKIPPED_FLAG]: true } : {}),
  };

  const nextFragments = save.storyFragments.includes(PRELUDIO_DIARY_FRAGMENT)
    ? save.storyFragments
    : [...save.storyFragments, PRELUDIO_DIARY_FRAGMENT];

  const preludioItems = ['chiave_marea_chora', 'chiave_ferro_bosco', 'cristallo_trama_numeralia'];
  const nextInventory = Array.from(new Set([...save.inventoryItems, ...preludioItems]));

  return {
    ...save,
    storyFlags: nextFlags,
    storyFragments: nextFragments,
    inventoryItems: nextInventory,
  };
}
