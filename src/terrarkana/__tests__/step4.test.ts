import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ADVENTURES } from '../data/adventures.ts';
import { getItemDef } from '../data/items.ts';
import { PLACES } from '../data/places.ts';
import {
  MAP_PUZZLES,
  getPuzzleById,
  isPuzzleAnswerCorrect,
  normalizePuzzleAnswer,
} from '../data/puzzles.ts';
import { completePuzzle, createInitialSaveData } from '../storage.ts';

console.log('Running Terrarkana Step 4 tests...');

// 1. Verifica che esista un enigma della Mappa per ciascuna delle 3 avventure e che sia collegato a un oggetto in scena
for (const adv of ADVENTURES) {
  const puzzlesForAdv = Object.values(MAP_PUZZLES).filter(
    (p) => p.adventureId === adv.id && p.id.startsWith('puzzle_mappa_')
  );
  assert.equal(puzzlesForAdv.length, 1, `${adv.id} deve avere 1 enigma della mappa`);
  const puzzle = puzzlesForAdv[0];
  const reward = getItemDef(puzzle.rewardItemId);
  assert.ok(reward, `Ricompensa inesistente: ${puzzle.rewardItemId}`);
  assert.equal(reward!.iconKind, 'map');
  assert.equal(reward!.mapAdventureId, adv.id);

  const attachedObjects = PLACES.flatMap((pl) => pl.viewpoints.flatMap((vp) => vp.objects)).filter(
    (o) => o.puzzleId === puzzle.id
  );
  assert.equal(
    attachedObjects.length,
    1,
    `Enigma ${puzzle.id} deve essere collegato a un oggetto 3D nella scena`
  );
}

// 2. Verifica correttezza matematica dei 3 enigmi della Mappa
const pNum = getPuzzleById('puzzle_mappa_numeralia')!;
assert.equal(pNum.diagramKind, 'numeralia_grid');
assert.equal(isPuzzleAnswerCorrect(pNum, 'E5'), true);
assert.equal(isPuzzleAnswerCorrect(pNum, ' e5 '), true);
assert.equal(isPuzzleAnswerCorrect(pNum, 'B2'), false);

const pAri = getPuzzleById('puzzle_mappa_arithmos')!;
assert.equal(pAri.diagramKind, 'arithmos_scale');
assert.equal(isPuzzleAnswerCorrect(pAri, '420'), true);
assert.equal(isPuzzleAnswerCorrect(pAri, '360'), false);

const pEni = getPuzzleById('puzzle_mappa_enigmora')!;
assert.equal(pEni.diagramKind, 'enigmora_cartesian');
assert.equal(isPuzzleAnswerCorrect(pEni, '2;5'), true);
assert.equal(isPuzzleAnswerCorrect(pEni, '(2; 5)'), true);
assert.equal(isPuzzleAnswerCorrect(pEni, '3;7'), false);
assert.equal(normalizePuzzleAnswer(' (2; 5) '), '(2;5)');

// 3. Verifica che la mappa si conquisti una sola volta (nessun duplicato nell'inventario)
let save = createInitialSaveData();
save = completePuzzle(save, pNum.id, pNum.rewardItemId);
save = completePuzzle(save, pNum.id, pNum.rewardItemId);
assert.deepEqual(save.solvedPuzzleIds, ['puzzle_mappa_numeralia']);
assert.deepEqual(save.inventoryItems, ['mappa_numeralia']);

// 4. Controllo assenza termini vietati e zero "Enigmondo"
const FORBIDDEN_UI_TERMS = /\b(prima media|seconda media|terza media|classe|classi)\b/i;
const LEGACY_TITLE_REGEX = /enigmondo/i;
for (const relPath of [
  'src/terrarkana/data/puzzles.ts',
  'src/terrarkana/components/KeypadModal.tsx',
  'src/terrarkana/components/MapModal.tsx',
  'src/terrarkana/components/InventoryModal.tsx',
  'src/terrarkana/data/items.ts',
  'src/terrarkana/data/places.ts',
  'src/App.tsx',
]) {
  const content = fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
  assert.equal(LEGACY_TITLE_REGEX.test(content), false, `${relPath} contiene Enigmondo`);
  assert.equal(FORBIDDEN_UI_TERMS.test(content), false, `${relPath} contiene termini vietati`);
}

console.log('Terrarkana Step 4 tests passed!');
