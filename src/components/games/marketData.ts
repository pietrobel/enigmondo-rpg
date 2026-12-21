export type MarketChallengeMode = 'EXACT_BUDGET' | 'SHOPPING_CHANGE';

export interface MarketCatalogItem {
  id: string;
  name: string;
  emoji: string;
  unitPrice: number;
  discountPercent?: number;
  offerThreeForTwo?: boolean;
}

export interface MarketLevel {
  id: string;
  levelNumber: number; // 1..12
  nameItalian: string;
  loreItalian: string;
  difficulty: 'Facile' | 'Medio' | 'Difficile' | 'Maestro';
  mode: MarketChallengeMode;
  targetTotal?: number;
  paidCoins?: number;
  items: MarketCatalogItem[];
  requiredQuantities?: Record<string, number>;
  suggestedSolution: Record<string, number>;
  hints: [string, string, string];
  ruleExplanationItalian: string;
}

export interface MarketItemReceiptLine {
  item: MarketCatalogItem;
  qty: number;
  freeUnits: number;
  paidUnits: number;
  grossTotal: number;
  offerSavings: number;
  discountSavings: number;
  netTotal: number;
}

export interface MarketCartSummary {
  lines: MarketItemReceiptLine[];
  grossTotal: number;
  offerSavings: number;
  discountSavings: number;
  netTotal: number;
}

export function computeMarketCartSummary(
  items: MarketCatalogItem[],
  quantities: Record<string, number>
): MarketCartSummary {
  const lines: MarketItemReceiptLine[] = [];
  let grossTotal = 0;
  let offerSavings = 0;
  let discountSavings = 0;
  let netTotal = 0;

  for (const item of items) {
    const qty = Math.max(0, Math.floor(quantities[item.id] || 0));
    if (qty === 0) continue;

    const freeUnits = item.offerThreeForTwo ? Math.floor(qty / 3) : 0;
    const paidUnits = qty - freeUnits;
    const itemGross = item.unitPrice * qty;
    const afterOffer = item.unitPrice * paidUnits;
    const itemOfferSaving = itemGross - afterOffer;
    const itemDiscountSaving = item.discountPercent
      ? Math.round((afterOffer * item.discountPercent) / 100)
      : 0;
    const itemNet = afterOffer - itemDiscountSaving;

    grossTotal += itemGross;
    offerSavings += itemOfferSaving;
    discountSavings += itemDiscountSaving;
    netTotal += itemNet;

    lines.push({
      item,
      qty,
      freeUnits,
      paidUnits,
      grossTotal: itemGross,
      offerSavings: itemOfferSaving,
      discountSavings: itemDiscountSaving,
      netTotal: itemNet,
    });
  }

  return { lines, grossTotal, offerSavings, discountSavings, netTotal };
}

