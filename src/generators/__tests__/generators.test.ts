/**
 * Generator correctness test suite:
 * Verifies all procedural math generators and spiral interactive generators produce valid output,
 * cover Geometry in all 3 narrative chapters, and map cleanly to all 12 Sommaterra territories.
 */

import fs from 'node:fs';
import path from 'node:path';
import { getAllGenerators } from '../registry.ts';
import { TERRITORIES_CONFIG } from '../../config/territories.config.ts';
import { CHAPTER_LIST } from '../../config/chapters.config.ts';
import { Difficulty } from '../../core/types.ts';

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(`[ASSERTION FAILED]: ${msg}`);
}

export function runGeneratorTests() {
  console.log('🧪 Running Terrarkana Procedural & Spiral Interactive Generator Tests...');

  const allGens = getAllGenerators();
  assert(allGens.length >= 65, `Expected at least 65 generators, found ${allGens.length}`);
  console.log(`  ✓ Count verification: All ${allGens.length} generators successfully registered.`);

  // Verify all 12 Sommaterra territories map cleanly to registered generators (>= 4 challenges per territory)
  for (const terr of TERRITORIES_CONFIG) {
    assert(
      terr.puzzleTypeIds.length >= 4,
      `Territory ${terr.nameItalian} must have at least 4 puzzle types, found ${terr.puzzleTypeIds.length}`
    );
    for (const pId of terr.puzzleTypeIds) {
      const match = allGens.find((g) => g.id === pId);
      assert(match !== undefined, `Generator with ID ${pId} not found in registry for territory ${terr.id}`);
    }
  }
  console.log(`  ✓ Territory mapping: All ${TERRITORIES_CONFIG.length} spiral territories map cleanly to registered generators.`);

  // Verify spiral organization requirement: Geometry (SPAZIO_E_FIGURE) & Arithmetic/Relations appear in EVERY chapter
  for (const ch of CHAPTER_LIST) {
    const chTerrs = TERRITORIES_CONFIG.filter((t) => t.chapterId === ch.id);
    assert(chTerrs.length === 4, `Chapter ${ch.id} must have 4 territories`);
    assert(
      chTerrs.some((t) => t.curriculumArea === 'SPAZIO_E_FIGURE'),
      `Chapter ${ch.id} must include a Geometry (SPAZIO_E_FIGURE) territory`
    );
    assert(
      chTerrs.some((t) => t.curriculumArea === 'NUMERI'),
      `Chapter ${ch.id} must include a Numbers/Arithmetic territory`
    );
    assert(
      chTerrs.some((t) => t.curriculumArea === 'RELAZIONI_E_FUNZIONI' || t.curriculumArea === 'DATI_E_PREVISIONI'),
      `Chapter ${ch.id} must include Relations/Data territory`
    );
  }
  console.log('  ✓ Spiral chapter distribution: Numeralia, Arithmos & Enigmora all include Geometry, Numbers & Relations.');

  const difficulties: Difficulty[] = ['EASY', 'MEDIUM', 'HARD'];
  let totalPuzzlesTested = 0;

  for (const gen of allGens) {
    for (const diff of difficulties) {
      for (const seed of [101, 202]) {
        const puzzle = gen.generate(diff, seed);
        const puzzleRepeat = gen.generate(diff, seed);
        assert(
          JSON.stringify(puzzle) === JSON.stringify(puzzleRepeat),
          `${gen.id} (${diff}): non-deterministic output for seed ${seed}`
        );

        assert(Boolean(puzzle.id), `${gen.id} (${diff}): missing id`);
        assert(Boolean(puzzle.questionItalian), `${gen.id} (${diff}): missing questionItalian`);
        assert(puzzle.correctAnswer !== undefined && puzzle.correctAnswer !== '', `${gen.id} (${diff}): missing correctAnswer`);
        assert(Array.isArray(puzzle.distractors) && puzzle.distractors.length === 3, `${gen.id} (${diff}): must have exactly 3 distractors`);

        for (let i = 0; i < puzzle.distractors.length; i++) {
          const d = puzzle.distractors[i];
          assert(
            d !== puzzle.correctAnswer,
            `${gen.id} (${diff}): Distractor "${d}" is identical to correct answer "${puzzle.correctAnswer}"`
          );
        }

        const set = new Set(puzzle.distractors);
        assert(
          set.size === 3,
          `${gen.id} (${diff}): Duplicate distractors detected: ${JSON.stringify(puzzle.distractors)}`
        );

        assert(
          Array.isArray(puzzle.explanationStepsItalian) && puzzle.explanationStepsItalian.length >= 2,
          `${gen.id} (${diff}): must have at least 2 explanation steps`
        );

        // Verify spiral interactive generators emit rich widget interactionData
        if (gen.id.startsWith('spiral_')) {
          assert(Boolean(puzzle.interactionMode), `${gen.id}: missing interactionMode`);
          assert(
            puzzle.interactionData !== undefined && Object.keys(puzzle.interactionData).length > 0,
            `${gen.id}: missing interactionData`
          );
        }

        totalPuzzlesTested++;
      }
    }
  }

  // Verify Update 7 labels and exact parity with argomenti.json
  const argomentiRaw = fs.readFileSync(path.resolve(process.cwd(), 'argomenti.json'), 'utf8');
  const argomenti = JSON.parse(argomentiRaw) as {
    argomentiPerAvventura: Record<string, { ammessi: string[]; nonAmmessi: string[] }>;
    generatori: Array<{
      id: string;
      nome: string;
      avventura: string;
      luogo: string;
      livello: number;
      argomento: string;
    }>;
  };
  assert(
    argomenti.generatori.length === allGens.length,
    `argomenti.json count (${argomenti.generatori.length}) must match registry (${allGens.length})`
  );
  const argMap = new Map(argomenti.generatori.map((g) => [g.id, g]));
  for (const gen of allGens) {
    assert(
      ['numeralia', 'arithmos', 'enigmora', 'chora'].includes(gen.adventureId),
      `${gen.id}: invalid adventureId ${gen.adventureId}`
    );
    assert(Boolean(gen.placeId), `${gen.id}: missing placeId`);
    assert(
      gen.difficultyLevel === 1 || gen.difficultyLevel === 2 || gen.difficultyLevel === 3,
      `${gen.id}: invalid difficultyLevel ${gen.difficultyLevel}`
    );
    assert(Boolean(gen.topicTag), `${gen.id}: missing topicTag`);
    const rules = argomenti.argomentiPerAvventura[gen.adventureId];
    assert(
      rules.ammessi.includes(gen.topicTag),
      `${gen.id}: topicTag "${gen.topicTag}" not in allowed list for ${gen.adventureId}`
    );
    assert(
      !rules.nonAmmessi.includes(gen.topicTag),
      `${gen.id}: topicTag "${gen.topicTag}" is in banned list for ${gen.adventureId}`
    );
    const jsonEntry = argMap.get(gen.id);
    assert(Boolean(jsonEntry), `${gen.id} missing from argomenti.json`);
    assert(jsonEntry!.avventura === gen.adventureId, `${gen.id}: argomenti.json avventura mismatch`);
    assert(jsonEntry!.luogo === gen.placeId, `${gen.id}: argomenti.json luogo mismatch`);
    assert(jsonEntry!.livello === gen.difficultyLevel, `${gen.id}: argomenti.json livello mismatch`);
    assert(jsonEntry!.argomento === gen.topicTag, `${gen.id}: argomenti.json argomento mismatch`);
  }
  console.log(`  ✓ Update 7 curriculum parity: All ${allGens.length} generators match argomenti.json and adventure rules.`);

  console.log(`  ✓ Generator execution: ${totalPuzzlesTested} puzzles verified across EASY, MEDIUM, and HARD!`);
  console.log('🎉 ALL PROCEDURAL & SPIRAL GENERATOR TESTS PASSED SUCCESSFULLY!');
}

if (typeof process !== 'undefined' && process.argv && process.argv[1]?.includes('generators.test.ts')) {
  runGeneratorTests();
}
