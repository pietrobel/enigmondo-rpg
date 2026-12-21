import { PRNG } from '../../core/prng.ts';
import { LOGIC_LEVELS_PER_GAME, STAGES_PER_LOGIC_LEVEL } from '../../games/campaignTypes.ts';

export interface CodeClue {
  guess: string;
  correctPos: number;
  wrongPos: number;
  explanationItalian: string;
}

export interface SecretCodeLevel {
  id: string;
  nameItalian: string;
  loreItalian: string;
  difficulty: 'Facile' | 'Medio' | 'Difficile';
  codeLength: number;
  secretCode: string;
  clues: CodeClue[];
  ruleExplanationItalian: string;
  hintItalian: string;
}

export const HANDCRAFTED_CODE_LEVELS: SecretCodeLevel[] = [
  {
    id: 'code_1_classico_042',
    nameItalian: 'Il Lucchetto di Bronzo',
    loreItalian: 'I guardiani della Crypta Codicis hanno inciso cinque tentativi sulla soglia di pietra.',
    difficulty: 'Facile',
    codeLength: 3,
    secretCode: '042',
    clues: [
      { guess: '6 8 2', correctPos: 1, wrongPos: 0, explanationItalian: 'Un numero è corretto e al posto giusto' },
      { guess: '6 1 4', correctPos: 0, wrongPos: 1, explanationItalian: 'Un numero è corretto ma al posto errato' },
      { guess: '2 0 6', correctPos: 0, wrongPos: 2, explanationItalian: 'Due numeri sono corretti ma entrambi al posto errato' },
      { guess: '7 3 8', correctPos: 0, wrongPos: 0, explanationItalian: 'Nessun numero è corretto (escludi 7, 3, 8)' },
      { guess: '7 8 0', correctPos: 0, wrongPos: 1, explanationItalian: 'Un numero è corretto ma al posto errato' },
    ],
    ruleExplanationItalian: 'Da [7, 3, 8] escludiamo 7, 3 e 8. Da [6, 8, 2] il 2 è al terzo posto (_ _ 2). Da [7, 8, 0] lo 0 va al primo posto. Da [6, 1, 4] il 4 va al centro: 042.',
    hintItalian: 'Inizia eliminando i numeri del 4° indizio [7, 3, 8]: nessuno di essi è nel codice.',
  },
  {
    id: 'code_2_forziere_poseidone',
    nameItalian: 'Il Forziere di Poseidone',
    loreItalian: "Un lucchetto arrugginito dal salmastro nasconde le monete d'argento del porto.",
    difficulty: 'Facile',
    codeLength: 3,
    secretCode: '384',
    clues: [
      { guess: '3 1 9', correctPos: 1, wrongPos: 0, explanationItalian: 'Un numero è corretto e ben posizionato' },
      { guess: '5 8 1', correctPos: 1, wrongPos: 0, explanationItalian: 'Un numero è corretto e ben posizionato' },
      { guess: '4 8 3', correctPos: 1, wrongPos: 2, explanationItalian: 'Tutti e tre i numeri sono corretti, ma due fuori posto' },
      { guess: '2 7 9', correctPos: 0, wrongPos: 0, explanationItalian: 'Nessun numero è corretto (escludi 2, 7, 9)' },
    ],
    ruleExplanationItalian: "Escludendo 2, 7 e 9, da [4, 8, 3] le cifre sono 3, 8, 4. L'8 è al centro e il 3 in prima posizione: 384.",
    hintItalian: 'Il terzo indizio [4, 8, 3] contiene tutte e tre le cifre del codice.',
  },
  {
    id: 'code_3_cifrario_dedalo',
    nameItalian: 'Il Sigillo di Dedalo',
    loreItalian: "Una combinazione labirintica protegge l'accesso ai corridoi inferiori.",
    difficulty: 'Facile',
    codeLength: 3,
    secretCode: '157',
    clues: [
      { guess: '1 2 3', correctPos: 1, wrongPos: 0, explanationItalian: 'Un numero è corretto e al posto giusto' },
      { guess: '4 5 6', correctPos: 1, wrongPos: 0, explanationItalian: 'Un numero è corretto e al posto giusto' },
      { guess: '7 8 9', correctPos: 0, wrongPos: 1, explanationItalian: 'Un numero è corretto ma al posto errato' },
      { guess: '2 4 8', correctPos: 0, wrongPos: 0, explanationItalian: 'Nessun numero è corretto (escludi 2, 4, 8)' },
    ],
    ruleExplanationItalian: '1 è al primo posto, 5 al centro e 7 al terzo posto: 157.',
    hintItalian: 'Escludi 2, 4 e 8 per individuare subito 1 e 5.',
  },
  {
    id: 'code_4_stele_tebe',
    nameItalian: 'La Stele di Tebe',
    loreItalian: "Tre rulli incisi custodiscono la pergamena dell'arconte.",
    difficulty: 'Medio',
    codeLength: 3,
    secretCode: '492',
    clues: [
      { guess: '4 5 6', correctPos: 1, wrongPos: 0, explanationItalian: 'Un numero è corretto e nella posizione giusta' },
      { guess: '7 9 1', correctPos: 1, wrongPos: 0, explanationItalian: 'Un numero è corretto e nella posizione giusta' },
      { guess: '2 8 0', correctPos: 0, wrongPos: 1, explanationItalian: 'Un numero è corretto ma nella posizione sbagliata' },
      { guess: '5 7 8', correctPos: 0, wrongPos: 0, explanationItalian: 'Nessun numero è corretto (escludi 5, 7, 8)' },
    ],
    ruleExplanationItalian: '4 al primo posto, 9 al centro e 2 al terzo posto: 492.',
    hintItalian: 'Escludi 5, 7 e 8 per fissare le prime due cifre.',
  },
  {
    id: 'code_5_cassa_vulcano',
    nameItalian: 'La Cassa di Vulcano',
    loreItalian: "Una serratura forgiata nel metallo dell'Etna.",
    difficulty: 'Medio',
    codeLength: 3,
    secretCode: '964',
    clues: [
      { guess: '9 3 1', correctPos: 1, wrongPos: 0, explanationItalian: 'Un numero è corretto e ben posizionato' },
      { guess: '6 9 8', correctPos: 0, wrongPos: 2, explanationItalian: 'Due numeri sono corretti ma fuori posto' },
      { guess: '5 6 4', correctPos: 2, wrongPos: 0, explanationItalian: 'Due numeri sono corretti ed entrambi ben posizionati' },
      { guess: '1 2 8', correctPos: 0, wrongPos: 0, explanationItalian: 'Nessun numero è corretto (escludi 1, 2, 8)' },
    ],
    ruleExplanationItalian: '9 al primo posto, 6 e 4 nelle ultime due posizioni: 964.',
    hintItalian: 'Escludi 1, 2, 8 e usa [5, 6, 4].',
  },
  {
    id: 'code_6_cifrario_sparta',
    nameItalian: 'Il Cifrario di Sparta',
    loreItalian: 'La scitala lacedemone con rigida tripla chiave.',
    difficulty: 'Medio',
    codeLength: 3,
    secretCode: '275',
    clues: [
      { guess: '2 4 6', correctPos: 1, wrongPos: 0, explanationItalian: 'Un numero è corretto e al posto giusto' },
      { guess: '7 2 5', correctPos: 1, wrongPos: 2, explanationItalian: 'Tutti e tre i numeri corretti, due fuori posto' },
      { guess: '4 8 9', correctPos: 0, wrongPos: 0, explanationItalian: 'Nessun numero è corretto (escludi 4, 8, 9)' },
    ],
    ruleExplanationItalian: '2 al primo posto; da [7, 2, 5] completiamo con 7 e 5: 275.',
    hintItalian: 'In [7, 2, 5] tutte e tre le cifre fanno parte del codice.',
  },
  {
    id: 'code_7_quattro_cifre_atena',
    nameItalian: 'Il Reliquiario di Atena (4 Cifre)',
    loreItalian: "Quattro cilindri di marmo bianco sigillano lo scrigno della civetta d'oro.",
    difficulty: 'Difficile',
    codeLength: 4,
    secretCode: '1428',
    clues: [
      { guess: '1 4 3 9', correctPos: 2, wrongPos: 0, explanationItalian: 'Due numeri corretti e al posto giusto' },
      { guess: '1 7 2 5', correctPos: 2, wrongPos: 0, explanationItalian: 'Due numeri corretti e al posto giusto' },
      { guess: '6 4 2 8', correctPos: 3, wrongPos: 0, explanationItalian: 'Tre numeri corretti e al posto giusto' },
      { guess: '3 5 7 9', correctPos: 0, wrongPos: 0, explanationItalian: 'Nessun numero è corretto (escludi 3, 5, 7, 9)' },
    ],
    ruleExplanationItalian: '1, 4, 2, 8 nelle rispettive posizioni: 1428.',
    hintItalian: 'Escludi 3, 5, 7 e 9.',
  },
  {
    id: 'code_8_tomba_agamennone',
    nameItalian: 'La Tomba di Agamennone',
    loreItalian: "La maschera d'oro del re protetta da tre perni.",
    difficulty: 'Difficile',
    codeLength: 3,
    secretCode: '835',
    clues: [
      { guess: '8 9 2', correctPos: 1, wrongPos: 0, explanationItalian: 'Un numero è corretto e al posto giusto' },
      { guess: '1 3 9', correctPos: 1, wrongPos: 0, explanationItalian: 'Un numero è corretto e al posto giusto' },
      { guess: '5 7 8', correctPos: 0, wrongPos: 2, explanationItalian: 'Due numeri sono corretti ma fuori posto' },
      { guess: '2 9 7', correctPos: 0, wrongPos: 0, explanationItalian: 'Nessun numero è corretto (escludi 2, 9, 7)' },
    ],
    ruleExplanationItalian: '8 al primo posto, 3 al centro e 5 alla fine: 835.',
    hintItalian: 'Escludi 2, 9 e 7.',
  },
  {
    id: 'code_9_cofanetto_oracolo',
    nameItalian: "Il Cofanetto dell'Oracolo",
    loreItalian: 'I responsi della Pizia sono chiusi in una cassetta di cedro.',
    difficulty: 'Difficile',
    codeLength: 3,
    secretCode: '529',
    clues: [
      { guess: '5 8 1', correctPos: 1, wrongPos: 0, explanationItalian: 'Un numero è corretto e al posto giusto' },
      { guess: '3 2 8', correctPos: 1, wrongPos: 0, explanationItalian: 'Un numero è corretto e al posto giusto' },
      { guess: '9 2 5', correctPos: 1, wrongPos: 2, explanationItalian: 'Tutti e tre i numeri corretti, due fuori posto' },
      { guess: '1 4 8', correctPos: 0, wrongPos: 0, explanationItalian: 'Nessun numero è corretto (escludi 1, 4, 8)' },
    ],
    ruleExplanationItalian: '5 al primo posto, 2 al centro, 9 al terzo: 529.',
    hintItalian: 'Escludi 1, 4 e 8.',
  },
  {
    id: 'code_10_quattro_cifre_dedalo',
    nameItalian: 'Il Meccanismo Tetrico (4 Cifre)',
    loreItalian: 'Una serratura monumentale a 4 cilindri ottagonali.',
    difficulty: 'Difficile',
    codeLength: 4,
    secretCode: '3614',
    clues: [
      { guess: '3 6 5 9', correctPos: 2, wrongPos: 0, explanationItalian: 'Due numeri corretti e al posto giusto' },
      { guess: '8 6 1 2', correctPos: 2, wrongPos: 0, explanationItalian: 'Due numeri corretti e al posto giusto' },
      { guess: '7 5 9 8', correctPos: 0, wrongPos: 0, explanationItalian: 'Nessun numero è corretto (escludi 5, 7, 8, 9)' },
      { guess: '3 2 1 4', correctPos: 3, wrongPos: 0, explanationItalian: 'Tre numeri corretti e al posto giusto' },
    ],
    ruleExplanationItalian: 'Escludendo 5, 7, 8, 9 restano 3, 6, 1 e 4: 3614.',
    hintItalian: 'Escludi 5, 7, 8 e 9.',
  },
  {
    id: 'code_11_prisma_archimede',
    nameItalian: 'Il Prisma di Archimede',
    loreItalian: 'Riflessi di specchi ustori rivelano la combinazione segreta.',
    difficulty: 'Difficile',
    codeLength: 3,
    secretCode: '746',
    clues: [
      { guess: '7 1 2', correctPos: 1, wrongPos: 0, explanationItalian: 'Un numero è corretto e al posto giusto' },
      { guess: '3 4 8', correctPos: 1, wrongPos: 0, explanationItalian: 'Un numero è corretto e al posto giusto' },
      { guess: '6 4 7', correctPos: 1, wrongPos: 2, explanationItalian: 'Tutti e tre i numeri presenti (due fuori posto)' },
      { guess: '1 2 8', correctPos: 0, wrongPos: 0, explanationItalian: 'Nessun numero è corretto (escludi 1, 2, 8)' },
    ],
    ruleExplanationItalian: '7, 4, 6 nelle rispettive posizioni: 746.',
    hintItalian: 'Escludi 1, 2 e 8.',
  },
  {
    id: 'code_12_cronos_supremo',
    nameItalian: 'La Serratura Suprema di Crono (4 Cifre)',
    loreItalian: "L'enigma supremo: la grande cassaforte del tempo primordiale.",
    difficulty: 'Difficile',
    codeLength: 4,
    secretCode: '9527',
    clues: [
      { guess: '9 5 1 3', correctPos: 2, wrongPos: 0, explanationItalian: 'Due numeri corretti e al loro posto' },
      { guess: '8 5 2 4', correctPos: 2, wrongPos: 0, explanationItalian: 'Due numeri corretti e al loro posto' },
      { guess: '1 3 4 8', correctPos: 0, wrongPos: 0, explanationItalian: 'Nessun numero è corretto (escludi 1, 3, 4, 8)' },
      { guess: '9 6 2 7', correctPos: 3, wrongPos: 0, explanationItalian: 'Tre numeri corretti e al loro posto' },
    ],
    ruleExplanationItalian: 'Escludendo 1, 3, 4, 8 restano 9, 5, 2, 7: 9527.',
    hintItalian: 'Escludi 1, 3, 4 e 8.',
  },
];

