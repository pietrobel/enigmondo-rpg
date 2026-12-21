import { PRNG } from '../../core/prng.ts';

export interface BalanceItem {
  id: string;
  name: string;
  emoji: string;
  weight: number; // in kg
  isMystery?: boolean;
}

export interface BalanceLevel {
  id: string;
  nameItalian: string;
  loreItalian: string;
  difficulty: 'Facile' | 'Medio' | 'Difficile';
  leftPlateInitial: BalanceItem[];
  rightPlateInitial: BalanceItem[];
  availableWeights: BalanceItem[];
  targetQuestion: {
    textItalian: string;
    mysteryItemId?: string;
    expectedWeight: number;
  };
  ruleExplanationItalian: string;
  hintItalian: string;
}

export function canSubsetSum(weights: number[], target: number): boolean {
  if (target === 0) return true;
  if (target < 0) return false;
  const dp = new Set<number>([0]);
  for (const w of weights) {
    const nextVals: number[] = [];
    for (const s of dp) {
      if (s + w === target) return true;
      if (s + w < target) nextVals.push(s + w);
    }
    for (const v of nextVals) dp.add(v);
  }
  return dp.has(target);
}

export const HANDCRAFTED_BALANCE_LEVELS: BalanceLevel[] = [
  {
    id: 'bal_1_pesi_piombo',
    nameItalian: "I Pesi di Piombo dell'Emporio",
    loreItalian: 'I mercanti usano blocchi di piombo fuso per tarare le bilance.',
    difficulty: 'Facile',
    leftPlateInitial: [{ id: 'p_left_10', name: 'Peso di Piombo', emoji: '🧱', weight: 10 }],
    rightPlateInitial: [],
    availableWeights: [
      { id: 'w_5_a', name: 'Peso 5 kg', emoji: '🧱', weight: 5 },
      { id: 'w_3_a', name: 'Peso 3 kg', emoji: '🧱', weight: 3 },
      { id: 'w_2_a', name: 'Peso 2 kg', emoji: '🧱', weight: 2 },
      { id: 'w_1_a', name: 'Peso 1 kg', emoji: '🧱', weight: 1 },
      { id: 'w_5_b', name: 'Peso 5 kg', emoji: '🧱', weight: 5 },
    ],
    targetQuestion: {
      textItalian: 'Posiziona i pesi sul piatto destro per equilibrare i 10 kg a sinistra.',
      expectedWeight: 10,
    },
    ruleExplanationItalian: '5 kg + 3 kg + 2 kg = 10 kg (oppure 5 + 5 = 10 kg).',
    hintItalian: 'Scegli pesi dalla cassa che sommati diano 10 kg.',
  },
  {
    id: 'bal_2_anfora_olio',
    nameItalian: "L'Anfora d'Olio d'Oliva",
    loreItalian: "Un'anfora sigillata da pesare con precisione.",
    difficulty: 'Facile',
    leftPlateInitial: [{ id: 'anfora_mistero', name: "Anfora d'Olio", emoji: '🏺', weight: 8, isMystery: true }],
    rightPlateInitial: [],
    availableWeights: [
      { id: 'w_5', name: 'Peso 5 kg', emoji: '🧱', weight: 5 },
      { id: 'w_3', name: 'Peso 3 kg', emoji: '🧱', weight: 3 },
      { id: 'w_2', name: 'Peso 2 kg', emoji: '🧱', weight: 2 },
      { id: 'w_1', name: 'Peso 1 kg', emoji: '🧱', weight: 1 },
      { id: 'w_4', name: 'Peso 4 kg', emoji: '🧱', weight: 4 },
    ],
    targetQuestion: {
      textItalian: 'Equilibra l’anfora misteriosa aggiungendo pesi sul piatto destro (8 kg).',
      mysteryItemId: 'anfora_mistero',
      expectedWeight: 8,
    },
    ruleExplanationItalian: "L'anfora pesa 8 kg (5 kg + 3 kg).",
    hintItalian: 'Osserva l’ago: quando raggiunge 0° hai trovato il peso esatto.',
  },
  {
    id: 'bal_3_grano_pagnotta',
    nameItalian: 'Il Granaio di Cerere',
    loreItalian: 'A sinistra ci sono 15 kg di grano, a destra c’è già una gemma da 3 kg.',
    difficulty: 'Facile',
    leftPlateInitial: [{ id: 'sacco_grano', name: 'Forziere Grano', emoji: '📦', weight: 15 }],
    rightPlateInitial: [{ id: 'pane', name: 'Moneta Bronzo', emoji: '🪙', weight: 3 }],
    availableWeights: [
      { id: 'w_10', name: 'Peso 10 kg', emoji: '🧱', weight: 10 },
      { id: 'w_5', name: 'Peso 5 kg', emoji: '🧱', weight: 5 },
      { id: 'w_2', name: 'Peso 2 kg', emoji: '🧱', weight: 2 },
      { id: 'w_2_b', name: 'Peso 2 kg', emoji: '🧱', weight: 2 },
      { id: 'w_1', name: 'Peso 1 kg', emoji: '🧱', weight: 1 },
    ],
    targetQuestion: {
      textItalian: 'Quanti kg mancano sul piatto destro per compensare 15 kg? (15 - 3 = 12 kg)',
      expectedWeight: 15,
    },
    ruleExplanationItalian: 'Sinistra = 15 kg. Destra ha 3 kg: aggiungi 10 kg + 2 kg = 12 kg.',
    hintItalian: 'Sottrai i 3 kg già presenti a destra dai 15 kg di sinistra.',
  },
  {
    id: 'bal_4_lingotti_oro',
    nameItalian: "I Lingotti d'Oro dell'Agorà",
    loreItalian: 'Due lingotti identici a sinistra contro uno a destra.',
    difficulty: 'Medio',
    leftPlateInitial: [
      { id: 'lingotto_1', name: 'Moneta d’Oro', emoji: '🪙', weight: 6 },
      { id: 'lingotto_2', name: 'Moneta d’Oro', emoji: '🪙', weight: 6 },
    ],
    rightPlateInitial: [{ id: 'lingotto_3', name: 'Moneta d’Oro', emoji: '🪙', weight: 6 }],
    availableWeights: [
      { id: 'w_6', name: 'Peso 6 kg', emoji: '🧱', weight: 6 },
      { id: 'w_4', name: 'Peso 4 kg', emoji: '🧱', weight: 4 },
      { id: 'w_2', name: 'Peso 2 kg', emoji: '🧱', weight: 2 },
      { id: 'w_3', name: 'Peso 3 kg', emoji: '🧱', weight: 3 },
      { id: 'w_1', name: 'Peso 1 kg', emoji: '🧱', weight: 1 },
    ],
    targetQuestion: {
      textItalian: 'Sinistra pesa 12 kg, destra ha 6 kg. Aggiungi 6 kg.',
      expectedWeight: 12,
    },
    ruleExplanationItalian: '12 - 6 = 6 kg da aggiungere sul piatto destro.',
    hintItalian: 'Togli idealmente 1 lingotto per lato: resta 6 kg a sinistra.',
  },
  {
    id: 'bal_5_cassa_spezie',
    nameItalian: 'La Cassa di Spezie di Tiro',
    loreItalian: 'Una cassa misteriosa viene bilanciata con contrappesi.',
    difficulty: 'Medio',
    leftPlateInitial: [{ id: 'cassa_spezie', name: 'Cassa di Spezie', emoji: '📦', weight: 14, isMystery: true }],
    rightPlateInitial: [{ id: 'contrappeso_4', name: 'Scudo Bronzo', emoji: '🛡️', weight: 4 }],
    availableWeights: [
      { id: 'w_10', name: 'Peso 10 kg', emoji: '🧱', weight: 10 },
      { id: 'w_5', name: 'Peso 5 kg', emoji: '🧱', weight: 5 },
      { id: 'w_3', name: 'Peso 3 kg', emoji: '🧱', weight: 3 },
      { id: 'w_2', name: 'Peso 2 kg', emoji: '🧱', weight: 2 },
      { id: 'w_1', name: 'Peso 1 kg', emoji: '🧱', weight: 1 },
    ],
    targetQuestion: {
      textItalian: 'Bilancia la cassa misteriosa aggiungendo i pesi mancanti a destra.',
      mysteryItemId: 'cassa_spezie',
      expectedWeight: 14,
    },
    ruleExplanationItalian: 'Cassa = 14 kg; 4 + 10 = 14 kg.',
    hintItalian: 'Destra ha già 4 kg: prova ad aggiungere il peso da 10 kg.',
  },
  {
    id: 'bal_6_cristalli_delfi',
    nameItalian: 'I Cristalli Sacri di Delfi',
    loreItalian: 'Due cristalli identici e una gemma sul piatto sinistro.',
    difficulty: 'Medio',
    leftPlateInitial: [
      { id: 'smeraldo_1', name: 'Cristallo', emoji: '💎', weight: 7 },
      { id: 'smeraldo_2', name: 'Cristallo', emoji: '💎', weight: 7 },
      { id: 'rubino', name: 'Runa', emoji: '🔮', weight: 4 },
    ],
    rightPlateInitial: [],
    availableWeights: [
      { id: 'w_10', name: 'Peso 10 kg', emoji: '🧱', weight: 10 },
      { id: 'w_5', name: 'Peso 5 kg', emoji: '🧱', weight: 5 },
      { id: 'w_3', name: 'Peso 3 kg', emoji: '🧱', weight: 3 },
      { id: 'w_2', name: 'Peso 2 kg', emoji: '🧱', weight: 2 },
      { id: 'w_1', name: 'Peso 1 kg', emoji: '🧱', weight: 1 },
      { id: 'w_2_b', name: 'Peso 2 kg', emoji: '🧱', weight: 2 },
    ],
    targetQuestion: {
      textItalian: 'Calcola 7 + 7 + 4 = 18 kg ed equilibra il piatto destro.',
      expectedWeight: 18,
    },
    ruleExplanationItalian: '10 kg + 5 kg + 3 kg = 18 kg.',
    hintItalian: 'Somma i tre cristalli a sinistra e forma 18 kg.',
  },
  {
    id: 'bal_7_calice_argento',
    nameItalian: "Il Calice d'Argento Reale",
    loreItalian: 'Corona reale e un blocco aggiuntivo sul piatto sinistro.',
    difficulty: 'Medio',
    leftPlateInitial: [
      { id: 'calice_mistero', name: 'Corona Reale', emoji: '👑', weight: 9, isMystery: true },
      { id: 'sabbia', name: 'Chiave', emoji: '🔑', weight: 3 },
    ],
    rightPlateInitial: [{ id: 'pietra', name: 'Runa', emoji: '🔮', weight: 2 }],
    availableWeights: [
      { id: 'w_10', name: 'Peso 10 kg', emoji: '🧱', weight: 10 },
      { id: 'w_5', name: 'Peso 5 kg', emoji: '🧱', weight: 5 },
      { id: 'w_3', name: 'Peso 3 kg', emoji: '🧱', weight: 3 },
      { id: 'w_2', name: 'Peso 2 kg', emoji: '🧱', weight: 2 },
      { id: 'w_1', name: 'Peso 1 kg', emoji: '🧱', weight: 1 },
    ],
    targetQuestion: {
      textItalian: 'Equilibra la bilancia portando il piatto destro a 12 kg.',
      mysteryItemId: 'calice_mistero',
      expectedWeight: 12,
    },
    ruleExplanationItalian: 'Corona (9) + Chiave (3) = 12 kg. Destra ha 2 kg + 10 kg = 12 kg.',
    hintItalian: 'A destra hai 2 kg: aggiungi 10 kg per raggiungere l’equilibrio.',
  },
  {
    id: 'bal_8_statuetta_bronzo',
    nameItalian: 'La Statuetta di Bronzo',
    loreItalian: 'Una reliquia forgiata al Pireo.',
    difficulty: 'Difficile',
    leftPlateInitial: [{ id: 'statua', name: 'Anfora Votiva', emoji: '🏺', weight: 17, isMystery: true }],
    rightPlateInitial: [],
    availableWeights: [
      { id: 'w_10', name: 'Peso 10 kg', emoji: '🧱', weight: 10 },
      { id: 'w_5', name: 'Peso 5 kg', emoji: '🧱', weight: 5 },
      { id: 'w_2', name: 'Peso 2 kg', emoji: '🧱', weight: 2 },
      { id: 'w_1_a', name: 'Peso 1 kg', emoji: '🧱', weight: 1 },
      { id: 'w_1_b', name: 'Peso 1 kg', emoji: '🧱', weight: 1 },
      { id: 'w_3', name: 'Peso 3 kg', emoji: '🧱', weight: 3 },
    ],
    targetQuestion: {
      textItalian: 'Equilibra i 17 kg combinando i pesi disponibili.',
      mysteryItemId: 'statua',
      expectedWeight: 17,
    },
    ruleExplanationItalian: '10 kg + 5 kg + 2 kg = 17 kg.',
    hintItalian: 'Inizia da 10 kg, aggiungi 5 kg e infine 2 kg.',
  },
  {
    id: 'bal_9_archimede',
    nameItalian: 'La Pesata di Archimede',
    loreItalian: 'Bronzo e meteorite contro contrappesi.',
    difficulty: 'Difficile',
    leftPlateInitial: [
      { id: 'bronzo', name: 'Scudo', emoji: '🛡️', weight: 20 },
      { id: 'meteorite', name: 'Cristallo', emoji: '💎', weight: 15, isMystery: true },
    ],
    rightPlateInitial: [
      { id: 'peso_destro_20', name: 'Peso 20 kg', emoji: '🧱', weight: 20 },
      { id: 'peso_destro_10', name: 'Peso 10 kg', emoji: '🧱', weight: 10 },
    ],
    availableWeights: [
      { id: 'w_5', name: 'Peso 5 kg', emoji: '🧱', weight: 5 },
      { id: 'w_3', name: 'Peso 3 kg', emoji: '🧱', weight: 3 },
      { id: 'w_2', name: 'Peso 2 kg', emoji: '🧱', weight: 2 },
      { id: 'w_1', name: 'Peso 1 kg', emoji: '🧱', weight: 1 },
    ],
    targetQuestion: {
      textItalian: 'Aggiungi il peso mancante a destra per pareggiare 35 kg.',
      mysteryItemId: 'meteorite',
      expectedWeight: 35,
    },
    ruleExplanationItalian: '35 - 30 = 5 kg.',
    hintItalian: 'Destra ha già 30 kg: aggiungi 5 kg.',
  },
  {
    id: 'bal_10_scrigni_gemelli',
    nameItalian: 'I Tre Scrigni Gemelli',
    loreItalian: 'Tre forzieri uguali da 8 kg ciascuno.',
    difficulty: 'Difficile',
    leftPlateInitial: [
      { id: 'scrigno_1', name: 'Forziere', emoji: '📦', weight: 8 },
      { id: 'scrigno_2', name: 'Forziere', emoji: '📦', weight: 8 },
      { id: 'scrigno_3', name: 'Forziere', emoji: '📦', weight: 8 },
    ],
    rightPlateInitial: [{ id: 'blocco_14', name: 'Peso 14 kg', emoji: '🧱', weight: 14 }],
    availableWeights: [
      { id: 'w_10', name: 'Peso 10 kg', emoji: '🧱', weight: 10 },
      { id: 'w_5', name: 'Peso 5 kg', emoji: '🧱', weight: 5 },
      { id: 'w_4', name: 'Peso 4 kg', emoji: '🧱', weight: 4 },
      { id: 'w_1', name: 'Peso 1 kg', emoji: '🧱', weight: 1 },
    ],
    targetQuestion: {
      textItalian: '3 × 8 = 24 kg. Destra ha 14 kg: aggiungi i 10 kg mancanti.',
      expectedWeight: 24,
    },
    ruleExplanationItalian: '14 + 10 = 24 kg.',
    hintItalian: '24 - 14 = 10 kg.',
  },
  {
    id: 'bal_11_forziere_corinto',
    nameItalian: 'Il Forziere di Corinto',
    loreItalian: 'Un forziere pesante da scomporre con precisione.',
    difficulty: 'Difficile',
    leftPlateInitial: [{ id: 'forziere', name: 'Moneta Tesoro', emoji: '🪙', weight: 27, isMystery: true }],
    rightPlateInitial: [],
    availableWeights: [
      { id: 'w_20', name: 'Peso 20 kg', emoji: '🧱', weight: 20 },
      { id: 'w_5', name: 'Peso 5 kg', emoji: '🧱', weight: 5 },
      { id: 'w_2', name: 'Peso 2 kg', emoji: '🧱', weight: 2 },
      { id: 'w_3', name: 'Peso 3 kg', emoji: '🧱', weight: 3 },
      { id: 'w_1', name: 'Peso 1 kg', emoji: '🧱', weight: 1 },
    ],
    targetQuestion: {
      textItalian: 'Bilancia i 27 kg del tesoro.',
      mysteryItemId: 'forziere',
      expectedWeight: 27,
    },
    ruleExplanationItalian: '20 + 5 + 2 = 27 kg.',
    hintItalian: 'Parti da 20 kg e aggiungi 5 + 2.',
  },
  {
    id: 'bal_12_bilancia_nemesi',
    nameItalian: 'La Bilancia di Nemesi',
    loreItalian: 'Reliquie sacre della dea della misura.',
    difficulty: 'Difficile',
    leftPlateInitial: [
      { id: 'urna', name: 'Anfora', emoji: '🏺', weight: 18 },
      { id: 'corona', name: 'Corona', emoji: '👑', weight: 12 },
    ],
    rightPlateInitial: [{ id: 'scudo_destro', name: 'Scudo', emoji: '🛡️', weight: 15 }],
    availableWeights: [
      { id: 'w_10', name: 'Peso 10 kg', emoji: '🧱', weight: 10 },
      { id: 'w_5', name: 'Peso 5 kg', emoji: '🧱', weight: 5 },
      { id: 'w_3', name: 'Peso 3 kg', emoji: '🧱', weight: 3 },
      { id: 'w_2', name: 'Peso 2 kg', emoji: '🧱', weight: 2 },
    ],
    targetQuestion: {
      textItalian: 'Sinistra = 30 kg, destra ha 15 kg. Completa l’equilibrio.',
      expectedWeight: 30,
    },
    ruleExplanationItalian: '10 kg + 5 kg = 15 kg mancanti.',
    hintItalian: '30 - 15 = 15 kg.',
  },
];

