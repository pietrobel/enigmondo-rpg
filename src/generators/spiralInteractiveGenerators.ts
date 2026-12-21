import {
  IGenerator,
  GeneratedPuzzle,
  Difficulty,
  GradeLevel,
  GeneratorAdventureId,
  GeneratorDifficultyLevel,
} from '../core/types.ts';
import { PRNG } from '../core/prng.ts';
import { simplifyFraction, generateNumericDistractors } from './mathUtils.ts';

interface SpiralMeta {
  adventureId: GeneratorAdventureId;
  placeId: string;
  difficultyLevel: GeneratorDifficultyLevel;
  topicTag: string;
}

const SPIRAL_META_MAP: Record<string, SpiralMeta> = {
  spiral_colonna_numeralia: {
    adventureId: 'numeralia',
    placeId: 'sanctuarium_numerorum',
    difficultyLevel: 1,
    topicTag: 'operazioni e proprietà',
  },
  spiral_box_numeralia: {
    adventureId: 'numeralia',
    placeId: 'sanctuarium_numerorum',
    difficultyLevel: 2,
    topicTag: 'operazioni e proprietà',
  },
  spiral_frazione_visiva_numeralia: {
    adventureId: 'numeralia',
    placeId: 'ponte_multipli',
    difficultyLevel: 1,
    topicTag: 'frazioni di base',
  },
  spiral_ordinamento_numeralia: {
    adventureId: 'numeralia',
    placeId: 'ponte_multipli',
    difficultyLevel: 2,
    topicTag: 'frazioni di base',
  },
  spiral_geometria_angoli_numeralia: {
    adventureId: 'numeralia',
    placeId: 'ponte_multipli',
    difficultyLevel: 1,
    topicTag: 'angoli',
  },
  spiral_associazioni_numeralia: {
    adventureId: 'numeralia',
    placeId: 'bosco_pietre_incise',
    difficultyLevel: 2,
    topicTag: 'frazioni di base',
  },
  spiral_problema_tappe_numeralia: {
    adventureId: 'numeralia',
    placeId: 'sanctuarium_numerorum',
    difficultyLevel: 3,
    topicTag: 'operazioni e proprietà',
  },

  spiral_colonna_arithmos: {
    adventureId: 'arithmos',
    placeId: 'agora_rapporti',
    difficultyLevel: 1,
    topicTag: 'decimali limitati e periodici',
  },
  spiral_box_arithmos: {
    adventureId: 'arithmos',
    placeId: 'agora_rapporti',
    difficultyLevel: 2,
    topicTag: 'proporzioni',
  },
  spiral_frazione_visiva_arithmos: {
    adventureId: 'arithmos',
    placeId: 'agora_rapporti',
    difficultyLevel: 1,
    topicTag: 'rapporti',
  },
  spiral_ordinamento_arithmos: {
    adventureId: 'arithmos',
    placeId: 'agora_rapporti',
    difficultyLevel: 2,
    topicTag: 'decimali limitati e periodici',
  },
  spiral_geometria_pitagora_arithmos: {
    adventureId: 'arithmos',
    placeId: 'terrazza_pitagora',
    difficultyLevel: 2,
    topicTag: 'Pitagora',
  },
  spiral_associazioni_arithmos: {
    adventureId: 'arithmos',
    placeId: 'molo_bilance',
    difficultyLevel: 2,
    topicTag: 'percentuali',
  },
  spiral_espressione_arithmos: {
    adventureId: 'arithmos',
    placeId: 'agora_rapporti',
    difficultyLevel: 3,
    topicTag: 'espressioni frazionarie',
  },
  spiral_problema_tappe_arithmos: {
    adventureId: 'arithmos',
    placeId: 'molo_bilance',
    difficultyLevel: 3,
    topicTag: 'aree',
  },

  spiral_box_enigmora: {
    adventureId: 'enigmora',
    placeId: 'scogliera_segnali',
    difficultyLevel: 2,
    topicTag: 'equazioni di primo grado',
  },
  spiral_ordinamento_enigmora: {
    adventureId: 'enigmora',
    placeId: 'osservatorio_trama',
    difficultyLevel: 2,
    topicTag: 'numeri relativi',
  },
  spiral_geometria_solidi_enigmora: {
    adventureId: 'enigmora',
    placeId: 'faro_coordinate',
    difficultyLevel: 2,
    topicTag: 'poliedri',
  },
  spiral_associazioni_enigmora: {
    adventureId: 'enigmora',
    placeId: 'scogliera_segnali',
    difficultyLevel: 2,
    topicTag: 'equazioni di primo grado',
  },
  spiral_formule_inverse_enigmora: {
    adventureId: 'enigmora',
    placeId: 'osservatorio_trama',
    difficultyLevel: 3,
    topicTag: 'calcolo letterale',
  },
  spiral_problema_tappe_enigmora: {
    adventureId: 'enigmora',
    placeId: 'scogliera_segnali',
    difficultyLevel: 3,
    topicTag: 'equazioni di primo grado',
  },
};

function resolveSpiralMeta(id: string, gradeLevel: GradeLevel): SpiralMeta {
  return (
    SPIRAL_META_MAP[id] ?? {
      adventureId: gradeLevel === 6 ? 'numeralia' : gradeLevel === 7 ? 'arithmos' : 'enigmora',
      placeId:
        gradeLevel === 6
          ? 'sanctuarium_numerorum'
          : gradeLevel === 7
          ? 'agora_rapporti'
          : 'osservatorio_trama',
      difficultyLevel: 2,
      topicTag:
        gradeLevel === 6
          ? 'operazioni e proprietà'
          : gradeLevel === 7
          ? 'proporzioni'
          : 'equazioni di primo grado',
    }
  );
}

function uniqueUnitDistractors(
  correctNum: number,
  candidates: number[],
  unit: string,
  minVal = 1
): [string, string, string] {
  const result: string[] = [];
  const seen = new Set<string>([`${correctNum}${unit}`]);
  const pool = [
    ...candidates,
    correctNum + 1,
    Math.max(minVal, correctNum - 1),
    correctNum + 3,
    correctNum + 5,
    correctNum + 7,
    Math.max(minVal, correctNum - 3),
  ];
  for (const val of pool) {
    if (val < minVal) continue;
    const str = `${val}${unit}`;
    if (!seen.has(str)) {
      seen.add(str);
      result.push(str);
      if (result.length === 3) break;
    }
  }
  while (result.length < 3) {
    const fallback = `${correctNum + result.length + 10}${unit}`;
    if (!seen.has(fallback)) {
      seen.add(fallback);
      result.push(fallback);
    }
  }
  return [result[0], result[1], result[2]];
}

