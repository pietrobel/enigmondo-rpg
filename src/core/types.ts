/**
 * Core type definitions for Terrarkana (Ars Mathematica · Regnum Summaterrae & Ludus Aenigmatum · Chora ton Ainigmaton).
 */

export type GradeLevel = 6 | 7 | 8; // 6 = Livello I (Numeralia), 7 = Livello II (Arithmos), 8 = Livello III (Enigmora)

export type ChapterId = 'numeralia' | 'arithmos' | 'enigmora';

export type GeneratorAdventureId = 'numeralia' | 'arithmos' | 'enigmora' | 'chora';

export type GeneratorDifficultyLevel = 1 | 2 | 3;

export type CurriculumArea = 'NUMERI' | 'SPAZIO_E_FIGURE' | 'RELAZIONI_E_FUNZIONI' | 'DATI_E_PREVISIONI';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export type InteractiveMathMode =
  | 'NUMERIC'
  | 'FRACTION_MANIPULATOR'
  | 'COLUMN_ARITHMETIC'
  | 'BOX_COMPLETION'
  | 'EXPRESSION_BUILDER'
  | 'MATCHING_PAIRS'
  | 'ORDERING'
  | 'GEOMETRY_MANIPULATOR'
  | 'MULTI_STEP_PROBLEM'
  | 'BINARY_CHOICE'
  | 'MULTIPLE_CHOICE';

export type GameCategory =
  | 'VISUAL_EQUATION'
  | 'MATCHSTICK_PUZZLE'
  | 'MAGIC_SQUARE'
  | 'BALANCE_SCALE'
  | 'NUMBER_SEQUENCE'
  | 'GEOMETRY_PUZZLE'
  | 'ALGEBRAIC_CHALLENGE'
  | 'LOGIC_MATRIX'
  | 'MARKET_MATH'
  | 'SECRET_CODE'
  | 'SUDOKU_4X4'
  | 'NONOGRAM'
  | 'TANGRAM'
  | 'FIVE_HOUSES'
  | 'LOGIC_MAZE';

export interface ChapterConfig {
  id: ChapterId;
  order: 1 | 2 | 3;
  gradeLevel: GradeLevel;
  titleItalian: string;
  shortTitleItalian: string;
  latinName: string;
  subtitleItalian: string;
  narrativeItalian: string;
  settingDescriptionItalian: string;
  guardianBossName: string;
  guardianBossRole: string;
  rewardTitleItalian: string;
  accentColor: string;
  badgeClass: string;
  mapAssetKey: ChapterId;
  territoryIds: string[];
}

export interface AvatarConfig {
  id: string;
  nameItalian: string;
  roleItalian: string;
  titleItalian: string;
  bioItalian: string;
  specialtyItalian: string;
  passiveNameItalian: string;
  passiveDescItalian: string;
  imageSrc: string;
  accentColor: string;
  avatarIcon: string;
}

export interface CurriculumObjective {
  code: string;
  grade: GradeLevel;
  area: CurriculumArea;
  titleItalian: string;
  descriptionItalian: string;
  competencyItalian: string;
}

export interface GeneratedPuzzle {
  id: string;
  puzzleTypeId: string;
  adventureId?: GeneratorAdventureId;
  placeId?: string;
  difficultyLevel?: GeneratorDifficultyLevel;
  topicTag?: string;
  gradeLevel: GradeLevel;
  difficulty: Difficulty;
  category?: GameCategory;
  interactionMode?: InteractiveMathMode;
  interactionData?: Record<string, unknown>;
  curriculumCode: string;
  questionItalian: string;
  mathExpressionLatex?: string;
  correctAnswer: string;
  distractors: [string, string, string];
  explanationStepsItalian: string[];
  hintItalian?: string;
  visualHintType?: string;
  // Specific payload for interactive mini-games
  gameData?: Record<string, unknown>;
}

export interface PartyMember {
  id: string;
  name: string;
  roleItalian: string;
  titleItalian?: string;
  specialtyItalian?: string;
  bioItalian: string;
  isUnlocked: boolean;
  level: number;
  passiveNameItalian: string;
  passiveDescItalian: string;
  portraitEmoji: string;
  iconName?: string;
  imageSrc?: string;
  wisdomXP?: number;
}

