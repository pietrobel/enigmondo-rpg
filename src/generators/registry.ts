import { Difficulty, GeneratorAdventureId, GeneratorDifficultyLevel, IGenerator } from '../core/types.ts';
import { territory1Generators } from './grade6/territory1Generators.ts';
import { territory2Generators } from './grade6/territory2Generators.ts';
import { territory3Generators } from './grade6/territory3Generators.ts';
import { territory4Generators } from './grade7/territory4Generators.ts';
import { territory5Generators } from './grade7/territory5Generators.ts';
import { territory6Generators } from './grade7/territory6Generators.ts';
import { territory7Generators } from './grade8/territory7Generators.ts';
import { territory8Generators } from './grade8/territory8Generators.ts';
import { territory9Generators } from './grade8/territory9Generators.ts';
import { curriculumUpdate7Generators } from './curriculumUpdate7Generators.ts';
import { generateVisualEquation } from '../games/visualEquations/visualEquationEngine.ts';
import { generateMatchstickPuzzle } from '../games/matchsticks/matchstickEngine.ts';
import { generateMagicSquare } from '../games/magicSquare/magicSquareEngine.ts';
import { generateBalancePuzzle } from '../games/balance/balanceEngine.ts';
import { generateNumberSequence } from '../games/numberSequences/sequenceEngine.ts';
import { TERRITORIES_CONFIG } from '../config/territories.config.ts';
import {
  spiralInteractiveGenerators,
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
} from './spiralInteractiveGenerators.ts';

function wrapMetaGenerator(
  base: Omit<IGenerator, 'generate'>,
  rawGenerate: (difficulty: Difficulty, seed?: number) => ReturnType<IGenerator['generate']>
): IGenerator {
  return {
    ...base,
    generate(difficulty: Difficulty, seed?: number) {
      const puzzle = rawGenerate(difficulty, seed);
      return {
        ...puzzle,
        adventureId: base.adventureId as GeneratorAdventureId,
        placeId: base.placeId,
        difficultyLevel: base.difficultyLevel as GeneratorDifficultyLevel,
        topicTag: base.topicTag,
      };
    },
  };
}

// Interactive mini-game generators (Chora ton Ainigmaton sanctuaries)
export const genVisualEquation: IGenerator = wrapMetaGenerator(
  {
    id: 'game_equazioni_visive',
    nameItalian: 'Equazioni Visive del Foro',
    adventureId: 'chora',
    placeId: 'santuario_equazioni',
    difficultyLevel: 1,
    topicTag: 'logica simbolica',
    gradeLevel: 6,
    category: 'VISUAL_EQUATION',
    curriculumCode: 'REL-VIS-01',
    descriptionItalian: 'Trova il valore numerico dei simboli risolvendo il sistema visivo.',
  },
  generateVisualEquation
);

export const genMatchstick: IGenerator = wrapMetaGenerator(
  {
    id: 'game_puzzle_fiammiferi',
    nameItalian: 'Fiammiferi e Segmenti',
    adventureId: 'chora',
    placeId: 'santuario_fiammiferi',
    difficultyLevel: 2,
    topicTag: 'logica geometrica',
    gradeLevel: 6,
    category: 'MATCHSTICK_PUZZLE',
    curriculumCode: 'LOG-MATCH-01',
    descriptionItalian: 'Sposta o costruisci fiammiferi per rendere vere equazioni e figure.',
  },
  generateMatchstickPuzzle
);

export const genMagicSquare: IGenerator = wrapMetaGenerator(
  {
    id: 'game_quadrati_magici',
    nameItalian: 'Quadrati Magici 3×3',
    adventureId: 'chora',
    placeId: 'santuario_quadrati',
    difficultyLevel: 2,
    topicTag: 'logica aritmetica',
    gradeLevel: 7,
    category: 'MAGIC_SQUARE',
    curriculumCode: 'NUM-MAG-01',
    descriptionItalian: 'Completa la griglia rispettando la somma magica su righe, colonne e diagonali.',
  },
  generateMagicSquare
);

export const genBalanceScale: IGenerator = wrapMetaGenerator(
  {
    id: 'game_bilance_matematiche',
    nameItalian: 'Bilance del Mercante',
    adventureId: 'chora',
    placeId: 'santuario_bilancia',
    difficultyLevel: 1,
    topicTag: 'equilibri logici',
    gradeLevel: 7,
    category: 'BALANCE_SCALE',
    curriculumCode: 'REL-BAL-01',
    descriptionItalian: 'Equilibra i pesi sui due piatti e deduci la massa degli oggetti sconosciuti.',
  },
  generateBalancePuzzle
);