export function createColumnArithmeticGenerator(id: string, gradeLevel: GradeLevel, decimals: boolean): IGenerator {
  const meta = resolveSpiralMeta(id, gradeLevel);
  return {
    id,
    nameItalian: decimals ? 'Operazioni in Colonna con Decimali' : 'Operazioni in Colonna (Cifre & Riporti)',
    ...meta,
    gradeLevel,
    interactionMode: 'COLUMN_ARITHMETIC',
    curriculumCode: gradeLevel === 6 ? 'IN12-G6-NUM-01' : 'IN12-G7-NUM-01',
    descriptionItalian: decimals
      ? 'Esegui l\'operazione in colonna allineando correttamente la virgola decimale.'
      : 'Completa le cifre mancanti del risultato nell\'operazione in colonna.',
    generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
      const prng = new PRNG(seed ?? Date.now());
      const op: '+' | '-' | '×' = difficulty === 'HARD' ? prng.choice(['+', '-', '×']) : prng.choice(['+', '-']);
      let topStr = '';
      let bottomStr = '';
      let ansStr = '';

      if (!decimals) {
        if (op === '+') {
          const a = prng.nextRange(145, 789);
          const b = prng.nextRange(124, 658);
          topStr = String(a);
          bottomStr = String(b);
          ansStr = String(a + b);
        } else if (op === '-') {
          const b = prng.nextRange(125, 489);
          const a = b + prng.nextRange(134, 495);
          topStr = String(a);
          bottomStr = String(b);
          ansStr = String(a - b);
        } else {
          const a = prng.nextRange(23, 68);
          const b = prng.nextRange(4, 9);
          topStr = String(a);
          bottomStr = String(b);
          ansStr = String(a * b);
        }
      } else {
        if (op === '+') {
          const a = prng.nextRange(125, 489) / 10;
          const b = prng.nextRange(142, 398) / 10;
          topStr = a.toFixed(1);
          bottomStr = b.toFixed(1);
          ansStr = (Math.round((a + b) * 10) / 10).toFixed(1);
        } else if (op === '-') {
          const b = prng.nextRange(112, 345) / 10;
          const diff = prng.nextRange(108, 320) / 10;
          const a = Math.round((b + diff) * 10) / 10;
          topStr = a.toFixed(1);
          bottomStr = b.toFixed(1);
          ansStr = diff.toFixed(1);
        } else {
          const a = prng.nextRange(14, 45) / 10;
          const b = prng.nextRange(3, 8);
          topStr = a.toFixed(1);
          bottomStr = String(b);
          ansStr = (Math.round(a * b * 10) / 10).toFixed(1);
        }
      }

      const numericAns = parseFloat(ansStr);
      return {
        id: `puz_col_${id}_${prng.initialSeed}_${prng.nextInt32()}`,
        puzzleTypeId: id,
        ...meta,
        gradeLevel,
        difficulty,
        interactionMode: 'COLUMN_ARITHMETIC',
        curriculumCode: gradeLevel === 6 ? 'IN12-G6-NUM-01' : 'IN12-G7-NUM-01',
        questionItalian: `Esegui l'operazione in colonna compilando ogni casella da destra verso sinistra${decimals ? ' (rispetta il punto/virgola decimale)' : ''}:`,
        mathExpressionLatex: `${topStr} ${op} ${bottomStr}`,
        correctAnswer: ansStr,
        distractors: generateNumericDistractors(Math.round(numericAns), prng, 5),
        explanationStepsItalian: [
          `REGOLA: Allinea le unità (e l'eventuale virgola decimale) in colonna.`,
          `CALCOLO: ${topStr} ${op} ${bottomStr} = ${ansStr}.`,
          `CONCLUSIONE: Il risultato corretto in colonna è ${ansStr}.`,
        ],
        interactionData: {
          operator: op,
          topOperand: topStr,
          bottomOperand: bottomStr,
          expectedResult: ansStr,
          hasDecimals: decimals,
        },
      };
    },
  };
}