export const HANDCRAFTED_MARKET_LEVELS: MarketLevel[] = [
  {
    id: 'mkt_01',
    levelNumber: 1,
    nameItalian: 'Il Banco del Fornaio',
    loreItalian: 'Componi una spesa che costi esattamente 15 fiorini usando i prodotti sul banco.',
    difficulty: 'Facile',
    mode: 'EXACT_BUDGET',
    targetTotal: 15,
    items: [
      { id: 'pane', name: 'Pane Speziato', emoji: '🍞', unitPrice: 3 },
      { id: 'mela', name: 'Mela Dorata', emoji: '🍎', unitPrice: 4 },
      { id: 'formaggio', name: 'Formaggio', emoji: '🧀', unitPrice: 5 },
      { id: 'sidro', name: 'Sidro di Mele', emoji: '🧃', unitPrice: 6 },
    ],
    suggestedSolution: { mela: 1, formaggio: 1, sidro: 1 },
    hints: [
      'Osserva i prezzi interi: 3, 4, 5 e 6 fiorini.',
      'Prova a sommare 3 prodotti diversi partendo dal più caro (6 fiorini).',
      '6 + 5 + 4 = 15 fiorini esatti (oppure 5 × 3 = 15)!',
    ],
    ruleExplanationItalian: 'Somma esatta senza eccedenze: 4 + 5 + 6 = 15 fiorini.',
  },
  {
    id: 'mkt_02',
    levelNumber: 2,
    nameItalian: 'Provviste del Viandante',
    loreItalian: 'Riempi il cesto per spendere esattamente 24 fiorini prima della partenza.',
    difficulty: 'Facile',
    mode: 'EXACT_BUDGET',
    targetTotal: 24,
    items: [
      { id: 'biscotti', name: 'Biscotti', emoji: '🍪', unitPrice: 4 },
      { id: 'corda', name: 'Corda Robusta', emoji: '🪢', unitPrice: 5 },
      { id: 'lanterna', name: 'Lanterna', emoji: '🏮', unitPrice: 7 },
      { id: 'mappa', name: 'Mappa Antica', emoji: '🗺️', unitPrice: 9 },
    ],
    suggestedSolution: { biscotti: 2, lanterna: 1, mappa: 1 },
    hints: [
      'Parti dall’oggetto più costoso (Mappa = 9 fiorini): quanto manca per arrivare a 24?',
      '24 − 9 = 15 fiorini da raggiungere con gli altri articoli.',
      'Aggiungi 1 Lanterna (7) e 2 Biscotti (4 + 4): 9 + 7 + 8 = 24 fiorini!',
    ],
    ruleExplanationItalian: 'Scomponi il budget target: 9 + 7 + (2 × 4) = 24 fiorini.',
  },
  {
    id: 'mkt_03',
    levelNumber: 3,
    nameItalian: "L'Erboristeria di Numeralia",
    loreItalian: 'Componi la mistura esatta per un valore totale di 32 fiorini.',
    difficulty: 'Facile',
    mode: 'EXACT_BUDGET',
    targetTotal: 32,
    items: [
      { id: 'foglia', name: 'Foglia di Menta', emoji: '🌿', unitPrice: 5 },
      { id: 'radice', name: 'Radice Lunare', emoji: '🫚', unitPrice: 6 },
      { id: 'ampolla', name: 'Ampolla Curativa', emoji: '🧪', unitPrice: 8 },
      { id: 'miele', name: 'Miele Dorato', emoji: '🍯', unitPrice: 11 },
    ],
    suggestedSolution: { foglia: 1, ampolla: 2, miele: 1 },
    hints: [
      'Con il Miele Dorato (11 fiorini) restano 32 − 11 = 21 fiorini da comporre.',
      'Prova a usare due Ampolle (8 + 8 = 16 fiorini).',
      '11 + 16 + 5 (Foglia di Menta) = 32 fiorini!',
    ],
    ruleExplanationItalian: 'Combinazione multipla: 11 + (2 × 8) + 5 = 32 fiorini.',
  },
  {
    id: 'mkt_04',
    levelNumber: 4,
    nameItalian: 'Lista dello Scriba e Resto',
    loreItalian: 'Acquista la lista richiesta e calcola il resto pagando con 50 fiorini.',
    difficulty: 'Medio',
    mode: 'SHOPPING_CHANGE',
    paidCoins: 50,
    items: [
      { id: 'pergamena', name: 'Pergamena', emoji: '📜', unitPrice: 12 },
      { id: 'inchiostro', name: 'Inchiostro Blu', emoji: '🖋️', unitPrice: 8 },
      { id: 'piuma', name: "Piuma d'Oca", emoji: '🪶', unitPrice: 5 },
      { id: 'ceralacca', name: 'Ceralacca', emoji: '🕯️', unitPrice: 4 },
    ],
    requiredQuantities: { pergamena: 2, inchiostro: 1 },
    suggestedSolution: { pergamena: 2, inchiostro: 1 },
    hints: [
      'Metti nel cesto 2 Pergamene e 1 Inchiostro Blu.',
      'Calcola la spesa: (2 × 12) + 8 = 24 + 8 = 32 fiorini.',
      'Pagando con 50 fiorini, il resto è 50 − 32 = 18 fiorini.',
    ],
    ruleExplanationItalian: 'Spesa = 2×12 + 8 = 32 fiorini; Resto = 50 − 32 = 18 fiorini.',
  },
  {
    id: 'mkt_05',
    levelNumber: 5,
    nameItalian: 'Il Banco del Fabbro',
    loreItalian: 'Completa l’ordine dell’officina e calcola il resto su 75 fiorini.',
    difficulty: 'Medio',
    mode: 'SHOPPING_CHANGE',
    paidCoins: 75,
    items: [
      { id: 'chiodi', name: "Chiodi d'Argento", emoji: '🔩', unitPrice: 7 },
      { id: 'scudo', name: 'Scudo Leggero', emoji: '🛡️', unitPrice: 18 },
      { id: 'cote', name: 'Cote Affilatrice', emoji: '🪨', unitPrice: 9 },
      { id: 'fibbia', name: 'Fibbia di Rame', emoji: '⚙️', unitPrice: 6 },
    ],
    requiredQuantities: { chiodi: 3, cote: 1, fibbia: 2 },
    suggestedSolution: { chiodi: 3, cote: 1, fibbia: 2 },
    hints: [
      'Inserisci 3 Chiodi, 1 Cote e 2 Fibbie (lascia fuori lo Scudo).',
      'Totale articoli: (3 × 7) + 9 + (2 × 6) = 21 + 9 + 12 = 42 fiorini.',
      'Calcola il resto da 75 fiorini: 75 − 42 = 33 fiorini.',
    ],
    ruleExplanationItalian: 'Spesa = 21 + 9 + 12 = 42 fiorini; Resto = 75 − 42 = 33 fiorini.',
  },
  {
    id: 'mkt_06',
    levelNumber: 6,
    nameItalian: 'Strumenti di Geometria',
    loreItalian: 'Prepara il corredo da disegno e calcola il resto esatto su 100 fiorini.',
    difficulty: 'Medio',
    mode: 'SHOPPING_CHANGE',
    paidCoins: 100,
    items: [
      { id: 'compasso', name: "Compasso d'Oro", emoji: '📐', unitPrice: 16 },
      { id: 'squadra', name: 'Squadra di Legno', emoji: '📏', unitPrice: 9 },
      { id: 'righello', name: 'Righello Graduato', emoji: '🪵', unitPrice: 7 },
      { id: 'gesso', name: 'Gesso Runico', emoji: '🪨', unitPrice: 4 },
    ],
    requiredQuantities: { compasso: 1, squadra: 2, righello: 3, gesso: 2 },
    suggestedSolution: { compasso: 1, squadra: 2, righello: 3, gesso: 2 },
    hints: [
      'Segui le quantità in lista: 1 Compasso, 2 Squadre, 3 Righelli e 2 Gessi.',
      'Somma le voci: 16 + 18 + 21 + 8 = 63 fiorini.',
      'Da 100 fiorini togli 63: il resto è 37 fiorini.',
    ],
    ruleExplanationItalian: '16 + (2×9) + (3×7) + (2×4) = 63 fiorini; Resto = 100 − 63 = 37 fiorini.',
  },
  {
    id: 'mkt_07',
    levelNumber: 7,
    nameItalian: 'Saldi di Sommaterra (-20% / -50%)',
    loreItalian: 'Approfitta degli sconti percentuali per spendere esattamente 47 fiorini netti.',
    difficulty: 'Medio',
    mode: 'EXACT_BUDGET',
    targetTotal: 47,
    items: [
      { id: 'mantello', name: 'Mantello Caldo', emoji: '🧥', unitPrice: 30, discountPercent: 20 },
      { id: 'guanti', name: 'Guanti di Lana', emoji: '🧤', unitPrice: 16, discountPercent: 50 },
      { id: 'cappello', name: 'Cappello a Punta', emoji: '🎩', unitPrice: 20, discountPercent: 25 },
      { id: 'sciarpa', name: 'Sciarpa Ricamata', emoji: '🧣', unitPrice: 10, discountPercent: 10 },
    ],
    suggestedSolution: { mantello: 1, cappello: 1, guanti: 1 },
    hints: [
      'Calcola prima i prezzi scontati: Mantello 30−20%=24; Guanti 16−50%=8; Cappello 20−25%=15; Sciarpa 10−10%=9.',
      'Somma Mantello (24) e Cappello (15) = 39 fiorini.',
      'Aggiungi i Guanti (8 fiorini): 24 + 15 + 8 = 47 fiorini!',
    ],
    ruleExplanationItalian: 'Prezzi netti: 24 (Mantello -20%) + 15 (Cappello -25%) + 8 (Guanti -50%) = 47 fiorini.',
  },
  {
    id: 'mkt_08',
    levelNumber: 8,
    nameItalian: 'Promozione 3×2 del Mercato',
    loreItalian: 'Sfrutta le offerte 3×2 (prendi 3, paghi 2!) per arrivare esattamente a 53 fiorini.',
    difficulty: 'Difficile',
    mode: 'EXACT_BUDGET',
    targetTotal: 53,
    items: [
      { id: 'pozione', name: 'Pozione Lucente', emoji: '🧪', unitPrice: 10, offerThreeForTwo: true },
      { id: 'cristallo', name: 'Cristallo Quarzo', emoji: '💎', unitPrice: 12, offerThreeForTwo: true },
      { id: 'bussola', name: 'Bussola d’Ottone', emoji: '🧭', unitPrice: 14 },
      { id: 'lanterna', name: 'Lanterna di Ferro', emoji: '🔦', unitPrice: 9 },
    ],
    suggestedSolution: { pozione: 3, cristallo: 3, lanterna: 1 },
    hints: [
      'Con il 3×2 ogni 3 pezzi uguali ne paghi solo 2: 3 Pozioni costano 20f e 3 Cristalli costano 24f.',
      'Sommando 3 Pozioni (20f) + 3 Cristalli (24f) ottieni 44 fiorini.',
      'Aggiungi 1 Lanterna (9f): 44 + 9 = 53 fiorini esatti!',
    ],
    ruleExplanationItalian: '3 Pozioni (paghi 2 = 20f) + 3 Cristalli (paghi 2 = 24f) + 1 Lanterna (9f) = 53 fiorini.',
  },
  {
    id: 'mkt_09',
    levelNumber: 9,
    nameItalian: 'Sconti al Gran Bazaario',
    loreItalian: 'Applica gli sconti alla lista richiesta e calcola il resto pagando con 100 fiorini.',
    difficulty: 'Difficile',
    mode: 'SHOPPING_CHANGE',
    paidCoins: 100,
    items: [
      { id: 'clessidra', name: 'Clessidra', emoji: '⏳', unitPrice: 40, discountPercent: 25 },
      { id: 'lente', name: 'Lente Cristallo', emoji: '🔍', unitPrice: 20, discountPercent: 10 },
      { id: 'diario', name: 'Diario Rilegato', emoji: '📓', unitPrice: 16, discountPercent: 25 },
      { id: 'segnalibro', name: 'Segnalibro Oro', emoji: '🔖', unitPrice: 8, discountPercent: 50 },
    ],
    requiredQuantities: { clessidra: 1, lente: 2, diario: 1 },
    suggestedSolution: { clessidra: 1, lente: 2, diario: 1 },
    hints: [
      'Clessidra: 40 − 25% = 30f. Lente: 20 − 10% = 18f (×2 = 36f). Diario: 16 − 25% = 12f.',
      'Somma netta: 30 + 36 + 12 = 78 fiorini.',
      'Resto da 100 fiorini: 100 − 78 = 22 fiorini.',
    ],
    ruleExplanationItalian: 'Totale scontato = 30 + 36 + 12 = 78 fiorini; Resto = 100 − 78 = 22 fiorini.',
  },
  {
    id: 'mkt_10',
    levelNumber: 10,
    nameItalian: 'Sconto + 3×2 Combinati',
    loreItalian: 'Combina offerte 3×2 e sconti percentuali per spendere esattamente 70 fiorini.',
    difficulty: 'Difficile',
    mode: 'EXACT_BUDGET',
    targetTotal: 70,
    items: [
      { id: 'tomo', name: 'Tomo Aritmetica', emoji: '📘', unitPrice: 20, discountPercent: 10, offerThreeForTwo: true },
      { id: 'astrolabio', name: 'Astrolabio', emoji: '⚙️', unitPrice: 24, discountPercent: 25 },
      { id: 'pergamena', name: 'Pergamena Runica', emoji: '📜', unitPrice: 10, discountPercent: 20, offerThreeForTwo: true },
      { id: 'sigillo', name: 'Sigillo Reale', emoji: '👑', unitPrice: 15 },
    ],
    suggestedSolution: { tomo: 3, astrolabio: 1, pergamena: 3 },
    hints: [
      'Con 3×2 + sconto: prima calcoli i pezzi pagati (2 su 3), poi togli la percentuale.',
      '3 Tomi: 2×20=40f − 10% = 36f. 3 Pergamene: 2×10=20f − 20% = 16f. 1 Astrolabio: 24 − 25% = 18f.',
      '36 + 18 + 16 = 70 fiorini esatti!',
    ],
    ruleExplanationItalian: '3 Tomi (36f) + 1 Astrolabio (18f) + 3 Pergamene (16f) = 70 fiorini.',
  },
  {
    id: 'mkt_11',
    levelNumber: 11,
    nameItalian: "Fornitura dell'Accademia",
    loreItalian: 'Appronta la fornitura completa e calcola il resto esatto su 150 fiorini.',
    difficulty: 'Maestro',
    mode: 'SHOPPING_CHANGE',
    paidCoins: 150,
    items: [
      { id: 'sfera', name: 'Sfera Armillare', emoji: '🌐', unitPrice: 60, discountPercent: 25 },
      { id: 'quaderno', name: 'Quaderno Cifrato', emoji: '📒', unitPrice: 15, discountPercent: 20, offerThreeForTwo: true },
      { id: 'calamaio', name: "Calamaio d'Argento", emoji: '🏺', unitPrice: 20, discountPercent: 10 },
      { id: 'punta', name: 'Punta di Bronzo', emoji: '✒️', unitPrice: 8, offerThreeForTwo: true },
    ],
    requiredQuantities: { sfera: 1, quaderno: 3, calamaio: 2 },
    suggestedSolution: { sfera: 1, quaderno: 3, calamaio: 2 },
    hints: [
      '1 Sfera = 60 − 25% = 45f. 2 Calamai = 2 × (20 − 10%) = 2 × 18 = 36f.',
      '3 Quaderni (3×2 + 20%): paghi 2×15=30f, togli il 20% (6f) → 24f.',
      'Spesa totale = 45 + 24 + 36 = 105f; Resto da 150f = 45 fiorini.',
    ],
    ruleExplanationItalian: 'Netto = 45 + 24 + 36 = 105 fiorini; Resto = 150 − 105 = 45 fiorini.',
  },
  {
    id: 'mkt_12',
    levelNumber: 12,
    nameItalian: 'Sfida Finale del Gran Mercante',
    loreItalian: 'Supera il controllo di cassa finale su 200 fiorini tra doppie offerte e sconti.',
    difficulty: 'Maestro',
    mode: 'SHOPPING_CHANGE',
    paidCoins: 200,
    items: [
      { id: 'corona', name: "Corona d'Ottone", emoji: '👑', unitPrice: 80, discountPercent: 25 },
      { id: 'gemma', name: 'Gemma di Pitagora', emoji: '💠', unitPrice: 25, discountPercent: 20, offerThreeForTwo: true },
      { id: 'rotolo', name: "Rotolo d'Archimede", emoji: '📜', unitPrice: 30, discountPercent: 10 },
      { id: 'moneta', name: 'Moneta Reale', emoji: '🪙', unitPrice: 12, discountPercent: 50, offerThreeForTwo: true },
    ],
    requiredQuantities: { corona: 1, gemma: 3, rotolo: 2, moneta: 3 },
    suggestedSolution: { corona: 1, gemma: 3, rotolo: 2, moneta: 3 },
    hints: [
      'Corona: 80 − 25% = 60f. 2 Rotoli: 2 × (30 − 10%) = 2 × 27 = 54f.',
      '3 Gemme (3×2 − 20%): 2×25=50f − 20% = 40f. 3 Monete (3×2 − 50%): 2×12=24f − 50% = 12f.',
      'Spesa = 60 + 40 + 54 + 12 = 166f; Resto su 200f = 34 fiorini.',
    ],
    ruleExplanationItalian: '60 + 40 + 54 + 12 = 166 fiorini; Resto = 200 − 166 = 34 fiorini.',
  },
];
