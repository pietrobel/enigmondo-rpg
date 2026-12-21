import { CharacterVoiceOverride, VoiceProfile } from '../types.ts';

export const VOICE_PITCH_MIN = 0.20;
export const VOICE_PITCH_MAX = 1.30;
export const VOICE_PITCH_STEP = 0.01;

export const VOICE_RATE_MIN = 0.70;
export const VOICE_RATE_MAX = 1.20;
export const VOICE_RATE_STEP = 0.01;
export const VOICE_LOW_RATE_WARNING_THRESHOLD = 0.75;

function roundTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}

export function clampVoicePitch(value: number, fallback = 1.0): number {
  const safe = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  return roundTwoDecimals(Math.min(VOICE_PITCH_MAX, Math.max(VOICE_PITCH_MIN, safe)));
}

export function clampVoiceRate(value: number, fallback = 1.0): number {
  const safe = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  return roundTwoDecimals(Math.min(VOICE_RATE_MAX, Math.max(VOICE_RATE_MIN, safe)));
}

export function isLowVoiceSetting(_pitch: number, rate: number): boolean {
  return rate < VOICE_LOW_RATE_WARNING_THRESHOLD;
}

export function resolveEffectiveVoiceProfile(
  baseProfile: VoiceProfile,
  tuningOverrides?: Record<string, CharacterVoiceOverride>
): VoiceProfile {
  const override = baseProfile.voiceId ? tuningOverrides?.[baseProfile.voiceId] : undefined;
  return {
    ...baseProfile,
    pitch: clampVoicePitch(override?.pitch ?? baseProfile.pitch, baseProfile.pitch),
    rate: clampVoiceRate(override?.rate ?? baseProfile.rate, baseProfile.rate),
  };
}

export function findDuplicateVoiceCombinations(
  tuningOverrides?: Record<string, CharacterVoiceOverride>
): string[][] {
  const byCombo = new Map<string, string[]>();
  for (const char of PRINCIPAL_VOICE_CHARACTERS) {
    const base = CHARACTER_VOICE_PROFILES[char.voiceId];
    const effective = resolveEffectiveVoiceProfile(base, tuningOverrides);
    const key = `${effective.pitch.toFixed(2)}:${effective.rate.toFixed(2)}`;
    const list = byCombo.get(key) ?? [];
    list.push(char.voiceId);
    byCombo.set(key, list);
  }
  return Array.from(byCombo.values()).filter((ids) => ids.length > 1);
}

export type CharacterVoiceKey =
  | 'nira'
  | 'eldrin'
  | 'pelagio'
  | 'aurelia'
  | 'viandante_grigio'
  | 'ilde'
  | 'ismara'
  | 'nereo'
  | 'timo'
  | 'aren'
  | 'archita'
  | 'ipparco'
  | 'callisto';

export interface PrincipalVoiceCharacterMeta {
  voiceId: CharacterVoiceKey;
  name: string;
  roleLabel: string;
  ageToneLabel: string;
  portraitPath: string;
  sampleLine: string;
}

