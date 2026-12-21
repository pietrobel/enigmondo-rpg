import { PRNG } from '../../core/prng.ts';

export interface EquationItem {
  id: string;
  name: string;
  emoji: string;
  trueValue: number;
}

export interface EquationRowModel {
  items: { emoji: string; name: string; itemId: string }[];
  operators: ('+' | '-' | '×')[];
  targetResult: number;
}

export interface VisualEquationLevel {
  id: string;
  nameItalian: string;
  loreItalian: string;
  difficulty: 'Facile' | 'Medio' | 'Difficile';
  items: EquationItem[];
  rows: EquationRowModel[];
  targetQuestion: {
    textItalian: string;
    targetItemId: string;
    expectedAnswer: number;
    combinedFormulaDesc?: string;
  };
  ruleExplanationItalian: string;
  hintItalian: string;
}

export const HANDCRAFTED_EQUATION_LEVELS: VisualEquationLevel[] = [
  {
    id: 'veq_1_mele_pere',
    nameItalian: 'Il Frutteto di Demetra',
    loreItalian: 'I primi banchi del Forum Aenigmatum espongono i frutti sacri del raccolto autunnale.',
    difficulty: 'Facile',
    items: [
      { id: 'mela', name: 'Mela Rossa', emoji: '🍎', trueValue: 10 },
      { id: 'pera', name: 'Pera Dorata', emoji: '🍐', trueValue: 4 },
    ],
    rows: [
      {
        items: [
          { emoji: '🍎', name: 'Mela Rossa', itemId: 'mela' },
          { emoji: '🍎', name: 'Mela Rossa', itemId: 'mela' },
        ],
        operators: ['+'],
        targetResult: 20,
      },
      {
        items: [
          { emoji: '🍎', name: 'Mela Rossa', itemId: 'mela' },
          { emoji: '🍐', name: 'Pera Dorata', itemId: 'pera' },
        ],
        operators: ['+'],
        targetResult: 14,
      },
    ],
    targetQuestion: {
      textItalian: 'Qual è il valore di una Pera Dorata?',
      targetItemId: 'pera',
      expectedAnswer: 4,
    },
    ruleExplanationItalian: '2 Mele = 20 ➔ Mela = 10. 10 + Pera = 14 ➔ Pera = 4.',
    hintItalian: 'Dalla prima riga: se due mele sommate danno 20, ciascuna vale 10.',
  },
  {
    id: 'veq_2_tre_frutti',
    nameItalian: 'Il Banchetto di Dioniso',
    loreItalian: 'I mercanti offrono cesti di frutti in cambio di deduzioni logiche.',
    difficulty: 'Facile',
    items: [
      { id: 'banana', name: 'Limone', emoji: '🍋', trueValue: 6 },
      { id: 'arancia', name: 'Arancia', emoji: '🍊', trueValue: 5 },
      { id: 'fragola', name: 'Fragola', emoji: '🍓', trueValue: 3 },
    ],
    rows: [
      {
        items: [
          { emoji: '🍋', name: 'Limone', itemId: 'banana' },
          { emoji: '🍋', name: 'Limone', itemId: 'banana' },
        ],
        operators: ['+'],
        targetResult: 12,
      },
      {
        items: [
          { emoji: '🍋', name: 'Limone', itemId: 'banana' },
          { emoji: '🍊', name: 'Arancia', itemId: 'arancia' },
        ],
        operators: ['+'],
        targetResult: 11,
      },
      {
        items: [
          { emoji: '🍊', name: 'Arancia', itemId: 'arancia' },
          { emoji: '🍓', name: 'Fragola', itemId: 'fragola' },
        ],
        operators: ['+'],
        targetResult: 8,
      },
    ],
    targetQuestion: {
      textItalian: 'Qual è il valore di una Fragola?',
      targetItemId: 'fragola',
      expectedAnswer: 3,
    },
    ruleExplanationItalian: 'Limone = 6, Arancia = 11 - 6 = 5, Fragola = 8 - 5 = 3.',
    hintItalian: 'Procedi riga per riga dall’alto verso il basso.',
  },
  {
    id: 'veq_3_gemme_cristalli',
    nameItalian: 'Le Gemme di Ermes',
    loreItalian: 'Cristalli preziosi tarati secondo precise differenze.',
    difficulty: 'Medio',
    items: [
      { id: 'rubino', name: 'Cristallo', emoji: '💎', trueValue: 8 },
      { id: 'smeraldo', name: 'Uva Sacra', emoji: '🍇', trueValue: 4 },
      { id: 'topazio', name: 'Moneta', emoji: '🪙', trueValue: 7 },
    ],
    rows: [
      {
        items: [
          { emoji: '💎', name: 'Cristallo', itemId: 'rubino' },
          { emoji: '💎', name: 'Cristallo', itemId: 'rubino' },
        ],
        operators: ['+'],
        targetResult: 16,
      },
      {
        items: [
          { emoji: '💎', name: 'Cristallo', itemId: 'rubino' },
          { emoji: '🍇', name: 'Uva Sacra', itemId: 'smeraldo' },
        ],
        operators: ['-'],
        targetResult: 4,
      },
      {
        items: [
          { emoji: '🍇', name: 'Uva Sacra', itemId: 'smeraldo' },
          { emoji: '🪙', name: 'Moneta', itemId: 'topazio' },
        ],
        operators: ['+'],
        targetResult: 11,
      },
    ],
    targetQuestion: {
      textItalian: 'Qual è il valore della Moneta?',
      targetItemId: 'topazio',
      expectedAnswer: 7,
    },
    ruleExplanationItalian: 'Cristallo = 8. 8 - Uva = 4 ➔ Uva = 4. Moneta = 11 - 4 = 7.',
    hintItalian: 'Attenzione al segno meno (-) nella seconda riga.',
  },
  {
    id: 'veq_4_anfore_corinto',
    nameItalian: 'Le Anfore di Corinto',
    loreItalian: 'Vasi dipinti che custodiscono rapporti costanti.',
    difficulty: 'Medio',
    items: [
      { id: 'anfora', name: 'Anfora', emoji: '🏺', trueValue: 7 },
      { id: 'coppa', name: 'Corona', emoji: '👑', trueValue: 5 },
      { id: 'calice', name: 'Chiave', emoji: '🔑', trueValue: 9 },
    ],
    rows: [
      {
        items: [
          { emoji: '🏺', name: 'Anfora', itemId: 'anfora' },
          { emoji: '🏺', name: 'Anfora', itemId: 'anfora' },
          { emoji: '🏺', name: 'Anfora', itemId: 'anfora' },
        ],
        operators: ['+', '+'],
        targetResult: 21,
      },
      {
        items: [
          { emoji: '🏺', name: 'Anfora', itemId: 'anfora' },
          { emoji: '👑', name: 'Corona', itemId: 'coppa' },
        ],
        operators: ['+'],
        targetResult: 12,
      },
      {
        items: [
          { emoji: '👑', name: 'Corona', itemId: 'coppa' },
          { emoji: '🔑', name: 'Chiave', itemId: 'calice' },
        ],
        operators: ['+'],
        targetResult: 14,
      },
    ],
    targetQuestion: {
      textItalian: 'Qual è il valore della Chiave?',
      targetItemId: 'calice',
      expectedAnswer: 9,
    },
    ruleExplanationItalian: '3 Anfore = 21 ➔ Anfora = 7. Corona = 5. Chiave = 9.',
    hintItalian: 'Dividi 21 per 3 nella prima riga.',
  },
  {
    id: 'veq_5_cavalli_ferri',
    nameItalian: 'Le Reliquie del Porto',
    loreItalian: 'Simboli mercantili riuniti in un enigma a tre incognite.',
    difficulty: 'Medio',
    items: [
      { id: 'cavallo', name: 'Scudo', emoji: '🛡️', trueValue: 10 },
      { id: 'ferro', name: 'Runa', emoji: '🔮', trueValue: 4 },
      { id: 'stivale', name: 'Peso', emoji: '🧱', trueValue: 2 },
    ],
    rows: [
      {
        items: [
          { emoji: '🛡️', name: 'Scudo', itemId: 'cavallo' },
          { emoji: '🛡️', name: 'Scudo', itemId: 'cavallo' },
          { emoji: '🛡️', name: 'Scudo', itemId: 'cavallo' },
        ],
        operators: ['+', '+'],
        targetResult: 30,
      },
      {
        items: [
          { emoji: '🛡️', name: 'Scudo', itemId: 'cavallo' },
          { emoji: '🔮', name: 'Runa', itemId: 'ferro' },
          { emoji: '🔮', name: 'Runa', itemId: 'ferro' },
        ],
        operators: ['+', '+'],
        targetResult: 18,
      },
      {
        items: [
          { emoji: '🔮', name: 'Runa', itemId: 'ferro' },
          { emoji: '🧱', name: 'Peso', itemId: 'stivale' },
        ],
        operators: ['-'],
        targetResult: 2,
      },
    ],
    targetQuestion: {
      textItalian: 'Qual è il valore del Peso?',
      targetItemId: 'stivale',
      expectedAnswer: 2,
    },
    ruleExplanationItalian: 'Scudo = 10, Runa = 4, Peso = 2.',
    hintItalian: 'Nella seconda riga 10 + 2 Rune = 18.',
  },
  {
    id: 'veq_6_arco_apollo',
    nameItalian: "L'Arco di Apollo",
    loreItalian: 'Le reliquie solari si combinano anche con la moltiplicazione.',
    difficulty: 'Difficile',
    items: [
      { id: 'arco', name: 'Corona', emoji: '👑', trueValue: 12 },
      { id: 'freccia', name: 'Cristallo', emoji: '💎', trueValue: 6 },
      { id: 'faretra', name: 'Anfora', emoji: '🏺', trueValue: 3 },
    ],
    rows: [
      {
        items: [
          { emoji: '👑', name: 'Corona', itemId: 'arco' },
          { emoji: '👑', name: 'Corona', itemId: 'arco' },
        ],
        operators: ['+'],
        targetResult: 24,
      },
      {
        items: [
          { emoji: '👑', name: 'Corona', itemId: 'arco' },
          { emoji: '💎', name: 'Cristallo', itemId: 'freccia' },
        ],
        operators: ['-'],
        targetResult: 6,
      },
      {
        items: [
          { emoji: '💎', name: 'Cristallo', itemId: 'freccia' },
          { emoji: '🏺', name: 'Anfora', itemId: 'faretra' },
        ],
        operators: ['×'],
        targetResult: 18,
      },
    ],
    targetQuestion: {
      textItalian: "Qual è il valore dell'Anfora?",
      targetItemId: 'faretra',
      expectedAnswer: 3,
    },
    ruleExplanationItalian: 'Corona = 12, Cristallo = 6, Anfora = 18 : 6 = 3.',
    hintItalian: 'Nella terza riga c’è una moltiplicazione (×).',
  },
  {
    id: 'veq_7_animali_atena',
    nameItalian: 'I Segni di Atena',
    loreItalian: 'Tre simboli sacri custodiscono proporzioni perfette.',
    difficulty: 'Difficile',
    items: [
      { id: 'civetta', name: 'Mela', emoji: '🍎', trueValue: 15 },
      { id: 'serpente', name: 'Ananas', emoji: '🍍', trueValue: 8 },
      { id: 'ulivo', name: 'Ciliegia', emoji: '🍒', trueValue: 5 },
    ],
    rows: [
      {
        items: [
          { emoji: '🍎', name: 'Mela', itemId: 'civetta' },
          { emoji: '🍎', name: 'Mela', itemId: 'civetta' },
        ],
        operators: ['+'],
        targetResult: 30,
      },
      {
        items: [
          { emoji: '🍎', name: 'Mela', itemId: 'civetta' },
          { emoji: '🍍', name: 'Ananas', itemId: 'serpente' },
        ],
        operators: ['+'],
        targetResult: 23,
      },
      {
        items: [
          { emoji: '🍍', name: 'Ananas', itemId: 'serpente' },
          { emoji: '🍒', name: 'Ciliegia', itemId: 'ulivo' },
        ],
        operators: ['-'],
        targetResult: 3,
      },
    ],
    targetQuestion: {
      textItalian: 'Qual è il valore della Ciliegia?',
      targetItemId: 'ulivo',
      expectedAnswer: 5,
    },
    ruleExplanationItalian: 'Mela = 15, Ananas = 8, Ciliegia = 8 - 3 = 5.',
    hintItalian: 'Trova Mela (15), poi Ananas (8) e infine Ciliegia.',
  },
  {
    id: 'veq_8_corona_scettro',
    nameItalian: 'Le Insegne Reali',
    loreItalian: 'Simboli della Polis uniti in moltiplicazioni ed equazioni.',
    difficulty: 'Difficile',
    items: [
      { id: 'corona', name: 'Corona', emoji: '👑', trueValue: 20 },
      { id: 'scettro', name: 'Chiave', emoji: '🔑', trueValue: 7 },
      { id: 'anello', name: 'Moneta', emoji: '🪙', trueValue: 4 },
    ],
    rows: [
      {
        items: [
          { emoji: '👑', name: 'Corona', itemId: 'corona' },
          { emoji: '👑', name: 'Corona', itemId: 'corona' },
        ],
        operators: ['+'],
        targetResult: 40,
      },
      {
        items: [
          { emoji: '👑', name: 'Corona', itemId: 'corona' },
          { emoji: '🔑', name: 'Chiave', itemId: 'scettro' },
        ],
        operators: ['-'],
        targetResult: 13,
      },
      {
        items: [
          { emoji: '🔑', name: 'Chiave', itemId: 'scettro' },
          { emoji: '🪙', name: 'Moneta', itemId: 'anello' },
        ],
        operators: ['×'],
        targetResult: 28,
      },
    ],
    targetQuestion: {
      textItalian: 'Qual è il valore della Moneta?',
      targetItemId: 'anello',
      expectedAnswer: 4,
    },
    ruleExplanationItalian: 'Corona = 20, Chiave = 7, Moneta = 28 : 7 = 4.',
    hintItalian: 'Dividi 28 per il valore della Chiave.',
  },
  {
    id: 'veq_9_lira_orfeo',
    nameItalian: 'La Lira di Orfeo',
    loreItalian: 'Rapporti armonici tra i tre simboli musicali.',
    difficulty: 'Difficile',
    items: [
      { id: 'lira', name: 'Runa', emoji: '🔮', trueValue: 14 },
      { id: 'flauto', name: 'Pera', emoji: '🍐', trueValue: 9 },
      { id: 'tamburo', name: 'Limone', emoji: '🍋', trueValue: 6 },
    ],
    rows: [
      {
        items: [
          { emoji: '🔮', name: 'Runa', itemId: 'lira' },
          { emoji: '🔮', name: 'Runa', itemId: 'lira' },
        ],
        operators: ['+'],
        targetResult: 28,
      },
      {
        items: [
          { emoji: '🔮', name: 'Runa', itemId: 'lira' },
          { emoji: '🍐', name: 'Pera', itemId: 'flauto' },
        ],
        operators: ['+'],
        targetResult: 23,
      },
      {
        items: [
          { emoji: '🍐', name: 'Pera', itemId: 'flauto' },
          { emoji: '🍋', name: 'Limone', itemId: 'tamburo' },
        ],
        operators: ['-'],
        targetResult: 3,
      },
    ],
    targetQuestion: {
      textItalian: 'Qual è il valore del Limone?',
      targetItemId: 'tamburo',
      expectedAnswer: 6,
    },
    ruleExplanationItalian: 'Runa = 14, Pera = 9, Limone = 6.',
    hintItalian: 'Trova Pera dalla seconda riga e sottrai 3.',
  },
  {
    id: 'veq_10_spada_scudo',
    nameItalian: "L'Elmo e lo Scudo",
    loreItalian: 'Armatura oplitica in equilibrio aritmetico.',
    difficulty: 'Difficile',
    items: [
      { id: 'elmo', name: 'Scudo', emoji: '🛡️', trueValue: 16 },
      { id: 'scudo', name: 'Moneta', emoji: '🪙', trueValue: 12 },
      { id: 'spada', name: 'Peso', emoji: '🧱', trueValue: 8 },
    ],
    rows: [
      {
        items: [
          { emoji: '🛡️', name: 'Scudo', itemId: 'elmo' },
          { emoji: '🛡️', name: 'Scudo', itemId: 'elmo' },
        ],
        operators: ['+'],
        targetResult: 32,
      },
      {
        items: [
          { emoji: '🛡️', name: 'Scudo', itemId: 'elmo' },
          { emoji: '🪙', name: 'Moneta', itemId: 'scudo' },
        ],
        operators: ['-'],
        targetResult: 4,
      },
      {
        items: [
          { emoji: '🪙', name: 'Moneta', itemId: 'scudo' },
          { emoji: '🧱', name: 'Peso', itemId: 'spada' },
        ],
        operators: ['-'],
        targetResult: 4,
      },
    ],
    targetQuestion: {
      textItalian: 'Qual è il valore del Peso?',
      targetItemId: 'spada',
      expectedAnswer: 8,
    },
    ruleExplanationItalian: 'Scudo = 16, Moneta = 12, Peso = 8.',
    hintItalian: 'Sottrai 4 a catena dall’alto al basso.',
  },
  {
    id: 'veq_11_frutti_oro',
    nameItalian: "I Frutti dell'Atlantide",
    loreItalian: 'Frutti dorati con rapporti calibrati.',
    difficulty: 'Difficile',
    items: [
      { id: 'anguria', name: 'Anguria', emoji: '🍉', trueValue: 18 },
      { id: 'uva', name: 'Uva', emoji: '🍇', trueValue: 11 },
      { id: 'ciliegia', name: 'Ciliegia', emoji: '🍒', trueValue: 5 },
    ],
    rows: [
      {
        items: [
          { emoji: '🍉', name: 'Anguria', itemId: 'anguria' },
          { emoji: '🍉', name: 'Anguria', itemId: 'anguria' },
        ],
        operators: ['+'],
        targetResult: 36,
      },
      {
        items: [
          { emoji: '🍉', name: 'Anguria', itemId: 'anguria' },
          { emoji: '🍇', name: 'Uva', itemId: 'uva' },
        ],
        operators: ['-'],
        targetResult: 7,
      },
      {
        items: [
          { emoji: '🍇', name: 'Uva', itemId: 'uva' },
          { emoji: '🍒', name: 'Ciliegia', itemId: 'ciliegia' },
        ],
        operators: ['+'],
        targetResult: 16,
      },
    ],
    targetQuestion: {
      textItalian: 'Qual è il valore della Ciliegia?',
      targetItemId: 'ciliegia',
      expectedAnswer: 5,
    },
    ruleExplanationItalian: 'Anguria = 18, Uva = 11, Ciliegia = 5.',
    hintItalian: 'Anguria = 18, poi Uva = 18 - 7.',
  },
  {
    id: 'veq_12_oracolo_delfi',
    nameItalian: "L'Oracolo delle Tre Fiamme",
    loreItalian: "L'enigma sommo del Foro.",
    difficulty: 'Difficile',
    items: [
      { id: 'fiamma', name: 'Corona', emoji: '👑', trueValue: 25 },
      { id: 'tripode', name: 'Anfora', emoji: '🏺', trueValue: 15 },
      { id: 'alloro', name: 'Cristallo', emoji: '💎', trueValue: 6 },
    ],
    rows: [
      {
        items: [
          { emoji: '👑', name: 'Corona', itemId: 'fiamma' },
          { emoji: '👑', name: 'Corona', itemId: 'fiamma' },
        ],
        operators: ['+'],
        targetResult: 50,
      },
      {
        items: [
          { emoji: '👑', name: 'Corona', itemId: 'fiamma' },
          { emoji: '🏺', name: 'Anfora', itemId: 'tripode' },
        ],
        operators: ['-'],
        targetResult: 10,
      },
      {
        items: [
          { emoji: '🏺', name: 'Anfora', itemId: 'tripode' },
          { emoji: '💎', name: 'Cristallo', itemId: 'alloro' },
        ],
        operators: ['-'],
        targetResult: 9,
      },
    ],
    targetQuestion: {
      textItalian: 'Qual è il valore del Cristallo?',
      targetItemId: 'alloro',
      expectedAnswer: 6,
    },
    ruleExplanationItalian: 'Corona = 25, Anfora = 15, Cristallo = 6.',
    hintItalian: '25 - Anfora = 10 ➔ Anfora = 15.',
  },
];

