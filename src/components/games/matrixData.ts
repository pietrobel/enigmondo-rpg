import { PRNG } from '../../core/prng.ts';

export interface MatrixFigure {
  id: string;
  glyph: string; // e.g. '▲', '◆', '●', '★', '✚', '⬟'
  rotation: number; // 0, 90, 180, 270
  fillType: 'outline' | 'solid' | 'striped';
  secondaryGlyph?: string; // e.g. inner dot '•'
  label?: string;
}

export interface MatrixCellData {
  figure: MatrixFigure;
  isTarget?: boolean;
}

export interface LogicMatrixLevel {
  id: string;
  nameItalian: string;
  loreItalian: string;
  difficulty: 'Facile' | 'Medio' | 'Difficile';
  gridSize: 2 | 3;
  targetRow: number;
  targetCol: number;
  grid: MatrixCellData[][];
  correctFigure: MatrixFigure;
  candidateFigures: MatrixFigure[];
  ruleExplanationItalian: string;
  hintItalian: string;
}

function makeFig(
  id: string,
  glyph: string,
  rotation = 0,
  fillType: 'outline' | 'solid' | 'striped' = 'solid',
  secondaryGlyph?: string,
  label?: string
): MatrixFigure {
  return { id, glyph, rotation, fillType, secondaryGlyph, label };
}

/**
 * 12 Curated, pedagogically graded Progressive Logic Matrices.
 */