// 2. COMPLETAMENTO DI CASELLE IN OPERAZIONI / EQUAZIONI
export function createBoxCompletionGenerator(id: string, gradeLevel: GradeLevel): IGenerator {
  const meta = resolveSpiralMeta(id, gradeLevel);
  return {
    id,
    nameItalian: 'Completamento Caselle Mancanti',
    ...meta,
    gradeLevel,
    interactionMode: 'BOX_COMPLETION',
    curriculumCode: gradeLevel === 6 ? 'IN12-G6-NUM-01' : gradeLevel === 7 ? 'IN12-G7-REL-01' : 'IN12-G8-REL-01',
    descriptionItalian: 'Inserisci il numero o termine esatto nelle caselle mancanti per rendere vera l\'uguaglianza.',
    generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
      const prng = new PRNG(seed ?? Date.now());
      if (gradeLevel === 6) {
        const a = prng.nextRange(4, 15);
        const missing = prng.nextRange(3, 12);
        const mult = prng.nextRange(2, 5);
        const total = (a + missing) * mult;
        return {
          id: `puz_box_${id}_${prng.initialSeed}_${prng.nextInt32()}`,
          puzzleTypeId: id,
          ...meta,
          gradeLevel,
          difficulty,
          interactionMode: 'BOX_COMPLETION',
          curriculumCode: 'IN12-G6-NUM-01',
          questionItalian: `Completa la casella vuota affinché l'operazione risulti esatta:`,
          mathExpressionLatex: `(${a} + \\square) \\times ${mult} = ${total}`,
          correctAnswer: String(missing),
          distractors: generateNumericDistractors(missing, prng, 3),
          explanationStepsItalian: [
            `1. Dividi il risultato per ${mult}: ${total} ÷ ${mult} = ${a + missing}.`,
            `2. Sottrai ${a}: ${a + missing} - ${a} = ${missing}.`,
          ],
          interactionData: {
            segments: [
              { type: 'text', value: `(${a} + ` },
              { type: 'blank', id: 'b1', expected: String(missing), placeholder: '?' },
              { type: 'text', value: `) × ${mult} = ${total}` },
            ],
          },
        };
      } else if (gradeLevel === 7) {
        // Proporzione con casella mancante: a : x = b : c
        const x = prng.nextRange(4, 14);
        const factor = prng.nextRange(2, 5);
        const a = prng.nextRange(3, 9);
        const b = a * factor;
        const c = x * factor;
        return {
          id: `puz_box_${id}_${prng.initialSeed}_${prng.nextInt32()}`,
          puzzleTypeId: id,
          ...meta,
          gradeLevel,
          difficulty,
          interactionMode: 'BOX_COMPLETION',
          curriculumCode: 'IN12-G7-REL-01',
          questionItalian: `Completa il termine mancante nella proporzione:`,
          mathExpressionLatex: `${a} : \\square = ${b} : ${c}`,
          correctAnswer: String(x),
          distractors: generateNumericDistractors(x, prng, 3),
          explanationStepsItalian: [
            `REGOLA: Prodotto dei medi = prodotto degli estremi.`,
            `CALCOLO: (${a} × ${c}) ÷ ${b} = ${x}.`,
          ],
          interactionData: {
            segments: [
              { type: 'text', value: `${a} : ` },
              { type: 'blank', id: 'b1', expected: String(x), placeholder: '?' },
              { type: 'text', value: ` = ${b} : ${c}` },
            ],
          },
        };
      } else {
        // Completamento passaggio equazione: ax + b = c -> ax = d -> x = sol
        const x = prng.nextRange(2, 9);
        const a = prng.nextRange(2, 5);
        const b = prng.nextRange(3, 12);
        const c = a * x + b;
        const rhs = c - b;
        return {
          id: `puz_box_${id}_${prng.initialSeed}_${prng.nextInt32()}`,
          puzzleTypeId: id,
          ...meta,
          gradeLevel,
          difficulty,
          interactionMode: 'BOX_COMPLETION',
          curriculumCode: 'IN12-G8-REL-02',
          questionItalian: `Completa il passaggio algebrico intermedio per isolare l'incognita:`,
          mathExpressionLatex: `${a}x + ${b} = ${c} \\Rightarrow ${a}x = \\square`,
          correctAnswer: String(rhs),
          distractors: generateNumericDistractors(rhs, prng, 4),
          explanationStepsItalian: [
            `REGOLA: Trasporta +${b} al secondo membro cambiandone il segno.`,
            `CALCOLO: ${c} - ${b} = ${rhs}.`,
          ],
          interactionData: {
            segments: [
              { type: 'text', value: `${a}x + ${b} = ${c}  →  ${a}x = ` },
              { type: 'blank', id: 'b1', expected: String(rhs), placeholder: '?' },
            ],
          },
        };
      }
    },
  };
}

// 3. MANIPOLATORE GRAFICO DI FRAZIONI (Numeralia & Arithmos)
export function createFractionManipulatorGenerator(id: string, gradeLevel: GradeLevel): IGenerator {
  const meta = resolveSpiralMeta(id, gradeLevel);
  return {
    id,
    nameItalian: gradeLevel === 6 ? 'Laboratorio Visivo delle Frazioni' : 'Frazioni Equivalenti e Rapporti Grafici',
    ...meta,
    gradeLevel,
    interactionMode: 'FRACTION_MANIPULATOR',
    curriculumCode: gradeLevel === 6 ? 'IN12-G6-NUM-04' : 'IN12-G7-REL-01',
    descriptionItalian: 'Seleziona interattivamente gli spicchi della figura per rappresentare la frazione richiesta.',
    generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
      const prng = new PRNG(seed ?? Date.now());
      const den = gradeLevel === 6 ? prng.choice([4, 6, 8]) : prng.choice([6, 8, 10, 12]);
      const mult = gradeLevel === 6 ? 1 : prng.choice([2, 3]);
      const targetNum = prng.nextRange(1, den - 1);
      const [sNum, sDen] = simplifyFraction(targetNum, den);
      const displayNum = gradeLevel === 6 ? targetNum : sNum * mult;
      const displayDen = gradeLevel === 6 ? den : sDen * mult;
      const targetSelectedSlices = Math.round((displayNum / displayDen) * den);

      const distNums: number[] = [];
      for (const delta of [-1, 1, -2, 2, 3, -3, 4, -4]) {
        const cand = targetSelectedSlices + delta;
        if (cand >= 1 && cand <= den && cand !== targetSelectedSlices && !distNums.includes(cand)) {
          distNums.push(cand);
        }
        if (distNums.length >= 3) break;
      }

      const questionItalian =
        gradeLevel === 6
          ? sNum !== targetNum
            ? `Su una barra divisa in ${den} parti uguali, rappresenta la frazione equivalente a ${sNum}/${sDen} (scrivi nella forma a/${den}):`
            : `Su una barra divisa in ${den} parti uguali, vengono colorate ${targetNum} parti. Scrivi la frazione corrispondente (a/${den}):`
          : `La ruota ha ${den} settori uguali. Indica la frazione su ${den} parti equivalente a ${sNum}/${sDen} (scrivi nella forma a/${den}):`;

      return {
        id: `puz_frac_${id}_${prng.initialSeed}_${prng.nextInt32()}`,
        puzzleTypeId: id,
        ...meta,
        gradeLevel,
        difficulty,
        interactionMode: 'FRACTION_MANIPULATOR',
        curriculumCode: gradeLevel === 6 ? 'IN12-G6-NUM-04' : 'IN12-G7-REL-01',
        questionItalian,
        mathExpressionLatex: `\\frac{${gradeLevel === 6 ? targetNum : sNum}}{${gradeLevel === 6 ? den : sDen}}`,
        correctAnswer: `${targetSelectedSlices}/${den}`,
        distractors: [
          `${distNums[0]}/${den}`,
          `${distNums[1]}/${den}`,
          `${distNums[2]}/${den}`,
        ],
        explanationStepsItalian: [
          `1. La figura intera è suddivisa in ${den} parti congruenti.`,
          `2. La frazione equivalente su ${den} parti è ${targetSelectedSlices}/${den}.`,
          `3. Occorre quindi colorare esattamente ${targetSelectedSlices} settori su ${den}.`,
        ],
        interactionData: {
          totalSlices: den,
          expectedSlices: targetSelectedSlices,
          targetFractionLabel: gradeLevel === 6 ? `${targetNum}/${den}` : `${sNum}/${sDen}`,
          shape: gradeLevel === 6 ? 'bar' : 'circle',
        },
      };
    },
  };
}

