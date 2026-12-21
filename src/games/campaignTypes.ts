/**
 * Shared Campaign Architecture for all 12 Ludus Aenigmatum Logic Games:
 * 10 Progressive Levels per game (Level 10 = Sfida Finale del Guardiano),
 * 8 Deterministic Progressive Stages per level (80+ unique verified stages per game).
 */

export const LOGIC_LEVELS_PER_GAME = 10;
export const STAGES_PER_LOGIC_LEVEL = 8;

export interface LogicCampaignLevelMeta {
  levelNumber: number; // 1..10
  titleItalian: string;
  subtitleItalian: string;
  isGuardian: boolean;
  difficultyLabel: 'Facile' | 'Medio' | 'Difficile' | 'Maestro';
}

export function buildDefaultCampaignMeta(gameShortTitle: string): LogicCampaignLevelMeta[] {
  const titles = [
    'I Primi Passi',
    'La Soglia dell’Osservazione',
    'Il Cammino della Deduzione',
    'La Prova dell’Ingegno',
    'L’Atrio delle Regole',
    'La Sala dell’Equilibrio',
    'Il Chiostro degli Enigmi',
    'La Torre dei Saggi',
    'L’Anticamera dell’Acropoli',
    'Sfida Finale del Guardiano',
  ];
  return titles.map((t, idx) => {
    const num = idx + 1;
    const isGuardian = num === 10;
    const difficultyLabel: LogicCampaignLevelMeta['difficultyLabel'] =
      num <= 3 ? 'Facile' : num <= 6 ? 'Medio' : num <= 9 ? 'Difficile' : 'Maestro';
    return {
      levelNumber: num,
      titleItalian: isGuardian ? `Guardiano di ${gameShortTitle}` : t,
      subtitleItalian: isGuardian
        ? 'Supera tutte le 8 prove del Guardiano per conquistare l’emblema supremo.'
        : `Serie progressiva di ${STAGES_PER_LOGIC_LEVEL} prove calibrate (${difficultyLabel}).`,
      isGuardian,
      difficultyLabel,
    };
  });
}