export const HANDCRAFTED_MATRIX_LEVELS: LogicMatrixLevel[] = [
  {
    id: 'matr_1_rot_triangolo',
    nameItalian: 'La Runa di Talete',
    loreItalian: 'Tra i rami della Silva Matricum, un simbolo sacro di pietra ruota seguendo il cammino del sole.',
    difficulty: 'Facile',
    gridSize: 2,
    targetRow: 1,
    targetCol: 1,
    correctFigure: makeFig('c1', '▲', 270, 'solid', undefined, '270°'),
    candidateFigures: [
      makeFig('w1', '▲', 0, 'solid', undefined, '0°'),
      makeFig('w2', '▲', 90, 'solid', undefined, '90°'),
      makeFig('w3', '▲', 180, 'solid', undefined, '180°'),
      makeFig('c1', '▲', 270, 'solid', undefined, '270°'),
      makeFig('w4', '◆', 0, 'solid', undefined, 'Rombo'),
    ],
    grid: [
      [{ figure: makeFig('f1', '▲', 0) }, { figure: makeFig('f2', '▲', 90) }],
      [{ figure: makeFig('f3', '▲', 180) }, { figure: makeFig('f4', '▲', 270), isTarget: true }],
    ],
    ruleExplanationItalian: 'Rotazione oraria costante di 90°: 0° → 90° → 180° → 270°.',
    hintItalian: 'La figura ruota ogni volta di un quarto di giro in senso orario (+90°).',
  },
  {
    id: 'matr_2_freccia_specchio',
    nameItalian: "Lo Specchio dell'Iride",
    loreItalian: 'Le superfici cristalline riflettono le direzioni creando una doppia simmetria ortogonale.',
    difficulty: 'Facile',
    gridSize: 2,
    targetRow: 1,
    targetCol: 1,
    correctFigure: makeFig('c2', '➤', 270, 'solid', undefined, '270°'),
    candidateFigures: [
      makeFig('w1', '➤', 0, 'solid', undefined, '0°'),
      makeFig('w2', '➤', 90, 'solid', undefined, '90°'),
      makeFig('w3', '➤', 180, 'solid', undefined, '180°'),
      makeFig('c2', '➤', 270, 'solid', undefined, '270°'),
      makeFig('w4', '◆', 90, 'solid', undefined, 'Rombo'),
    ],
    grid: [
      [{ figure: makeFig('f1', '➤', 0) }, { figure: makeFig('f2', '➤', 180) }],
      [{ figure: makeFig('f3', '➤', 90) }, { figure: makeFig('f4', '➤', 270), isTarget: true }],
    ],
    ruleExplanationItalian: 'Simmetria ortogonale: la prima riga oppone destra e sinistra; la seconda riga oppone basso e alto.',
    hintItalian: 'Ciascuna riga mostra frecce che puntano in direzioni opposte!',
  },
  {
    id: 'matr_3_vertici_lati',
    nameItalian: 'La Scala dei Poligoni',
    loreItalian: "Il numero di angoli scolpiti nella roccia cresce di un'unità a ogni varco superato.",
    difficulty: 'Facile',
    gridSize: 2,
    targetRow: 1,
    targetCol: 1,
    correctFigure: makeFig('c3', '⬡', 0, 'solid', undefined, '6 lati'),
    candidateFigures: [
      makeFig('w1', '▲', 0, 'solid', undefined, '3 lati'),
      makeFig('w2', '■', 0, 'solid', undefined, '4 lati'),
      makeFig('w3', '⬟', 0, 'solid', undefined, '5 lati'),
      makeFig('c3', '⬡', 0, 'solid', undefined, '6 lati'),
      makeFig('w4', '●', 0, 'solid', undefined, 'Cerchio'),
    ],
    grid: [
      [{ figure: makeFig('f1', '▲', 0) }, { figure: makeFig('f2', '■', 0) }],
      [{ figure: makeFig('f3', '⬟', 0) }, { figure: makeFig('f4', '⬡', 0), isTarget: true }],
    ],
    ruleExplanationItalian: 'Incremento del numero di lati: Triangolo (3) → Quadrato (4) → Pentagono (5) → Esagono (6).',
    hintItalian: 'Conta il numero di lati di ciascun poligono: 3, 4, 5...',
  },
  {
    id: 'matr_4_pieno_vuoto',
    nameItalian: 'La Notte e il Giorno',
    loreItalian: 'Le energie solari e lunari si alternano in una scacchiera di pienezza e trasparenza.',
    difficulty: 'Medio',
    gridSize: 2,
    targetRow: 1,
    targetCol: 1,
    correctFigure: makeFig('c4', '◆', 0, 'outline', undefined, 'Vuoto'),
    candidateFigures: [
      makeFig('w1', '◆', 0, 'solid', undefined, 'Pieno'),
      makeFig('c4', '◆', 0, 'outline', undefined, 'Vuoto'),
      makeFig('w2', '●', 0, 'outline', undefined, 'Cerchio'),
      makeFig('w3', '■', 0, 'solid', undefined, 'Quadrato'),
      makeFig('w4', '★', 0, 'solid', undefined, 'Stella'),
    ],
    grid: [
      [{ figure: makeFig('f1', '●', 0, 'solid') }, { figure: makeFig('f2', '●', 0, 'outline') }],
      [{ figure: makeFig('f3', '◆', 0, 'solid') }, { figure: makeFig('f4', '◆', 0, 'outline'), isTarget: true }],
    ],
    ruleExplanationItalian: 'Stessa forma lungo la riga, ma la seconda colonna trasforma il riempimento da pieno a vuoto.',
    hintItalian: 'La forma resta quella della riga, il riempimento passa da pieno a contorno.',
  },
  {
    id: 'matr_5_nucleo_interno',
    nameItalian: "L'Orbita del Nucleo",
    loreItalian: 'Un punto misterioso gravita al centro dei poligoni secondo una precisa regola.',
    difficulty: 'Medio',
    gridSize: 2,
    targetRow: 1,
    targetCol: 1,
    correctFigure: makeFig('c5', '▲', 0, 'solid', '•', 'Con nucleo'),
    candidateFigures: [
      makeFig('w1', '▲', 0, 'solid', undefined, 'Senza punto'),
      makeFig('c5', '▲', 0, 'solid', '•', 'Con nucleo'),
      makeFig('w2', '■', 0, 'solid', '•', 'Quadrato'),
      makeFig('w3', '●', 0, 'solid', '•', 'Cerchio'),
      makeFig('w4', '▲', 180, 'solid', '•', 'Capovolto'),
    ],
    grid: [
      [{ figure: makeFig('f1', '■', 0) }, { figure: makeFig('f2', '■', 0, 'solid', '•') }],
      [{ figure: makeFig('f3', '▲', 0) }, { figure: makeFig('f4', '▲', 0, 'solid', '•'), isTarget: true }],
    ],
    ruleExplanationItalian: 'Aggiunta del nucleo interno nella seconda colonna conservando la forma della riga.',
    hintItalian: 'Cosa appare al centro passando dalla prima alla seconda colonna?',
  },
  {
    id: 'matr_6_matrice_3x3_rot',
    nameItalian: 'Il Quadrante dei Venti (3×3)',
    loreItalian: 'Una stele 3×3 in cui la barra ruota costantemente di 45° a ogni casella.',
    difficulty: 'Medio',
    gridSize: 3,
    targetRow: 2,
    targetCol: 2,
    correctFigure: makeFig('c6', '|', 0, 'solid', undefined, 'Verticale'),
    candidateFigures: [
      makeFig('c6', '|', 0, 'solid', undefined, 'Verticale'),
      makeFig('w1', '/', 0, 'solid', undefined, 'Diagonale /'),
      makeFig('w2', '—', 0, 'solid', undefined, 'Orizzontale'),
      makeFig('w3', '\\', 0, 'solid', undefined, 'Diagonale \\'),
      makeFig('w4', '✚', 0, 'solid', undefined, 'Croce'),
      makeFig('w5', '●', 0, 'solid', undefined, 'Cerchio'),
    ],
    grid: [
      [{ figure: makeFig('f1', '|') }, { figure: makeFig('f2', '/') }, { figure: makeFig('f3', '—') }],
      [{ figure: makeFig('f4', '\\') }, { figure: makeFig('f5', '|') }, { figure: makeFig('f6', '/') }],
      [{ figure: makeFig('f7', '—') }, { figure: makeFig('f8', '\\') }, { figure: makeFig('f9', '|'), isTarget: true }],
    ],
    ruleExplanationItalian: 'Rotazione continua a passi di 45°: | → / → — → \\ → |.',
    hintItalian: 'La barra ruota di 45° in senso orario a ogni passaggio.',
  },
  {
    id: 'matr_7_quadrato_latino',
    nameItalian: 'Il Sigillo di Mileto (3×3)',
    loreItalian: "L'ordine perfetto del quadrato latino: nessuna forma può ripetersi nella stessa riga o colonna.",
    difficulty: 'Medio',
    gridSize: 3,
    targetRow: 2,
    targetCol: 2,
    correctFigure: makeFig('c7', '■', 0, 'solid', undefined, 'Quadrato'),
    candidateFigures: [
      makeFig('w1', '▲', 0, 'solid', undefined, 'Triangolo'),
      makeFig('w2', '●', 0, 'solid', undefined, 'Cerchio'),
      makeFig('c7', '■', 0, 'solid', undefined, 'Quadrato'),
      makeFig('w3', '★', 0, 'solid', undefined, 'Stella'),
      makeFig('w4', '◆', 0, 'solid', undefined, 'Rombo'),
    ],
    grid: [
      [{ figure: makeFig('f1', '▲') }, { figure: makeFig('f2', '■') }, { figure: makeFig('f3', '●') }],
      [{ figure: makeFig('f4', '■') }, { figure: makeFig('f5', '●') }, { figure: makeFig('f6', '▲') }],
      [{ figure: makeFig('f7', '●') }, { figure: makeFig('f8', '▲') }, { figure: makeFig('f9', '■'), isTarget: true }],
    ],
    ruleExplanationItalian: 'Quadrato Latino: ogni riga e colonna contiene un Triangolo, un Cerchio e un Quadrato.',
    hintItalian: 'Quale delle 3 figure manca nella terza riga e nella terza colonna?',
  },
  {
    id: 'matr_8_unione_tratti',
    nameItalian: 'La Fusione delle Linee',
    loreItalian: 'La cella destra sovrappone o fonde gli elementi presenti lungo il percorso.',
    difficulty: 'Difficile',
    gridSize: 2,
    targetRow: 1,
    targetCol: 1,
    correctFigure: makeFig('c8', '✖', 0, 'solid', undefined, 'Croce X'),
    candidateFigures: [
      makeFig('w1', '/', 0, 'solid', undefined, 'Barra /'),
      makeFig('w2', '\\', 0, 'solid', undefined, 'Barra \\'),
      makeFig('c8', '✖', 0, 'solid', undefined, 'Croce X'),
      makeFig('w3', '✚', 0, 'solid', undefined, 'Croce +'),
      makeFig('w4', '■', 0, 'solid', undefined, 'Quadrato'),
    ],
    grid: [
      [{ figure: makeFig('f1', '—') }, { figure: makeFig('f2', '|') }],
      [{ figure: makeFig('f3', '/') }, { figure: makeFig('f4', '✖'), isTarget: true }],
    ],
    ruleExplanationItalian: 'Le barre diagonali / e \\ si sovrappongono nella croce diagonale ✖.',
    hintItalian: 'Sovrapponi le due diagonali / e \\ per ottenere il simbolo composto.',
  },
  {
    id: 'matr_9_conteggio_stelle',
    nameItalian: 'La Costellazione delle Pleiadi',
    loreItalian: 'Il numero di gemme celesti aumenta gradualmente scendendo verso il cuore della foresta.',
    difficulty: 'Difficile',
    gridSize: 2,
    targetRow: 1,
    targetCol: 1,
    correctFigure: makeFig('c9', '★★★', 0, 'solid', undefined, '3 stelle'),
    candidateFigures: [
      makeFig('w1', '★', 0, 'solid', undefined, '1 stella'),
      makeFig('w2', '★★', 0, 'solid', undefined, '2 stelle'),
      makeFig('c9', '★★★', 0, 'solid', undefined, '3 stelle'),
      makeFig('w3', '★★★★', 0, 'solid', undefined, '4 stelle'),
      makeFig('w4', '●●●', 0, 'solid', undefined, '3 cerchi'),
    ],
    grid: [
      [{ figure: makeFig('f1', '●') }, { figure: makeFig('f2', '●●') }],
      [{ figure: makeFig('f3', '★★') }, { figure: makeFig('f4', '★★★'), isTarget: true }],
    ],
    ruleExplanationItalian: 'Da sinistra a destra ogni riga aggiunge +1 simbolo conservando la forma della riga.',
    hintItalian: 'Conta quanti simboli ci sono nella prima colonna e aggiungi 1.',
  },
  {
    id: 'matr_10_raven_doppio',
    nameItalian: "L'Arcano di Raven (3×3)",
    loreItalian: 'Le forme cambiano lungo le colonne, mentre il riempimento cambia lungo le righe.',
    difficulty: 'Difficile',
    gridSize: 3,
    targetRow: 2,
    targetCol: 2,
    correctFigure: makeFig('c10', '◆', 0, 'outline', undefined, 'Rombo vuoto'),
    candidateFigures: [
      makeFig('w1', '▲', 0, 'outline', undefined, 'Triangolo'),
      makeFig('w2', '■', 0, 'solid', undefined, 'Quadrato'),
      makeFig('w3', '◆', 0, 'solid', undefined, 'Rombo pieno'),
      makeFig('c10', '◆', 0, 'outline', undefined, 'Rombo vuoto'),
      makeFig('w4', '●', 0, 'outline', undefined, 'Cerchio'),
    ],
    grid: [
      [{ figure: makeFig('f1', '▲', 0, 'solid') }, { figure: makeFig('f2', '■', 0, 'solid') }, { figure: makeFig('f3', '◆', 0, 'solid') }],
      [{ figure: makeFig('f4', '▲', 0, 'striped') }, { figure: makeFig('f5', '■', 0, 'striped') }, { figure: makeFig('f6', '◆', 0, 'striped') }],
      [{ figure: makeFig('f7', '▲', 0, 'outline') }, { figure: makeFig('f8', '■', 0, 'outline') }, { figure: makeFig('f9', '◆', 0, 'outline'), isTarget: true }],
    ],
    ruleExplanationItalian: 'Colonna 3 = Rombo ◆; Riga 3 = contorno vuoto.',
    hintItalian: 'Combina la forma della colonna 3 con lo stile della riga 3.',
  },
  {
    id: 'matr_11_rot_inversione',
    nameItalian: 'La Ruota della Fenice',
    loreItalian: 'I quattro quadranti uniscono moto circolare e completamento dei punti cardinali.',
    difficulty: 'Difficile',
    gridSize: 2,
    targetRow: 1,
    targetCol: 1,
    correctFigure: makeFig('c11', '◐', 180, 'solid', undefined, '180°'),
    candidateFigures: [
      makeFig('w1', '◐', 0, 'solid', undefined, '0°'),
      makeFig('w2', '◐', 90, 'solid', undefined, '90°'),
      makeFig('c11', '◐', 180, 'solid', undefined, '180°'),
      makeFig('w3', '◐', 270, 'solid', undefined, '270°'),
      makeFig('w4', '●', 0, 'solid', undefined, 'Cerchio'),
    ],
    grid: [
      [{ figure: makeFig('f1', '◐', 0) }, { figure: makeFig('f2', '◐', 90) }],
      [{ figure: makeFig('f3', '◐', 270) }, { figure: makeFig('f4', '◐', 180), isTarget: true }],
    ],
    ruleExplanationItalian: 'Le quattro celle coprono tutte e quattro le rotazioni ortogonali (0°, 90°, 180°, 270°).',
    hintItalian: 'Quale dei quattro orientamenti cardinali manca nel quadrante finale?',
  },
  {
    id: 'matr_12_matrice_suprema',
    nameItalian: "L'Ippocrate di Mileto (3×3)",
    loreItalian: "L'enigma sommo della Silva Matricum, inciso sul tronco della quercia centenaria.",
    difficulty: 'Difficile',
    gridSize: 3,
    targetRow: 2,
    targetCol: 2,
    correctFigure: makeFig('c12', '★', 180, 'solid', undefined, 'Stella 180°'),
    candidateFigures: [
      makeFig('w1', '▲', 180, 'solid', undefined, 'Triangolo'),
      makeFig('w2', '◆', 180, 'solid', undefined, 'Rombo'),
      makeFig('c12', '★', 180, 'solid', undefined, 'Stella 180°'),
      makeFig('w3', '★', 0, 'solid', undefined, 'Stella 0°'),
      makeFig('w4', '●', 0, 'solid', undefined, 'Cerchio'),
    ],
    grid: [
      [{ figure: makeFig('f1', '▲', 0) }, { figure: makeFig('f2', '◆', 0) }, { figure: makeFig('f3', '★', 0) }],
      [{ figure: makeFig('f4', '▲', 90) }, { figure: makeFig('f5', '◆', 90) }, { figure: makeFig('f6', '★', 90) }],
      [{ figure: makeFig('f7', '▲', 180) }, { figure: makeFig('f8', '◆', 180) }, { figure: makeFig('f9', '★', 180), isTarget: true }],
    ],
    ruleExplanationItalian: 'Colonna 3 = Stella ★; Riga 3 = rotazione 180°.',
    hintItalian: 'Colonna 3 ha le stelle! Riga 3 ha rotazione 180°.',
  },
];

