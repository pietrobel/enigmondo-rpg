import { PRNG } from '../../core/prng.ts';

export interface SequenceLevel {
  id: string;
  nameItalian: string;
  loreItalian: string;
  difficulty: 'Facile' | 'Medio' | 'Difficile';
  fullSequence: number[];
  missingIndices: number[]; // e.g. [4] or [3, 5]
  ruleExplanationItalian: string;
  hintItalian: string;
  candidateStones: number[]; // Distractor pool + correct answers shuffled
}

/**
 * 12 Progressive Handcrafted Sequence Levels from foundational arithmetic to advanced mathematical patterns.
 */
export const HANDCRAFTED_SEQUENCE_LEVELS: SequenceLevel[] = [
  {
    id: 'seq_1_passo_costante',
    nameItalian: 'Il Cippo del Viandante',
    loreItalian: "Le pietre miliari che segnano i primi stadi dell'Iter Sequentiarum avanzano con passo solido e costante.",
    difficulty: 'Facile',
    fullSequence: [3, 7, 11, 15, 19, 23],
    missingIndices: [4],
    ruleExplanationItalian: 'Progressione aritmetica con passo costante: ogni termine si ottiene aggiungendo +4 al precedente (15 + 4 = 19).',
    hintItalian: 'Calcola la differenza tra due numeri consecutivi: 7 - 3 = 4, 11 - 7 = 4...',
    candidateStones: [17, 18, 19, 20, 21, 24],
  },
  {
    id: 'seq_2_raddoppio',
    nameItalian: 'La Cascata di Zenone',
    loreItalian: 'Ispirata alla moltiplicazione degli elementi, ogni zampillo raddoppia il volume delle acque.',
    difficulty: 'Facile',
    fullSequence: [2, 4, 8, 16, 32, 64],
    missingIndices: [4],
    ruleExplanationItalian: 'Progressione geometrica: ogni termine è esattamente il doppio del termine precedente (16 × 2 = 32).',
    hintItalian: 'Ogni numero è il doppio del precedente: 2 × 2 = 4, 4 × 2 = 8...',
    candidateStones: [24, 28, 30, 32, 36, 40],
  },
  {
    id: 'seq_3_passo_crescente',
    nameItalian: 'La Gradinata delle Muse',
    loreItalian: 'Ogni gradino di marmo verso il tempio richiede un salto più ampio di quello appena superato.',
    difficulty: 'Facile',
    fullSequence: [1, 3, 6, 10, 15, 21],
    missingIndices: [4],
    ruleExplanationItalian: 'Numeri triangolari: il salto aumenta di 1 a ogni passo (+2, +3, +4, +5, +6). Quindi 10 + 5 = 15.',
    hintItalian: 'Osserva di quanto cresce ogni numero: +2, poi +3, poi +4...',
    candidateStones: [13, 14, 15, 16, 18, 20],
  },
  {
    id: 'seq_4_fibonacci',
    nameItalian: 'La Spirale del Girasole',
    loreItalian: "La divina proporzione che ordina i petali e le conchiglie marine: ogni numero nasce dall'unione dei due che lo precedono.",
    difficulty: 'Medio',
    fullSequence: [1, 2, 3, 5, 8, 13, 21],
    missingIndices: [5],
    ruleExplanationItalian: 'Legge di Fibonacci: ogni termine è la somma dei due numeri immediatamente precedenti: 5 + 8 = 13.',
    hintItalian: 'Somma le ultime due pietre vicine: 1+2=3, 2+3=5, 3+5=8...',
    candidateStones: [11, 12, 13, 14, 15, 17],
  },
  {
    id: 'seq_5_quadrati',
    nameItalian: 'I Quadrati di Pitagora',
    loreItalian: 'Tasselli geometrici quadrati con lati crescenti: 1×1, 2×2, 3×3, 4×4...',
    difficulty: 'Medio',
    fullSequence: [4, 9, 16, 25, 36, 49],
    missingIndices: [4],
    ruleExplanationItalian: 'Sequenza dei quadrati perfetti di numeri naturali consecutivi: 2²=4, 3²=9, 4²=16, 5²=25, 6²=36.',
    hintItalian: 'Ciascun numero è il quadrato di una cifra: 2×2, 3×3, 4×4, 5×5...',
    candidateStones: [30, 32, 35, 36, 38, 42],
  },
  {
    id: 'seq_6_alternata',
    nameItalian: "L'Altalena di Archimede",
    loreItalian: 'La bilancia della ragione oscilla avanti e indietro secondo un ritmo duale.',
    difficulty: 'Medio',
    fullSequence: [10, 15, 13, 18, 16, 21, 19],
    missingIndices: [4],
    ruleExplanationItalian: 'Regola a doppio ritmo alternato: prima si aggiunge +5, poi si sottrae -2 (18 - 2 = 16).',
    hintItalian: 'Nota il cambio continuo: si sale di 5, si scende di 2, si sale di 5...',
    candidateStones: [14, 15, 16, 17, 20, 22],
  },
  {
    id: 'seq_7_primi',
    nameItalian: 'Il Crivello di Eratostene',
    loreItalian: "I numeri indivisibili, atomi fondamentali dell'aritmetica che resistono a ogni scomposizione.",
    difficulty: 'Medio',
    fullSequence: [2, 3, 5, 7, 11, 13, 17],
    missingIndices: [4],
    ruleExplanationItalian: 'Successione dei numeri primi: numeri maggiori di 1 divisibili solo per 1 e per se stessi (2, 3, 5, 7, 11, 13).',
    hintItalian: 'Questi numeri non possono essere divisi da nessun altro intero oltre a 1 e se stessi.',
    candidateStones: [8, 9, 10, 11, 12, 15],
  },
  {
    id: 'seq_8_molt_somma',
    nameItalian: 'La Forgia di Efesto',
    loreItalian: 'Nel battere il bronzo incandescente, la tenacia raddoppia e aggiunge sempre un grano di sapienza.',
    difficulty: 'Medio',
    fullSequence: [1, 3, 7, 15, 31, 63],
    missingIndices: [4],
    ruleExplanationItalian: 'Regola combinata: moltiplica per 2 e aggiungi 1 (15 × 2 + 1 = 31).',
    hintItalian: 'Moltiplica per 2 e poi somma 1: 1×2+1=3, 3×2+1=7, 7×2+1=15...',
    candidateStones: [25, 29, 30, 31, 32, 35],
  },
  {
    id: 'seq_9_doppia_mancante',
    nameItalian: 'Il Portale dei Gemelli',
    loreItalian: "Due guardiani di pietra mancano all'appello lungo la muraglia per ristabilire l'armonia.",
    difficulty: 'Difficile',
    fullSequence: [5, 11, 17, 23, 29, 35],
    missingIndices: [2, 4],
    ruleExplanationItalian: 'Progressione aritmetica a passo costante +6: i termini mancanti sono 11 + 6 = 17 e 23 + 6 = 29.',
    hintItalian: 'Il passo tra ogni termine è sempre +6. Trova entrambi i vuoti!',
    candidateStones: [15, 16, 17, 25, 28, 29, 31],
  },
  {
    id: 'seq_10_cubi',
    nameItalian: 'I Solidi di Platone',
    loreItalian: 'I volumi geometrici tridimensionali dello spazio cosmico: 1³, 2³, 3³, 4³...',
    difficulty: 'Difficile',
    fullSequence: [1, 8, 27, 64, 125],
    missingIndices: [3],
    ruleExplanationItalian: 'Sequenza dei cubi dei numeri naturali: 1³=1, 2³=8, 3³=27, 4³=64, 5³=125.',
    hintItalian: 'Calcola il cubo: 1×1×1=1, 2×2×2=8, 3×3×3=27, 4×4×4=?',
    candidateStones: [48, 54, 60, 64, 72, 81],
  },
  {
    id: 'seq_11_lucas',
    nameItalian: "L'Anello di Lucas",
    loreItalian: "Sorella nobile di Fibonacci, inizia con le cifre 2 e 1 e prosegue con la legge dell'addizione continua.",
    difficulty: 'Difficile',
    fullSequence: [2, 1, 3, 4, 7, 11, 18],
    missingIndices: [5],
    ruleExplanationItalian: 'Successione di Lucas: parte da 2 e 1, e ciascun termine successivo è la somma dei due precedenti: 4 + 7 = 11.',
    hintItalian: 'Somma i due numeri precedenti: 2+1=3, 1+3=4, 3+4=7, 4+7=?',
    candidateStones: [9, 10, 11, 12, 13, 15],
  },
  {
    id: 'seq_12_intreccio',
    nameItalian: 'Il Labirinto Intrecciato',
    loreItalian: 'Due percorsi paralleli fusi in una sola strada: i termini in posizione dispari aumentano di +2, quelli in posizione pari di +10.',
    difficulty: 'Difficile',
    fullSequence: [2, 10, 4, 20, 6, 30, 8],
    missingIndices: [3, 5],
    ruleExplanationItalian: 'Serie intrecciata: nei posti dispari la successione è [2, 4, 6, 8] (+2), nei posti pari la successione è [10, 20, 30] (+10).',
    hintItalian: 'Separa i numeri nelle posizioni alternate: guarda prima il 1°, 3°, 5° e poi il 2°, 4°, 6°!',
    candidateStones: [18, 20, 24, 28, 30, 32],
  },
];