// 4. ORDINAMENTO SU LINEA / SEQUENZA (Numeralia, Enigmora)
export function createOrderingGenerator(id: string, gradeLevel: GradeLevel): IGenerator {
  const meta = resolveSpiralMeta(id, gradeLevel);
  return {
    id,
    nameItalian:
      gradeLevel === 6
        ? 'Ordinamento Frazioni e Decimali'
        : gradeLevel === 7
        ? 'Ordinamento Decimali e Frazioni'
        : 'Ordinamento Numeri Relativi e Frazioni',
    ...meta,
    gradeLevel,
    interactionMode: 'ORDERING',
    curriculumCode: gradeLevel === 6 ? 'IN12-G6-NUM-04' : gradeLevel === 7 ? 'IN12-G7-NUM-01' : 'IN12-G8-NUM-01',
    descriptionItalian: 'Riordina gli elementi dal valore minore al maggiore (o nella sequenza logica esatta).',
    generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
      const prng = new PRNG(seed ?? Date.now());
      let orderedItems: { id: string; label: string; value: number }[] = [];

      if (gradeLevel === 6) {
        const pools = [
          [
            { id: 'o1', label: '1/4', value: 0.25 },
            { id: 'o2', label: '0.4', value: 0.4 },
            { id: 'o3', label: '1/2', value: 0.5 },
            { id: 'o4', label: '3/4', value: 0.75 },
          ],
          [
            { id: 'o1', label: '1/5', value: 0.2 },
            { id: 'o2', label: '1/3', value: 0.333 },
            { id: 'o3', label: '0.6', value: 0.6 },
            { id: 'o4', label: '5/6', value: 0.833 },
          ],
        ];
        orderedItems = prng.choice(pools);
      } else if (gradeLevel === 7) {
        orderedItems = [
          { id: 'o1', label: '0,25', value: 0.25 },
          { id: 'o2', label: '1/2', value: 0.5 },
          { id: 'o3', label: '0,75', value: 0.75 },
          { id: 'o4', label: '5/4', value: 1.25 },
        ];
      } else {
        orderedItems = [
          { id: 'o1', label: '-5', value: -5 },
          { id: 'o2', label: '-1,5', value: -1.5 },
          { id: 'o3', label: '0', value: 0 },
          { id: 'o4', label: '+3/2', value: 1.5 },
        ];
      }

      const scrambled = prng.shuffle([...orderedItems]);
      // Ensure scrambled is not already identical to sorted
      if (scrambled.every((s, idx) => s.id === orderedItems[idx].id)) {
        const tmp = scrambled[0];
        scrambled[0] = scrambled[scrambled.length - 1];
        scrambled[scrambled.length - 1] = tmp;
      }

      const correctOrderIds = orderedItems.map((i) => i.id);
      const correctStr = orderedItems.map((i) => i.label).join(' < ');

      return {
        id: `puz_ord_${id}_${prng.initialSeed}_${prng.nextInt32()}`,
        puzzleTypeId: id,
        ...meta,
        gradeLevel,
        difficulty,
        interactionMode: 'ORDERING',
        curriculumCode: gradeLevel === 6 ? 'IN12-G6-NUM-04' : gradeLevel === 7 ? 'IN12-G7-NUM-01' : 'IN12-G8-NUM-01',
        questionItalian: `Disponi questi valori in ordine crescente (dal più piccolo a sinistra al più grande a destra):`,
        correctAnswer: correctStr,
        distractors: ['Ordine inverso', 'Ordine casuale', 'Confronto parziale'],
        explanationStepsItalian: [
          `REGOLA: Confronta frazioni e numeri trasformandoli nella loro forma decimale equivalente.`,
          `ORDINE CORRETTO: ${correctStr}.`,
        ],
        interactionData: {
          initialItems: scrambled,
          expectedOrderIds: correctOrderIds,
        },
      };
    },
  };
}

// 5. ASSOCIAZIONE DI COPPIE EQUIVALENTI (Tutte e 3 le tappe)
export function createMatchingPairsGenerator(id: string, gradeLevel: GradeLevel): IGenerator {
  const meta = resolveSpiralMeta(id, gradeLevel);
  return {
    id,
    nameItalian:
      gradeLevel === 6
        ? 'Associazioni di Frazioni e Multipli'
        : gradeLevel === 7
        ? 'Associazioni di Proporzioni e Sconti'
        : 'Associazioni di Equazioni e Solidi',
    ...meta,
    gradeLevel,
    interactionMode: 'MATCHING_PAIRS',
    curriculumCode: gradeLevel === 6 ? 'IN12-G6-NUM-04' : gradeLevel === 7 ? 'IN12-G7-REL-02' : 'IN12-G8-REL-02',
    descriptionItalian: 'Collega correttamente ogni elemento della colonna sinistra con il suo equivalente a destra.',
    generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
      const prng = new PRNG(seed ?? Date.now());
      let pairs: { leftId: string; leftLabel: string; rightId: string; rightLabel: string }[] = [];

      if (gradeLevel === 6) {
        pairs = [
          { leftId: 'l1', leftLabel: '2/4', rightId: 'r1', rightLabel: '1/2' },
          { leftId: 'l2', leftLabel: '6/8', rightId: 'r2', rightLabel: '3/4' },
          { leftId: 'l3', leftLabel: '6/10', rightId: 'r3', rightLabel: '3/5' },
          { leftId: 'l4', leftLabel: 'MCD(12, 18)', rightId: 'r4', rightLabel: '6' },
        ];
      } else if (gradeLevel === 7) {
        pairs = [
          { leftId: 'l1', leftLabel: 'Sconto 20% su 50€', rightId: 'r1', rightLabel: '40€' },
          { leftId: 'l2', leftLabel: '2 : 5 = 6 : x', rightId: 'r2', rightLabel: 'x = 15' },
          { leftId: 'l3', leftLabel: 'Terna (3, 4, ?)', rightId: 'r3', rightLabel: '5' },
          { leftId: 'l4', leftLabel: 'Scala 1 : 100 (2 cm)', rightId: 'r4', rightLabel: '2 m' },
        ];
      } else {
        pairs = [
          { leftId: 'l1', leftLabel: '2x - 6 = 0', rightId: 'r1', rightLabel: 'x = 3' },
          { leftId: 'l2', leftLabel: '4x - 4 = 16', rightId: 'r2', rightLabel: 'x = 5' },
          { leftId: 'l3', leftLabel: 'Cubo spigolo 3 cm (V)', rightId: 'r3', rightLabel: '27 cm³' },
          { leftId: 'l4', leftLabel: '(-2a) × (3a)', rightId: 'r4', rightLabel: '-6a²' },
        ];
      }

      const shuffledRight = prng.shuffle(pairs.map((p) => ({ id: p.rightId, label: p.rightLabel })));

      return {
        id: `puz_match_${id}_${prng.initialSeed}_${prng.nextInt32()}`,
        puzzleTypeId: id,
        ...meta,
        gradeLevel,
        difficulty,
        interactionMode: 'MATCHING_PAIRS',
        curriculumCode: gradeLevel === 6 ? 'IN12-G6-NUM-04' : gradeLevel === 7 ? 'IN12-G7-REL-02' : 'IN12-G8-REL-02',
        questionItalian: `Abbina tutte e 4 le coppie matematiche equivalenti selezionando prima un elemento a sinistra e poi il corrispondente a destra:`,
        correctAnswer: pairs.map((p) => `${p.leftLabel} = ${p.rightLabel}`).join(' | '),
        distractors: ['Coppia invertita', 'Abbinamento errato', 'Valore non corrispondente'],
        explanationStepsItalian: pairs.map((p, idx) => `${idx + 1}. ${p.leftLabel} corrisponde a ${p.rightLabel}.`),
        interactionData: {
          pairs,
          rightColumn: shuffledRight,
        },
      };
    },
  };
}