const ROT_SHAPES = ['▲', '➤', '◐'];
const LATIN_SHAPES = ['▲', '■', '●', '◆', '★', '⬟'];
const FILL_MODES: Array<'solid' | 'striped' | 'outline'> = ['solid', 'striped', 'outline'];

/**
 * Deterministic 10-Level × 8-Stage Campaign Generator for Silva Matricum.
 */
export function buildMatrixCampaignStage(
  levelNumber: number,
  stageNumber: number,
  customSeed?: number
): LogicMatrixLevel {
  const lvl = Math.max(1, Math.min(10, Math.round(levelNumber)));
  const stg = Math.max(1, Math.min(8, Math.round(stageNumber)));
  const seed = customSeed !== undefined ? customSeed >>> 0 : ((lvl * 1013 + stg * 131 + 29) >>> 0);
  const prng = new PRNG(seed);

  const difficulty: 'Facile' | 'Medio' | 'Difficile' =
    lvl <= 3 ? 'Facile' : lvl <= 7 ? 'Medio' : 'Difficile';

  if (lvl <= 2) {
    // 2x2 Rotazione oraria/antioraria di +90°
    const glyph = ROT_SHAPES[(lvl + stg + prng.nextRange(0, 2)) % ROT_SHAPES.length];
    const startRot = prng.choice([0, 90, 180, 270]);
    const dir = stg % 2 === 0 ? 270 : 90; // +90° or -90°
    const rots = [0, 1, 2, 3].map((k) => (startRot + k * dir) % 360);
    const correct = makeFig('c', glyph, rots[3], 'solid', undefined, `${rots[3]}°`);
    const alt = prng.choice(LATIN_SHAPES.filter((s) => s !== glyph));
    const candidates = prng.shuffle([
      correct,
      makeFig('w1', glyph, rots[0], 'solid', undefined, `${rots[0]}°`),
      makeFig('w2', glyph, rots[1], 'solid', undefined, `${rots[1]}°`),
      makeFig('w3', glyph, rots[2], 'solid', undefined, `${rots[2]}°`),
      makeFig('w4', alt, rots[3], 'solid', undefined, 'Altra forma'),
    ]);
    return {
      id: `matr_L${lvl}_S${stg}_${seed}`,
      nameItalian: `Bussola delle Rune (${stg}/8)`,
      loreItalian: 'Segui la rotazione geometrica lungo le quattro pietre del sentiero.',
      difficulty,
      gridSize: 2,
      targetRow: 1,
      targetCol: 1,
      grid: [
        [{ figure: makeFig('f1', glyph, rots[0]) }, { figure: makeFig('f2', glyph, rots[1]) }],
        [{ figure: makeFig('f3', glyph, rots[2]) }, { figure: { ...correct }, isTarget: true }],
      ],
      correctFigure: correct,
      candidateFigures: candidates,
      ruleExplanationItalian: `Rotazione costante di ${dir === 90 ? '+90° orari' : '-90° antiorari'} ad ogni cella.`,
      hintItalian: 'Osserva di quanti gradi gira la figura da sinistra a destra e dall’alto al basso.',
    };
  }

  if (lvl <= 4) {
    // 2x2 Poligoni / Riempimenti / Nucleo interno
    const shapes = prng.shuffle(['▲', '■', '●', '◆', '★']);
    const sTop = shapes[0];
    const sBot = shapes[1];
    const variant = stg % 2;
    if (variant === 0) {
      const f1 = prng.choice(['solid', 'striped'] as const);
      const f2 = f1 === 'solid' ? 'outline' : 'solid';
      const correct = makeFig('c', sBot, 0, f2, undefined, f2 === 'outline' ? 'Contorno' : 'Pieno');
      const candidates = prng.shuffle([
        correct,
        makeFig('w1', sBot, 0, f1, undefined, f1 === 'solid' ? 'Pieno' : 'Tratto'),
        makeFig('w2', sTop, 0, f2, undefined, 'Altra forma'),
        makeFig('w3', shapes[2], 0, f2, undefined, 'Altra forma'),
        makeFig('w4', sBot, 0, 'striped', '•', 'Con nucleo'),
      ]);
      return {
        id: `matr_L${lvl}_S${stg}_${seed}`,
        nameItalian: `Contrasto di Luce (${stg}/8)`,
        loreItalian: 'Riga e colonna regolano forma e stile di riempimento.',
        difficulty,
        gridSize: 2,
        targetRow: 1,
        targetCol: 1,
        grid: [
          [{ figure: makeFig('f1', sTop, 0, f1) }, { figure: makeFig('f2', sTop, 0, f2) }],
          [{ figure: makeFig('f3', sBot, 0, f1) }, { figure: { ...correct }, isTarget: true }],
        ],
        correctFigure: correct,
        candidateFigures: candidates,
        ruleExplanationItalian: `Forma determinata dalla riga (${sBot}), stile dalla seconda colonna (${f2}).`,
        hintItalian: 'Confronta la seconda colonna rispetto alla prima: cambia il riempimento.',
      };
    }

    const correct = makeFig('c', sBot, 0, 'solid', '•', 'Con nucleo');
    const candidates = prng.shuffle([
      correct,
      makeFig('w1', sBot, 0, 'solid', undefined, 'Senza nucleo'),
      makeFig('w2', sTop, 0, 'solid', '•', 'Altra forma'),
      makeFig('w3', sBot, 0, 'outline', undefined, 'Vuoto'),
      makeFig('w4', shapes[2], 0, 'solid', '•', 'Altra forma'),
    ]);
    return {
      id: `matr_L${lvl}_S${stg}_${seed}`,
      nameItalian: `Orbita del Nucleo (${stg}/8)`,
      loreItalian: 'Il punto centrale compare nella seconda colonna preservando la figura.',
      difficulty,
      gridSize: 2,
      targetRow: 1,
      targetCol: 1,
      grid: [
        [{ figure: makeFig('f1', sTop, 0, 'solid') }, { figure: makeFig('f2', sTop, 0, 'solid', '•') }],
        [{ figure: makeFig('f3', sBot, 0, 'solid') }, { figure: { ...correct }, isTarget: true }],
      ],
      correctFigure: correct,
      candidateFigures: candidates,
      ruleExplanationItalian: 'La seconda colonna aggiunge il nucleo centrale conservando la forma della riga.',
      hintItalian: 'Quale dettaglio viene aggiunto nella colonna di destra?',
    };
  }

  if (lvl <= 6) {
    // 3x3 Quadrato Latino di forme (possibile cella bersaglio non sempre (2,2) nei livelli 6+)
    const chosen3 = prng.shuffle(LATIN_SHAPES).slice(0, 3);
    const baseGridShapes = [
      [chosen3[0], chosen3[1], chosen3[2]],
      [chosen3[1], chosen3[2], chosen3[0]],
      [chosen3[2], chosen3[0], chosen3[1]],
    ];
    const targetRow = lvl === 6 ? prng.nextRange(0, 2) : 2;
    const targetCol = lvl === 6 ? prng.nextRange(0, 2) : 2;
    const targetShape = baseGridShapes[targetRow][targetCol];
    const correct = makeFig('c', targetShape, 0, 'solid', undefined, 'Esatta');
    const unused = LATIN_SHAPES.filter((g) => !chosen3.includes(g));
    const others = chosen3.filter((g) => g !== targetShape);
    const candidates = prng.shuffle([
      correct,
      makeFig('w1', others[0], 0, 'solid', undefined, 'Errata'),
      makeFig('w2', others[1], 0, 'solid', undefined, 'Errata'),
      makeFig('w3', targetShape, 0, 'outline', undefined, 'Vuota'),
      makeFig('w4', unused[0] ?? '✚', 0, 'solid', undefined, 'Estranea'),
    ]);

    return {
      id: `matr_L${lvl}_S${stg}_${seed}`,
      nameItalian: `Sigillo Latino 3×3 (${stg}/8)`,
      loreItalian: 'Ciascuna delle tre forme appare una sola volta per riga e per colonna.',
      difficulty,
      gridSize: 3,
      targetRow,
      targetCol,
      grid: baseGridShapes.map((r, ri) =>
        r.map((g, ci) =>
          ri === targetRow && ci === targetCol
            ? { figure: { ...correct }, isTarget: true }
            : { figure: makeFig(`f_${ri}_${ci}`, g) }
        )
      ),
      correctFigure: correct,
      candidateFigures: candidates,
      ruleExplanationItalian: `Quadrato Latino su [${chosen3.join(', ')}]: nella posizione (${targetRow + 1}, ${targetCol + 1}) manca proprio ${targetShape}.`,
      hintItalian: 'Controlla quale delle tre forme manca sia nella riga che nella colonna bersaglio.',
    };
  }

  if (lvl <= 8) {
    // 3x3 Matrice di Raven a 2 attributi: Forma (colonna/riga) + Riempimento o Rotazione
    const chosen3 = prng.shuffle(['▲', '◆', '★', '■', '●']).slice(0, 3);
    const fills = prng.shuffle(FILL_MODES);
    const targetRow = prng.nextRange(1, 2);
    const targetCol = prng.nextRange(1, 2);
    const useRotation = lvl === 8 && stg % 2 === 0;
    const rotAngles = useRotation ? [0, 90, 180] : [0, 0, 0];
    const targetGlyph = chosen3[targetCol];
    const targetFill = useRotation ? 'solid' : fills[targetRow];
    const targetRot = rotAngles[targetRow];

    const correct = makeFig('c', targetGlyph, targetRot, targetFill, undefined, useRotation ? `${targetRot}°` : 'Target');
    const otherShape = chosen3.find((g) => g !== targetGlyph) ?? '●';
    const otherFill = fills.find((f) => f !== targetFill) ?? 'outline';
    const otherRot = rotAngles.find((r) => r !== targetRot) ?? 90;

    const candidates = prng.shuffle([
      correct,
      makeFig('w1', otherShape, targetRot, targetFill, undefined, 'Altra forma'),
      makeFig('w2', targetGlyph, targetRot, otherFill, undefined, 'Altro stile'),
      makeFig('w3', targetGlyph, (targetRot + 180) % 360 || otherRot, targetFill === 'outline' ? 'solid' : 'outline', undefined, 'Errata'),
      makeFig('w4', otherShape, otherRot, otherFill, undefined, 'Mista'),
    ]);

    return {
      id: `matr_L${lvl}_S${stg}_${seed}`,
      nameItalian: `Arcano di Raven (${stg}/8)`,
      loreItalian: 'Incrocio di due leggi ortogonali: le colonne governano la forma, le righe lo stile o la rotazione.',
      difficulty,
      gridSize: 3,
      targetRow,
      targetCol,
      grid: [0, 1, 2].map((ri) =>
        [0, 1, 2].map((ci) => {
          const fig = makeFig(
            `f_${ri}_${ci}`,
            chosen3[ci],
            rotAngles[ri],
            useRotation ? 'solid' : fills[ri]
          );
          return ri === targetRow && ci === targetCol
            ? { figure: { ...correct }, isTarget: true }
            : { figure: fig };
        })
      ),
      correctFigure: correct,
      candidateFigures: candidates,
      ruleExplanationItalian: useRotation
        ? `Le colonne determinano la forma e le righe aumentano la rotazione (0° → 90° → 180°).`
        : `Le colonne determinano la forma e le righe variano il riempimento (pieno, tratteggiato, vuoto).`,
      hintItalian: 'Combina il carattere fisso della colonna con la trasformazione della riga.',
    };
  }

  // Livelli 9-10: Triplo attributo Raven / Guardiano Finale (Forma permutata in Quadrato Latino + Rotazione/Nucleo + Riempimento)
  const shapes3 = prng.shuffle(['▲', '➤', '◆', '★']).slice(0, 3);
  const fills3 = prng.shuffle(FILL_MODES);
  const rots3 = lvl === 10 ? [0, 90, 180] : [0, 90, 270];
  const targetRow = 2;
  const targetCol = stg % 3;

  const shapeMat = [
    [shapes3[0], shapes3[1], shapes3[2]],
    [shapes3[1], shapes3[2], shapes3[0]],
    [shapes3[2], shapes3[0], shapes3[1]],
  ];

  const tShape = shapeMat[targetRow][targetCol];
  const tFill = fills3[targetRow];
  const tRot = rots3[targetCol];
  const tSec = lvl === 10 && targetRow === 2 ? '•' : undefined;

  const correct = makeFig('c_guard', tShape, tRot, tFill, tSec, `${tRot}°`);
  const altShape = shapes3.find((s) => s !== tShape) ?? '●';
  const altFill = fills3.find((f) => f !== tFill) ?? 'outline';
  const altRot = rots3.find((r) => r !== tRot) ?? 90;

  const candidates = prng.shuffle([
    correct,
    makeFig('w1', altShape, tRot, tFill, tSec, 'Forma errata'),
    makeFig('w2', tShape, altRot, tFill, tSec, 'Rotaz. errata'),
    makeFig('w3', tShape, tRot, altFill, tSec, 'Stile errato'),
    makeFig('w4', tShape, tRot, tFill, tSec ? undefined : '•', tSec ? 'Senza punto' : 'Con punto'),
  ]);

  return {
    id: `matr_L${lvl}_S${stg}_${seed}`,
    nameItalian:
      lvl === 10
        ? `Guardiano · Arcano Triplo (${stg}/8)`
        : `Maestro di Raven (${stg}/8)`,
    loreItalian:
      lvl === 10
        ? 'La grande matrice dell’Acropoli intreccia Quadrato Latino, rotazione per colonna e riempimento per riga.'
        : 'Tre leggi contemporanee governano ogni casella della stele.',
    difficulty: 'Difficile',
    gridSize: 3,
    targetRow,
    targetCol,
    grid: [0, 1, 2].map((ri) =>
      [0, 1, 2].map((ci) => {
        const fig = makeFig(
          `fg_${ri}_${ci}`,
          shapeMat[ri][ci],
          rots3[ci],
          fills3[ri],
          lvl === 10 && ri === 2 ? '•' : undefined
        );
        return ri === targetRow && ci === targetCol
          ? { figure: { ...correct }, isTarget: true }
          : { figure: fig };
      })
    ),
    correctFigure: correct,
    candidateFigures: candidates,
    ruleExplanationItalian:
      'Regola composta: Quadrato Latino per la forma, stile legato alla riga, rotazione legata alla colonna' +
      (lvl === 10 ? ' e nucleo centrale nella terza riga.' : '.'),
    hintItalian: 'Verifica separatamente: 1) forma mancante (Quadrato Latino); 2) stile della riga; 3) rotazione della colonna.',
  };
}

/**
 * Procedural Matrix Generator for infinite playable levels.
 */
export function generateProceduralMatrix(
  difficulty: 'Facile' | 'Medio' | 'Difficile' = 'Medio',
  seed?: number
): LogicMatrixLevel {
  const prng = new PRNG(seed ?? Date.now());
  const lvl =
    difficulty === 'Facile'
      ? prng.choice([1, 2, 3])
      : difficulty === 'Medio'
      ? prng.choice([4, 5, 6, 7])
      : prng.choice([8, 9, 10]);
  return buildMatrixCampaignStage(lvl, prng.nextRange(1, 8), prng.nextInt32());
}
