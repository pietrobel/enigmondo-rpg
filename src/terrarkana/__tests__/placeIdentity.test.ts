import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { PLACES } from '../data/places.ts';
import { PLACE_SHEETS, getPlaceSheet } from '../data/places/index.ts';
import { PLACE_VISUAL_SPECS, getPlaceVisualSpec } from '../data/placeVisualSpecs.ts';
import { buildPartnerSceneObject } from '../data/protagonists.ts';
import { buildForegroundDepthLayer, buildViewpointAmbientProps } from '../three/atmosphereAndFoliage.ts';
import { buildPlaceIdentityArchitecture } from '../three/placeLandmarks.ts';

function formatVecKey(v: [number, number, number]): string {
  return `${v[0].toFixed(2)},${v[1].toFixed(2)},${v[2].toFixed(2)}`;
}

function runPlaceIdentityTests(): void {
  const layoutKinds = new Set<string>();
  const landmarkNames = new Set<string>();
  const paletteSignatures = new Set<string>();
  const partnerPositions = new Set<string>();
  const cameraSignatures = new Map<string, string>();
  const layoutSignatures = new Map<string, string>();

  assert.equal(
    PLACE_SHEETS.length,
    PLACES.length,
    'PLACES deve essere generato interamente dalle schede dedicate'
  );

  for (const place of PLACES) {
    // 1. Verifica esistenza file scheda dedicato per ogni luogo
    const schedaFile = path.resolve(
      process.cwd(),
      'src/terrarkana/data/places',
      `${place.id}.ts`
    );
    assert.ok(
      fs.existsSync(schedaFile),
      `Manca il file scheda dedicato per ${place.id}: ${schedaFile}`
    );

    const sheet = getPlaceSheet(place.id);
    assert.equal(sheet.id, place.id);
    assert.ok(sheet.name.length > 0, `Nome mancante per ${place.id}`);
    assert.ok(sheet.buildingKind.length > 0, `buildingKind mancante per ${place.id}`);
    assert.ok(
      sheet.buildingMatchSummary.length > 0,
      `buildingMatchSummary mancante per ${place.id}`
    );

    const spec = PLACE_VISUAL_SPECS[place.id];
    assert.ok(spec, `Manca la scheda visiva per il luogo ${place.id}`);
    assert.equal(getPlaceVisualSpec(place.id).placeId, place.id);

    // 2. Verifica corrispondenza nome -> contenuto architettonico
    const lowerName = sheet.name.toLowerCase();
    if (lowerName.includes('sanctuarium')) {
      assert.equal(sheet.layoutKind, 'temple_sanctuary');
      assert.ok(sheet.landmarkName.toLowerCase().includes('tempio'));
    }
    if (lowerName.includes('osservatorio')) {
      assert.ok(sheet.landmarkName.toLowerCase().includes('osservatorio'));
      assert.ok(sheet.buildingKind.toLowerCase().includes('osservatorio'));
    }
    if (lowerName.includes('ponte')) {
      assert.equal(sheet.layoutKind, 'arched_river_bridge');
    }
    if (lowerName.includes('molo')) {
      assert.equal(sheet.layoutKind, 'harbor_scales_quay');
    }
    if (lowerName.includes('faro')) {
      assert.equal(sheet.layoutKind, 'coordinate_lighthouse');
    }
    if (lowerName.includes('agorà')) {
      assert.equal(sheet.layoutKind, 'market_fountain_plaza');
    }
    if (lowerName.includes('scogliera')) {
      assert.equal(sheet.layoutKind, 'cliff_watchtower');
    }
    if (lowerName.includes('bosco')) {
      assert.equal(sheet.layoutKind, 'milestone_trail');
    }

    assert.ok(
      !layoutKinds.has(spec.layoutKind),
      `Layout duplicato "${spec.layoutKind}" per ${place.id}`
    );
    layoutKinds.add(spec.layoutKind);

    assert.ok(
      !landmarkNames.has(spec.landmarkName),
      `Punto di riferimento duplicato "${spec.landmarkName}" per ${place.id}`
    );
    landmarkNames.add(spec.landmarkName);

    const palSig = `${spec.palette.groundColor}:${spec.palette.pavingPrimary}:${spec.palette.pavingSecondary}:${spec.palette.accentColor}`;
    assert.ok(
      !paletteSignatures.has(palSig),
      `Palette troppo simile o duplicata per ${place.id}`
    );
    paletteSignatures.add(palSig);

    const partnerKey = formatVecKey(sheet.partnerPosition);
    assert.ok(
      !partnerPositions.has(partnerKey),
      `Posizione compagno copiata "${partnerKey}" in ${place.id}`
    );
    partnerPositions.add(partnerKey);

    for (const vp of place.viewpoints) {
      // 3. Verifica nessuna disposizione o inquadratura copiata tra luoghi diversi
      const camSig = `${formatVecKey(vp.cameraPosition)}->${formatVecKey(vp.cameraLookAt)}`;
      const prevCamPlace = cameraSignatures.get(camSig);
      assert.ok(
        !prevCamPlace || prevCamPlace === place.id,
        `Inquadratura camera copiata tra ${prevCamPlace} e ${place.id}/${vp.id}: ${camSig}`
      );
      cameraSignatures.set(camSig, place.id);

      const elemLayoutSig = [
        ...vp.objects.map((o) => `o:${formatVecKey(o.position)}`),
        ...vp.exits.map((e) => `e:${formatVecKey(e.position)}`),
      ].join('|');
      const prevLayoutPlace = layoutSignatures.get(elemLayoutSig);
      assert.ok(
        !prevLayoutPlace || prevLayoutPlace === place.id,
        `Disposizione elementi copiata tra ${prevLayoutPlace} e ${place.id}/${vp.id}: ${elemLayoutSig}`
      );
      layoutSignatures.set(elemLayoutSig, place.id);

      // 4. Verifica matematica frustum camera (landmark + tutti i bersagli interattivi)
      const cam = new THREE.PerspectiveCamera(48, 16 / 9, 0.1, 160);
      cam.position.set(vp.cameraPosition[0], vp.cameraPosition[1], vp.cameraPosition[2]);
      cam.lookAt(vp.cameraLookAt[0], vp.cameraLookAt[1], vp.cameraLookAt[2]);
      cam.updateMatrixWorld();

      const anchor = new THREE.Vector3(
        spec.landmarkAnchor[0],
        spec.landmarkAnchor[1],
        spec.landmarkAnchor[2]
      );
      const proj = anchor.project(cam);
      assert.ok(
        Math.abs(proj.x) <= 0.88 && Math.abs(proj.y) <= 0.88 && proj.z > -1 && proj.z < 1,
        `Punto di riferimento fuori inquadratura in ${place.id}/${vp.id}: ndc=(${proj.x.toFixed(2)}, ${proj.y.toFixed(2)}, ${proj.z.toFixed(2)})`
      );

      const allObjects =
        vp.id === place.initialViewpointId
          ? [...vp.objects, buildPartnerSceneObject('nira', sheet.partnerPosition)]
          : vp.objects;

      const projectedTargets: Array<{ id: string; sx: number; sy: number }> = [];
      for (const obj of allObjects) {
        const wy = obj.meshVariant === 'pickup_item' ? 0.75 : 1.4;
        const p = new THREE.Vector3(obj.position[0], obj.position[1] + wy, obj.position[2]).project(cam);
        assert.ok(
          Math.abs(p.x) <= 0.9 && Math.abs(p.y) <= 0.9 && p.z > -1 && p.z < 1,
          `Oggetto ${obj.id} fuori inquadratura in ${place.id}/${vp.id}`
        );
        projectedTargets.push({
          id: obj.id,
          sx: ((p.x + 1) / 2) * 1280,
          sy: ((-p.y + 1) / 2) * 720,
        });
      }
      for (const ex of vp.exits) {
        const p = new THREE.Vector3(ex.position[0], ex.position[1] + 1.45, ex.position[2]).project(cam);
        assert.ok(
          Math.abs(p.x) <= 0.9 && Math.abs(p.y) <= 0.9 && p.z > -1 && p.z < 1,
          `Uscita ${ex.id} fuori inquadratura in ${place.id}/${vp.id}`
        );
        projectedTargets.push({
          id: ex.id,
          sx: ((p.x + 1) / 2) * 1280,
          sy: ((-p.y + 1) / 2) * 720,
        });
      }

      // 5. Verifica nessuna sovrapposizione su schermo (minimo 60px a 1280x720)
      for (let i = 0; i < projectedTargets.length; i++) {
        for (let j = i + 1; j < projectedTargets.length; j++) {
          const a = projectedTargets[i];
          const b = projectedTargets[j];
          const pxDist = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          assert.ok(
            pxDist >= 60,
            `Sovrapposizione bersagli in ${place.id}/${vp.id} tra ${a.id} e ${b.id}: ${pxDist.toFixed(1)}px`
          );
        }
      }

      // 5b. Verifica nessuna occlusione 3D tra sagome in primo piano e bersagli sullo sfondo
      const hitBoxes = [
        ...allObjects.map((o) => {
          const w = o.kind === 'sprite_character' ? 1.6 : 1.7;
          const h = o.kind === 'sprite_character' ? 2.45 : o.meshVariant === 'pickup_item' ? 1.8 : 2.9;
          const d = o.kind === 'sprite_character' ? 0.9 : 1.6;
          const wy = o.meshVariant === 'pickup_item' ? 0.75 : 1.4;
          return {
            id: o.id,
            anchor: new THREE.Vector3(o.position[0], o.position[1] + wy, o.position[2]),
            box: new THREE.Box3(
              new THREE.Vector3(o.position[0] - w / 2, o.position[1], o.position[2] - d / 2),
              new THREE.Vector3(o.position[0] + w / 2, o.position[1] + h, o.position[2] + d / 2)
            ),
          };
        }),
        ...vp.exits.map((ex) => {
          const h = ex.style === 'arch' || ex.style === 'door' ? 3.8 : 2.9;
          return {
            id: ex.id,
            anchor: new THREE.Vector3(ex.position[0], ex.position[1] + 1.45, ex.position[2]),
            box: new THREE.Box3(
              new THREE.Vector3(ex.position[0] - 1.55, ex.position[1], ex.position[2] - 1.4),
              new THREE.Vector3(ex.position[0] + 1.55, ex.position[1] + h, ex.position[2] + 1.4)
            ),
          };
        }),
      ];
      for (const target of hitBoxes) {
        const dir = target.anchor.clone().sub(cam.position).normalize();
        const ray = new THREE.Ray(cam.position, dir);
        const targetDist = cam.position.distanceTo(target.anchor);
        const hitPt = new THREE.Vector3();
        for (const blocker of hitBoxes) {
          if (blocker.id === target.id) continue;
          if (ray.intersectBox(blocker.box, hitPt)) {
            const blockerDist = cam.position.distanceTo(hitPt);
            assert.ok(
              blockerDist >= targetDist - 0.1,
              `Occlusione 3D in ${place.id}/${vp.id}: ${target.id} coperto da ${blocker.id}`
            );
          }
        }
      }

      const solidGroundAnchors: Array<[number, number]> =
        spec.layoutKind === 'arched_river_bridge'
          ? [
              [-5.3, -5.2],
              [5.3, -5.2],
            ]
          : spec.layoutKind === 'mosaic_quad_terrace'
            ? [
                [-3.8, -5.8],
                [3.8, -5.8],
                [-3.8, 2.2],
                [3.8, 2.2],
              ]
            : [[spec.landmarkPosition[0], spec.landmarkPosition[2]]];

      // 6. Verifica nessuna collisione con la base del punto di riferimento
      for (const [ax, az] of solidGroundAnchors) {
        const camDx = vp.cameraPosition[0] - ax;
        const camDz = vp.cameraPosition[2] - az;
        assert.ok(
          Math.hypot(camDx, camDz) >= 3.0,
          `Camera troppo vicina al landmark in ${place.id}/${vp.id}`
        );

        for (const obj of allObjects) {
          const d = Math.hypot(obj.position[0] - ax, obj.position[2] - az);
          assert.ok(
            d >= 2.0,
            `Oggetto ${obj.id} troppo vicino al landmark in ${place.id}/${vp.id}: dist=${d.toFixed(2)}`
          );
        }
        for (const ex of vp.exits) {
          const d = Math.hypot(ex.position[0] - ax, ex.position[2] - az);
          assert.ok(
            d >= 2.0,
            `Uscita ${ex.id} troppo vicina al landmark in ${place.id}/${vp.id}: dist=${d.toFixed(2)}`
          );
        }
      }

      // 7. Verifica 20-40 props di contorno naturali e nessuna collisione col punto di riferimento
      const propsRes = buildViewpointAmbientProps(
        place.id,
        vp.id,
        place.environmentTheme,
        vp.cameraPosition,
        vp.objects,
        vp.exits
      );
      assert.ok(
        propsRes.propCount >= 20 && propsRes.propCount <= 40,
        `Props fuori intervallo 20-40 in ${place.id}/${vp.id}: ${propsRes.propCount}`
      );
      for (const child of propsRes.group.children) {
        const d = Math.hypot(
          child.position.x - spec.landmarkPosition[0],
          child.position.z - spec.landmarkPosition[2]
        );
        assert.ok(
          d >= 2.6,
          `Prop di contorno collide col landmark in ${place.id}/${vp.id}: dist=${d.toFixed(2)}`
        );
      }

      // 7b. Verifica piano di profondità in primo piano (erba, cespugli, sassi, fiori)
      const fgRes = buildForegroundDepthLayer(
        place.id,
        vp.id,
        place.environmentTheme,
        vp.cameraPosition,
        vp.cameraLookAt,
        vp.objects,
        vp.exits
      );
      assert.ok(
        fgRes.foregroundCount >= 2,
        `Primo piano insufficiente in ${place.id}/${vp.id}: ${fgRes.foregroundCount}`
      );
    }

    // 7c. Verifica costruzione architettura dettagliata e tre piani di profondità per il luogo
    const landmarkBuild = buildPlaceIdentityArchitecture(spec);
    assert.ok(
      landmarkBuild.group.children.length >= 4,
      `Architettura incompleta per ${place.id}`
    );
    assert.ok(
      landmarkBuild.extraDetailMeshes.length >= 2,
      `Dettagli architettonici adattivi mancanti per ${place.id}`
    );
  }

  // 8. Controllo rigoroso assenza termini vietati su tutte le schede e file visivi
  const placesDir = path.resolve(process.cwd(), 'src/terrarkana/data/places');
  const placeSheetFiles = fs
    .readdirSync(placesDir)
    .filter((f) => f.endsWith('.ts'))
    .map((f) => path.join(placesDir, f));

  const filesToScan = [
    ...placeSheetFiles,
    path.resolve(process.cwd(), 'src/terrarkana/data/places.ts'),
    path.resolve(process.cwd(), 'src/terrarkana/data/placeVisualSpecs.ts'),
    path.resolve(process.cwd(), 'src/terrarkana/three/placeLandmarks.ts'),
  ];
  const banned = ['enigmondo', 'prima media', 'seconda media', 'terza media', 'classe', 'classi'];
  for (const file of filesToScan) {
    const content = fs.readFileSync(file, 'utf8').toLowerCase();
    for (const term of banned) {
      assert.equal(
        content.includes(term),
        false,
        `Trovato termine vietato "${term}" in ${file}`
      );
    }
  }

  console.log(
    `OK: verificate ${PLACES.length} schede dedicate uniche, 0 disposizioni copiate, frustum/separazione su ${PLACES.reduce((acc, p) => acc + p.viewpoints.length, 0)} punti di vista, e corrispondenza nome-edificio.`
  );
}

runPlaceIdentityTests();