const RELIC_POOL = [
  { id: 'mela', name: 'Mela', emoji: '🍎' },
  { id: 'pera', name: 'Pera', emoji: '🍐' },
  { id: 'arancia', name: 'Arancia', emoji: '🍊' },
  { id: 'limone', name: 'Limone', emoji: '🍋' },
  { id: 'anguria', name: 'Anguria', emoji: '🍉' },
  { id: 'uva', name: 'Uva', emoji: '🍇' },
  { id: 'fragola', name: 'Fragola', emoji: '🍓' },
  { id: 'ananas', name: 'Ananas', emoji: '🍍' },
  { id: 'ciliegia', name: 'Ciliegia', emoji: '🍒' },
  { id: 'cristallo', name: 'Cristallo', emoji: '💎' },
  { id: 'anfora', name: 'Anfora', emoji: '🏺' },
  { id: 'corona', name: 'Corona', emoji: '👑' },
  { id: 'chiave', name: 'Chiave', emoji: '🔑' },
  { id: 'moneta', name: 'Moneta', emoji: '🪙' },
  { id: 'scudo', name: 'Scudo', emoji: '🛡️' },
  { id: 'runa', name: 'Runa', emoji: '🔮' },
];

/**
 * Deterministic 10-Level × 8-Stage Campaign Generator for Forum Aenigmatum.
 */
