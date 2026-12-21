import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { getItemDef, INVENTORY_ITEMS } from '../data/items.ts';
import {
  PLACES,
  getObjectDescription,
  getObjectState,
  getObjectStateLabel,
} from '../data/places.ts';
import {
  collectSceneObject,
  createInitialSaveData,
  setObjectState,
} from '../storage.ts';

console.log('Running Terrarkana Step 2 tests...');

// 1. Verifica che ogni oggetto portabile e ogni acceptsItemId/rewardItemId punti a item validi
for (const place of PLACES) {
  for (const vp of place.viewpoints) {
    for (const obj of vp.objects) {
      if (obj.portable) {
        assert.ok(obj.collectItemId, `Oggetto portabile ${obj.id} deve avere collectItemId`);
        assert.ok(getItemDef(obj.collectItemId!), `Item inesistente: ${obj.collectItemId}`);
      }
      if (obj.acceptsItemId) {
        assert.ok(getItemDef(obj.acceptsItemId), `acceptsItemId inesistente su ${obj.id}`);
        assert.ok(obj.stateOnUseItem, `Oggetto ${obj.id} richiede stateOnUseItem`);
      }
      if (obj.rewardItemId) {
        assert.ok(getItemDef(obj.rewardItemId), `rewardItemId inesistente su ${obj.id}`);
      }
    }
  }
}

assert.ok(Object.keys(INVENTORY_ITEMS).length >= 5);

// 2. Simula raccolta chiave + apertura forziere + attivazione stele
let save = createInitialSaveData();
save = collectSceneObject(save, 'chiave_ferro_pickup', 'chiave_ferro_bosco');
assert.ok(save.collectedObjectIds.includes('chiave_ferro_pickup'));
assert.ok(save.inventoryItems.includes('chiave_ferro_bosco'));

const bosco = PLACES.find((p) => p.id === 'bosco_pietre_incise')!;
const forziere = bosco.viewpoints
  .flatMap((v) => v.objects)
  .find((o) => o.id === 'forziere_bosco')!;

assert.equal(getObjectState(forziere, save.objectStates), 'closed');
assert.equal(getObjectStateLabel(forziere, 'closed'), 'Chiuso');

save = setObjectState(save, forziere.id, forziere.stateOnUseItem!, forziere.rewardItemId);
assert.equal(getObjectState(forziere, save.objectStates), 'open');
assert.equal(getObjectStateLabel(forziere, 'open'), 'Aperto');
assert.ok(
  getObjectDescription(forziere, 'open').includes('Cristallo'),
  'La descrizione allo stato aperto deve riflettere il contenuto'
);
assert.ok(save.inventoryItems.includes('cristallo_trama_numeralia'));

// 3. Controllo assenza termini vietati
const FORBIDDEN_UI_TERMS = /\b(prima media|seconda media|terza media|classe|classi)\b/i;
const LEGACY_TITLE_REGEX = /enigmondo/i;
for (const relPath of [
  'src/terrarkana/data/items.ts',
  'src/terrarkana/components/InventoryModal.tsx',
  'src/App.tsx',
]) {
  const content = fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
  assert.equal(LEGACY_TITLE_REGEX.test(content), false);
  assert.equal(FORBIDDEN_UI_TERMS.test(content), false);
}

console.log('Terrarkana Step 2 tests passed!');