// 6. MANIPOLAZIONE INTERATTIVA DI FIGURE GEOMETRICHE (IN TUTTE E 3 LE TAPPE!)
export function createGeometryManipulatorGenerator(id: string, gradeLevel: GradeLevel): IGenerator {
  const meta = resolveSpiralMeta(id, gradeLevel);
  return {
    id,
    nameItalian:
      gradeLevel === 6
        ? 'Manipolatore Angoli e Triangoli'
        : gradeLevel === 7
        ? 'Costruttore di Aree e Pitagora'
        : 'Laboratorio dei Solidi e Coordinate',
    ...meta,
    gradeLevel,
    interactionMode: 'GEOMETRY_MANIPULATOR',
    curriculumCode: gradeLevel === 6 ? 'IN12-G6-GEO-01' : gradeLevel === 7 ? 'IN12-G7-GEO-02' : 'IN12-G8-GEO-01',
    descriptionItalian: 'Regola lati, angoli o dimensioni della figura interattiva per soddisfare il vincolo geometrico.',
    generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
      const prng = new PRNG(seed ?? Date.now());
      if (gradeLevel === 6) {
        const baseAngle = prng.choice([35, 45, 50, 60, 70]);
        const mode = prng.choice(['COMPLEMENTARE', 'TRIANGOLO_ISO']);
        if (mode === 'COMPLEMENTARE') {
          const target = 90 - baseAngle;
          return {
            id: `puz_geom_${id}_${prng.initialSeed}_${prng.nextInt32()}`,
            puzzleTypeId: id,
            ...meta,
            gradeLevel,
            difficulty,
            interactionMode: 'GEOMETRY_MANIPULATOR',
            curriculumCode: 'IN12-G6-GEO-01',
            questionItalian: `Ruota il cursore dell'angolo α fino a renderlo COMPLEMENTARE dell'angolo fissato β = ${baseAngle}° (la somma deve fare 90°):`,
            correctAnswer: `${target}°`,
            distractors: uniqueUnitDistractors(target, [180 - baseAngle, target + 15, baseAngle, Math.max(5, target - 15)], '°', 5),
            explanationStepsItalian: [
              `REGOLA: Due angoli complementari formano insieme un angolo retto (90°).`,
              `CALCOLO: 90° - ${baseAngle}° = ${target}°.`,
            ],
            interactionData: {
              variant: 'ANGLE_COMPLEMENTARY',
              fixedValue: baseAngle,
              targetTotal: 90,
              expectedValue: target,
              min: 5,
              max: 85,
              step: 5,
              unit: '°',
            },
          };
        } else {
          // Somma angoli interni triangolo: noto A e B, regola C
          const angA = prng.choice([40, 50, 60, 70]);
          const angB = prng.choice([35, 45, 55, 65]);
          const angC = 180 - angA - angB;
          return {
            id: `puz_geom_${id}_${prng.initialSeed}_${prng.nextInt32()}`,
            puzzleTypeId: id,
            ...meta,
            gradeLevel,
            difficulty,
            interactionMode: 'GEOMETRY_MANIPULATOR',
            curriculumCode: 'IN12-G6-GEO-02',
            questionItalian: `Nel triangolo i due angoli alla base misurano ${angA}° e ${angB}°. Imposta l'ampiezza del terzo angolo per chiudere correttamente il triangolo (180°):`,
            correctAnswer: `${angC}°`,
            distractors: uniqueUnitDistractors(angC, [angC + 10, Math.max(15, angC - 15), 90, angC + 20], '°', 5),
            explanationStepsItalian: [
              `REGOLA: La somma degli angoli interni di ogni triangolo è 180°.`,
              `CALCOLO: 180° - (${angA}° + ${angB}°) = ${angC}°.`,
            ],
            interactionData: {
              variant: 'TRIANGLE_ANGLE',
              angA,
              angB,
              targetTotal: 180,
              expectedValue: angC,
              min: 10,
              max: 140,
              step: 5,
              unit: '°',
            },
          };
        }
      } else if (gradeLevel === 7) {
        // Pitagora / Rettangolo interattivo: modifica cateto o base
        const triples = [
          { a: 3, b: 4, c: 5 },
          { a: 6, b: 8, c: 10 },
          { a: 5, b: 12, c: 13 },
        ];
        const t = prng.choice(triples);
        return {
          id: `puz_geom_${id}_${prng.initialSeed}_${prng.nextInt32()}`,
          puzzleTypeId: id,
          ...meta,
          gradeLevel,
          difficulty,
          interactionMode: 'GEOMETRY_MANIPULATOR',
          curriculumCode: 'IN12-G7-GEO-02',
          questionItalian: `Il triangolo rettangolo ha un cateto fisso di ${t.a} cm. Regola l'altro cateto affinché l'ipotenusa risulti esattamente ${t.c} cm:`,
          correctAnswer: `${t.b} cm`,
          distractors: uniqueUnitDistractors(t.b, [t.b + 2, t.c - t.a, t.a + t.c, Math.max(1, t.b - 2)], ' cm', 1),
          explanationStepsItalian: [
            `REGOLA: Nel triangolo rettangolo a² + b² = i², quindi per trovare un cateto si sottrae dal quadrato dell'ipotenusa.`,
            `FORMULA: b = √(i² - a²) = √(${t.c}² - ${t.a}²) = √(${t.c * t.c - t.a * t.a}) = ${t.b} cm.`,
          ],
          interactionData: {
            variant: 'PYTHAGORAS_TRIANGLE',
            fixedLeg: t.a,
            targetHypotenuse: t.c,
            expectedValue: t.b,
            min: 2,
            max: 15,
            step: 1,
            unit: ' cm',
          },
        };
      } else {
        // Geometria Solida (Livello III Enigmora): regola l'altezza del prisma/cilindro dato lato base e volume target
        const side = prng.choice([3, 4, 5]);
        const h = prng.choice([4, 5, 6, 8]);
        const baseArea = side * side;
        const targetVol = baseArea * h;
        return {
          id: `puz_geom_${id}_${prng.initialSeed}_${prng.nextInt32()}`,
          puzzleTypeId: id,
          ...meta,
          gradeLevel,
          difficulty,
          interactionMode: 'GEOMETRY_MANIPULATOR',
          curriculumCode: 'IN12-G8-GEO-01',
          questionItalian: `Un prisma retto a base quadrata ha lo spigolo di base di ${side} cm (Area base = ${baseArea} cm²). Regola la sua altezza per ottenere un volume esatto di ${targetVol} cm³:`,
          correctAnswer: `${h} cm`,
          distractors: uniqueUnitDistractors(h, [h + 2, Math.max(1, h - 2), side * 2, h + 4], ' cm', 1),
          explanationStepsItalian: [
            `FORMULA: Volume = Area base × Altezza → Altezza = Volume ÷ Area base.`,
            `CALCOLO: ${targetVol} ÷ ${baseArea} = ${h} cm.`,
          ],
          interactionData: {
            variant: 'PRISM_HEIGHT',
            baseSide: side,
            baseArea,
            targetVolume: targetVol,
            expectedValue: h,
            min: 1,
            max: 12,
            step: 1,
            unit: ' cm',
          },
        };
      }
    },
  };
}