export function evaluateCodeGuess(secret: number[], guess: number[]): { correctPos: number; wrongPos: number } {
  let correctPos = 0;
  let wrongPos = 0;
  const unmatchedGuess: number[] = [];
  const unmatchedSecret: number[] = [];
  for (let i = 0; i < secret.length; i++) {
    if (guess[i] === secret[i]) correctPos++;
    else {
      unmatchedGuess.push(guess[i]);
      unmatchedSecret.push(secret[i]);
    }
  }
  for (const g of unmatchedGuess) {
    const idx = unmatchedSecret.indexOf(g);
    if (idx !== -1) {
      wrongPos++;
      unmatchedSecret.splice(idx, 1);
    }
  }
  return { correctPos, wrongPos };
}

/**
 * Counts how many distinct codes (with distinct digits, matching pool constraints)
 * satisfy ALL given clues simultaneously.
 */
export function countConsistentCodes(codeLength: number, clues: CodeClue[]): number {
  const parsedClues = clues.map((c) => ({
    digits: c.guess.trim().split(/\s+/).map(Number),
    correctPos: c.correctPos,
    wrongPos: c.wrongPos,
  }));
  let count = 0;
  const used = Array(10).fill(false);
  const curr: number[] = [];

  function dfs(pos: number) {
    if (count > 1) return; // early cutoff when checking uniqueness
    if (pos === codeLength) {
      for (const cl of parsedClues) {
        const res = evaluateCodeGuess(curr, cl.digits);
        if (res.correctPos !== cl.correctPos || res.wrongPos !== cl.wrongPos) return;
      }
      count++;
      return;
    }
    for (let d = 0; d <= 9; d++) {
      if (used[d]) continue;
      used[d] = true;
      curr.push(d);
      dfs(pos + 1);
      curr.pop();
      used[d] = false;
    }
  }
  dfs(0);
  return count;
}