export const CHARACTER_VOICE_PROFILES: Record<CharacterVoiceKey, VoiceProfile> = {
  // Valori predefiniti (tono, velocità) per i 9 personaggi principali
  viandante_grigio: {
    voiceId: 'viandante_grigio',
    pitch: 0.62,
    rate: 0.78,
    ageGroup: 'mature',
    gender: 'male',
    priority: 5,
    preferredVoices: ['Benigno', 'Cosimo', 'Diego', 'Luca', 'Matteo', 'Paolo', 'Gianni'],
  },
  eldrin: {
    voiceId: 'eldrin',
    pitch: 0.20,
    rate: 0.96,
    ageGroup: 'mature',
    gender: 'male',
    priority: 2,
    preferredVoices: ['Diego', 'Benigno', 'Cosimo', 'Luca', 'Paolo', 'Gianni'],
  },
  pelagio: {
    voiceId: 'pelagio',
    pitch: 0.46,
    rate: 0.86,
    ageGroup: 'mature',
    gender: 'male',
    priority: 3,
    preferredVoices: ['Luca', 'Gianni', 'Benigno', 'Diego', 'Paolo', 'Cosimo'],
  },
  aurelia: {
    voiceId: 'aurelia',
    pitch: 0.94,
    rate: 0.84,
    ageGroup: 'mature',
    gender: 'female',
    priority: 4,
    preferredVoices: ['Isabella', 'Federica', 'Silvia', 'Paola', 'Elsa'],
  },
  nereo: {
    voiceId: 'nereo',
    pitch: 0.56,
    rate: 0.98,
    ageGroup: 'young',
    gender: 'male',
    priority: 6,
    preferredVoices: ['Federico', 'Matteo', 'Paolo', 'Cosimo', 'Gianni', 'Luca', 'Diego', 'Benigno'],
  },
  ismara: {
    voiceId: 'ismara',
    pitch: 1.06,
    rate: 0.88,
    ageGroup: 'young',
    gender: 'female',
    priority: 7,
    preferredVoices: ['Silvia', 'Federica', 'Giulia', 'Elsa', 'Isabella'],
  },
  ilde: {
    voiceId: 'ilde',
    pitch: 1.18,
    rate: 0.94,
    ageGroup: 'young',
    gender: 'female',
    priority: 8,
    preferredVoices: ['Alice', 'Paola', 'Giulia', 'Elsa', 'Federica'],
  },
  nira: {
    voiceId: 'nira',
    pitch: 1.26,
    rate: 0.90,
    ageGroup: 'young',
    gender: 'female',
    priority: 1,
    preferredVoices: ['Elsa', 'Alice', 'Giulia', 'Isabella', 'Google italiano'],
  },
  timo: {
    voiceId: 'timo',
    pitch: 1.30,
    rate: 1.14,
    ageGroup: 'young',
    gender: 'neutral',
    priority: 9,
    preferredVoices: ['Giulia', 'Fabiola', 'Paola', 'Alice', 'Elsa'],
  },
  aren: {
    voiceId: 'aren',
    pitch: 1.04,
    rate: 1.02,
    ageGroup: 'young',
    gender: 'male',
    priority: 10,
    preferredVoices: ['Matteo', 'Federico', 'Diego', 'Luca', 'Paolo'],
  },

  // Personaggi secondari: condividono una voce solo se le voci del dispositivo non bastano
  archita: {
    voiceId: 'archita',
    pitch: 0.81,
    rate: 0.89,
    ageGroup: 'mature',
    gender: 'male',
    priority: 11,
    preferredVoices: ['Paolo', 'Cosimo', 'Gianni', 'Diego', 'Luca'],
  },
  ipparco: {
    voiceId: 'ipparco',
    pitch: 0.83,
    rate: 0.90,
    ageGroup: 'mature',
    gender: 'male',
    priority: 12,
    preferredVoices: ['Cosimo', 'Paolo', 'Federico', 'Luca', 'Diego'],
  },
  callisto: {
    voiceId: 'callisto',
    pitch: 0.85,
    rate: 0.92,
    ageGroup: 'mature',
    gender: 'male',
    priority: 13,
    preferredVoices: ['Gianni', 'Luca', 'Paolo', 'Diego', 'Benigno'],
  },
};

export const CHARACTER_VOICE_LIST: VoiceProfile[] = Object.values(CHARACTER_VOICE_PROFILES);