// 7. COSTRUZIONE ESPRESSIONI, FORMULE INVERSE E INDIVIDUAZIONE ERRORE
export function createExpressionBuilderGenerator(id: string, gradeLevel: GradeLevel, modeKind: 'EXPRESSION' | 'INVERSE_OR_ERROR'): IGenerator {
  const meta = resolveSpiralMeta(id, gradeLevel);
  return {
    id,
    nameItalian:
      modeKind === 'INVERSE_OR_ERROR'
        ? 'Formule Inverse e Caccia all\'Errore'
        : 'Costruzione di Espressioni',
    ...meta,
    gradeLevel,
    interactionMode: 'EXPRESSION_BUILDER',
    curriculumCode: gradeLevel === 7 ? 'IN12-G7-NUM-02' : 'IN12-G8-REL-01',
    descriptionItalian:
      modeKind === 'INVERSE_OR_ERROR'
        ? 'Ricava la formula inversa o individua l\'errore nel ragionamento algebrico.'
        : 'Componi l\'espressione corretta selezionando i blocchi nel giusto ordine.',
    generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
      const prng = new PRNG(seed ?? Date.now());
      if (modeKind === 'INVERSE_OR_ERROR' && gradeLevel === 8) {
        const scenarios = [
          {
            question: 'Partendo dall\'area del triangolo A = (b · h) / 2, costruisci la FORMULA INVERSA per trovare l\'altezza h =',
            tokensPool: ['2·A', '÷', 'b', 'A', '×', '2', '+'],
            expectedSequence: ['2·A', '÷', 'b'],
            answerStr: '2·A ÷ b',
            steps: [
              '1. Raddoppia entrambi i membri per togliere il divisore 2: 2·A = b · h.',
              '2. Dividi per b per isolare h: h = (2·A) ÷ b.',
            ],
          },
          {
            question: 'Partendo dal perimetro del rettangolo 2p = 2·(b + h), costruisci la formula per trovare b =',
            tokensPool: ['p', '-', 'h', '2p', '+', 'b'],
            expectedSequence: ['p', '-', 'h'],
            answerStr: 'p - h',
            steps: [
              '1. Il semiperimetro p è b + h.',
              '2. Sottraendo l\'altezza h si ottiene: b = p - h.',
            ],
          },
          {
            question: 'Un apprendista ha scritto: 3x + 2 = 11 → 3x = 11 + 2. Scegli la correzione corretta del 2° membro:',
            tokensPool: ['11', '-', '2', '+', '3', '×'],
            expectedSequence: ['11', '-', '2'],
            answerStr: '11 - 2',
            steps: [
              'ERRORE INDIVIDUATO: Trasportando +2 da sinistra a destra occorre cambiare il segno in -2!',
              'CORREZIONE: 3x = 11 - 2 (= 9, da cui x = 3).',
            ],
          },
        ];
        const s = prng.choice(scenarios);
        return {
          id: `puz_exprb_${id}_${prng.initialSeed}_${prng.nextInt32()}`,
          puzzleTypeId: id,
          ...meta,
          gradeLevel,
          difficulty,
          interactionMode: 'EXPRESSION_BUILDER',
          curriculumCode: 'IN12-G8-REL-02',
          questionItalian: s.question,
          correctAnswer: s.answerStr,
          distractors: ['A ÷ b', 'p + h', '11 + 2'],
          explanationStepsItalian: s.steps,
          interactionData: {
            availableTokens: prng.shuffle([...s.tokensPool]),
            expectedSequence: s.expectedSequence,
          },
        };
      } else {
        // Costruzione di espressione aritmetica/algebrica per traduzione verbale
        const x = prng.nextRange(2, 6);
        const add = prng.nextRange(3, 9);
        const mult = prng.nextRange(2, 4);
        const expectedSeq = ['(', String(x), '+', String(add), ')', '×', String(mult)];
        const answerStr = expectedSeq.join(' ');
        return {
          id: `puz_exprb_${id}_${prng.initialSeed}_${prng.nextInt32()}`,
          puzzleTypeId: id,
          ...meta,
          gradeLevel,
          difficulty,
          interactionMode: 'EXPRESSION_BUILDER',
          curriculumCode: gradeLevel === 7 ? 'IN12-G7-NUM-01' : 'IN12-G8-REL-01',
          questionItalian: `Costruisci l'espressione corrispondente alla frase: "Moltiplica per ${mult} la somma di ${x} e ${add}":`,
          correctAnswer: answerStr,
          distractors: [`${x} + ${add} × ${mult}`, `(${x} × ${mult}) + ${add}`, `${x} + ${add}`],
          explanationStepsItalian: [
            `1. Prima bisogna sommare ${x} e ${add} racchiudendoli tra parentesi: (${x} + ${add}).`,
            `2. Poi si moltiplica il risultato per ${mult}: (${x} + ${add}) × ${mult}.`,
          ],
          interactionData: {
            availableTokens: prng.shuffle(['(', ')', String(x), String(add), String(mult), '+', '×', '-']),
            expectedSequence: expectedSeq,
          },
        };
      }
    },
  };
}