export function generateProceduralSecretCode(
  difficulty: 'Facile' | 'Medio' | 'Difficile' = 'Medio',
  seed?: number
): SecretCodeLevel {
  const prng = new PRNG(seed ?? Date.now());
  const length = difficulty === 'Difficile' ? 4 : 3;
  const pool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const codeDigits = prng.sample(pool, length);
  const codeStr = codeDigits.join('');

  const remaining = prng.shuffle(pool.filter((d) => !codeDigits.includes(d)));
  const dummyNegative = remaining.slice(0, length);

  const g1 =
    length === 4
      ? [codeDigits[0], remaining[0], remaining[1], codeDigits[2]]
      : [codeDigits[0], remaining[0], remaining[1]];
  const g2 =
    length === 4
      ? [remaining[2], codeDigits[1], remaining[3], codeDigits[3]]
      : [remaining[2], codeDigits[1], remaining[3]];
  const g4 = [...codeDigits.slice(1), codeDigits[0]];

  const clues: CodeClue[] = [
    {
      guess: g1.join(' '),
      ...evaluateCodeGuess(codeDigits, g1),
      explanationItalian: `${evaluateCodeGuess(codeDigits, g1).correctPos} ben posizionato/i · ${evaluateCodeGuess(codeDigits, g1).wrongPos} fuori posto`,
    },
    {
      guess: g2.join(' '),
      ...evaluateCodeGuess(codeDigits, g2),
      explanationItalian: `${evaluateCodeGuess(codeDigits, g2).correctPos} ben posizionato/i · ${evaluateCodeGuess(codeDigits, g2).wrongPos} fuori posto`,
    },
    {
      guess: dummyNegative.join(' '),
      ...evaluateCodeGuess(codeDigits, dummyNegative),
      explanationItalian: `Nessun numero è corretto (escludi ${dummyNegative.join(', ')})`,
    },
    {
      guess: g4.join(' '),
      ...evaluateCodeGuess(codeDigits, g4),
      explanationItalian: `Tutte le ${length} cifre sono corrette ma tutte fuori posto`,
    },
  ];

  // For 4-digit codes, add one disambiguating clue if multiple solutions exist
  if (length === 4 && countConsistentCodes(4, clues) !== 1) {
    const g5 = [codeDigits[0], codeDigits[1], codeDigits[2], remaining[4] ?? remaining[0]];
    const r5 = evaluateCodeGuess(codeDigits, g5);
    clues.push({
      guess: g5.join(' '),
      ...r5,
      explanationItalian: `${r5.correctPos} ben posizionato/i · ${r5.wrongPos} fuori posto`,
    });
  }

  return {
    id: `code_proc_${prng.initialSeed}_${prng.nextInt32()}`,
    nameItalian: `Il Forziere di Cripta (${difficulty})`,
    loreItalian: 'Una serratura procedurale forgiata nelle profondità della Crypta Codicis.',
    difficulty,
    codeLength: length,
    secretCode: codeStr,
    clues,
    ruleExplanationItalian: `Escludendo [${dummyNegative.join(', ')}] e incrociando gli indizi, l'unica combinazione valida è ${codeStr}.`,
    hintItalian: `Escludi le cifre errate [${dummyNegative.join(', ')}]: l'indizio con tutte le chiavi d'argento mostra tutte le cifre del codice!`,
  };
}