// I 9 personaggi principali mostrati nella schermata "Voci"
export const PRINCIPAL_VOICE_CHARACTERS: PrincipalVoiceCharacterMeta[] = [
  {
    voiceId: 'viandante_grigio',
    name: 'Viandante Grigio',
    roleLabel: 'Esploratore della Radura (Aurel)',
    ageToneLabel: 'Voce misurata, velocità bassa',
    portraitPath: 'assets/sprites/viandante_grigio_ritratto.png',
    sampleLine: 'L’Oblio non distrugge le pietre: cancella il legame che unisce un luogo all’altro.',
  },
  {
    voiceId: 'eldrin',
    name: 'Eldrin',
    roleLabel: 'Custode del Sanctuarium',
    ageToneLabel: 'Voce più grave, velocità media',
    portraitPath: 'assets/sprites/eldrin_ritratto.png',
    sampleLine: 'Benvenuti al Sanctuarium. Ogni pietra antica custodisce una parte del legame.',
  },
  {
    voiceId: 'pelagio',
    name: 'Pelagio',
    roleLabel: 'Barcaiolo del molo',
    ageToneLabel: 'Voce bassa e regolare',
    portraitPath: 'assets/sprites/pelagio_ritratto.png',
    sampleLine: 'Sul pontile non serve fretta: controllo le cime prima di salpare verso la Chora.',
  },
  {
    voiceId: 'aurelia',
    name: 'Aurelia',
    roleLabel: 'Esploratrice della costa',
    ageToneLabel: 'Voce femminile calda e calma',
    portraitPath: 'assets/sprites/aurelia_ritratto.png',
    sampleLine: 'Le carte della costa parlano chiaro: segui i segnali fino alla cima del faro.',
  },
  {
    voiceId: 'nereo',
    name: 'Nereo',
    roleLabel: 'Nocchiere del molo',
    ageToneLabel: 'Voce maschile decisa e chiara',
    portraitPath: 'assets/sprites/nereo_ritratto.png',
    sampleLine: 'Il vento soffia verso la Chora! Quando sei pronto, molliamo gli ormeggi.',
  },
  {
    voiceId: 'ismara',
    name: 'Ismara',
    roleLabel: 'Custode del Ponte',
    ageToneLabel: 'Voce femminile chiara e pacata',
    portraitPath: 'assets/sprites/ismara_ritratto.png',
    sampleLine: 'Ogni pietra del Ponte dei Multipli risponde a chi osserva bene i numeri.',
  },
  {
    voiceId: 'ilde',
    name: 'Ilde',
    roleLabel: "Inventrice dell'Officina",
    ageToneLabel: 'Voce femminile vivace e limpida',
    portraitPath: 'assets/sprites/ilde_ritratto.png',
    sampleLine: 'Vieni a vedere! Gli ingranaggi della fontana girano finalmente al ritmo giusto.',
  },
  {
    voiceId: 'nira',
    name: 'Nira',
    roleLabel: 'Esploratrice',
    ageToneLabel: 'Voce femminile alta e misurata',
    portraitPath: 'assets/sprites/nira_ritratto.png',
    sampleLine: 'Sono Nira! La bussola indica che un altro filo della Trama sta per risvegliarsi.',
  },
  {
    voiceId: 'timo',
    name: 'Timo',
    roleLabel: 'Creatura Cercatesori',
    ageToneLabel: 'Voce acuta e agile',
    portraitPath: 'assets/sprites/timo_ritratto.png',
    sampleLine: 'Sniff sniff! Qui tra le rocce scintilla un indizio davvero prezioso!',
  },
];

const SPEAKER_NAME_TO_VOICE_KEY: Record<string, CharacterVoiceKey> = {
  nira: 'nira',
  eldrin: 'eldrin',
  pelagio: 'pelagio',
  aurelia: 'aurelia',
  'viandante grigio': 'viandante_grigio',
  viandante_grigio: 'viandante_grigio',
  aurel: 'viandante_grigio',
  ilde: 'ilde',
  ismara: 'ismara',
  nereo: 'nereo',
  timo: 'timo',
  aren: 'aren',
  archita: 'archita',
  ipparco: 'ipparco',
  callisto: 'callisto',
  callisto_chora: 'callisto',
  pelagio_sanctuarium: 'pelagio',
  pelagio_chora_porto: 'pelagio',
  nereo_sanctuarium: 'nereo',
  pelagio_chora: 'nereo',
  compagno_aren: 'aren',
  compagna_nira: 'nira',
};

export function getCharacterVoiceProfile(nameOrId: string): VoiceProfile {
  const normalized = (nameOrId || '').trim().toLowerCase();
  const key = SPEAKER_NAME_TO_VOICE_KEY[normalized];
  return key ? CHARACTER_VOICE_PROFILES[key] : CHARACTER_VOICE_PROFILES.nira;
}