export const genNumberSequence: IGenerator = wrapMetaGenerator(
  {
    id: 'game_sequenze_numeriche',
    nameItalian: 'Sequenze Logiche & Regole',
    adventureId: 'chora',
    placeId: 'santuario_sequenze',
    difficultyLevel: 1,
    topicTag: 'sequenze logiche',
    gradeLevel: 8,
    category: 'NUMBER_SEQUENCE',
    curriculumCode: 'NUM-SEQ-01',
    descriptionItalian: 'Scopri la regola progressiva e trova il termine mancante.',
  },
  generateNumberSequence
);

import {
  territory10Generators,
  territory11Generators,
  territory12Generators,
  g6SudokuMini,
  g7MatriceSimmetrie,
  g7DeduzioneCinqueCase,
  g8CodiceSegretoColori,
  g8NonogramPixelCartesio,
  g8TangramComposizione,
  g8LabirintoPorteLogiche,
  genMercatoSommaterra,
} from './extraTerritoryGenerators.ts';

export const miniGameGenerators: IGenerator[] = [
  genNumberSequence,
  g7MatriceSimmetrie,
  genVisualEquation,
  genBalanceScale,
  genMagicSquare,
  genMatchstick,
  g8CodiceSegretoColori,
  g6SudokuMini,
  g8NonogramPixelCartesio,
  g8TangramComposizione,
  g7DeduzioneCinqueCase,
  g8LabirintoPorteLogiche,
  genMercatoSommaterra,
];

export const allTerritory10Generators: IGenerator[] = [...territory10Generators, genMagicSquare];
export const allTerritory11Generators: IGenerator[] = [...territory11Generators, genBalanceScale];
export const allTerritory12Generators: IGenerator[] = [...territory12Generators, genNumberSequence];

const allGeneratorsList: IGenerator[] = [
  ...territory1Generators,
  ...territory2Generators,
  ...territory3Generators,
  ...territory4Generators,
  ...territory5Generators,
  ...territory6Generators,
  ...territory7Generators,
  ...territory8Generators,
  ...territory9Generators,
  ...territory10Generators,
  ...territory11Generators,
  ...territory12Generators,
  ...spiralInteractiveGenerators,
  ...curriculumUpdate7Generators,
  genMercatoSommaterra,
  ...miniGameGenerators,
];

// Deduplicate by id in generatorMap while keeping allGeneratorsList clean
const generatorMap = new Map<string, IGenerator>();
for (const gen of allGeneratorsList) {
  generatorMap.set(gen.id, gen);
}

function pickGens(ids: string[]): IGenerator[] {
  return ids.map((id) => generatorMap.get(id)).filter((g): g is IGenerator => Boolean(g));
}

const territoryGeneratorMap = new Map<string, IGenerator[]>();

// --- ARS MATHEMATICA (3 Avventure × 4 Territori, ciascuno rigorosamente isolato per argomento) ---
territoryGeneratorMap.set(
  'num_burgus_calculi',
  pickGens([
    'spiral_colonna_numeralia',
    'spiral_box_numeralia',
    'num_insiemi_cardinalita',
    'num_naturali_valore_posizionale',
    'g6_espressioni_aritmetiche',
    'g6_criteri_divisibilita',
    'g6_scomposizione_primi',
    'g6_calcolo_mcd',
    'g6_calcolo_mcm',
  ])
);
territoryGeneratorMap.set(
  'num_vallis_fractionum',
  pickGens([
    'spiral_frazione_visiva_numeralia',
    'spiral_ordinamento_numeralia',
    'g6_tipo_frazione',
    'g6_frazioni_equivalenti',
    'g6_frazione_quantita',
    'num_potenze_valore',
    'g7_proprieta_potenze_basi_uguali',
    'g7_notazione_scientifica',
  ])
);
territoryGeneratorMap.set(
  'num_planities_geometrica',
  pickGens([
    'spiral_geometria_angoli_numeralia',
    'num_enti_geometrici_fondamentali',
    'num_segmenti_somma_differenza',
    'g6_angoli_complementari_supplementari',
    'g6_disuguaglianza_triangolare',
    'g6_perimetro_poligoni',
    'g6_somma_angoli_interni',
    'num_triangoli_perimetro_angoli',
    'g6_conversioni_metriche',
  ])
);
territoryGeneratorMap.set(
  'num_mercatus_ratiocinii',
  pickGens([
    'spiral_associazioni_numeralia',
    'spiral_problema_tappe_numeralia',
    'g6_piramidi_numeriche',
    'g6_sequenze_figurative',
    'num_raccolta_dati_frequenza',
  ])
);

