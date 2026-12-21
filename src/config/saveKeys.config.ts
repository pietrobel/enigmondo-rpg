/**
 * Unique Save Key Generator and Registry for Terrarkana.
 * Format: AGGETTIVO + NOME DI UN ANIMALE (e.g. "Agile Panda", "Curioso Tucano").
 * Strictly excludes any prohibited animals from other applications.
 */

import { PRNG } from '../core/prng.ts';

export const ADJECTIVES = [
  'Agile',
  'Curioso',
  'Audace',
  'Brillante',
  'Saggio',
  'Rapido',
  'Intrepido',
  'Fiero',
  'Nobile',
  'Calmo',
  'Astuto',
  'Sereno',
  'Vivace',
  'Generoso',
  'Tenace',
  'Arguto',
  'Solare',
  'Coraggioso',
  'Luminoso',
  'Paziente',
  'Leale',
  'Valente',
  'Arguto',
  'Ingegnoso',
  'Riflessivo',
  'Ardito',
  'Magnanimo',
  'Vigile',
  'Sollecito',
  'Perspicace',
];

// Strictly excludes: bongo, nyala, sitatunga, bushbuck, banteng, gaur, takin, eland, nilgai,
// cervo d'acqua cinese, cervi muschiati, muntjak, chital, barasingha, pudu, cervo dalla coda bianca
export const ANIMALS = [
  'Panda',
  'Tucano',
  'Castoro',
  'Fenicottero',
  'Falco',
  'Gufo',
  'Lince',
  'Orso',
  'Lupo',
  'Volpe',
  'Cervo',
  'Aquila',
  'Tasso',
  'Scoiattolo',
  'Delfino',
  'Pinguino',
  'Koala',
  'Giaguaro',
  'Airone',
  'Istrice',
  'Lemure',
  'Camaleonte',
  'Albatro',
  'Grifone',
  'Cormorano',
  'Ippocampo',
  'Rondine',
  'Leone',
  'Tigre',
  'Ghepardo',
  'Airone',
  'Gabbiano',
  'Colibrì',
  'Otaria',
  'Puma',
  'Bisonte',
  'Canguro',
  'Cigno',
  'Grizzly',
  'Falco Pellegrino',
];

/**
 * SECURITY NOTICE: Client-side obfuscated classroom gate only.
 * Hardcoded passcodes are readable in the frontend bundle and do NOT constitute real security.
 */
export const TEACHER_PASSWORD = 'cane pastore';

/**
 * Normalizes a key string (e.g. "agile panda" -> "Agile Panda").
 */
export function normalizeSaveKey(key: string): string {
  return key
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Generates a random save key using the unified Mulberry32 PRNG.
 */
export function generateRandomSaveKey(seed?: number): string {
  const entropySeed = seed ?? (Date.now() ^ Math.floor((typeof performance !== 'undefined' ? performance.now() : 0) * 1000));
  const prng = new PRNG(entropySeed);
  const adj = prng.choice(ADJECTIVES);
  const animal = prng.choice(ANIMALS);
  return `${adj} ${animal}`;
}

export const KEYS_INDEX_STORAGE_KEY = 'mathquest_keys_registry_v1';

export interface KeyRegistryEntry {
  saveKey: string;
  playerName: string;
  gradeLevel: 6 | 7 | 8;
  avatarId: string;
  wisdomXP: number;
  stars: number;
  createdAt: string;
  lastActive: string;
}

export function getAllRegisteredKeys(): KeyRegistryEntry[] {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(KEYS_INDEX_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function registerSaveKey(entry: KeyRegistryEntry): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    const list = getAllRegisteredKeys();
    const idx = list.findIndex((e) => e.saveKey.toLowerCase() === entry.saveKey.toLowerCase());
    if (idx >= 0) {
      list[idx] = entry;
    } else {
      list.push(entry);
    }
    localStorage.setItem(KEYS_INDEX_STORAGE_KEY, JSON.stringify(list));
  } catch (e) {
    console.error('Failed to register save key:', e);
  }
}

export function getStoredRecordByKey(key: string): KeyRegistryEntry | undefined {
  const list = getAllRegisteredKeys();
  return list.find((e) => e.saveKey.toLowerCase() === key.toLowerCase());
}