function buildCandidatePool(prng: PRNG, correctVals: number[], poolSize = 6): number[] {
  const candidatesSet = new Set<number>(correctVals);
  let guard = 0;
  while (candidatesSet.size < poolSize && guard < 80) {
    guard++;
    const baseVal = prng.choice(correctVals);
    const delta = prng.choice([-8, -6, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 8, 10]);
    const fake = baseVal + delta;
    if (fake > 0 && !candidatesSet.has(fake)) {
      candidatesSet.add(fake);
    }
  }
  let extra = 1;
  while (candidatesSet.size < poolSize) {
    const candidate = Math.max(1, correctVals[0] + extra);
    if (!candidatesSet.has(candidate)) candidatesSet.add(candidate);
    extra++;
  }
  return prng.shuffle(Array.from(candidatesSet));
}

/**
 * Deterministic 10-Level × 8-Stage Campaign Generator for Iter Sequentiarum (80+ unique puzzles).
 */
export function buildSequenceCampaignStage(
  levelNumber: number,
  stageNumber: number,
  customSeed?: number
): SequenceLevel {
  const lvl = Math.max(1, Math.min(10, Math.round(levelNumber)));
  const stg = Math.max(1, Math.min(8, Math.round(stageNumber)));
  const seed = customSeed !== undefined ? customSeed >>> 0 : ((lvl * 1009 + stg * 97 + 11) >>> 0);
  const prng = new PRNG(seed);

  const difficulty: 'Facile' | 'Medio' | 'Difficile' =
    lvl <= 3 ? 'Facile' : lvl <= 7 ? 'Medio' : 'Difficile';

  let fullSequence: number[] = [];
  let missingIndices: number[] = [];
  let rule = '';
  let hint = '';
  let title = '';

  switch (lvl) {
    case 1: {
      // Progressioni aritmetiche crescenti (+2 .. +7)
      const start = prng.nextRange(2, 18);
      const step = 2 + ((stg + prng.nextRange(0, 2)) % 6);
      fullSequence = Array.from({ length: 6 }, (_, i) => start + i * step);
      missingIndices = [stg <= 4 ? 4 : prng.choice([3, 4, 5])];
      title = `Cippo Aritmetico (${stg}/8)`;
      rule = `Progressione aritmetica crescente con passo costante +${step}.`;
      hint = `Osserva la differenza tra due pietre adiacenti: cresce sempre di +${step}.`;
      break;
    }
    case 2: {
      // Progressioni decrescenti e passi costanti più ampi
      const step = 3 + ((stg + prng.nextRange(0, 3)) % 7);
      const isDesc = stg % 2 === 0;
      const start = isDesc ? prng.nextRange(48, 72) : prng.nextRange(10, 25);
      fullSequence = Array.from({ length: 6 }, (_, i) => (isDesc ? start - i * step : start + i * step));
      missingIndices = [prng.choice([2, 3, 4])];
      title = isDesc ? `Discesa Costante (${stg}/8)` : `Passo Lungo (${stg}/8)`;
      rule = isDesc
        ? `Progressione decrescente: ogni pietra cala di -${step} rispetto alla precedente.`
        : `Progressione crescente con passo costante +${step}.`;
      hint = isDesc ? `Sottrai ${step} da ogni termine.` : `Aggiungi ${step} ad ogni termine.`;
      break;
    }
    case 3: {
      // Progressioni geometriche x2, x3
      const ratio = stg % 3 === 0 ? 3 : 2;
      const start = ratio === 3 ? prng.choice([1, 2, 3]) : prng.choice([1, 2, 3, 5]);
      fullSequence = Array.from({ length: 6 }, (_, i) => start * Math.pow(ratio, i));
      missingIndices = [stg <= 4 ? 4 : prng.choice([3, 4])];
      title = `Cascata Geometrica (${stg}/8)`;
      rule = `Progressione geometrica: ogni pietra moltiplica la precedente per ×${ratio}.`;
      hint = `Dividi due termini consecutivi per scoprire il fattore costante (×${ratio}).`;
      break;
    }
    case 4: {
      // Passo crescente / numeri triangolari (+d, +d+k, +d+2k...)
      const start = prng.nextRange(1, 9);
      const baseStep = 1 + (stg % 3);
      const inc = stg >= 5 ? 2 : 1;
      fullSequence = [start];
      let curStep = baseStep;
      for (let i = 1; i < 6; i++) {
        fullSequence.push(fullSequence[i - 1] + curStep);
        curStep += inc;
      }
      missingIndices = [prng.choice([3, 4, 5])];
      title = `Gradinata Crescente (${stg}/8)`;
      rule = `Differenza in crescita: il salto parte da +${baseStep} e aumenta di +${inc} a ogni gradino.`;
      hint = `Calcola i salti tra le coppie note e osserva di quanto aumenta la differenza.`;
      break;
    }
    case 5: {
      // Fibonacci e Lucas generalizzate
      const a = prng.nextRange(1, 5);
      const b = prng.nextRange(1, 6);
      fullSequence = [a, b];
      for (let i = 2; i < 7; i++) {
        fullSequence.push(fullSequence[i - 1] + fullSequence[i - 2]);
      }
      missingIndices = [stg >= 6 ? 6 : prng.choice([4, 5])];
      title = `Spirale Additiva (${stg}/8)`;
      rule = 'Legge di tipo Fibonacci/Lucas: ogni pietra è la somma delle due pietre che la precedono.';
      hint = 'Somma sempre gli ultimi due numeri immediatamente prima dello spazio vuoto.';
      break;
    }
    case 6: {
      // Quadrati perfetti e Quadrati + k
      const offset = stg <= 4 ? 0 : prng.choice([1, 2, 3]);
      const base = prng.nextRange(1, 5);
      fullSequence = Array.from({ length: 6 }, (_, i) => (base + i) * (base + i) + offset);
      missingIndices = [prng.choice([3, 4])];
      title = offset === 0 ? `Quadrati di Pitagora (${stg}/8)` : `Quadrati Traslati (${stg}/8)`;
      rule =
        offset === 0
          ? `Quadrati perfetti consecutivi a partire da ${base}².`
          : `Quadrati consecutivi aumentati di +${offset}: n² + ${offset}.`;
      hint = 'Confronta i termini con la tabella dei quadrati (4, 9, 16, 25, 36, 49...).';
      break;
    }
    case 7: {
      // Ritmo alternato (+a, -b) o (×2, -b)
      const start = prng.nextRange(8, 22);
      const addA = prng.nextRange(5, 11);
      const subB = prng.nextRange(2, 4);
      fullSequence = [start];
      for (let i = 1; i < 7; i++) {
        fullSequence.push(i % 2 === 1 ? fullSequence[i - 1] + addA : fullSequence[i - 1] - subB);
      }
      missingIndices = [prng.choice([4, 5])];
      title = `Altalena di Archimede (${stg}/8)`;
      rule = `Regola alternata a due battute: prima +${addA}, poi -${subB}, ripetuti in ciclo.`;
      hint = `Alterna due operazioni opposte: sale di ${addA} e scende di ${subB}.`;
      break;
    }
    case 8: {
      // Doppia pietra mancante (aritmetica / quadrati / Fibonacci)
      const start = prng.nextRange(4, 15);
      const step = prng.choice([5, 6, 7, 8, 9]);
      fullSequence = Array.from({ length: 7 }, (_, i) => start + i * step);
      missingIndices = stg % 2 === 0 ? [2, 5] : [3, 5];
      title = `Doppio Varco (${stg}/8)`;
      rule = `Serie aritmetica con due pietre mancanti e passo costante +${step}.`;
      hint = `Ricava il passo +${step} dai termini vicini e completa entrambe le caselle.`;
      break;
    }
    case 9: {
      // Serie intrecciate (due sottoserie indipendenti) & combinazioni ×2+c
      if (stg % 2 === 1) {
        const sOdd = prng.nextRange(2, 8);
        const dOdd = prng.choice([2, 3, 4]);
        const sEven = prng.nextRange(10, 20);
        const dEven = prng.choice([5, 10]);
        fullSequence = [
          sOdd,
          sEven,
          sOdd + dOdd,
          sEven + dEven,
          sOdd + 2 * dOdd,
          sEven + 2 * dEven,
          sOdd + 3 * dOdd,
        ];
        missingIndices = [4, 5];
        title = `Doppio Intreccio (${stg}/8)`;
        rule = `Due serie fuse: posizioni dispari (+${dOdd}) e posizioni pari (+${dEven}).`;
        hint = 'Segui alternativamente 1°, 3°, 5°... e poi 2°, 4°, 6°!';
      } else {
        const start = prng.choice([1, 2, 3]);
        const addC = prng.choice([1, 2, 3]);
        fullSequence = [start];
        for (let i = 1; i < 6; i++) {
          fullSequence.push(fullSequence[i - 1] * 2 + addC);
        }
        missingIndices = [3, 5];
        title = `Forgia Composta (${stg}/8)`;
        rule = `Legge combinata: ogni termine vale il doppio del precedente più ${addC} (×2 + ${addC}).`;
        hint = `Prova a moltiplicare per 2 e poi aggiungere ${addC}.`;
      }
      break;
    }
    default: {
      // Livello 10: Guardiano Finale (Cubi, ×3-k, Serie intrecciate complesse, doppia lacuna)
      const variant = stg % 4;
      if (variant === 1) {
        const start = prng.nextRange(1, 3);
        fullSequence = Array.from({ length: 5 }, (_, i) => Math.pow(start + i, 3));
        missingIndices = [2, 4];
        title = `Guardiano · Solidi di Platone (${stg}/8)`;
        rule = `Successione dei cubi perfetti da ${start}³ a ${start + 4}³.`;
        hint = 'Moltiplica ciascuna base tre volte per se stessa (n³).';
      } else if (variant === 2) {
        const a = prng.nextRange(2, 5);
        const b = prng.nextRange(3, 7);
        fullSequence = [a, b];
        for (let i = 2; i < 7; i++) {
          fullSequence.push(fullSequence[i - 1] + fullSequence[i - 2]);
        }
        missingIndices = [3, 5];
        title = `Guardiano · Spirale Doppia (${stg}/8)`;
        rule = 'Successione di Fibonacci generalizzata con due termini mancanti.';
        hint = 'Ricostruisci passo dopo passo: ogni pietra è somma delle due precedenti.';
      } else if (variant === 3) {
        const sOdd = prng.nextRange(3, 9);
        const sEven = prng.nextRange(40, 60);
        fullSequence = [sOdd, sEven, sOdd * 2, sEven - 6, sOdd * 4, sEven - 12, sOdd * 8];
        missingIndices = [3, 4];
        title = `Guardiano · Doppia Scia (${stg}/8)`;
        rule = 'Posizioni dispari ×2 e posizioni pari -6.';
        hint = 'Le due sottoserie procedono con leggi differenti: ×2 e -6.';
      } else {
        const start = prng.choice([2, 3, 4]);
        fullSequence = [start];
        for (let i = 1; i < 6; i++) {
          fullSequence.push(fullSequence[i - 1] * 2 + i);
        }
        missingIndices = [3, 5];
        title = `Guardiano · Formula di Zenone (${stg}/8)`;
        rule = 'Legge ricorsiva del Guardiano: aₙ = 2·aₙ₋₁ + n (raddoppia e aggiungi l’indice del passo).';
        hint = 'Calcola il doppio del termine precedente e aggiungi +1, +2, +3, +4, +5.';
      }
      break;
    }
  }

  const correctVals = missingIndices.map((idx) => fullSequence[idx]);
  const candidateStones = buildCandidatePool(prng, correctVals, missingIndices.length > 1 ? 7 : 6);

  return {
    id: `seq_L${lvl}_S${stg}_${seed}`,
    nameItalian: title,
    loreItalian:
      lvl === 10
        ? "Le stelle dell'Acropoli mettono alla prova ogni legge appresa lungo l'Iter Sequentiarum."
        : "Decifra la legge matematica tra le pietre miliari di Zenone.",
    difficulty,
    fullSequence,
    missingIndices,
    ruleExplanationItalian: rule,
    hintItalian: hint,
    candidateStones,
  };
}

/**
 * Procedural Sequence Generator for infinite playable puzzles!
 */
export function generateProceduralSequence(
  difficulty: 'Facile' | 'Medio' | 'Difficile' = 'Medio',
  seed?: number
): SequenceLevel {
  const prng = new PRNG(seed ?? Date.now());
  const levelNum =
    difficulty === 'Facile'
      ? prng.choice([1, 2, 3])
      : difficulty === 'Medio'
      ? prng.choice([4, 5, 6, 7])
      : prng.choice([8, 9, 10]);
  const stageNum = prng.nextRange(1, 8);
  return buildSequenceCampaignStage(levelNum, stageNum, prng.nextInt32());
}