// 8. PROBLEMI A TAPPE GUIDATI (Dati -> Domanda -> Operazioni -> Calcoli -> Verifica)
export function createMultiStepProblemGenerator(id: string, gradeLevel: GradeLevel): IGenerator {
  const meta = resolveSpiralMeta(id, gradeLevel);
  return {
    id,
    nameItalian:
      gradeLevel === 6
        ? 'Problema a Tappe della Valle'
        : gradeLevel === 7
        ? 'Problema a Tappe delle Proporzioni e Aree'
        : 'Problema a Tappe delle Antiche Rune',
    ...meta,
    gradeLevel,
    interactionMode: 'MULTI_STEP_PROBLEM',
    curriculumCode: gradeLevel === 6 ? 'IN12-G6-NUM-03' : gradeLevel === 7 ? 'IN12-G7-REL-02' : 'IN12-G8-REL-02',
    descriptionItalian: 'Affronta il problema guidato in 4 tappe: individua i dati, scegli le operazioni, calcola e verifica.',
    generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
      const prng = new PRNG(seed ?? Date.now());
      if (gradeLevel === 6) {
        const sacchi = prng.nextRange(4, 7);
        const kgPerSacco = prng.nextRange(12, 18);
        const totalKg = sacchi * kgPerSacco;
        const venduti = prng.nextRange(15, 25);
        const rimasti = totalKg - venduti;
        return {
          id: `puz_mstep_${id}_${prng.initialSeed}_${prng.nextInt32()}`,
          puzzleTypeId: id,
          ...meta,
          gradeLevel,
          difficulty,
          interactionMode: 'MULTI_STEP_PROBLEM',
          curriculumCode: 'IN12-G6-NUM-01',
          questionItalian: `Nel granaio di Numeralia arrivano ${sacchi} sacchi di grano da ${kgPerSacco} kg ciascuno. Nel mercato del mattino vengono venduti ${venduti} kg. Quanti kg restano in magazzino?`,
          correctAnswer: `${rimasti} kg`,
          distractors: uniqueUnitDistractors(rimasti, [totalKg, rimasti + 10, sacchi * venduti, Math.max(1, rimasti - 10)], ' kg', 1),
          explanationStepsItalian: [
            `1. Dati utili: ${sacchi} sacchi, ${kgPerSacco} kg cad., ${venduti} kg venduti.`,
            `2. Prima moltiplica per trovare il totale iniziale: ${sacchi} × ${kgPerSacco} = ${totalKg} kg.`,
            `3. Poi sottrai il grano venduto: ${totalKg} - ${venduti} = ${rimasti} kg.`,
          ],
          interactionData: {
            stages: [
              {
                prompt: 'Tappa 1 · Individua i dati utili nel testo:',
                options: [
                  `${sacchi} sacchi, ${kgPerSacco} kg ciascuno, ${venduti} kg venduti`,
                  `${sacchi} monete e ${venduti} sacchi`,
                  `Solo ${kgPerSacco} kg totali`,
                ],
                correctIndex: 0,
              },
              {
                prompt: 'Tappa 2 · Scegli l\'ordine corretto delle operazioni:',
                options: [
                  'Prima moltiplicazione (peso totale), poi sottrazione (rimanenza)',
                  'Prima addizione, poi divisione',
                  'Solo sottrazione diretta',
                ],
                correctIndex: 0,
              },
              {
                prompt: `Tappa 3 · Calcolo intermedio: quanti kg c'erano all'inizio (${sacchi} × ${kgPerSacco})?`,
                inputType: 'number',
                expectedValue: String(totalKg),
              },
              {
                prompt: `Tappa 4 · Risultato finale e verifica: quanti kg restano (${totalKg} - ${venduti})?`,
                inputType: 'number',
                expectedValue: String(rimasti),
              },
            ],
          },
        };
      } else if (gradeLevel === 7) {
        const base = prng.choice([8, 10, 12, 14]);
        const altezza = prng.choice([5, 6, 8]);
        const area = base * altezza;
        const costoMq = prng.choice([10, 15, 20]);
        const costoTot = area * costoMq;
        return {
          id: `puz_mstep_${id}_${prng.initialSeed}_${prng.nextInt32()}`,
          puzzleTypeId: id,
          ...meta,
          gradeLevel,
          difficulty,
          interactionMode: 'MULTI_STEP_PROBLEM',
          curriculumCode: 'IN12-G7-GEO-01',
          questionItalian: `Un cortile rettangolare di Arithmos misura ${base} m di base e ${altezza} m di altezza. Per lastricarlo servono piastrelle che costano ${costoMq} fiorini al metro quadrato. Qual è la spesa totale?`,
          correctAnswer: `${costoTot} fiorini`,
          distractors: uniqueUnitDistractors(costoTot, [(base + altezza) * 2 * costoMq, area, costoTot + 50, Math.max(10, costoTot - 50)], ' fiorini', 1),
          explanationStepsItalian: [
            `1. Calcola l'area del cortile: ${base} × ${altezza} = ${area} m².`,
            `2. Moltiplica l'area per il costo unitario: ${area} × ${costoMq} = ${costoTot} fiorini.`,
          ],
          interactionData: {
            stages: [
              {
                prompt: 'Tappa 1 · Qual è la domanda principale del problema?',
                options: [
                  'Trovare la spesa totale in fiorini per lastricare l\'area',
                  'Trovare il solo perimetro esterno in metri',
                  'Calcolare la diagonale con Pitagora',
                ],
                correctIndex: 0,
              },
              {
                prompt: 'Tappa 2 · Quale grandezza geometrica va calcolata per prima?',
                options: [
                  'L\'area del rettangolo (base × altezza)',
                  'Il perimetro (2 × base + 2 × altezza)',
                  'La somma degli angoli interni',
                ],
                correctIndex: 0,
              },
              {
                prompt: `Tappa 3 · Calcola l'area del cortile in m² (${base} × ${altezza}):`,
                inputType: 'number',
                expectedValue: String(area),
              },
              {
                prompt: `Tappa 4 · Calcola e verifica la spesa totale in fiorini (${area} × ${costoMq}):`,
                inputType: 'number',
                expectedValue: String(costoTot),
              },
            ],
          },
        };
      } else {
        // Enigmora: Problema risolvibile con equazione (Somma = S, uno è k + diff dell'altro)
        const minAge = prng.nextRange(10, 16);
        const diff = prng.choice([4, 6, 8]);
        const maxAge = minAge + diff;
        const sumAges = minAge + maxAge;
        return {
          id: `puz_mstep_${id}_${prng.initialSeed}_${prng.nextInt32()}`,
          puzzleTypeId: id,
          ...meta,
          gradeLevel,
          difficulty,
          interactionMode: 'MULTI_STEP_PROBLEM',
          curriculumCode: 'IN12-G8-REL-02',
          questionItalian: `Due custodi di Enigmora hanno insieme ${sumAges} anni di saggezza. Il maggiore ha esattamente ${diff} anni più del minore. Quanti anni ha il custode maggiore?`,
          correctAnswer: `${maxAge}`,
          distractors: uniqueUnitDistractors(maxAge, [minAge, Math.round(sumAges / 2), maxAge + 2, maxAge + 4], '', 1),
          explanationStepsItalian: [
            `1. Imposta l'incognita x per gli anni del minore → il maggiore ha (x + ${diff}).`,
            `2. Equazione: x + (x + ${diff}) = ${sumAges} → 2x = ${sumAges - diff} → x = ${minAge}.`,
            `3. Età del maggiore: ${minAge} + ${diff} = ${maxAge}.`,
          ],
          interactionData: {
            stages: [
              {
                prompt: 'Tappa 1 · Traduci il problema indicando con x l\'età del minore:',
                options: [
                  `x + (x + ${diff}) = ${sumAges}`,
                  `x × ${diff} = ${sumAges}`,
                  `x - ${diff} = ${sumAges}`,
                ],
                correctIndex: 0,
              },
              {
                prompt: 'Tappa 2 · Isolando 2x al primo membro cosa ottieni?',
                options: [
                  `2x = ${sumAges - diff}`,
                  `2x = ${sumAges + diff}`,
                  `x = ${sumAges}`,
                ],
                correctIndex: 0,
              },
              {
                prompt: `Tappa 3 · Calcola x (l'età del custode minore):`,
                inputType: 'number',
                expectedValue: String(minAge),
              },
              {
                prompt: `Tappa 4 · Verifica e calcola l'età del custode maggiore (x + ${diff}):`,
                inputType: 'number',
                expectedValue: String(maxAge),
              },
            ],
          },
        };
      }
    },
  };
}