const RELICS = [
  { id: 'anfora', name: 'Anfora Greca', emoji: '🏺' },
  { id: 'cristallo', name: 'Cristallo Sacro', emoji: '💎' },
  { id: 'corona', name: 'Corona Reale', emoji: '👑' },
  { id: 'scudo', name: 'Scudo Oplitico', emoji: '🛡️' },
  { id: 'moneta', name: 'Moneta Antica', emoji: '🪙' },
  { id: 'chiave', name: 'Chiave d’Oro', emoji: '🔑' },
  { id: 'runa', name: 'Runa Arcana', emoji: '🔮' },
];

/**
 * Deterministic 10-Level × 8-Stage Campaign Generator for Libra Mercatoris.
 * Guarantees subset-sum solvability on availableWeights for every generated level.
 */
export function buildBalanceCampaignStage(
  levelNumber: number,
  stageNumber: number,
  customSeed?: number
): BalanceLevel {
  const lvl = Math.max(1, Math.min(10, Math.round(levelNumber)));
  const stg = Math.max(1, Math.min(8, Math.round(stageNumber)));
  const seed = customSeed !== undefined ? customSeed >>> 0 : ((lvl * 1031 + stg * 163 + 47) >>> 0);
  const prng = new PRNG(seed);

  const difficulty: 'Facile' | 'Medio' | 'Difficile' =
    lvl <= 3 ? 'Facile' : lvl <= 7 ? 'Medio' : 'Difficile';

  const relicA = RELICS[(lvl + stg) % RELICS.length];
  const relicB = RELICS[(lvl + stg + 2) % RELICS.length];

  // Construct target left & initial right weights based on tier
  const leftPlate: BalanceItem[] = [];
  const rightPlate: BalanceItem[] = [];
  let deltaNeeded = 10;
  let mysteryId: string | undefined;

  if (lvl <= 3) {
    const w = prng.nextRange(6, 16);
    const isMyst = lvl >= 2;
    mysteryId = isMyst ? 'myst_a' : undefined;
    leftPlate.push({ id: 'myst_a', name: relicA.name, emoji: relicA.emoji, weight: w, isMystery: isMyst });
    deltaNeeded = w;
  } else if (lvl <= 6) {
    const w = prng.nextRange(12, 24);
    const rOffset = prng.nextRange(2, 6);
    mysteryId = 'myst_a';
    leftPlate.push({ id: 'myst_a', name: relicA.name, emoji: relicA.emoji, weight: w, isMystery: true });
    rightPlate.push({ id: 'r_init', name: relicB.name, emoji: relicB.emoji, weight: rOffset });
    deltaNeeded = w - rOffset;
  } else if (lvl <= 8) {
    const eachW = prng.nextRange(5, 11);
    const count = lvl === 8 ? 3 : 2;
    for (let i = 0; i < count; i++) {
      leftPlate.push({ id: `rel_${i}`, name: relicA.name, emoji: relicA.emoji, weight: eachW });
    }
    const rOffset = prng.nextRange(3, 8);
    rightPlate.push({ id: 'r_init', name: relicB.name, emoji: relicB.emoji, weight: rOffset });
    deltaNeeded = count * eachW - rOffset;
  } else {
    // Livelli 9-10 Guardiano Finale: oggetto misterioso + peso extra a sinistra e contrappeso a destra
    const mystW = prng.nextRange(11, 22);
    const extraL = prng.nextRange(4, 9);
    const rightInitW = prng.nextRange(5, 10);
    mysteryId = 'myst_guard';
    leftPlate.push(
      { id: 'myst_guard', name: relicA.name, emoji: relicA.emoji, weight: mystW, isMystery: true },
      { id: 'extra_l', name: relicB.name, emoji: relicB.emoji, weight: extraL }
    );
    rightPlate.push({ id: 'r_init', name: 'Contrappeso', emoji: '🧱', weight: rightInitW });
    deltaNeeded = mystW + extraL - rightInitW;
  }

  // Decompose deltaNeeded into 2 or 3 guaranteed solution weights + distractors
  const solWeights: number[] = [];
  if (lvl <= 4) {
    const p1 = Math.max(1, Math.floor(deltaNeeded / 2));
    const p2 = deltaNeeded - p1;
    solWeights.push(p1, p2);
  } else {
    const p1 = Math.max(2, Math.floor(deltaNeeded * 0.45));
    const rem = deltaNeeded - p1;
    const p2 = Math.max(1, Math.floor(rem / 2));
    const p3 = rem - p2;
    solWeights.push(p1, p2, p3);
  }

  const distractors = [
    Math.max(1, prng.nextRange(1, 5)),
    prng.nextRange(3, 8),
  ];
  const rawBank = prng.shuffle([...solWeights, ...distractors]);
  const availableWeights: BalanceItem[] = rawBank.map((w, idx) => ({
    id: `w_${lvl}_${stg}_${idx}`,
    name: `Peso ${w} kg`,
    emoji: '🧱',
    weight: w,
  }));

  const totalLeftTarget = leftPlate.reduce((s, it) => s + it.weight, 0);

  return {
    id: `bal_L${lvl}_S${stg}_${seed}`,
    nameItalian:
      lvl === 10
        ? `Guardiano · Libra Suprema (${stg}/8)`
        : `Bilancia del Mercato (${stg}/8)`,
    loreItalian: 'Componi i pesi giusti sul piatto destro fino a portare l’ago a 0°.',
    difficulty,
    leftPlateInitial: leftPlate,
    rightPlateInitial: rightPlate,
    availableWeights,
    targetQuestion: {
      textItalian: `Aggiungi ${deltaNeeded} kg sul piatto destro per portare in pari i ${totalLeftTarget} kg del piatto sinistro.`,
      mysteryItemId: mysteryId,
      expectedWeight: totalLeftTarget,
    },
    ruleExplanationItalian: `Piatto sinistro = ${totalLeftTarget} kg. Combinazione risolutiva sul piatto destro: ${solWeights.join(' + ')} = ${deltaNeeded} kg.`,
    hintItalian: `Osserva l’ago centrale: mancano esattamente ${deltaNeeded} kg sul piatto destro.`,
  };
}

export function generateProceduralBalanceScale(
  difficulty: 'Facile' | 'Medio' | 'Difficile' = 'Medio',
  seed?: number
): BalanceLevel {
  const prng = new PRNG(seed ?? Date.now());
  const lvl =
    difficulty === 'Facile'
      ? prng.choice([1, 2, 3])
      : difficulty === 'Medio'
      ? prng.choice([4, 5, 6, 7])
      : prng.choice([8, 9, 10]);
  return buildBalanceCampaignStage(lvl, prng.nextRange(1, 8), prng.nextInt32());
}