export function buildVisualEquationCampaignStage(
  levelNumber: number,
  stageNumber: number,
  customSeed?: number
): VisualEquationLevel {
  const lvl = Math.max(1, Math.min(10, Math.round(levelNumber)));
  const stg = Math.max(1, Math.min(8, Math.round(stageNumber)));
  const seed = customSeed !== undefined ? customSeed >>> 0 : ((lvl * 1021 + stg * 149 + 37) >>> 0);
  const prng = new PRNG(seed);

  const difficulty: 'Facile' | 'Medio' | 'Difficile' =
    lvl <= 3 ? 'Facile' : lvl <= 7 ? 'Medio' : 'Difficile';

  const pool = prng.sample(RELIC_POOL, 3);
  const [itA, itB, itC] = pool;

  if (lvl <= 2) {
    // 2-row or 3-row simple sums
    const vA = prng.nextRange(3, 12);
    const vB = prng.nextRange(2, 9);
    const items: EquationItem[] = [
      { ...itA, trueValue: vA },
      { ...itB, trueValue: vB },
    ];
    const rows: EquationRowModel[] = [
      {
        items: [
          { emoji: itA.emoji, name: itA.name, itemId: itA.id },
          { emoji: itA.emoji, name: itA.name, itemId: itA.id },
        ],
        operators: ['+'],
        targetResult: vA * 2,
      },
      {
        items: [
          { emoji: itA.emoji, name: itA.name, itemId: itA.id },
          { emoji: itB.emoji, name: itB.name, itemId: itB.id },
        ],
        operators: ['+'],
        targetResult: vA + vB,
      },
    ];
    return {
      id: `veq_L${lvl}_S${stg}_${seed}`,
      nameItalian: `Banco del Mercato (${stg}/8)`,
      loreItalian: 'Deduci il valore di ciascun simbolo osservando le bilance del Foro.',
      difficulty,
      items,
      rows,
      targetQuestion: {
        textItalian: `Qual è il valore di ${itB.name}?`,
        targetItemId: itB.id,
        expectedAnswer: vB,
      },
      ruleExplanationItalian: `${itA.name} = ${vA * 2} : 2 = ${vA}. ${itB.name} = ${vA + vB} - ${vA} = ${vB}.`,
      hintItalian: `Dividi per 2 il totale della prima riga per scoprire quanto vale ${itA.name}.`,
    };
  }

  if (lvl <= 5) {
    // 3 items, triple sum on row 1, + and - on rows 2-3
    const vA = prng.nextRange(5, 14);
    const vB = prng.nextRange(3, vA - 1);
    const vC = prng.nextRange(2, 11);
    const useSubRow2 = lvl >= 4 && stg % 2 === 0;
    const useSubRow3 = lvl === 5 && vB > vC;

    const items: EquationItem[] = [
      { ...itA, trueValue: vA },
      { ...itB, trueValue: vB },
      { ...itC, trueValue: vC },
    ];
    const rows: EquationRowModel[] = [
      {
        items: [
          { emoji: itA.emoji, name: itA.name, itemId: itA.id },
          { emoji: itA.emoji, name: itA.name, itemId: itA.id },
          { emoji: itA.emoji, name: itA.name, itemId: itA.id },
        ],
        operators: ['+', '+'],
        targetResult: vA * 3,
      },
      {
        items: [
          { emoji: itA.emoji, name: itA.name, itemId: itA.id },
          { emoji: itB.emoji, name: itB.name, itemId: itB.id },
        ],
        operators: [useSubRow2 ? '-' : '+'],
        targetResult: useSubRow2 ? vA - vB : vA + vB,
      },
      {
        items: [
          { emoji: itB.emoji, name: itB.name, itemId: itB.id },
          { emoji: itC.emoji, name: itC.name, itemId: itC.id },
        ],
        operators: [useSubRow3 ? '-' : '+'],
        targetResult: useSubRow3 ? vB - vC : vB + vC,
      },
    ];
    return {
      id: `veq_L${lvl}_S${stg}_${seed}`,
      nameItalian: `Sistema del Foro (${stg}/8)`,
      loreItalian: 'Tre reliquie sacre sono legate da addizioni e sottrazioni.',
      difficulty,
      items,
      rows,
      targetQuestion: {
        textItalian: `Qual è il valore di ${itC.name}?`,
        targetItemId: itC.id,
        expectedAnswer: vC,
      },
      ruleExplanationItalian: `${itA.name} = ${vA}, ${itB.name} = ${vB}, ${itC.name} = ${vC}.`,
      hintItalian: `Inizia dividendo per 3 il risultato della prima riga (${vA * 3} : 3).`,
    };
  }

  if (lvl <= 8) {
    // Multiplication introduced + 3 terms
    const vA = prng.nextRange(6, 15);
    const vB = prng.nextRange(2, 8);
    const vC = prng.nextRange(2, 9);
    const items: EquationItem[] = [
      { ...itA, trueValue: vA },
      { ...itB, trueValue: vB },
      { ...itC, trueValue: vC },
    ];
    const rows: EquationRowModel[] = [
      {
        items: [
          { emoji: itA.emoji, name: itA.name, itemId: itA.id },
          { emoji: itA.emoji, name: itA.name, itemId: itA.id },
        ],
        operators: ['×'],
        targetResult: vA * vA,
      },
      {
        items: [
          { emoji: itA.emoji, name: itA.name, itemId: itA.id },
          { emoji: itB.emoji, name: itB.name, itemId: itB.id },
          { emoji: itB.emoji, name: itB.name, itemId: itB.id },
        ],
        operators: ['+', '+'],
        targetResult: vA + 2 * vB,
      },
      {
        items: [
          { emoji: itB.emoji, name: itB.name, itemId: itB.id },
          { emoji: itC.emoji, name: itC.name, itemId: itC.id },
        ],
        operators: ['×'],
        targetResult: vB * vC,
      },
    ];
    return {
      id: `veq_L${lvl}_S${stg}_${seed}`,
      nameItalian: `Bottega delle Moltiplicazioni (${stg}/8)`,
      loreItalian: 'I prodotti e i quadrati celano il valore delle gemme.',
      difficulty,
      items,
      rows,
      targetQuestion: {
        textItalian: `Qual è il valore di ${itC.name}?`,
        targetItemId: itC.id,
        expectedAnswer: vC,
      },
      ruleExplanationItalian: `${itA.name}² = ${vA * vA} ➔ ${itA.name} = ${vA}. Poi 2·${itB.name} = ${2 * vB} ➔ ${itB.name} = ${vB}. Infine ${itC.name} = ${vB * vC} : ${vB} = ${vC}.`,
      hintItalian: `Quale numero moltiplicato per se stesso fa ${vA * vA}?`,
    };
  }

  // Livelli 9-10: Precedenza operatori (A + B × C) & Guardiano Finale!
  const vA = prng.nextRange(4, 14);
  const vB = prng.nextRange(3, 10);
  const vC = prng.nextRange(2, 9);
  const items: EquationItem[] = [
    { ...itA, trueValue: vA },
    { ...itB, trueValue: vB },
    { ...itC, trueValue: vC },
  ];
  const row3Target = lvl === 10 ? vA + vB * vC : vA * vB - vC;
  const row3Ops: ('+' | '-' | '×')[] = lvl === 10 ? ['+', '×'] : ['×', '-'];
  const row3Items =
    lvl === 10
      ? [
          { emoji: itA.emoji, name: itA.name, itemId: itA.id },
          { emoji: itB.emoji, name: itB.name, itemId: itB.id },
          { emoji: itC.emoji, name: itC.name, itemId: itC.id },
        ]
      : [
          { emoji: itA.emoji, name: itA.name, itemId: itA.id },
          { emoji: itB.emoji, name: itB.name, itemId: itB.id },
          { emoji: itC.emoji, name: itC.name, itemId: itC.id },
        ];

  return {
    id: `veq_L${lvl}_S${stg}_${seed}`,
    nameItalian:
      lvl === 10
        ? `Guardiano · Priorità Algebrica (${stg}/8)`
        : `Maestro dell'Agorà (${stg}/8)`,
    loreItalian:
      'Ricorda la priorità delle operazioni: le moltiplicazioni (×) si calcolano prima di addizioni e sottrazioni!',
    difficulty: 'Difficile',
    items,
    rows: [
      {
        items: [
          { emoji: itA.emoji, name: itA.name, itemId: itA.id },
          { emoji: itA.emoji, name: itA.name, itemId: itA.id },
          { emoji: itA.emoji, name: itA.name, itemId: itA.id },
        ],
        operators: ['+', '+'],
        targetResult: 3 * vA,
      },
      {
        items: [
          { emoji: itA.emoji, name: itA.name, itemId: itA.id },
          { emoji: itB.emoji, name: itB.name, itemId: itB.id },
          { emoji: itB.emoji, name: itB.name, itemId: itB.id },
        ],
        operators: ['+', '+'],
        targetResult: vA + 2 * vB,
      },
      {
        items: row3Items,
        operators: row3Ops,
        targetResult: row3Target,
      },
    ],
    targetQuestion: {
      textItalian: `Calcola tutti i valori e determina ${itC.name}!`,
      targetItemId: itC.id,
      expectedAnswer: vC,
    },
    ruleExplanationItalian:
      lvl === 10
        ? `${itA.name}=${vA}, ${itB.name}=${vB}. Nell’ultima riga ${vA} + (${vB} × ${itC.name}) = ${row3Target} ➔ ${vB}×${itC.name} = ${vB * vC} ➔ ${itC.name}=${vC}.`
        : `${itA.name}=${vA}, ${itB.name}=${vB}. Nell’ultima riga (${vA} × ${vB}) - ${itC.name} = ${row3Target} ➔ ${itC.name}=${vC}.`,
    hintItalian: 'Esegui prima la moltiplicazione (×), poi somma o sottrai il risultato!',
  };
}

export function generateProceduralVisualEquation(
  difficulty: 'Facile' | 'Medio' | 'Difficile' = 'Medio',
  seed?: number
): VisualEquationLevel {
  const prng = new PRNG(seed ?? Date.now());
  const lvl =
    difficulty === 'Facile'
      ? prng.choice([1, 2])
      : difficulty === 'Medio'
      ? prng.choice([3, 4, 5, 6])
      : prng.choice([7, 8, 9, 10]);
  return buildVisualEquationCampaignStage(lvl, prng.nextRange(1, 8), prng.nextInt32());
}
