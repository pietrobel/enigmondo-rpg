import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  TERRARKANA_STORAGE_KEY,
  createInitialSaveData,
  deleteSlot,
  loadFromSlot,
  loadTerrarkanaSave,
  recordPlaceVisit,
  resetTerrarkanaSave,
  saveToSlot,
  unlockStoryFlag,
  updateTerrarkanaSettings,
} from '../storage.ts';

console.log('Running Terrarkana Menu / Settings / Saves tests...');

// 1. Impostazioni predefinite e aggiornamento
let save = createInitialSaveData();
assert.equal(save.settings.textSpeed, 'normal');
assert.equal(save.settings.showControlHints, true);
assert.equal(save.settings.autoFullscreenOnEnter, true);

save = updateTerrarkanaSettings(save, { textSpeed: 'fast', showControlHints: false });
assert.equal(save.settings.textSpeed, 'fast');
assert.equal(save.settings.showControlHints, false);
assert.equal(save.settings.autoFullscreenOnEnter, true);

// 2. Salvataggio e caricamento su slot1/slot2 mantenendo le impostazioni
save = recordPlaceVisit(save, 'numeralia', 'sanctuarium_numerorum');
save = unlockStoryFlag(save, 'test_flag', 'Indizio di test');
save = saveToSlot(save, 'slot1');
assert.ok(save.slots.slot1, 'Slot 1 deve essere popolato');
assert.equal(save.slots.slot1.snapshot.lastAdventureId, 'numeralia');
assert.ok(save.slots.slot1.snapshot.storyFlags.test_flag);

// Modifica partita corrente e poi reset conservando impostazioni e slot
let modified = recordPlaceVisit(save, 'arithmos', 'forum_aenigmatum');
modified = resetTerrarkanaSave(true, modified);
assert.equal(modified.lastAdventureId, null);
assert.equal(modified.visitedPlaces.length, 0);
assert.equal(modified.settings.textSpeed, 'fast');
assert.ok(modified.slots.slot1, 'Reset con preserveSettingsAndSlots deve mantenere gli slot');

// Caricamento da slot1 ripristina lo stato salvato
const reloaded = loadFromSlot(modified, 'slot1');
assert.equal(reloaded.lastAdventureId, 'numeralia');
assert.deepEqual(reloaded.visitedPlaces, ['sanctuarium_numerorum']);
assert.equal(reloaded.storyFlags.test_flag, true);
assert.equal(reloaded.settings.textSpeed, 'fast');

// Eliminazione slot1
const afterDelete = deleteSlot(reloaded, 'slot1');
assert.equal(afterDelete.slots.slot1, null);

// 3. Compatibilità retroattiva di loadTerrarkanaSave con mock localStorage legacy
const mockStorage = new Map<string, string>();
mockStorage.set(
  TERRARKANA_STORAGE_KEY,
  JSON.stringify({
    version: 1,
    lastAdventureId: 'enigmora',
    visitedPlaces: ['crypta_codicis'],
  })
);
(globalThis as unknown as { window?: unknown }).window = {
  localStorage: {
    getItem: (k: string) => mockStorage.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mockStorage.set(k, v);
    },
  },
};

const legacyLoaded = loadTerrarkanaSave();
assert.equal(legacyLoaded.lastAdventureId, 'enigmora');
assert.deepEqual(legacyLoaded.visitedPlaces, ['crypta_codicis']);
assert.equal(legacyLoaded.settings.textSpeed, 'normal');
assert.equal(legacyLoaded.slots.slot1, null);
delete (globalThis as unknown as { window?: unknown }).window;

// 4. Verifica assenza termini vietati nei nuovi componenti
const FORBIDDEN_UI_TERMS = /\b(prima media|seconda media|terza media|classe|classi)\b/i;
const LEGACY_TITLE_REGEX = /enigmondo/i;

const filesToScan = [
  'src/terrarkana/components/EntryScreen.tsx',
  'src/terrarkana/components/SettingsModal.tsx',
  'src/terrarkana/components/SavesModal.tsx',
  'src/terrarkana/components/PauseMenuModal.tsx',
  'src/terrarkana/components/DialogueBox.tsx',
];

for (const relPath of filesToScan) {
  const fullPath = path.resolve(process.cwd(), relPath);
  const content = fs.readFileSync(fullPath, 'utf8');
  assert.equal(LEGACY_TITLE_REGEX.test(content), false, `Trovato legacy vietato in ${relPath}`);
  assert.equal(FORBIDDEN_UI_TERMS.test(content), false, `Trovato termine vietato in ${relPath}`);
}

console.log('Terrarkana Menu / Settings / Saves tests passed!');