export const spiralColonnaNumeralia = createColumnArithmeticGenerator('spiral_colonna_numeralia', 6, false);
export const spiralBoxNumeralia = createBoxCompletionGenerator('spiral_box_numeralia', 6);
export const spiralFrazioneVisivaNumeralia = createFractionManipulatorGenerator('spiral_frazione_visiva_numeralia', 6);
export const spiralOrdinamentoNumeralia = createOrderingGenerator('spiral_ordinamento_numeralia', 6);
export const spiralGeometriaAngoliNumeralia = createGeometryManipulatorGenerator('spiral_geometria_angoli_numeralia', 6);
export const spiralAssociazioniNumeralia = createMatchingPairsGenerator('spiral_associazioni_numeralia', 6);
export const spiralProblemaTappeNumeralia = createMultiStepProblemGenerator('spiral_problema_tappe_numeralia', 6);

export const spiralColonnaArithmos = createColumnArithmeticGenerator('spiral_colonna_arithmos', 7, true);
export const spiralBoxArithmos = createBoxCompletionGenerator('spiral_box_arithmos', 7);
export const spiralFrazioneVisivaArithmos = createFractionManipulatorGenerator('spiral_frazione_visiva_arithmos', 7);
export const spiralOrdinamentoArithmos = createOrderingGenerator('spiral_ordinamento_arithmos', 7);
export const spiralGeometriaPitagoraArithmos = createGeometryManipulatorGenerator('spiral_geometria_pitagora_arithmos', 7);
export const spiralAssociazioniArithmos = createMatchingPairsGenerator('spiral_associazioni_arithmos', 7);
export const spiralCostruzioneEspressioneArithmos = createExpressionBuilderGenerator('spiral_espressione_arithmos', 7, 'EXPRESSION');
export const spiralProblemaTappeArithmos = createMultiStepProblemGenerator('spiral_problema_tappe_arithmos', 7);

export const spiralBoxEnigmora = createBoxCompletionGenerator('spiral_box_enigmora', 8);
export const spiralOrdinamentoEnigmora = createOrderingGenerator('spiral_ordinamento_enigmora', 8);
export const spiralGeometriaSolidiEnigmora = createGeometryManipulatorGenerator('spiral_geometria_solidi_enigmora', 8);
export const spiralAssociazioniEnigmora = createMatchingPairsGenerator('spiral_associazioni_enigmora', 8);
export const spiralFormuleInverseEnigmora = createExpressionBuilderGenerator('spiral_formule_inverse_enigmora', 8, 'INVERSE_OR_ERROR');
export const spiralProblemaTappeEnigmora = createMultiStepProblemGenerator('spiral_problema_tappe_enigmora', 8);

export const spiralInteractiveGenerators: IGenerator[] = [
  spiralColonnaNumeralia,
  spiralBoxNumeralia,
  spiralFrazioneVisivaNumeralia,
  spiralOrdinamentoNumeralia,
  spiralGeometriaAngoliNumeralia,
  spiralAssociazioniNumeralia,
  spiralProblemaTappeNumeralia,
  spiralColonnaArithmos,
  spiralBoxArithmos,
  spiralFrazioneVisivaArithmos,
  spiralOrdinamentoArithmos,
  spiralGeometriaPitagoraArithmos,
  spiralAssociazioniArithmos,
  spiralCostruzioneEspressioneArithmos,
  spiralProblemaTappeArithmos,
  spiralBoxEnigmora,
  spiralOrdinamentoEnigmora,
  spiralGeometriaSolidiEnigmora,
  spiralAssociazioniEnigmora,
  spiralFormuleInverseEnigmora,
  spiralProblemaTappeEnigmora,
];