export interface IGenerator<TParams = Record<string, unknown>> {
  id: string;
  nameItalian: string;
  adventureId: GeneratorAdventureId;
  placeId: string;
  difficultyLevel: GeneratorDifficultyLevel;
  topicTag: string;
  gradeLevel: GradeLevel;
  category?: GameCategory;
  interactionMode?: InteractiveMathMode;
  curriculumCode: string;
  descriptionItalian: string;
  generate(difficulty: Difficulty, seed?: number): GeneratedPuzzle;
}

export interface PuzzleCompletionRecord {
  puzzleTypeId: string;
  difficulty: Difficulty;
  solved: boolean;
  starsEarned: number; // 1 to 3 stars
  attemptsCount: number;
  bestTimeSeconds?: number;
  lastSolvedAt?: string;
}

export interface TerritoryProgress {
  territoryId: string;
  unlocked: boolean;
  completed: boolean;
  puzzlesSolvedCount: number;
  puzzles: Record<string, PuzzleCompletionRecord>;
  secretWordFound: boolean;
  starsEarned: number;
}

export interface LogicTerritoryCampaignProgress {
  territoryId: string;
  highestUnlockedLevel: number; // 1..10
  levelsCompleted: number[]; // e.g. [1, 2]
  stagesCompletedByLevel: Record<number, number>; // levelNum -> count of completed stages
  starsByLevel: Record<number, number>; // levelNum -> 1..3 stars
  guardianDefeated: boolean;
}

export interface Achievement {
  id: string;
  titleItalian: string;
  descriptionItalian: string;
  iconEmoji: string;
  unlocked: boolean;
  unlockedAt?: string;
  rewardXP: number;
}

export interface StudentAttemptHistory {
  timestamp: string;
  puzzleTypeId: string;
  territoryId: string;
  curriculumCode: string;
  area: CurriculumArea;
  category?: GameCategory;
  difficulty: Difficulty;
  isCorrect: boolean;
  attemptsUsed: number;
  secondsTaken: number;
  starsEarned?: number;
}

export interface SavedGameRecord {
  saveKey: string; // e.g. "Agile Panda"
  playerName: string;
  gradeLevel: GradeLevel;
  avatarId: string;
  totalWisdomXP: number;
  totalStars: number;
  territoriesCompletedCount: number;
  lastUpdated: string;
}

export interface GameState {
  version: number;
  saveKey: string; // unique recovery key (e.g. "Agile Panda")
  playerName: string;
  selectedGrade: GradeLevel;
  selectedChapter?: ChapterId;
  selectedAvatarId: string;
  totalWisdomXP: number;
  totalStars: number;
  playerRankItalian: string;
  territories: Record<string, TerritoryProgress>;
  logicCampaigns?: Record<string, LogicTerritoryCampaignProgress>;
  achievements: Record<string, Achievement>;
  secretJournalUnlocked: boolean;
  consecutiveStreak: number;
  highestStreak: number;
  tournamentHighScore?: number;
  history: StudentAttemptHistory[];
  lastSavedAt: string;
}

export type WorldRealm = 'SUMMATERRAE' | 'AINIGMATON';

export interface TerritoryConfig {
  id: string;
  index: number;
  chapterId?: ChapterId;
  nameItalian: string;
  realmItalian: string;
  gradeLevel: GradeLevel;
  curriculumArea: CurriculumArea;
  loreItalian: string;
  x: number; // 0 to 100 on map
  y: number; // 0 to 100 on map
  puzzleTypeIds: string[];
  bannerColor: string;
  iconEmoji?: string;
  recommendedCharacterId?: string;
  npcNameItalian?: string;
  npcRoleItalian?: string;
  npcPortrait?: string;
  npcGreetingItalian?: string;
  npcAdviceItalian?: string;
  npcVictoryPraiseItalian?: string;
  guardianNameItalian?: string;
  guardianTitleItalian?: string;
  rewardTitleItalian?: string;
  difficultyLabelItalian?: string;
  nameLatin?: string;
  realmLatin?: string;
  nameGreek?: string;
  realmGreek?: string;
  realmType?: WorldRealm;
  gameTypeTitleItalian?: string;
}