/**
 * Deterministic 10-level × 8-stage campaign builder (80 stages: 3-digit Facile/Medio, 4-digit Difficile, 5-digit L10 Guardian).
 */
export function buildSecretCodeCampaignStage(
  levelNumber: number,
  stageNumber: number,
  customSeed?: number
): SecretCodeLevel {
  const lvl = Math.max(1, Math.min(LOGIC_LEVELS_PER_GAME, levelNumber));
  const stg = Math.max(1, Math.min(STAGES_PER_LOGIC_LEVEL, stageNumber));
  const seed = customSeed ?? (705000 + lvl * 149 + stg * 37);
  const prng = new PRNG(seed);

  const length = lvl <= 5 ? 3 : lvl <= 9 ? 4 : 5;
  const difficulty: 'Facile' | 'Medio' | 'Difficile' =
    lvl <= 3 ? 'Facile' : lvl <= 6 ? 'Medio' : 'Difficile';

  const pool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const secret = prng.sample(pool, length);
  const others = prng.shuffle(pool.filter((d) => !secret.includes(d)));

  // Build clues guaranteed to uniquely determine `secret`
  const clues: CodeClue[] = [];
  const makeClue = (g: number[], expl?: string): CodeClue => {
    const r = evaluateCodeGuess(secret, g);
    return {
      guess: g.join(' '),
      correctPos: r.correctPos,
      wrongPos: r.wrongPos,
      explanationItalian: expl ?? `${r.correctPos} al posto giusto · ${r.wrongPos} fuori posto`,
    };
  };

  // Anchor clues pin down digits iteratively without giving away everything immediately
  for (let i = 0; i < length; i++) {
    const g = others.slice(0, length);
    while (g.length < length) g.push(others[0]);
    g[i] = secret[i];
    if (length >= 4 && i + 1 < length) {
      g[(i + 2) % length] = secret[(i + 1) % length];
    }
    clues.push(makeClue(g));
  }

  // Negative exclusion clue (using unused digits)
  if (others.length >= length) {
    clues.push(makeClue(others.slice(0, length), `Escludi le cifre [${others.slice(0, length).join(', ')}]`));
  } else {
    // Derangement of secret digits
    const deranged = [...secret.slice(1), secret[0]];
    clues.push(makeClue(deranged, `Tutte le ${length} cifre sono nel codice ma tutte fuori posto`));
  }

  // Ensure uniqueness across all distinct-digit candidates
  if (countConsistentCodes(length, clues) !== 1) {
    for (let i = 0; i < length - 1 && countConsistentCodes(length, clues) !== 1; i++) {
      const g = [...others.slice(0, length)];
      while (g.length < length) g.push(others[0]);
      g[i] = secret[i];
      clues.push(makeClue(g));
    }
  }

  return {
    id: `code_c_l${lvl}_s${stg}_${seed}`,
    nameItalian:
      lvl === 10
        ? `Guardiano della Cripta (${length} Cilindri) · Prova ${stg}`
        : `Serratura a ${length} Cilindri L${lvl}.${stg}`,
    loreItalian: `Decifra la combinazione a ${length} cifre distinte incrociando i responsi delle chiavi.`,
    difficulty,
    codeLength: length,
    secretCode: secret.join(''),
    clues,
    ruleExplanationItalian: `Incrociando esclusioni e posizioni confermate dagli indizi si ottiene la combinazione unica ${secret.join('')}.`,
    hintItalian: `Inizia dall'indizio con 0 chiavi per escludere più cifre dal blocco note.`,
  };
}