territoryGeneratorMap.set(
  'ari_arx_rationalis',
  pickGens([
    'spiral_colonna_arithmos',
    'spiral_ordinamento_arithmos',
    'g6_somma_frazioni',
    'g6_prodotto_frazioni',
    'ari_decimali_limitati_periodici',
    'ari_frazione_generatrice',
    'ari_espressioni_frazionarie',
  ])
);
territoryGeneratorMap.set(
  'ari_fabrica_proportionum',
  pickGens([
    'spiral_frazione_visiva_arithmos',
    'spiral_box_arithmos',
    'spiral_associazioni_arithmos',
    'ari_rapporti_semplici',
    'g7_proprieta_proporzioni',
    'g7_termine_incognito_proporzione',
    'g7_calcolo_percentuali_sconti',
    'g7_tre_semplice_diretto_inverso',
    'g7_scala_riduzione',
    'ari_percentuale_base',
    'ari_interesse_semplice',
  ])
);
territoryGeneratorMap.set(
  'ari_fortalitium_pythagorae',
  pickGens([
    'spiral_geometria_pitagora_arithmos',
    'g7_terne_pitagoriche',
    'g7_calcolo_ipotenusa_cateto',
    'g7_pitagora_rettangolo_quadrato',
    'g7_pitagora_triangolo_isoscele',
    'g7_area_rombo_trapezio',
    'ari_quadrilateri_proprieta',
    'ari_equiestensione',
    'ari_isometrie_misure',
    'g8_radici_quadrate_perfette',
    'g8_stima_radici_irrazionali',
    'g8_proprieta_radici_prodotto_quoziente',
    'g8_razionali_vs_irrazionali',
    'g8_espressioni_con_radici',
  ])
);
territoryGeneratorMap.set(
  'ari_portus_problematum',
  pickGens([
    'spiral_espressione_arithmos',
    'spiral_problema_tappe_arithmos',
    'ari_media',
    'ari_moda',
    'ari_mediana',
    'g8_media_mediana_moda',
    'game_mercato_sommaterra',
  ])
);

territoryGeneratorMap.set(
  'eni_fauces_irrationalium',
  pickGens([
    'spiral_ordinamento_enigmora',
    'g7_somma_algebrica_interi',
    'g7_prodotto_interi_segno',
    'g7_potenze_esponente_negativo_segno',
    'eni_calcolo_letterale_valore',
    'eni_polinomi_grado_valore',
    'eni_prodotti_notevoli',
  ])
);
territoryGeneratorMap.set(
  'eni_sanctuarium_aequationum',
  pickGens([
    'spiral_box_enigmora',
    'spiral_formule_inverse_enigmora',
    'spiral_associazioni_enigmora',
    'g8_somma_monomi_simili',
    'g8_prodotto_monomi_polinomi',
    'g8_equazioni_lineari_base',
    'g8_equazioni_lineari_raggruppamento',
    'g8_problema_con_equazione',
  ])
);
territoryGeneratorMap.set(
  'eni_arx_solidorum',
  pickGens([
    'spiral_geometria_solidi_enigmora',
    'g8_piano_cartesiano_quadranti',
    'g8_distanza_punti_cartesiani',
    'g8_rette_parallele_perpendicolari',
    'eni_retta_mx_q_valore',
    'eni_similitudine_lati',
    'eni_circonferenza_cerchio',
    'eni_poligoni_inscritti_circoscritti',
  ])
);
territoryGeneratorMap.set(
  'eni_culmen_arcani',
  pickGens([
    'spiral_problema_tappe_enigmora',
    'g8_probabilita_classica',
    'eni_probabilita_composta',
    'eni_poliedri_volume_prisma',
    'eni_poliedri_piramide',
    'eni_solidi_rotazione',
    'eni_densita_massa_volume',
  ])
);

