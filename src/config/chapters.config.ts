import { ChapterConfig, ChapterId, GradeLevel } from '../core/types.ts';

export const CHAPTERS_CONFIG: Record<ChapterId, ChapterConfig> = {
  numeralia: {
    id: 'numeralia',
    order: 1,
    gradeLevel: 6,
    titleItalian: 'LIVELLO I – NUMERALIA: IL REGNO DEI NUMERI',
    shortTitleItalian: 'Livello I · Numeralia',
    latinName: 'Regnum Numeraliae',
    subtitleItalian: 'Fondamenti del Calcolo, Frazioni Visive, Geometria Euclidea e Prime Sfide',
    narrativeItalian:
      'Le fertili vallate di Numeralia custodiscono i ponti dell\'aritmetica, le chiuse del fiume frazionario e le piane della geometria euclidea. Ripristina l\'ordine dei numeri primi, calibra le frazioni e affronta le prime botteghe dei rapporti.',
    settingDescriptionItalian:
      'Valli soleggiate, ponti in pietra sul fiume, mercati dorati e grotte di cristallo.',
    guardianBossName: 'Arconte Litios',
    guardianBossRole: 'Guardiano dei Ponti di Numeralia',
    rewardTitleItalian: 'Sigillo della Valle Numerica',
    accentColor: '#10b981',
    badgeClass: 'emerald',
    mapAssetKey: 'numeralia',
    territoryIds: [
      'num_burgus_calculi',
      'num_vallis_fractionum',
      'num_planities_geometrica',
      'num_mercatus_ratiocinii',
    ],
  },
  arithmos: {
    id: 'arithmos',
    order: 2,
    gradeLevel: 7,
    titleItalian: 'LIVELLO II – ARITHMOS: LE TERRE DELLA CONOSCENZA',
    shortTitleItalian: 'Livello II · Arithmos',
    latinName: 'Terrae Arithmi',
    subtitleItalian: 'Segni e Potenze, Proporzioni, Teorema di Pitagora e Grandi Problemi',
    narrativeItalian:
      'Lungo i porti e le roccaforti marittime di Arithmos, mercanti, alchimisti e geometri misurano il mondo con potenze, scale di riduzione, percentuali e triangoli rettangoli.',
    settingDescriptionItalian:
      'Penisole costiere, acquedotti maestosi, porti mercantili e fortezze di calcare.',
    guardianBossName: 'Centurione Pitagorico',
    guardianBossRole: 'Custode delle Proporzioni di Arithmos',
    rewardTitleItalian: 'Astrolabio delle Proporzioni',
    accentColor: '#06b6d4',
    badgeClass: 'cyan',
    mapAssetKey: 'arithmos',
    territoryIds: [
      'ari_arx_rationalis',
      'ari_fabrica_proportionum',
      'ari_fortalitium_pythagorae',
      'ari_portus_problematum',
    ],
  },
  enigmora: {
    id: 'enigmora',
    order: 3,
    gradeLevel: 8,
    titleItalian: 'LIVELLO III – ENIGMORA: IL SEGRETO DELLE ANTICHE RUNE',
    shortTitleItalian: 'Livello III · Enigmora',
    latinName: 'Culmen Enigmorae',
    subtitleItalian: 'Radici Irrazionali, Algebra delle Rune, Solidi & Cartesio e Sfide Composte',
    narrativeItalian:
      'Sulle vette d\'alta quota di Enigmora brillano le rune dell\'incognita X e gli osservatori astrali. Qui radici, equazioni, formule inverse, solidi tridimensionali e probabilità convergono nella prova finale.',
    settingDescriptionItalian:
      'Vette alpine avvolte nella nebbia, cittadelle d\'osservatorio e monoliti con rune dorate.',
    guardianBossName: 'Gran Arconte delle Rune',
    guardianBossRole: 'Guardiano Supremo di Enigmora',
    rewardTitleItalian: 'Corona delle Antiche Rune',
    accentColor: '#a855f7',
    badgeClass: 'purple',
    mapAssetKey: 'enigmora',
    territoryIds: [
      'eni_fauces_irrationalium',
      'eni_sanctuarium_aequationum',
      'eni_arx_solidorum',
      'eni_culmen_arcani',
    ],
  },
};

export const CHAPTER_LIST: ChapterConfig[] = [
  CHAPTERS_CONFIG.numeralia,
  CHAPTERS_CONFIG.arithmos,
  CHAPTERS_CONFIG.enigmora,
];

export function getChapterForGrade(grade: GradeLevel): ChapterId {
  if (grade === 7) return 'arithmos';
  if (grade === 8) return 'enigmora';
  return 'numeralia';
}

export function getGradeForChapter(chapterId: ChapterId): GradeLevel {
  return CHAPTERS_CONFIG[chapterId].gradeLevel;
}