// --- LEGACY TERRITORY IDS PRESERVED ---
territoryGeneratorMap.set('t1_borgo_calcolo', territoryGeneratorMap.get('num_burgus_calculi')!);
territoryGeneratorMap.set('t2_valle_frazioni', territoryGeneratorMap.get('num_vallis_fractionum')!);
territoryGeneratorMap.set('t3_pianure_geometriche', territoryGeneratorMap.get('num_planities_geometrica')!);
territoryGeneratorMap.set('t4_roccaforte_razionali', territoryGeneratorMap.get('ari_arx_rationalis')!);
territoryGeneratorMap.set('t5_fucina_proporzioni', territoryGeneratorMap.get('ari_fabrica_proportionum')!);
territoryGeneratorMap.set('t6_fortezza_pitagora', territoryGeneratorMap.get('ari_fortalitium_pythagorae')!);
territoryGeneratorMap.set('t7_gola_irrazionali', territoryGeneratorMap.get('eni_fauces_irrationalium')!);
territoryGeneratorMap.set('t8_santuario_equazioni', territoryGeneratorMap.get('eni_sanctuarium_aequationum')!);
territoryGeneratorMap.set('t9_torre_cartesio', territoryGeneratorMap.get('eni_arx_solidorum')!);
territoryGeneratorMap.set('t10_santuario_sudoku', allTerritory10Generators);
territoryGeneratorMap.set('t11_contrada_cinque_case', allTerritory11Generators);
territoryGeneratorMap.set('t12_labirinto_sommaterra', allTerritory12Generators);

// --- CHORA TON AINIGMATON (Canonical 12 Logic Territories + legacy aliases) ---
territoryGeneratorMap.set('logic_iter_sequentiarum', [genNumberSequence]);
territoryGeneratorMap.set('logic_silva_matricum', [g7MatriceSimmetrie]);
territoryGeneratorMap.set('logic_forum_aenigmatum', [genVisualEquation]);
territoryGeneratorMap.set('logic_libra_mercatoris', [genBalanceScale]);
territoryGeneratorMap.set('logic_templum_quadratorum', [genMagicSquare]);
territoryGeneratorMap.set('logic_officina_segmentorum', [genMatchstick]);
territoryGeneratorMap.set('logic_crypta_codicis', [g8CodiceSegretoColori]);
territoryGeneratorMap.set('logic_sanctuarium_numerorum', [g6SudokuMini]);
territoryGeneratorMap.set('logic_pixelarium', [g8NonogramPixelCartesio]);
territoryGeneratorMap.set('logic_atrium_figurarum', [g8TangramComposizione]);
territoryGeneratorMap.set('logic_domus_quinque', [g7DeduzioneCinqueCase]);
territoryGeneratorMap.set('logic_labyrinthus_logicus', [g8LabirintoPorteLogiche]);

// Legacy alias mappings for Logic Realm
territoryGeneratorMap.set('logic_fanum_quadratorum', [genMagicSquare]);
territoryGeneratorMap.set('logic_officina_ignium', [genMatchstick]);
territoryGeneratorMap.set('logic_crypta_signorum', [g8CodiceSegretoColori]);
territoryGeneratorMap.set('logic_hieron_arithmon', [g6SudokuMini]);
territoryGeneratorMap.set('logic_aula_figurae', [g8TangramComposizione]);
territoryGeneratorMap.set('logic_quinque_domus', [g7DeduzioneCinqueCase]);
territoryGeneratorMap.set('logic_labyrinthus', [g8LabirintoPorteLogiche]);

export function getAllGenerators(): IGenerator[] {
  return Array.from(generatorMap.values());
}

export function getGenerator(id: string): IGenerator | undefined {
  return generatorMap.get(id);
}

export function getGeneratorsForTerritory(territoryId: string): IGenerator[] {
  return territoryGeneratorMap.get(territoryId) || [];
}

export function getTerritoryForGenerator(puzzleTypeId: string): string | undefined {
  for (const config of TERRITORIES_CONFIG) {
    if (config.puzzleTypeIds.includes(puzzleTypeId)) {
      return config.id;
    }
  }
  for (const [tId, gens] of territoryGeneratorMap.entries()) {
    if (gens.some((g) => g.id === puzzleTypeId)) {
      return tId;
    }
  }
  return undefined;
}
