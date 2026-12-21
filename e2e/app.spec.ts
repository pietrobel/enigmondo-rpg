import { test, expect } from '@playwright/test';

const BANNED_STRINGS = [
  'prima media',
  'seconda media',
  'terza media',
  'classe',
  'classi',
  'enigmondo',
];

async function assertNoBannedStrings(page: import('@playwright/test').Page) {
  const bodyText = (await page.evaluate(() => document.body.innerText)).toLowerCase();
  for (const term of BANNED_STRINGS) {
    expect(bodyText, `Trovato testo vietato nell'interfaccia: "${term}"`).not.toContain(term);
  }
}

async function getTargets(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const helper = (window as unknown as {
      __TERRARKANA_SCENE_HELPER__?: {
        getProjectedTargets: () => Array<{
          id: string;
          kind: 'object' | 'exit';
          name: string;
          targetPlaceId?: string;
          targetViewpointId?: string;
          clientX: number;
          clientY: number;
        }>;
      };
    }).__TERRARKANA_SCENE_HELPER__;
    return helper ? helper.getProjectedTargets() : [];
  });
}

async function getPlaceVisualStatus(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const helper = (window as unknown as {
      __TERRARKANA_SCENE_HELPER__?: {
        getPlaceVisualStatus: () => {
          placeId: string;
          layoutKind: string;
          landmarkName: string;
          landmarkInView: boolean;
          skyHex: string;
          groundHex: string;
          isPlaceCompleted: boolean;
          completionEffectLabel: string;
        };
      };
    }).__TERRARKANA_SCENE_HELPER__;
    return helper ? helper.getPlaceVisualStatus() : null;
  });
}

test.describe('Terrarkana — Verifica E2E completa', () => {
  test('Schermata Entra in Terrarkana, schermo intero, Menù 16:9 con Impostazioni e Salvataggi, e tasto Menù in gioco', async ({
    page,
  }) => {
    test.setTimeout(45_000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');

    await expect(page).toHaveTitle(/Terrarkana/);
    await expect(page.getByTestId('entry-screen')).toBeVisible();
    await assertNoBannedStrings(page);

    // Premi "Entra in Terrarkana" -> attiva schermo intero e apre Menù 16:9
    const enterBtn = page.getByTestId('enter-terrarkana-btn');
    await expect(enterBtn).toContainText('Entra in Terrarkana');
    await enterBtn.click();

    await expect(page.getByTestId('main-menu-screen')).toBeVisible();
    await expect(page.getByTestId('open-settings-btn')).toBeVisible();
    await expect(page.getByTestId('open-saves-btn')).toBeVisible();

    // Verifica attivazione schermo intero (o presenza del pulsante Esci da schermo intero)
    await expect(
      page.getByRole('button', { name: /Esci da schermo intero|Schermo intero/i })
    ).toBeVisible();

    // Verifica nessuna barra di scorrimento sulla pagina
    const hasScrollbars = await page.evaluate(() => {
      const doc = document.documentElement;
      return doc.scrollWidth > window.innerWidth || doc.scrollHeight > window.innerHeight;
    });
    expect(hasScrollbars).toBe(false);

    // Apre Impostazioni, modifica velocità testo e suggerimenti
    await page.getByTestId('open-settings-btn').click();
    const settingsModal = page.getByTestId('settings-modal');
    await expect(settingsModal).toBeVisible();
    await settingsModal.getByRole('button', { name: 'Veloce', exact: true }).click();
    await settingsModal.getByRole('button', { name: 'Attivi', exact: true }).click();
    await settingsModal.getByRole('button', { name: 'Nascosti', exact: true }).click();
    await expect(settingsModal.getByRole('button', { name: 'Attivi', exact: true })).toBeVisible();
    await settingsModal.getByRole('button', { name: /Chiudi impostazioni/i }).click();
    await expect(settingsModal).toBeHidden();

    // Verifica che Nira sia già la protagonista predefinita nel Menù 16:9
    await expect(page.getByTestId('protagonist-selector')).toBeVisible();
    await expect(page.getByTestId('select-protagonist-nira')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('select-protagonist-aren')).toHaveAttribute('aria-pressed', 'false');

    // Entra in Numeralia, verifica presenza del tasto Menù e badge protagonista Nira
    await page.getByRole('button', { name: /Entra in Numeralia/i }).click();
    await expect(page.getByRole('heading', { name: 'Sanctuarium Numerorum' })).toBeVisible();
    await expect(page.getByTestId('in-game-menu-btn')).toBeVisible();
    await expect(page.getByTestId('active-protagonist-badge')).toContainText('Nira');

    // Il compagno non scelto (Aren) è presente nella scena 3D come NPC interattivo
    const startTargets = await getTargets(page);
    const arenNpc = startTargets.find((t) => t.id === 'compagno_aren_scena');
    expect(arenNpc).toBeTruthy();
    await page.mouse.click(arenNpc!.clientX, arenNpc!.clientY);

    const dialogueBox = page.getByTestId('dialogue-box');
    await expect(dialogueBox).toBeVisible();
    await expect(dialogueBox.locator('img[alt="Ritratto di Aren"]')).toBeVisible();
    const textArea = page.getByTestId('dialogue-text-area');
    await textArea.click(); // completa battuta 1 (Aren)
    await textArea.click(); // passa a battuta 2 (Nira)
    await textArea.click(); // completa battuta 2 (Nira)
    await expect(page.getByTestId('dialogue-speaker-name')).toHaveText('Nira');
    await expect(dialogueBox.locator('img[alt="Ritratto di Nira"]')).toBeVisible();

    // Scambia protagonista in gioco tramite il dialogo con Aren
    const choices = page.getByTestId('dialogue-choices');
    await choices.getByRole('button', { name: /Scambia ruolo: guida tu, Aren!/i }).click();
    await expect(page.getByTestId('active-protagonist-badge')).toContainText('Aren');
    await expect(page.getByTestId('dialogue-speaker-name')).toHaveText('Nira');
    await expect(dialogueBox.locator('img[alt="Ritratto di Nira"]')).toBeVisible();
    await dialogueBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    // Ora Nira è la compagna NPC nella scena 3D al posto di Aren
    const swappedTargets = await getTargets(page);
    expect(swappedTargets.find((t) => t.id === 'compagna_nira_scena')).toBeTruthy();
    expect(swappedTargets.find((t) => t.id === 'compagno_aren_scena')).toBeFalsy();

    await page.getByTestId('in-game-menu-btn').click();
    await expect(page.getByTestId('main-menu-screen')).toBeVisible();
    await expect(page.getByTestId('continue-adventure-btn')).toContainText('Continua (Numeralia)');

    // Apre Salvataggi, salva in Slot 1 (con protagonista Aren), carica e riprende la partita
    await page.getByTestId('open-saves-btn').click();
    const savesModal = page.getByTestId('saves-modal');
    await expect(savesModal).toBeVisible();
    await page.getByTestId('save-slot1').getByRole('button', { name: /Salva qui/i }).click();
    await expect(page.getByTestId('save-slot1')).toContainText('Numeralia');
    await expect(page.getByTestId('save-slot1')).toContainText('Aren');
    await page.getByTestId('save-slot1').getByRole('button', { name: /Carica/i }).click();
    await savesModal.getByRole('button', { name: /Riprendi/i }).click();
    await expect(page.getByRole('heading', { name: 'Sanctuarium Numerorum' })).toBeVisible();
    await expect(page.getByTestId('active-protagonist-badge')).toContainText('Aren');

    // Verifica presenza e ritratto reale di Ilde ad Arithmos e Timo a Enigmora
    await page.getByTestId('in-game-menu-btn').click();
    await page.getByRole('button', { name: /Entra in Arithmos/i }).click();
    await expect(page.getByRole('heading', { name: 'Agorà dei Rapporti' })).toBeVisible();
    const arithmosTargets = await getTargets(page);
    const ildeTarget = arithmosTargets.find((t) => t.id === 'ilde_segnaposto');
    expect(ildeTarget).toBeTruthy();
    await page.mouse.click(ildeTarget!.clientX, ildeTarget!.clientY);
    await expect(page.getByTestId('dialogue-speaker-name')).toHaveText('Ilde');
    await expect(dialogueBox.locator('img[alt="Ritratto di Ilde"]')).toBeVisible();
    await dialogueBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    await page.getByTestId('in-game-menu-btn').click();
    await page.getByRole('button', { name: /Entra in Enigmora/i }).click();
    await expect(page.getByRole('heading', { name: 'Osservatorio della Trama' })).toBeVisible();
    const enigmoraTargets = await getTargets(page);
    const timoTarget = enigmoraTargets.find((t) => t.id === 'timo_segnaposto');
    expect(timoTarget).toBeTruthy();
    await page.mouse.click(timoTarget!.clientX, timoTarget!.clientY);
    await expect(dialogueBox.locator('img[alt="Ritratto di Timo"]')).toBeVisible();
    await dialogueBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    await assertNoBannedStrings(page);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Scena 3D, dialoghi a battuta chiave, tastierino mappa ed enigmi Numeralia, Nodo della Trama e diario', async ({
    page,
  }) => {
    test.setTimeout(45_000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');

    await page.getByTestId('enter-terrarkana-btn').click();
    await expect(page.getByTestId('main-menu-screen')).toBeVisible();

    // Entra in Numeralia -> Sanctuarium Numerorum (vp_ingresso)
    await page.getByRole('button', { name: /Entra in Numeralia/i }).click();
    await expect(page.getByRole('heading', { name: 'Sanctuarium Numerorum' })).toBeVisible();
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText("Cortile dell'Ingresso");
    const sanctuariumVis = await getPlaceVisualStatus(page);
    expect(sanctuariumVis?.layoutKind).toBe('temple_sanctuary');
    expect(sanctuariumVis?.landmarkInView).toBe(true);

    // Clicca su Eldrin -> sblocca il sentiero verso il Bosco delle Pietre Incise
    const vp1Targets = await getTargets(page);
    const eldrinTarget = vp1Targets.find((t) => t.id === 'eldrin_segnaposto');
    expect(eldrinTarget).toBeTruthy();
    await page.mouse.click(eldrinTarget!.clientX, eldrinTarget!.clientY);

    const dialogueBox = page.getByTestId('dialogue-box');
    await expect(dialogueBox).toBeVisible();
    await expect(dialogueBox.locator('img[alt="Ritratto di Eldrin"]')).toBeVisible();
    const textArea = page.getByTestId('dialogue-text-area');
    await textArea.click();
    await textArea.click();
    await textArea.click();
    await textArea.click();

    const choices = page.getByTestId('dialogue-choices');
    await choices.getByRole('button', { name: /Chiedi del sentiero oltre la terrazza/i }).click();
    await textArea.click();
    await textArea.click();
    await textArea.click();
    await expect(page.getByTestId('dialogue-key-badge')).toContainText('Passo della storia sbloccato');
    await dialogueBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    // Punto di vista 1 -> 2 (Terrazza della Meridiana): icona discreta in vista, etichetta corta ancorata in 3D solo su hover, Diario "Uscite da qui"
    const exitToAltare = vp1Targets.find((t) => t.id === 'uscita_altare');
    expect(exitToAltare).toBeTruthy();

    // A riposo l'icona discreta dell'uscita è visibile ma nessuna etichetta è mostrata
    await page.mouse.move(20, 20);
    await expect(page.getByTestId('exit-marker-uscita_altare')).toBeVisible();
    await expect(page.getByTestId('hover-label')).toHaveCount(0);
    await expect(page.getByTestId('hover-exit-arrow')).toHaveCount(0);
    const arrowBeforeHover = await page.evaluate(() =>
      (
        window as unknown as {
          __TERRARKANA_SCENE_HELPER__?: { isExitArrowVisible: (id: string) => boolean };
        }
      ).__TERRARKANA_SCENE_HELPER__?.isExitArrowVisible('uscita_altare')
    );
    expect(arrowBeforeHover).toBe(false);

    // Al passaggio del mouse compare una sola etichetta breve ancorata all'uscita 3D e senza prefissi
    await page.mouse.move(exitToAltare!.clientX, exitToAltare!.clientY);
    await page.waitForTimeout(80);
    const hoverLabel = page.getByTestId('hover-label');
    await expect(hoverLabel).toHaveCount(1);
    await expect(hoverLabel).toBeVisible();
    await expect(hoverLabel).toHaveText('Terrazza della Meridiana');
    await expect(page.getByTestId('hover-exit-arrow')).toBeVisible();
    const labelBox = await hoverLabel.boundingBox();
    expect(labelBox).toBeTruthy();
    expect(Math.abs(labelBox!.x + labelBox!.width / 2 - exitToAltare!.clientX)).toBeLessThan(180);
    const arrowOnHover = await page.evaluate(() =>
      (
        window as unknown as {
          __TERRARKANA_SCENE_HELPER__?: { isExitArrowVisible: (id: string) => boolean };
        }
      ).__TERRARKANA_SCENE_HELPER__?.isExitArrowVisible('uscita_altare')
    );
    expect(arrowOnHover).toBe(true);

    // Diario "Uscite da qui": elenca le uscite e cliccandone una la camera si sposta verso quell'uscita
    await page.getByRole('button', { name: 'Diario' }).click();
    const diaryExits = page.getByTestId('diary-exits-section');
    await expect(diaryExits).toBeVisible();
    await expect(diaryExits).toContainText('Terrazza della Meridiana');
    await expect(diaryExits).toContainText('Molo del Sanctuarium');
    const lookBeforeDiary = await page.evaluate(() =>
      (
        window as unknown as {
          __TERRARKANA_SCENE_HELPER__?: { getCameraLookAt: () => [number, number, number] };
        }
      ).__TERRARKANA_SCENE_HELPER__?.getCameraLookAt()
    );
    await page.getByTestId('diary-exit-btn-uscita_molo_sanctuarium').click();
    await expect(diaryExits).toBeHidden();
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );
    const lookAfterDiary = await page.evaluate(() =>
      (
        window as unknown as {
          __TERRARKANA_SCENE_HELPER__?: { getCameraLookAt: () => [number, number, number] };
        }
      ).__TERRARKANA_SCENE_HELPER__?.getCameraLookAt()
    );
    expect(lookAfterDiary).toBeTruthy();
    expect(Math.abs(lookAfterDiary![0] - lookBeforeDiary![0])).toBeGreaterThan(2);

    // Dopo lo spostamento camera dal Diario, torna a puntare l'uscita per l'Altare oppure usala in vista
    await page.getByRole('button', { name: 'Diario' }).click();
    await page.getByTestId('diary-exit-btn-uscita_altare').click();
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );
    const vp1AimedTargets = await getTargets(page);
    const exitToAltareAimed = vp1AimedTargets.find((t) => t.id === 'uscita_altare');
    expect(exitToAltareAimed).toBeTruthy();
    await page.mouse.move(exitToAltareAimed!.clientX, exitToAltareAimed!.clientY);
    await expect(page.getByTestId('hover-label')).toHaveText('Terrazza della Meridiana');
    const aimedLabelBox = await page.getByTestId('hover-label').boundingBox();
    expect(aimedLabelBox).toBeTruthy();
    expect(Math.abs(aimedLabelBox!.x + aimedLabelBox!.width / 2 - exitToAltareAimed!.clientX)).toBeLessThan(180);

    // Cliccando l'uscita la camera si sposta e il ritorno riporta allo stesso punto di vista
    await page.mouse.click(exitToAltareAimed!.clientX, exitToAltareAimed!.clientY);
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Terrazza della Meridiana');
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );

    const vp2CheckTargets = await getTargets(page);
    const exitBackToCortile = vp2CheckTargets.find((t) => t.id === 'uscita_cortile');
    expect(exitBackToCortile).toBeTruthy();
    await page.mouse.click(exitBackToCortile!.clientX, exitBackToCortile!.clientY);
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText("Cortile dell'Ingresso");
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );

    const vp1AgainTargets = await getTargets(page);
    const exitToAltareAgain = vp1AgainTargets.find((t) => t.id === 'uscita_altare');
    await page.mouse.click(exitToAltareAgain!.clientX, exitToAltareAgain!.clientY);
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Terrazza della Meridiana');
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );

    // Conquista la Mappa di Numeralia (E5) direttamente sulla Meridiana di Ottone (camera zoom 0,5s, tastierino sotto, salvataggio a metà)
    const camBeforeZoom = await page.evaluate(() =>
      (
        window as unknown as {
          __TERRARKANA_SCENE_HELPER__?: { getCameraPosition: () => [number, number, number] };
        }
      ).__TERRARKANA_SCENE_HELPER__?.getCameraPosition()
    );
    const vp2Targets = await getTargets(page);
    const meridiana = vp2Targets.find((t) => t.id === 'meridiana_ottone');
    await page.mouse.click(meridiana!.clientX, meridiana!.clientY);

    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-focused-object',
      'meridiana_ottone'
    );
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );
    const camAfterZoom = await page.evaluate(() =>
      (
        window as unknown as {
          __TERRARKANA_SCENE_HELPER__?: { getCameraPosition: () => [number, number, number] };
        }
      ).__TERRARKANA_SCENE_HELPER__?.getCameraPosition()
    );
    expect(
      Math.hypot(
        camAfterZoom![0] - camBeforeZoom![0],
        camAfterZoom![1] - camBeforeZoom![1],
        camAfterZoom![2] - camBeforeZoom![2]
      )
    ).toBeGreaterThan(1.5);

    await expect(page.getByTestId('scene-penumbra-vignette')).toBeVisible();
    await expect(page.getByTestId('in-world-game-surface')).toHaveAttribute(
      'data-console-type',
      'parchment_keypad'
    );
    const surfaceBox = await page.getByTestId('in-world-game-surface').boundingBox();
    const keypadBox = await page.getByTestId('in-scene-keypad').boundingBox();
    const stageBox = await page.getByTestId('terrarkana-stage').boundingBox();
    expect(surfaceBox).not.toBeNull();
    expect(keypadBox).not.toBeNull();
    expect(stageBox).not.toBeNull();
    // Superficie non copre tutto lo schermo e il tastierino compatto compare sopra l'oggetto stesso
    expect(surfaceBox!.width).toBeLessThan(stageBox!.width * 0.72);
    expect(keypadBox!.width).toBeLessThan(surfaceBox!.width);
    expect(keypadBox!.y).toBeGreaterThanOrEqual(surfaceBox!.y);
    expect(keypadBox!.y + keypadBox!.height).toBeLessThanOrEqual(surfaceBox!.y + surfaceBox!.height + 8);
    await expect(page.getByTestId('surface-object-description')).toContainText('quadrante solare');

    // Scrive a metà ("E"), torna alla scena, poi rientra e ritrova la bozza salvata
    const keypadModal = page.getByTestId('keypad-modal');
    await keypadModal.getByRole('button', { name: 'E', exact: true }).click();
    await expect(page.getByTestId('keypad-display')).toContainText('E');
    await page.getByTestId('back-to-scene-btn').click();
    await expect(keypadModal).toBeHidden();
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );
    const camAfterBack = await page.evaluate(() =>
      (
        window as unknown as {
          __TERRARKANA_SCENE_HELPER__?: { getCameraPosition: () => [number, number, number] };
        }
      ).__TERRARKANA_SCENE_HELPER__?.getCameraPosition()
    );
    expect(
      Math.hypot(
        camAfterBack![0] - camBeforeZoom![0],
        camAfterBack![1] - camBeforeZoom![1],
        camAfterBack![2] - camBeforeZoom![2]
      )
    ).toBeLessThan(0.2);

    await page.mouse.click(meridiana!.clientX, meridiana!.clientY);
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );
    await expect(page.getByTestId('keypad-display')).toContainText('E');

    await keypadModal.getByRole('button', { name: '5', exact: true }).click();
    await page.getByTestId('keypad-submit-btn').click();
    await expect(keypadModal).toBeHidden();
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );
    await expect(page.getByTestId('scene-description-panel')).toContainText('Mappa di Numeralia');

    // Riaprendo la meridiana mostra che la mappa è già conquistata con Torna alla scena
    await page.mouse.click(meridiana!.clientX, meridiana!.clientY);
    await expect(page.getByTestId('puzzle-solved-badge')).toContainText('Mappa già conquistata');
    await page.getByTestId('back-to-scene-btn').click();
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );

    // Vai a vp 3 (Soglia del Sentiero) -> entra nel Bosco delle Pietre Incise
    const exitToSoglia = vp2Targets.find((t) => t.id === 'uscita_soglia_bosco');
    await page.mouse.click(exitToSoglia!.clientX, exitToSoglia!.clientY);
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Soglia del Sentiero');
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );

    const vp3Targets = await getTargets(page);
    const portalToBosco = vp3Targets.find((t) => t.targetPlaceId === 'bosco_pietre_incise');
    await page.mouse.click(portalToBosco!.clientX, portalToBosco!.clientY);
    await expect(page.getByRole('heading', { name: 'Bosco delle Pietre Incise' })).toBeVisible({
      timeout: 5000,
    });
    const boscoVis = await getPlaceVisualStatus(page);
    expect(boscoVis?.layoutKind).toBe('milestone_trail');
    expect(boscoVis?.landmarkInView).toBe(true);
    expect(boscoVis?.groundHex).not.toBe(sanctuariumVis?.groundHex);

    // Parla con Viandante Grigio per sbloccare il passaggio al Ponte dei Multipli
    const raduraTargets = await getTargets(page);
    const portalBlocked = raduraTargets.find((t) => t.targetPlaceId === 'ponte_multipli');
    expect(portalBlocked).toBeTruthy();
    await page.mouse.click(portalBlocked!.clientX, portalBlocked!.clientY);
    await expect(page.getByTestId('scene-description-panel')).toContainText('Viandante Grigio');

    const viandante = raduraTargets.find((t) => t.id === 'viandante_bosco');
    expect(viandante).toBeTruthy();
    await page.mouse.click(viandante!.clientX, viandante!.clientY);
    await expect(dialogueBox).toBeVisible();
    await expect(dialogueBox.locator('img[alt="Ritratto di Viandante Grigio"]')).toBeVisible();
    await textArea.click();
    await textArea.click();
    await choices.getByRole('button', { name: /Chiedi cosa si nasconde al Cippo del Bosco/i }).click();
    await textArea.click();
    await textArea.click();
    await textArea.click();
    await expect(page.getByTestId('dialogue-key-badge')).toContainText('Passo della storia sbloccato');
    await dialogueBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    // Entra nel Ponte dei Multipli (luogo 3D di Numeralia)
    await page.mouse.click(portalBlocked!.clientX, portalBlocked!.clientY);
    await expect(page.getByRole('heading', { name: 'Ponte dei Multipli' })).toBeVisible({
      timeout: 5000,
    });
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Arcata del Ponte');

    // Parla con Ismara
    const bridgeTargets1 = await getTargets(page);
    const ismara = bridgeTargets1.find((t) => t.id === 'ismara_ponte');
    expect(ismara).toBeTruthy();
    await page.mouse.click(ismara!.clientX, ismara!.clientY);
    await expect(dialogueBox).toBeVisible();
    await expect(dialogueBox.locator('img[alt="Ritratto di Ismara"]')).toBeVisible();
    await dialogueBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    // Risolvi Abaco di Pietra (31) direttamente tramite il quadrante analogico a rulli integrato nell'oggetto
    const abaco = bridgeTargets1.find((t) => t.id === 'abaco_pietra');
    expect(abaco).toBeTruthy();
    await page.mouse.click(abaco!.clientX, abaco!.clientY);
    await expect(page.getByTestId('in-world-game-surface')).toHaveAttribute(
      'data-console-type',
      'analog_dial'
    );
    await expect(page.getByTestId('diagram-numeralia-expression')).toBeVisible();
    await expect(page.getByTestId('console-analog-dial')).toBeVisible();
    // Ruota le decine a 3 cliccando e trascina le unità col dito/mouse verso 1
    for (let k = 0; k < 3; k++) {
      await page.getByTestId('dial-up-2').click();
    }
    const unitRollerBox = await page.getByTestId('dial-roller-3').boundingBox();
    expect(unitRollerBox).not.toBeNull();
    const rx = unitRollerBox!.x + unitRollerBox!.width / 2;
    const ry = unitRollerBox!.y + unitRollerBox!.height / 2;
    await page.mouse.move(rx, ry);
    await page.mouse.down();
    await page.mouse.move(rx, ry - 24, { steps: 4 });
    await page.mouse.up();
    await expect(page.getByTestId('keypad-display')).toContainText('31');
    await page.getByTestId('keypad-submit-btn').click();
    await expect(keypadModal).toBeHidden();
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );
    await expect(page.getByTestId('scene-description-panel')).toContainText('Gettone dell’Abaco');

    // Vai alla Testata del Ponte
    const toTestata = bridgeTargets1.find((t) => t.id === 'uscita_testata_ponte');
    await page.mouse.click(toTestata!.clientX, toTestata!.clientY);
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Testata del Ponte');
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );

    // Risolvi Lapide delle Frazioni (1/2) sulla lavagna a tessere -> ottiene Chiave della Volta
    const testataTargets = await getTargets(page);
    const lapide = testataTargets.find((t) => t.id === 'lapide_frazioni');
    await page.mouse.click(lapide!.clientX, lapide!.clientY);
    await expect(page.getByTestId('in-world-game-surface')).toHaveAttribute(
      'data-console-type',
      'chalkboard_tiles'
    );
    await expect(page.getByTestId('diagram-numeralia-fractions')).toBeVisible();
    await expect(page.getByTestId('chalkboard-drop-grid')).toBeVisible();
    await page.getByTestId('chalkboard-tile-1_2').click();
    await expect(page.getByTestId('keypad-display')).toContainText('1/2');
    await page.getByTestId('keypad-submit-btn').click();
    await expect(keypadModal).toBeHidden();
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );

    // Usa Chiave della Volta sull'Altare del Nodo di Numeralia -> ottiene Nodo della Trama: Numeralia
    const altareNodo = testataTargets.find((t) => t.id === 'altare_nodo_numeralia');
    await page.mouse.click(altareNodo!.clientX, altareNodo!.clientY);
    await expect(page.getByTestId('object-state-badge')).toContainText('Stato: Spento');
    await page.getByRole('button', { name: /Usa Chiave della Volta/i }).click();
    await expect(page.getByTestId('object-state-badge')).toContainText('Stato: Attivo');
    await page.getByRole('button', { name: /Chiudi descrizione/i }).click();

    // Controlla Mappa di Numeralia: tutti e 3 i luoghi visitati + viaggio rapido verso Sanctuarium Numerorum
    await page.getByRole('button', { name: 'Mappa di Numeralia' }).click();
    await expect(page.getByTestId('map-place-ponte_multipli')).toContainText('Sei qui');
    await expect(page.getByTestId('map-place-bosco_pietre_incise')).toContainText('Vai a Bosco delle Pietre Incise');
    await page.getByTestId('map-place-sanctuarium_numerorum').getByRole('button', { name: /Vai a Sanctuarium Numerorum/i }).click();
    await expect(page.getByRole('heading', { name: 'Sanctuarium Numerorum' })).toBeVisible({
      timeout: 5000,
    });

    // Verifica Inventario e Diario
    await page.getByRole('button', { name: /Inventario/i }).click();
    await expect(page.getByRole('dialog').getByText('Nodo della Trama: Numeralia')).toBeVisible();
    await page.getByRole('dialog').getByRole('button', { name: /Chiudi inventario/i }).click();

    await page.getByRole('button', { name: /Diario/i }).click();
    const diaryDialog = page.getByRole('dialog');
    await expect(diaryDialog.getByText('Ponte dei Multipli', { exact: true })).toBeVisible();
    await diaryDialog.getByRole('button', { name: /Chiudi diario/i }).click();

    await assertNoBannedStrings(page);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Arithmos Step 6: Molo delle Bilance, Terrazza di Pitagora, Archita, percentuali, Pitagora e Nodo della Trama: Arithmos', async ({
    page,
  }) => {
    test.setTimeout(45_000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');

    await page.getByTestId('enter-terrarkana-btn').click();
    await expect(page.getByTestId('main-menu-screen')).toBeVisible();

    // Entra in Arithmos -> Agorà dei Rapporti
    await page.getByRole('button', { name: /Entra in Arithmos/i }).click();
    await expect(page.getByRole('heading', { name: 'Agorà dei Rapporti' })).toBeVisible();
    const agoraVis = await getPlaceVisualStatus(page);
    expect(agoraVis?.layoutKind).toBe('market_fountain_plaza');
    expect(agoraVis?.landmarkInView).toBe(true);

    // Parla con Ilde per sbloccare l'accesso al Molo delle Bilance
    const agoraTargets = await getTargets(page);
    const ilde = agoraTargets.find((t) => t.id === 'ilde_segnaposto');
    expect(ilde).toBeTruthy();
    await page.mouse.click(ilde!.clientX, ilde!.clientY);

    const dialogueBox = page.getByTestId('dialogue-box');
    const textArea = page.getByTestId('dialogue-text-area');
    const choices = page.getByTestId('dialogue-choices');
    await expect(dialogueBox).toBeVisible();
    await expect(page.getByTestId('dialogue-speaker-name')).toHaveText('Ilde');
    await expect(dialogueBox.locator('img[alt="Ritratto di Ilde"]')).toBeVisible();
    await textArea.click();
    await choices.getByRole('button', { name: /Chiedi dove conduce la scalinata del porto/i }).click();
    await textArea.click(); // completa battuta 1 (Ilde)
    await expect(page.getByTestId('dialogue-speaker-name')).toHaveText('Ilde');
    await expect(dialogueBox.locator('img[alt="Ritratto di Ilde"]')).toBeVisible();
    await expect(page.getByTestId('dialogue-key-badge')).toContainText('Passo della storia sbloccato');
    await textArea.click(); // passa a battuta 2 (Nira protagonista)
    await textArea.click(); // completa battuta 2 (Nira protagonista)
    await expect(page.getByTestId('dialogue-speaker-name')).toHaveText('Nira');
    await expect(dialogueBox.locator('img[alt="Ritratto di Nira"]')).toBeVisible();
    await dialogueBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    // Loggia della Bussola -> Gradinata sul Porto -> Molo delle Bilance
    const toLoggia = agoraTargets.find((t) => t.id === 'uscita_portico');
    await page.mouse.click(toLoggia!.clientX, toLoggia!.clientY);
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Loggia della Bussola');
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );

    const loggiaTargets = await getTargets(page);
    const toGradinata = loggiaTargets.find((t) => t.id === 'uscita_gradinata_porto');
    await page.mouse.click(toGradinata!.clientX, toGradinata!.clientY);
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Gradinata sul Porto');
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );

    const gradinataTargets = await getTargets(page);
    const portalMolo = gradinataTargets.find((t) => t.targetPlaceId === 'molo_bilance');
    await page.mouse.click(portalMolo!.clientX, portalMolo!.clientY);
    await expect(page.getByRole('heading', { name: 'Molo delle Bilance' })).toBeVisible({
      timeout: 5000,
    });

    // Parla con Pelagio per sbloccare la Terrazza di Pitagora
    const moloTargets = await getTargets(page);
    const pelagio = moloTargets.find((t) => t.id === 'pelagio_molo');
    expect(pelagio).toBeTruthy();
    await page.mouse.click(pelagio!.clientX, pelagio!.clientY);
    await expect(dialogueBox.locator('img[alt="Ritratto di Pelagio"]')).toBeVisible();
    await textArea.click();
    await choices.getByRole('button', { name: /Chiedi del Contrappeso di Bronzo/i }).click();
    await textArea.click();
    await expect(page.getByTestId('dialogue-key-badge')).toContainText('Passo della storia sbloccato');
    await dialogueBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    // Vai alla Terrazza di Pitagora
    const portalTerrazza = moloTargets.find((t) => t.targetPlaceId === 'terrazza_pitagora');
    expect(portalTerrazza).toBeTruthy();
    await page.mouse.click(portalTerrazza!.clientX, portalTerrazza!.clientY);
    await expect(page.getByRole('heading', { name: 'Terrazza di Pitagora' })).toBeVisible({
      timeout: 5000,
    });
    const terrazzaVis = await getPlaceVisualStatus(page);
    expect(terrazzaVis?.layoutKind).toBe('mosaic_quad_terrace');
    expect(terrazzaVis?.landmarkInView).toBe(true);

    // Parla con Archita
    const terrazzaTargets1 = await getTargets(page);
    const archita = terrazzaTargets1.find((t) => t.id === 'archita_terrazza');
    expect(archita).toBeTruthy();
    await page.mouse.click(archita!.clientX, archita!.clientY);
    await expect(
      page.getByTestId('dialogue-portrait').locator('img[alt="Ritratto di Archita"]')
    ).toBeVisible();
    await dialogueBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    // Risolvi Colonna delle Percentuali (156) direttamente sulla pergamena in scena
    const colonnaPct = terrazzaTargets1.find((t) => t.id === 'colonna_percentuali');
    await page.mouse.click(colonnaPct!.clientX, colonnaPct!.clientY);
    const keypadModal = page.getByTestId('keypad-modal');
    await expect(page.getByTestId('diagram-arithmos-percent')).toBeVisible();
    await keypadModal.getByRole('button', { name: '1', exact: true }).click();
    await keypadModal.getByRole('button', { name: '5', exact: true }).click();
    await keypadModal.getByRole('button', { name: '6', exact: true }).click();
    await page.getByTestId('keypad-submit-btn').click();
    await expect(keypadModal).toBeHidden();
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );

    // Sali al Santuario della Squadra
    const toSantuario = terrazzaTargets1.find((t) => t.id === 'uscita_altare_arithmos');
    await page.mouse.click(toSantuario!.clientX, toSantuario!.clientY);
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Santuario della Squadra');
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );

    // Risolvi Tavola di Pitagora (15) sulla lavagna a tessere -> ottiene Chiave dell'Equilibrio
    const santuarioTargets = await getTargets(page);
    const tavola = santuarioTargets.find((t) => t.id === 'squadra_pitagora');
    await page.mouse.click(tavola!.clientX, tavola!.clientY);
    await expect(page.getByTestId('in-world-game-surface')).toHaveAttribute(
      'data-console-type',
      'chalkboard_tiles'
    );
    await expect(page.getByTestId('diagram-arithmos-pythagoras')).toBeVisible();
    await page.getByTestId('chalkboard-tile-1').click();
    await page.getByTestId('chalkboard-tile-5').click();
    await expect(page.getByTestId('keypad-display')).toContainText('15');
    await page.getByTestId('keypad-submit-btn').click();
    await expect(keypadModal).toBeHidden();
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );

    // Usa Chiave dell'Equilibrio sull'Altare del Nodo di Arithmos
    const altareAri = santuarioTargets.find((t) => t.id === 'altare_nodo_arithmos');
    await page.mouse.click(altareAri!.clientX, altareAri!.clientY);
    await expect(page.getByTestId('object-state-badge')).toContainText('Stato: Spento');
    await page.getByRole('button', { name: /Usa Chiave dell’Equilibrio/i }).click();
    await expect(page.getByTestId('object-state-badge')).toContainText('Stato: Attivo');
    await page.getByRole('button', { name: /Chiudi descrizione/i }).click();

    // Verifica Inventario con Nodo della Trama: Arithmos
    await page.getByRole('button', { name: /Inventario/i }).click();
    await expect(page.getByRole('dialog').getByText('Nodo della Trama: Arithmos')).toBeVisible();
    await page.getByRole('dialog').getByRole('button', { name: /Chiudi inventario/i }).click();

    await assertNoBannedStrings(page);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Enigmora Step 7 & Torre del Legame: Osservatorio, Scogliera, Faro delle Coordinate, Ipparco, equazione, volume e Nodo della Trama: Enigmora', async ({
    page,
  }) => {
    test.setTimeout(45_000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');

    await page.getByTestId('enter-terrarkana-btn').click();
    await expect(page.getByTestId('main-menu-screen')).toBeVisible();
    await expect(page.getByTestId('open-tower-btn')).toContainText('Torre del Legame (0/3)');

    // Entra in Enigmora -> Osservatorio della Trama
    await page.getByRole('button', { name: /Entra in Enigmora/i }).click();
    await expect(page.getByRole('heading', { name: 'Osservatorio della Trama' })).toBeVisible();

    // Parla con Timo per sbloccare l'accesso alla Scogliera dei Segnali
    const ossTargets = await getTargets(page);
    const timo = ossTargets.find((t) => t.id === 'timo_segnaposto');
    expect(timo).toBeTruthy();
    await page.mouse.click(timo!.clientX, timo!.clientY);

    const dialogueBox = page.getByTestId('dialogue-box');
    const textArea = page.getByTestId('dialogue-text-area');
    const choices = page.getByTestId('dialogue-choices');
    await expect(dialogueBox).toBeVisible();
    await expect(dialogueBox.locator('img[alt="Ritratto di Timo"]')).toBeVisible();
    await textArea.click();
    await choices.getByRole('button', { name: /Chiedi dove porta il sentiero sul promontorio/i }).click();
    await textArea.click();
    await expect(page.getByTestId('dialogue-key-badge')).toContainText('Passo della storia sbloccato');
    await dialogueBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    // Punta della Meridiana -> Passerella sul Promontorio -> Scogliera dei Segnali
    const toBelvedere = ossTargets.find((t) => t.id === 'uscita_belvedere');
    await page.mouse.click(toBelvedere!.clientX, toBelvedere!.clientY);
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Punta della Meridiana');
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );

    const puntaTargets = await getTargets(page);
    const toSentiero = puntaTargets.find((t) => t.id === 'uscita_sentiero_scogliera');
    await page.mouse.click(toSentiero!.clientX, toSentiero!.clientY);
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Passerella sul Promontorio');
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );

    const sentieroTargets = await getTargets(page);
    const portalScogliera = sentieroTargets.find((t) => t.targetPlaceId === 'scogliera_segnali');
    await page.mouse.click(portalScogliera!.clientX, portalScogliera!.clientY);
    await expect(page.getByRole('heading', { name: 'Scogliera dei Segnali' })).toBeVisible({
      timeout: 5000,
    });
    const scoglieraVis = await getPlaceVisualStatus(page);
    expect(scoglieraVis?.layoutKind).toBe('cliff_watchtower');
    expect(scoglieraVis?.landmarkInView).toBe(true);

    // Parla con Aurelia per sbloccare il Faro delle Coordinate
    const scoglieraTargets = await getTargets(page);
    const aurelia = scoglieraTargets.find((t) => t.id === 'aurelia_scogliera');
    expect(aurelia).toBeTruthy();
    await page.mouse.click(aurelia!.clientX, aurelia!.clientY);
    await expect(dialogueBox.locator('img[alt="Ritratto di Aurelia"]')).toBeVisible();
    await textArea.click();
    await choices.getByRole('button', { name: /Chiedi dell’Insenatura delle Barche/i }).click();
    await textArea.click();
    await expect(page.getByTestId('dialogue-key-badge')).toContainText('Passo della storia sbloccato');
    await dialogueBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    // Vai al Faro delle Coordinate
    const portalFaro = scoglieraTargets.find((t) => t.targetPlaceId === 'faro_coordinate');
    expect(portalFaro).toBeTruthy();
    await page.mouse.click(portalFaro!.clientX, portalFaro!.clientY);
    await expect(page.getByRole('heading', { name: 'Faro delle Coordinate' })).toBeVisible({
      timeout: 5000,
    });

    // Parla con Ipparco
    const faroTargets1 = await getTargets(page);
    const ipparco = faroTargets1.find((t) => t.id === 'ipparco_faro');
    expect(ipparco).toBeTruthy();
    await page.mouse.click(ipparco!.clientX, ipparco!.clientY);
    await expect(
      page.getByTestId('dialogue-portrait').locator('img[alt="Ritratto di Ipparco"]')
    ).toBeVisible();
    await dialogueBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    // Risolvi Quadrante delle Equazioni (12) direttamente sulle ruote a combinazione
    const quadranteEq = faroTargets1.find((t) => t.id === 'quadrante_equazioni');
    await page.mouse.click(quadranteEq!.clientX, quadranteEq!.clientY);
    const keypadModal = page.getByTestId('keypad-modal');
    await expect(page.getByTestId('in-world-game-surface')).toHaveAttribute(
      'data-console-type',
      'combination_lock'
    );
    await expect(page.getByTestId('diagram-enigmora-equation')).toBeVisible();
    await expect(page.getByTestId('combination-lock-wheels')).toBeVisible();
    // Anello 0 -> '1' (◇ -> 0 -> 1), Anello 1 -> '2' (◇ -> 0 -> 1 -> 2)
    await page.getByTestId('lock-up-0').click();
    await page.getByTestId('lock-up-0').click();
    await page.getByTestId('lock-up-1').click();
    await page.getByTestId('lock-up-1').click();
    await page.getByTestId('lock-up-1').click();
    await expect(page.getByTestId('keypad-display')).toContainText('12');
    await page.getByTestId('keypad-submit-btn').click();
    await expect(keypadModal).toBeHidden();
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );

    // Sali alla Cima della Lanterna
    const toLanterna = faroTargets1.find((t) => t.id === 'uscita_lanterna_faro');
    await page.mouse.click(toLanterna!.clientX, toLanterna!.clientY);
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Cima della Lanterna');
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );

    // Risolvi Altare dei Volumi (120) sul quadrante a rulli -> ottiene Chiave delle Stelle
    const lanternaTargets = await getTargets(page);
    const altareVol = lanternaTargets.find((t) => t.id === 'prisma_volumi');
    await page.mouse.click(altareVol!.clientX, altareVol!.clientY);
    await expect(page.getByTestId('in-world-game-surface')).toHaveAttribute(
      'data-console-type',
      'analog_dial'
    );
    await expect(page.getByTestId('diagram-enigmora-volume')).toBeVisible();
    await page.getByTestId('dial-up-1').click();
    await page.getByTestId('dial-up-2').click();
    await page.getByTestId('dial-up-2').click();
    await expect(page.getByTestId('keypad-display')).toContainText('120');
    await page.getByTestId('keypad-submit-btn').click();
    await expect(keypadModal).toBeHidden();
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
      'data-transitioning',
      'false',
      { timeout: 3000 }
    );

    // Usa Chiave delle Stelle sull'Altare del Nodo di Enigmora
    const altareEni = lanternaTargets.find((t) => t.id === 'altare_nodo_enigmora');
    await page.mouse.click(altareEni!.clientX, altareEni!.clientY);
    await expect(page.getByTestId('object-state-badge')).toContainText('Stato: Spento');
    await page.getByRole('button', { name: /Usa Chiave delle Stelle/i }).click();
    await expect(page.getByTestId('object-state-badge')).toContainText('Stato: Attivo');
    await page.getByRole('button', { name: /Chiudi descrizione/i }).click();

    // Verifica Inventario + aggiornamento Torre del Legame (1/3) nel Menù 16:9
    await page.getByRole('button', { name: /Inventario/i }).click();
    await expect(page.getByRole('dialog').getByText('Nodo della Trama: Enigmora')).toBeVisible();
    await page.getByRole('dialog').getByRole('button', { name: /Chiudi inventario/i }).click();

    await page.getByTestId('in-game-menu-btn').click();
    await expect(page.getByTestId('open-tower-btn')).toContainText('Torre del Legame (1/3)');
    await page.getByTestId('open-tower-btn').click();
    const towerModal = page.getByTestId('torre-primo-legame-modal');
    await expect(towerModal).toBeVisible();
    await expect(page.getByTestId('trama-node-enigmora')).toContainText('Attivo');
    await expect(page.getByTestId('trama-node-numeralia')).toContainText('Da conquistare');
    await towerModal.getByRole('button', { name: /Chiudi Torre del Primo Legame/i }).click();

    await assertNoBannedStrings(page);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Aggiornamenti 1-7: alberi e props 15-30, pausa (voce/animazioni), PWA terrarkana-v1, bande nere 16:9 e smartphone verticale/orizzontale', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');

    // Verifica manifest & icone PWA senza alcun pulsante "Aggiorna" visibile
    const manifestResp = await page.request.get('/manifest.webmanifest');
    expect(manifestResp.ok()).toBe(true);
    const manifestJson = await manifestResp.json();
    expect(manifestJson.name).toBe('Terrarkana');
    expect(manifestJson.display).toBe('fullscreen');
    expect(manifestJson.orientation).toBe('landscape');
    expect(manifestJson.icons.some((i: { sizes: string }) => i.sizes === '192x192')).toBe(true);
    expect(manifestJson.icons.some((i: { sizes: string }) => i.sizes === '512x512')).toBe(true);

    const swResp = await page.request.get('/sw.js');
    expect(swResp.ok()).toBe(true);
    expect(await swResp.text()).toContain('terrarkana-v1');

    await expect(page.getByRole('button', { name: /Aggiorna/i })).toHaveCount(0);

    // Entra e avvia Numeralia
    await page.getByTestId('enter-terrarkana-btn').click();
    await page.getByRole('button', { name: /Entra in Numeralia/i }).click();
    await expect(page.getByTestId('terrarkana-3d-scene')).toBeVisible();

    // Verifica statistiche scena 3D (alberi <= maxTrees, oggetti di contorno 20-40, primo piano attivo)
    const sceneStats = await page.evaluate(() => {
      const helper = (window as unknown as {
        __TERRARKANA_SCENE_HELPER__?: {
          getSceneStats: () => {
            visibleTrees: number;
            ambientPropCount: number;
            foregroundCount: number;
            shadowsEnabled: boolean;
            measuredFps: number;
            animationsEnabled: boolean;
          };
        };
      }).__TERRARKANA_SCENE_HELPER__;
      return helper?.getSceneStats() ?? null;
    });
    expect(sceneStats).not.toBeNull();
    expect(sceneStats!.visibleTrees).toBeLessThanOrEqual(12);
    expect(sceneStats!.visibleTrees).toBeGreaterThan(0);
    expect(sceneStats!.ambientPropCount).toBeGreaterThanOrEqual(20);
    expect(sceneStats!.ambientPropCount).toBeLessThanOrEqual(40);
    expect(sceneStats!.foregroundCount).toBeGreaterThanOrEqual(2);

    // Menu di Pausa: toggle "Lettura vocale" e "Animazioni" salvati in localStorage
    await page.getByRole('button', { name: /Pausa/i }).click();
    const pauseModal = page.getByTestId('pause-menu-modal');
    await expect(pauseModal).toBeVisible();
    await expect(page.getByTestId('pause-toggle-voice')).toContainText('Attiva');
    await expect(page.getByTestId('pause-toggle-animations')).toContainText('Attive');
    await page.getByTestId('pause-toggle-voice').click();
    await page.getByTestId('pause-toggle-animations').click();
    await expect(page.getByTestId('pause-toggle-voice')).toContainText('Disattiva');
    await expect(page.getByTestId('pause-toggle-animations')).toContainText('Disattive');
    await pauseModal.getByRole('button', { name: /Riprendi esplorazione/i }).click();

    const savedSettings = await page.evaluate(() => {
      const raw = window.localStorage.getItem('terrarkana_v1');
      return raw ? JSON.parse(raw).settings : null;
    });
    expect(savedSettings?.voiceEnabled).toBe(false);
    expect(savedSettings?.animationsEnabled).toBe(false);

    // Esci da schermo intero prima di ridimensionare la finestra di test
    await page.evaluate(async () => {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    });

    // Finestra stretta -> bande nere sopra/sotto e nessuna scrollbar
    await page.setViewportSize({ width: 800, height: 900 });
    const narrowBox = await page.getByTestId('terrarkana-stage').boundingBox();
    expect(narrowBox).not.toBeNull();
    expect(Math.round(narrowBox!.width)).toBeLessThanOrEqual(800);
    expect(narrowBox!.y).toBeGreaterThan(150);
    const hasNarrowScroll = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth || document.documentElement.scrollHeight > window.innerHeight
    );
    expect(hasNarrowScroll).toBe(false);

    // Smartphone in verticale -> compare "Ruota il dispositivo per giocare"
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByTestId('rotate-device-overlay')).toBeVisible();
    await expect(page.getByTestId('rotate-device-overlay')).toContainText('Ruota il dispositivo per giocare');

    // Smartphone in orizzontale -> scompare l'avviso e il testo dialogo resta leggibile
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(page.getByTestId('rotate-device-overlay')).toBeHidden();
    const targets = await getTargets(page);
    const eldrin = targets.find((t) => t.id === 'eldrin_segnaposto');
    expect(eldrin).toBeTruthy();
    await page.mouse.click(eldrin!.clientX, eldrin!.clientY);
    const dlgText = page.getByTestId('dialogue-line-text');
    await expect(dlgText).toBeVisible();
    const computedFontPx = await dlgText.evaluate((el) => {
      const fs = parseFloat(window.getComputedStyle(el).fontSize);
      const rect = el.getBoundingClientRect();
      const stageRect = document.querySelector('[data-testid="terrarkana-stage"]')?.getBoundingClientRect();
      const scale = stageRect ? stageRect.height / 1080 : 1;
      return { logicalFont: fs, visualFont: fs * scale, inViewport: rect.bottom <= window.innerHeight };
    });
    expect(computedFontPx.visualFont).toBeGreaterThanOrEqual(12);
    expect(computedFontPx.inViewport).toBe(true);

    await assertNoBannedStrings(page);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Aggiornamento 6 – La Chora ton Ainigmaton: molo di Pelagio, viaggio gratuito e a pagamento, commissione Callisto, santuario integrato e ritorno sempre aperto', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const waitSettled = async () => {
      await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
        'data-transitioning',
        'false',
        { timeout: 6000 }
      );
      await page.waitForTimeout(80);
    };

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');

    // Entra in Terrarkana e avvia Numeralia (Sanctuarium Numerorum)
    await page.getByTestId('enter-terrarkana-btn').click();
    await page.getByRole('button', { name: /Entra in Numeralia/i }).click();
    await expect(page.getByRole('heading', { name: 'Sanctuarium Numerorum' })).toBeVisible();
    await expect(page.getByTestId('coins-count')).toHaveText('0');
    await waitSettled();

    // Scendi al Molo del Sanctuarium
    let targets = await getTargets(page);
    const toMolo = targets.find((t) => t.id === 'uscita_molo_sanctuarium');
    expect(toMolo).toBeTruthy();
    await page.mouse.click(toMolo!.clientX, toMolo!.clientY);
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Molo del Sanctuarium');
    await waitSettled();

    // Prima di parlare con Pelagio, la barca chiede la commissione
    targets = await getTargets(page);
    const boatLocked = targets.find((t) => t.id === 'portale_chora_barca');
    expect(boatLocked).toBeTruthy();
    await page.mouse.click(boatLocked!.clientX, boatLocked!.clientY);
    await expect(page.getByTestId('scene-description-panel')).toContainText('Parla prima con Pelagio');

    // Parla con Pelagio sul molo per ricevere la commissione e il Pacco Sigillato
    const pelagioNpc = targets.find((t) => t.id === 'pelagio_molo_sanctuarium');
    expect(pelagioNpc).toBeTruthy();
    await page.mouse.click(pelagioNpc!.clientX, pelagioNpc!.clientY);
    const dlgBox = page.getByTestId('dialogue-box');
    await expect(dlgBox).toBeVisible();
    await expect(dlgBox.locator('img[alt="Ritratto di Pelagio"]')).toBeVisible();
    const dlgTextArea = page.getByTestId('dialogue-text-area');
    await dlgTextArea.click();
    await dlgTextArea.click();
    await dlgTextArea.click();
    await page
      .getByTestId('dialogue-choices')
      .getByRole('button', { name: /Chiedi della traversata e della commissione/i })
      .click();
    await dlgTextArea.click();
    await dlgTextArea.click();
    await dlgTextArea.click();
    await expect(dlgBox.getByRole('button', { name: /Prendi il Pacco Sigillato/i })).toBeVisible();
    await dlgBox.getByRole('button', { name: /Prendi il Pacco Sigillato/i }).click();
    await dlgTextArea.click();
    await dlgBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    await expect(page.getByRole('button', { name: /Inventario \(1\)/i })).toBeVisible();

    // Primo viaggio gratuito verso la Chora ton Ainigmaton
    targets = await getTargets(page);
    const boatExit = targets.find((t) => t.id === 'portale_chora_barca');
    expect(boatExit).toBeTruthy();
    await page.mouse.click(boatExit!.clientX, boatExit!.clientY);
    await expect(page.getByRole('heading', { name: 'Porto della Chora' })).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Banchina dell’Approdo');
    await expect(page.getByTestId('coins-count')).toHaveText('0');
    await waitSettled();

    // Cammina alla Piazza dei Mercanti e consegna il pacco a Callisto
    targets = await getTargets(page);
    const toPiazza = targets.find((t) => t.id === 'uscita_porto_piazza');
    expect(toPiazza).toBeTruthy();
    await page.mouse.click(toPiazza!.clientX, toPiazza!.clientY);
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Piazza dei Mercanti');
    await waitSettled();

    targets = await getTargets(page);
    const callistoNpc = targets.find((t) => t.id === 'callisto_porto_chora');
    expect(callistoNpc).toBeTruthy();
    await page.mouse.click(callistoNpc!.clientX, callistoNpc!.clientY);
    await expect(dlgBox).toBeVisible();
    await dlgTextArea.click();
    await dlgTextArea.click();
    await dlgTextArea.click();
    await page
      .getByTestId('dialogue-choices')
      .getByRole('button', { name: /Consegna il Pacco Sigillato di Pelagio/i })
      .click();
    await expect(page.getByTestId('coins-count')).toHaveText('25');
    await dlgTextArea.click();
    await dlgTextArea.click();
    await dlgTextArea.click();
    await dlgBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    await expect(page.getByRole('button', { name: /Bussola delle Maree Antiche/i })).toBeVisible();

    // Torna alla banchina e entra nel primo santuario (Santuario delle Sequenze)
    targets = await getTargets(page);
    const backToBanchina = targets.find((t) => t.id === 'uscita_porto_torna_banchina');
    expect(backToBanchina).toBeTruthy();
    await page.mouse.click(backToBanchina!.clientX, backToBanchina!.clientY);
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Banchina dell’Approdo');
    await waitSettled();

    targets = await getTargets(page);
    const toSequenze = targets.find((t) => t.id === 'portale_santuario_sequenze');
    expect(toSequenze).toBeTruthy();
    await page.mouse.click(toSequenze!.clientX, toSequenze!.clientY);
    await expect(page.getByRole('heading', { name: 'Santuario delle Sequenze' })).toBeVisible({ timeout: 10_000 });
    await waitSettled();
    const sequenzeVisual = await getPlaceVisualStatus(page);
    expect(sequenzeVisual?.layoutKind).toBe('temple_sequences');
    expect(sequenzeVisual?.landmarkInView).toBe(true);

    // Sali all'Altare del Santuario delle Sequenze e apri la stele integrata
    targets = await getTargets(page);
    const toAltareSeq = targets.find((t) => t.id === 'uscita_altare_sequenze');
    expect(toAltareSeq).toBeTruthy();
    await page.mouse.click(toAltareSeq!.clientX, toAltareSeq!.clientY);
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Altare del Santuario delle Sequenze');
    await waitSettled();

    targets = await getTargets(page);
    const steleSeq = targets.find((t) => t.id === 'gioco_sequenze');
    expect(steleSeq).toBeTruthy();
    await page.mouse.click(steleSeq!.clientX, steleSeq!.clientY);
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute('data-focused-object', 'gioco_sequenze');
    await expect(page.getByTestId('chora-sanctuary-surface')).toBeVisible();
    await expect(page.getByTestId('chora-starter-hint')).toBeVisible();

    // Verifica "Torna alla scena" prima di completare
    await page.getByTestId('chora-back-to-scene-btn').click();
    await expect(page.getByTestId('chora-sanctuary-surface')).toBeHidden();
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute('data-focused-object', '');
    await waitSettled();

    // Riapri la stele e risolvi la prima prova (15, 20, 25, 30, ?, 40 -> 35)
    targets = await getTargets(page);
    const steleSeqAgain = targets.find((t) => t.id === 'gioco_sequenze');
    expect(steleSeqAgain).toBeTruthy();
    await page.mouse.click(steleSeqAgain!.clientX, steleSeqAgain!.clientY);
    await expect(page.getByTestId('chora-sanctuary-surface')).toBeVisible();
    await page.locator('[data-seq-stone="35"]').click();
    await expect(page.getByTestId('chora-reward-banner')).toBeVisible();
    await expect(page.getByTestId('coins-count')).toHaveText('40');
    await page.getByTestId('chora-back-to-scene-btn').click();
    await waitSettled();

    // Ritorna al Porto della Chora e riprendi la barca di ritorno gratuita
    targets = await getTargets(page);
    const backToSagrato = targets.find((t) => t.id === 'ritorno_sagrato_sequenze');
    expect(backToSagrato).toBeTruthy();
    await page.mouse.click(backToSagrato!.clientX, backToSagrato!.clientY);
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Sagrato del Santuario delle Sequenze');
    await waitSettled();

    targets = await getTargets(page);
    const backToPorto = targets.find((t) => t.id === 'ritorno_sequenze_isola');
    expect(backToPorto).toBeTruthy();
    await page.mouse.click(backToPorto!.clientX, backToPorto!.clientY);
    await expect(page.getByRole('heading', { name: 'Porto della Chora' })).toBeVisible({ timeout: 10_000 });
    await waitSettled();

    targets = await getTargets(page);
    const returnBoat = targets.find((t) => t.id === 'uscita_ritorno_sanctuarium_barca');
    expect(returnBoat).toBeTruthy();
    await page.mouse.click(returnBoat!.clientX, returnBoat!.clientY);
    await expect(page.getByRole('heading', { name: 'Sanctuarium Numerorum' })).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Molo del Sanctuarium');
    await expect(page.getByTestId('coins-count')).toHaveText('40');
    await waitSettled();

    // Usa la Bussola delle Maree Antiche sul Cofano del Molo -> Amuleto + 20 monete (= 60)
    targets = await getTargets(page);
    const chestMolo = targets.find((t) => t.id === 'cofano_molo_numeralia');
    expect(chestMolo).toBeTruthy();
    await page.mouse.click(chestMolo!.clientX, chestMolo!.clientY);
    await page.getByRole('button', { name: /Usa Bussola delle Maree Antiche/i }).click();
    await expect(page.getByTestId('object-state-badge')).toContainText('Aperto');
    await expect(page.getByTestId('coins-count')).toHaveText('60');
    await page.getByRole('button', { name: /Chiudi descrizione/i }).click();

    // Secondo viaggio verso la Chora: scala 15 monete (60 -> 45)
    targets = await getTargets(page);
    const boatPaid = targets.find((t) => t.id === 'portale_chora_barca');
    expect(boatPaid).toBeTruthy();
    await page.mouse.click(boatPaid!.clientX, boatPaid!.clientY);
    await expect(page.getByRole('heading', { name: 'Porto della Chora' })).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId('coins-count')).toHaveText('45');
    await waitSettled();

    // Verifica il diario con tracciamento dei 12 santuari della Chora e ritorno sempre disponibile
    await page.getByRole('button', { name: /Diario/i }).click();
    const diaryModal = page.getByRole('dialog', { name: 'Diario di Sommaterra' });
    await expect(diaryModal).toBeVisible();
    await expect(diaryModal).toContainText('Chora ton Ainigmaton');
    await expect(diaryModal).toContainText('1/12');
    await diaryModal.getByRole('button', { name: /Chiudi diario/i }).click();

    await assertNoBannedStrings(page);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Aggiornamento 7 – Argomenti per avventura e per livello: isolamento Numeralia/Arithmos, partenza da Livello 1, bozza salvata e nessuna scelta multipla', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');

    await page.getByTestId('enter-terrarkana-btn').click();
    await page.getByRole('button', { name: /Entra in Numeralia/i }).click();
    await expect(page.getByRole('heading', { name: 'Sanctuarium Numerorum' })).toBeVisible();
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute('data-transitioning', 'false', {
      timeout: 5000,
    });

    // Clicca Stele della Trama -> zoom + stele a cifre incise integrata (parte da Livello 1, insiemi, zero scelte multiple)
    const numTargets = await getTargets(page);
    const stele = numTargets.find((t) => t.id === 'stele_trama');
    expect(stele).toBeTruthy();
    await page.mouse.click(stele!.clientX, stele!.clientY);

    await expect(page.getByTestId('in-world-game-surface')).toBeVisible();
    await expect(page.getByTestId('in-world-game-surface')).toHaveAttribute(
      'data-console-type',
      'stele_digits'
    );
    await expect(page.getByTestId('console-stele-digits')).toBeVisible();
    await expect(page.getByTestId('exercise-level-badge')).toContainText('Numeralia · Livello 1');
    await expect(page.getByTestId('exercise-topic-badge')).toContainText('insiemi');
    await expect(page.getByTestId('exercise-progress-badge')).toContainText('0/8 (0% · Soglia 70%)');

    // Ordine dei 8 slot: primi 3 L1, poi 3 L2, ultimi 2 L3
    for (let s = 1; s <= 8; s++) {
      const expectedL = s <= 3 ? '1' : s <= 6 ? '2' : '3';
      await expect(page.getByTestId(`exercise-slot-btn-${s}`)).toHaveAttribute(
        'data-difficulty-level',
        expectedL
      );
    }

    // Calcola la cardinalità dell'intersezione A ∩ B dal testo inciso sulla stele
    const questionText = await page.getByTestId('exercise-question-text').innerText();
    const setsMatch = [...questionText.matchAll(/\{([^}]+)\}/g)];
    expect(setsMatch.length).toBeGreaterThanOrEqual(2);
    const setA = new Set(setsMatch[0][1].split(';').map((v) => v.trim()));
    const setB = new Set(setsMatch[1][1].split(';').map((v) => v.trim()));
    const interCount = [...setA].filter((v) => setB.has(v)).length;
    const answerStr = String(interCount);

    // Una cifra sbagliata sulla stele si colora in rosso e si resetta solo quella cifra
    const wrongDigit = answerStr.startsWith('9') ? '8' : '9';
    await page.getByTestId(`stele-digit-btn-${wrongDigit}`).click();
    await expect(page.getByTestId(`stele-digit-btn-${wrongDigit}`)).toHaveAttribute(
      'data-wrong-digit',
      'true'
    );
    await expect(page.getByTestId('stele-wrong-slot')).toHaveText(wrongDigit);

    // Clicca la cifra giusta nell'ordine, esce con "Torna alla scena", rientra e ritrova la bozza salvata
    await page.getByTestId(`stele-digit-btn-${answerStr[0]}`).click();
    await expect(page.getByTestId('stele-accepted-digit-0')).toHaveText(answerStr[0]);
    await page.getByTestId('back-to-scene-btn').click();
    await expect(page.getByTestId('in-world-game-surface')).toBeHidden();
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute('data-transitioning', 'false', {
      timeout: 4000,
    });

    await page.mouse.click(stele!.clientX, stele!.clientY);
    await expect(page.getByTestId('stele-accepted-digit-0')).toHaveText(answerStr[0]);

    // Una cifra sbagliata successiva si resetta da sola lasciando intatta la cifra valida precedente
    await page.getByTestId(`stele-digit-btn-${wrongDigit}`).click();
    await expect(page.getByTestId('stele-accepted-digit-0')).toHaveText(answerStr[0]);

    for (const ch of answerStr.slice(1)) {
      await page.getByTestId(`stele-digit-btn-${ch}`).click();
    }
    await page.getByTestId('keypad-submit-btn').click();
    await expect(page.getByTestId('exercise-progress-badge')).toContainText('1/8 (13% · Soglia 70%)');
    await expect(page.getByTestId('exercise-solved-badge')).toContainText('Prova 1 già superata');
    await page.getByTestId('back-to-scene-btn').click();

    // Passa ad Arithmos (Agorà dei Rapporti) e verifica che parta da Livello 1 sulla lavagna con tessere
    await page.getByTestId('in-game-menu-btn').click();
    await page.getByRole('button', { name: /Entra in Arithmos/i }).click();
    await expect(page.getByRole('heading', { name: 'Agorà dei Rapporti' })).toBeVisible();
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute('data-transitioning', 'false', {
      timeout: 5000,
    });

    const ariTargets = await getTargets(page);
    const obelisco = ariTargets.find((t) => t.id === 'obelisco_misura');
    expect(obelisco).toBeTruthy();
    await page.mouse.click(obelisco!.clientX, obelisco!.clientY);

    await expect(page.getByTestId('in-world-game-surface')).toBeVisible();
    await expect(page.getByTestId('in-world-game-surface')).toHaveAttribute(
      'data-console-type',
      'chalkboard_tiles'
    );
    await expect(page.getByTestId('exercise-level-badge')).toContainText('Arithmos · Livello 1');
    await expect(page.getByTestId('exercise-topic-badge')).toContainText('rapporti');
    await page.getByTestId('back-to-scene-btn').click();

    await assertNoBannedStrings(page);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Aggiornamento 3 – Tutti i giochi completi: Nucleo/Approfondimenti, suggerimenti per difficoltà, Chora 80 prove e stato salvato dopo ricaricamento', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const waitSettled = async () => {
      await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
        'data-transitioning',
        'false',
        { timeout: 6000 }
      );
      await page.waitForTimeout(80);
    };

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');

    // 1. Verifica Nucleo / Approfondimenti, suggerimenti L1-L3 e bozza salvata dopo ricaricamento su luogo principale
    await page.getByTestId('enter-terrarkana-btn').click();
    await page.getByRole('button', { name: /Entra in Numeralia/i }).click();
    await expect(page.getByRole('heading', { name: 'Sanctuarium Numerorum' })).toBeVisible();
    await waitSettled();

    let targets = await getTargets(page);
    const stele = targets.find((t) => t.id === 'stele_trama');
    expect(stele).toBeTruthy();
    await page.mouse.click(stele!.clientX, stele!.clientY);

    await expect(page.getByTestId('exercise-status-badge')).toHaveText('Non iniziato');
    await expect(page.getByTestId('exercise-section-badge')).toHaveText('Nucleo');
    await expect(page.getByTestId('exercise-nucleo-badge')).toContainText('Nucleo: 0/6');
    await expect(page.getByTestId('exercise-approfondimenti-badge')).toContainText('Approfondimenti: 0/2');

    // Passa a uno slot di Approfondimento (slot 7 · L3), apri indizio per livello e inserisci cifra parziale
    await page.getByTestId('exercise-slot-btn-7').click();
    await expect(page.getByTestId('exercise-section-badge')).toHaveText('Approfondimento');
    await expect(page.getByTestId('exercise-level-badge')).toContainText('Livello 3');
    await page.getByTestId('exercise-hint-btn').click();
    await expect(page.getByTestId('exercise-hint-character')).toContainText('Eldrin');
    await page.getByTestId('exercise-hint-level-2').click();
    await expect(page.getByTestId('exercise-hint-character')).toContainText('Livello 2');

    let acceptedFirstDigit = '';
    for (const d of ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']) {
      await page.getByTestId(`stele-digit-btn-${d}`).click();
      if ((await page.getByTestId('stele-accepted-digit-0').count()) > 0) {
        acceptedFirstDigit = d;
        break;
      }
    }
    expect(acceptedFirstDigit).not.toBe('');
    await expect(page.getByTestId('stele-accepted-digit-0')).toHaveText(acceptedFirstDigit);
    await expect(page.getByTestId('exercise-status-badge')).toHaveText('In corso');
    await page.getByTestId('back-to-scene-btn').click();
    await waitSettled();

    // Ricarica completa del browser e verifica che stato parziale, slot e indizio restino salvati
    await page.reload();
    await page.getByTestId('enter-terrarkana-btn').click();
    await page.getByTestId('continue-adventure-btn').click();
    await expect(page.getByRole('heading', { name: 'Sanctuarium Numerorum' })).toBeVisible();
    await waitSettled();

    targets = await getTargets(page);
    const steleAfterReload = targets.find((t) => t.id === 'stele_trama');
    await page.mouse.click(steleAfterReload!.clientX, steleAfterReload!.clientY);
    await expect(page.getByTestId('exercise-section-badge')).toHaveText('Approfondimento');
    await expect(page.getByTestId('exercise-status-badge')).toHaveText('In corso');
    await expect(page.getByTestId('stele-accepted-digit-0')).toHaveText(acceptedFirstDigit);
    await expect(page.getByTestId('exercise-hint-box')).toBeVisible();
    await page.getByTestId('back-to-scene-btn').click();
    await waitSettled();

    // Verifica Diario per Sanctuarium Numerorum (In corso, Nucleo/Approfondimenti)
    await page.getByRole('button', { name: /Diario/i }).click();
    const numCard = page.getByTestId('diary-place-card-sanctuarium_numerorum');
    await expect(numCard).toContainText('In corso');
    await expect(numCard).toContainText('Nucleo 0/6 · Appr. 0/2');
    await page.getByRole('dialog').getByRole('button', { name: /Chiudi diario/i }).click();

    // 2. Naviga alla Chora (Santuario delle Sequenze), verifica stato/percentuale, suggerimenti 3 livelli e persistenza tra livelli dopo ricaricamento
    targets = await getTargets(page);
    await page.mouse.click(targets.find((t) => t.id === 'uscita_molo_sanctuarium')!.clientX, targets.find((t) => t.id === 'uscita_molo_sanctuarium')!.clientY);
    await waitSettled();

    targets = await getTargets(page);
    const pelagioNpc = targets.find((t) => t.id === 'pelagio_molo_sanctuarium');
    await page.mouse.click(pelagioNpc!.clientX, pelagioNpc!.clientY);
    const dlgBox = page.getByTestId('dialogue-box');
    const dlgText = page.getByTestId('dialogue-text-area');
    await dlgText.click();
    await dlgText.click();
    await dlgText.click();
    await page.getByTestId('dialogue-choices').getByRole('button', { name: /Chiedi della traversata e della commissione/i }).click();
    await dlgText.click();
    await dlgText.click();
    await dlgText.click();
    await dlgBox.getByRole('button', { name: /Prendi il Pacco Sigillato/i }).click();
    await dlgText.click();
    await dlgBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    targets = await getTargets(page);
    const boat = targets.find((t) => t.id === 'portale_chora_barca');
    await page.mouse.click(boat!.clientX, boat!.clientY);
    await expect(page.getByRole('heading', { name: 'Porto della Chora' })).toBeVisible({ timeout: 10_000 });
    await waitSettled();

    targets = await getTargets(page);
    const toSequenze = targets.find((t) => t.id === 'portale_santuario_sequenze');
    await page.mouse.click(toSequenze!.clientX, toSequenze!.clientY);
    await expect(page.getByRole('heading', { name: 'Santuario delle Sequenze' })).toBeVisible({ timeout: 10_000 });
    await waitSettled();

    targets = await getTargets(page);
    const toAltareSeq = targets.find((t) => t.id === 'uscita_altare_sequenze');
    await page.mouse.click(toAltareSeq!.clientX, toAltareSeq!.clientY);
    await waitSettled();

    targets = await getTargets(page);
    const steleSeq = targets.find((t) => t.id === 'gioco_sequenze');
    await page.mouse.click(steleSeq!.clientX, steleSeq!.clientY);

    await expect(page.getByTestId('chora-progress-status-badge')).toHaveText('Non iniziato');
    await expect(page.getByTestId('chora-progress-percent-badge')).toContainText('0/80 prove (0%) · Livelli 0/10');

    // Verifica suggerimenti per livello attribuiti a Callisto / Nereo / Pelagio
    await expect(page.getByTestId('chora-hint-character')).toContainText('Callisto');
    await page.getByTestId('chora-hint-level-2').click();
    await expect(page.getByTestId('chora-hint-character')).toContainText('Nereo');
    await page.getByTestId('chora-hint-level-3').click();
    await expect(page.getByTestId('chora-hint-character')).toContainText('Pelagio');

    // Risolvi la prima prova e passa a Livello 2 -> Torna alla scena -> ricarica pagina -> ritrova tutto salvato
    await page.locator('[data-seq-stone="35"]').click();
    await expect(page.getByTestId('chora-progress-status-badge')).toHaveText('In corso');
    await expect(page.getByTestId('chora-progress-percent-badge')).toContainText('1/80 prove (1%)');

    await page.getByRole('button', { name: 'L2', exact: true }).click();
    await page.getByTestId('chora-back-to-scene-btn').click();
    await waitSettled();

    await page.reload();
    await page.getByTestId('enter-terrarkana-btn').click();
    await page.getByTestId('continue-adventure-btn').click();
    await expect(page.getByRole('heading', { name: 'Santuario delle Sequenze' })).toBeVisible({ timeout: 10_000 });
    await waitSettled();

    // Controlla Diario: Santuario delle Sequenze mostra "In corso" e "1/80 (1%)"
    await page.getByRole('button', { name: /Diario/i }).click();
    const seqDiaryCard = page.getByTestId('diary-chora-card-sequenze');
    await expect(seqDiaryCard).toContainText('In corso');
    await expect(seqDiaryCard).toContainText('1/80 (1%)');
    await page.getByRole('dialog').getByRole('button', { name: /Chiudi diario/i }).click();

    await assertNoBannedStrings(page);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Aggiornamento 4 – Il mondo cambia al completamento: scena 3D, oggetto e frammento Approfondimento, Torre & Sequenza Finale, sblocco santuari Chora', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const waitSettled = async () => {
      await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
        'data-transitioning',
        'false',
        { timeout: 6000 }
      );
    };

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');

    // 1. Pre-semina salvataggio con 5/6 prove Nucleo risolte al Sanctuarium + altri luoghi/avventure completati
    await page.evaluate(() => {
      const seedSave = {
        version: 1,
        activeProtagonist: 'nira',
        lastAdventureId: 'numeralia',
        visitedPlaces: ['sanctuarium_numerorum'],
        lastVisitedAt: { sanctuarium_numerorum: new Date().toISOString() },
        collectedObjectIds: [],
        inventoryItems: [],
        solvedPuzzleIds: [],
        objectStates: {},
        storyFlags: {
          chora_missione_pelagio: true,
          adventure_nucleo_completed_arithmos: true,
          trama_frammento_arithmos: true,
          adventure_nucleo_completed_enigmora: true,
          trama_frammento_enigmora: true,
        },
        unlockedClues: [],
        storyFragments: [],
        puzzleProgress: {},
        choraProgress: {},
        exerciseProgressByPlace: {
          sanctuarium_numerorum: [1, 2, 3, 4, 5],
          bosco_pietre_incise: [0, 1, 2, 3, 4, 5],
          ponte_multipli: [0, 1, 2, 3, 4, 5],
          agora_rapporti: [0, 1, 2, 3, 4, 5],
          molo_bilance: [0, 1, 2, 3, 4, 5],
          terrazza_pitagora: [0, 1, 2, 3, 4, 5],
          osservatorio_trama: [0, 1, 2, 3, 4, 5],
          scogliera_segnali: [0, 1, 2, 3, 4, 5],
          faro_coordinate: [0, 1, 2, 3, 4, 5],
        },
        exerciseDrafts: {},
        exerciseMetaByPlace: {},
        coins: 30,
        choraFreeTripUsed: false,
        settings: {
          textSpeed: 'fast',
          showControlHints: true,
          autoFullscreenOnEnter: false,
          voiceEnabled: false,
        },
        slots: {},
      };
      window.localStorage.setItem('terrarkana_v1', JSON.stringify(seedSave));
    });
    await page.reload();

    await page.getByTestId('enter-terrarkana-btn').click();
    await page.getByRole('button', { name: /Entra in Numeralia/i }).click();
    await expect(page.getByRole('heading', { name: 'Sanctuarium Numerorum' })).toBeVisible();
    await waitSettled();

    // Prima di completare la sesta prova del nucleo, il luogo risulta ancora non trasformato
    const beforeVisual = await getPlaceVisualStatus(page);
    expect(beforeVisual?.isPlaceCompleted).toBe(false);

    // Apre Stele della Trama -> risolve lo slot 1 (sesta prova Nucleo mancante)
    let targets = await getTargets(page);
    const stele = targets.find((t) => t.id === 'stele_trama');
    expect(stele).toBeTruthy();
    await page.mouse.click(stele!.clientX, stele!.clientY);
    await expect(page.getByTestId('in-world-game-surface')).toBeVisible();
    await page.getByTestId('exercise-slot-btn-1').click();

    const qText = await page.getByTestId('exercise-question-text').innerText();
    const setsMatch = [...qText.matchAll(/\{([^}]+)\}/g)];
    const setA = new Set(setsMatch[0][1].split(';').map((v) => v.trim()));
    const setB = new Set(setsMatch[1][1].split(';').map((v) => v.trim()));
    const answerStr = String([...setA].filter((v) => setB.has(v)).length);
    for (const ch of answerStr) {
      await page.getByTestId(`stele-digit-btn-${ch}`).click();
    }
    await page.getByTestId('keypad-submit-btn').click();
    await expect(page.getByTestId('exercise-solved-badge')).toContainText('Prova 1 già superata');

    // Completa anche l'Approfondimento (slot 7 -> risposta 37) per ottenere oggetto + frammento Diario
    await page.getByTestId('exercise-slot-btn-7').click();
    await page.getByTestId('stele-digit-btn-3').click();
    await page.getByTestId('stele-digit-btn-7').click();
    await page.getByTestId('keypad-submit-btn').click();
    await expect(page.getByTestId('exercise-solved-badge')).toContainText('Prova 7 già superata');

    // Torna alla scena -> verifica trasformazione 3D visibile e banner con battuta di Eldrin + nota Avventura
    await page.getByTestId('back-to-scene-btn').click();
    await waitSettled();

    const afterVisual = await getPlaceVisualStatus(page);
    expect(afterVisual?.isPlaceCompleted).toBe(true);
    expect(afterVisual?.completionEffectLabel).toContain('Sanctuarium');

    const completionBanner = page.getByTestId('place-completion-banner');
    await expect(completionBanner).toBeVisible();
    await expect(completionBanner).toContainText('Eldrin');
    await expect(page.getByTestId('adventure-completed-banner-note')).toContainText('Numeralia');

    // Verifica oggetto nell'Inventario
    await page.getByRole('button', { name: /Inventario/i }).click();
    await expect(page.getByRole('dialog')).toContainText('Sigillo Solare del Sanctuarium');
    await page.getByRole('dialog').getByRole('button', { name: /Chiudi inventario/i }).click();

    // Verifica frammento di storia nel Diario
    await page.getByRole('button', { name: /Diario/i }).click();
    await expect(page.getByTestId('diary-story-fragments-section')).toContainText('Cronaca del Sanctuarium I');
    await page.getByRole('dialog').getByRole('button', { name: /Chiudi diario/i }).click();

    // Apri Torre del Primo Legame -> verifica i 3 Frammenti attivi e avvia la Sequenza Finale
    await page.getByTestId('banner-open-tower-btn').click();
    const towerModal = page.getByTestId('torre-primo-legame-modal');
    await expect(towerModal).toBeVisible();
    await expect(page.getByTestId('trama-node-numeralia')).toContainText('Frammento Attivo');
    await expect(page.getByTestId('trama-node-arithmos')).toContainText('Attivo');
    await expect(page.getByTestId('trama-node-enigmora')).toContainText('Attivo');

    await page.getByTestId('ignite-tower-btn').click();
    const finaleModal = page.getByTestId('finale-sequence-modal');
    await expect(finaleModal).toBeVisible();
    for (let i = 0; i < 4; i++) {
      await page.getByTestId('finale-next-btn').click();
    }
    await page.getByTestId('finale-finish-btn').click();
    await expect(finaleModal).toBeHidden();
    await expect(page.getByTestId('tower-restored-badge')).toBeVisible();
    await expect(page.getByTestId('replay-finale-btn')).toBeVisible();
    await towerModal.getByRole('button', { name: /Chiudi Torre del Primo Legame/i }).click();

    // 2. Chora: prima prova risolta cambia il santuario e apre il sentiero al santuario successivo (Matrici)
    await page.getByTestId('continue-adventure-btn').click();
    await expect(page.getByRole('heading', { name: 'Sanctuarium Numerorum' })).toBeVisible();
    await waitSettled();

    targets = await getTargets(page);
    await page.mouse.click(
      targets.find((t) => t.id === 'uscita_molo_sanctuarium')!.clientX,
      targets.find((t) => t.id === 'uscita_molo_sanctuarium')!.clientY
    );
    await waitSettled();

    targets = await getTargets(page);
    await page.mouse.click(
      targets.find((t) => t.id === 'portale_chora_barca')!.clientX,
      targets.find((t) => t.id === 'portale_chora_barca')!.clientY
    );
    await expect(page.getByRole('heading', { name: 'Porto della Chora' })).toBeVisible({ timeout: 10_000 });
    await waitSettled();

    // Controlla prima che nella Selva di Pietra il Santuario delle Matrici sia ancora bloccato
    targets = await getTargets(page);
    await page.mouse.click(
      targets.find((t) => t.id === 'uscita_porto_piazza')!.clientX,
      targets.find((t) => t.id === 'uscita_porto_piazza')!.clientY
    );
    await waitSettled();

    targets = await getTargets(page);
    await page.mouse.click(
      targets.find((t) => t.id === 'uscita_porto_soglia_bosco')!.clientX,
      targets.find((t) => t.id === 'uscita_porto_soglia_bosco')!.clientY
    );
    await waitSettled();

    targets = await getTargets(page);
    await page.mouse.click(
      targets.find((t) => t.id === 'portale_selva_pietra')!.clientX,
      targets.find((t) => t.id === 'portale_selva_pietra')!.clientY
    );
    await expect(page.getByRole('heading', { name: 'Selva di Pietra' })).toBeVisible({ timeout: 10_000 });
    await waitSettled();

    targets = await getTargets(page);
    await page.mouse.click(
      targets.find((t) => t.id === 'portale_santuario_matrici')!.clientX,
      targets.find((t) => t.id === 'portale_santuario_matrici')!.clientY
    );
    await expect(page.getByTestId('scene-description-panel')).toContainText('Santuario delle Sequenze');
    await expect(page.getByRole('heading', { name: 'Selva di Pietra' })).toBeVisible();

    // Torna al Porto -> entra nel Santuario delle Sequenze -> risolvi una prova
    targets = await getTargets(page);
    await page.mouse.click(
      targets.find((t) => t.id === 'ritorno_porto_chora')!.clientX,
      targets.find((t) => t.id === 'ritorno_porto_chora')!.clientY
    );
    await expect(page.getByRole('heading', { name: 'Porto della Chora' })).toBeVisible({ timeout: 10_000 });
    await waitSettled();

    targets = await getTargets(page);
    await page.mouse.click(
      targets.find((t) => t.id === 'uscita_soglia_torna_piazza')!.clientX,
      targets.find((t) => t.id === 'uscita_soglia_torna_piazza')!.clientY
    );
    await waitSettled();

    targets = await getTargets(page);
    await page.mouse.click(
      targets.find((t) => t.id === 'uscita_porto_torna_banchina')!.clientX,
      targets.find((t) => t.id === 'uscita_porto_torna_banchina')!.clientY
    );
    await waitSettled();

    targets = await getTargets(page);
    await page.mouse.click(
      targets.find((t) => t.id === 'portale_santuario_sequenze')!.clientX,
      targets.find((t) => t.id === 'portale_santuario_sequenze')!.clientY
    );
    await expect(page.getByRole('heading', { name: 'Santuario delle Sequenze' })).toBeVisible({ timeout: 10_000 });
    await waitSettled();

    expect((await getPlaceVisualStatus(page))?.isPlaceCompleted).toBe(false);

    targets = await getTargets(page);
    await page.mouse.click(
      targets.find((t) => t.id === 'uscita_altare_sequenze')!.clientX,
      targets.find((t) => t.id === 'uscita_altare_sequenze')!.clientY
    );
    await waitSettled();

    targets = await getTargets(page);
    await page.mouse.click(
      targets.find((t) => t.id === 'gioco_sequenze')!.clientX,
      targets.find((t) => t.id === 'gioco_sequenze')!.clientY
    );
    await page.locator('[data-seq-stone="35"]').click();
    await page.getByTestId('chora-back-to-scene-btn').click();
    await waitSettled();

    expect((await getPlaceVisualStatus(page))?.isPlaceCompleted).toBe(true);
    await expect(page.getByTestId('place-completion-banner')).toContainText('Tempio delle Matrici');

    // Torna alla Selva di Pietra e entra nel Santuario delle Matrici ora sbloccato
    targets = await getTargets(page);
    await page.mouse.click(
      targets.find((t) => t.id === 'ritorno_sagrato_sequenze')!.clientX,
      targets.find((t) => t.id === 'ritorno_sagrato_sequenze')!.clientY
    );
    await waitSettled();

    targets = await getTargets(page);
    await page.mouse.click(
      targets.find((t) => t.id === 'ritorno_sequenze_isola')!.clientX,
      targets.find((t) => t.id === 'ritorno_sequenze_isola')!.clientY
    );
    await expect(page.getByRole('heading', { name: 'Porto della Chora' })).toBeVisible({ timeout: 10_000 });
    await waitSettled();

    targets = await getTargets(page);
    await page.mouse.click(
      targets.find((t) => t.id === 'uscita_porto_piazza')!.clientX,
      targets.find((t) => t.id === 'uscita_porto_piazza')!.clientY
    );
    await waitSettled();

    targets = await getTargets(page);
    await page.mouse.click(
      targets.find((t) => t.id === 'uscita_porto_soglia_bosco')!.clientX,
      targets.find((t) => t.id === 'uscita_porto_soglia_bosco')!.clientY
    );
    await waitSettled();

    targets = await getTargets(page);
    await page.mouse.click(
      targets.find((t) => t.id === 'portale_selva_pietra')!.clientX,
      targets.find((t) => t.id === 'portale_selva_pietra')!.clientY
    );
    await expect(page.getByRole('heading', { name: 'Selva di Pietra' })).toBeVisible({ timeout: 10_000 });
    await waitSettled();

    targets = await getTargets(page);
    await page.mouse.click(
      targets.find((t) => t.id === 'portale_santuario_matrici')!.clientX,
      targets.find((t) => t.id === 'portale_santuario_matrici')!.clientY
    );
    await expect(page.getByRole('heading', { name: 'Santuario delle Matrici' })).toBeVisible({ timeout: 10_000 });

    await assertNoBannedStrings(page);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Aggiornamento 5 – Grafica: ombre, contatto, AO, imperfezioni e riduzione sotto 30 fps', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(String(err)));

    const waitSettled = async () => {
      await page.waitForTimeout(650);
    };

    await page.goto('/');
    await page.getByTestId('enter-terrarkana-btn').click();
    await page.getByRole('button', { name: /Entra in Numeralia/i }).click();
    await expect(page.getByRole('heading', { name: 'Sanctuarium Numerorum' })).toBeVisible({
      timeout: 10_000,
    });
    await waitSettled();

    const readStats = async () =>
      page.evaluate(() => {
        const helper = (window as unknown as {
          __TERRARKANA_SCENE_HELPER__?: {
            getSceneStats: () => {
              shadowsEnabled: boolean;
              measuredFps: number;
              qualityTier: string;
              directionalShadowConfigured: boolean;
              shadowCastMeshCount: number;
              contactShadowCount: number;
              aoPatchCount: number;
              totalExtraDetailCount: number;
              visibleExtraDetailCount: number;
            };
          };
        }).__TERRARKANA_SCENE_HELPER__;
        return helper?.getSceneStats() ?? null;
      });

    const sanctStats = await readStats();
    expect(sanctStats).not.toBeNull();
    expect(sanctStats!.directionalShadowConfigured).toBe(true);
    expect(sanctStats!.shadowCastMeshCount).toBeGreaterThan(25);
    expect(sanctStats!.contactShadowCount).toBeGreaterThanOrEqual(10);
    expect(sanctStats!.aoPatchCount).toBeGreaterThanOrEqual(4);
    expect(sanctStats!.totalExtraDetailCount).toBeGreaterThan(0);
    expect(sanctStats!.visibleExtraDetailCount).toBe(sanctStats!.totalExtraDetailCount);

    // Verifica riduzione automatica sotto 30 fps (2 campioni consecutivi -> low tier)
    await page.evaluate(() => {
      const helper = (window as unknown as {
        __TERRARKANA_SCENE_HELPER__?: { reportFpsSampleForTest?: (fps: number) => void };
      }).__TERRARKANA_SCENE_HELPER__;
      helper?.reportFpsSampleForTest?.(22);
      helper?.reportFpsSampleForTest?.(24);
    });

    const lowStats = await readStats();
    expect(lowStats?.qualityTier).toBe('low');
    expect(lowStats?.shadowsEnabled).toBe(false);
    expect(lowStats?.visibleExtraDetailCount).toBe(0);

    // Ripristino sopra 30 fps
    await page.evaluate(() => {
      const helper = (window as unknown as {
        __TERRARKANA_SCENE_HELPER__?: { reportFpsSampleForTest?: (fps: number) => void };
      }).__TERRARKANA_SCENE_HELPER__;
      helper?.reportFpsSampleForTest?.(58);
      helper?.reportFpsSampleForTest?.(59);
    });

    const recoveredStats = await readStats();
    expect(recoveredStats?.qualityTier).not.toBe('low');
    expect(recoveredStats?.visibleExtraDetailCount).toBe(recoveredStats?.totalExtraDetailCount);

    // Passa ad Arithmos (Agorà dei Rapporti) tramite Menù di Pausa e verifica ombre/AO/contatti anche lì
    await page.getByRole('button', { name: /Pausa/i }).click();
    await page.getByRole('button', { name: /Torna al Menù/i }).click();
    await page.getByRole('button', { name: /Entra in Arithmos/i }).click();
    await expect(page.getByRole('heading', { name: 'Agorà dei Rapporti' })).toBeVisible({
      timeout: 10_000,
    });
    await waitSettled();

    const agoraStats = await readStats();
    expect(agoraStats).not.toBeNull();
    expect(agoraStats!.directionalShadowConfigured).toBe(true);
    expect(agoraStats!.shadowCastMeshCount).toBeGreaterThan(25);
    expect(agoraStats!.contactShadowCount).toBeGreaterThanOrEqual(8);
    expect(agoraStats!.aoPatchCount).toBeGreaterThanOrEqual(4);

    await assertNoBannedStrings(page);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Aggiornamento 6 – Voci dei personaggi: voci diverse, età, blocco in dialogo, assenza italiano e lettura disattiva', async ({
    page,
  }) => {
    test.setTimeout(45_000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.addInitScript(() => {
      const mockVoiceDefs = [
        { name: 'Microsoft Elsa Online (Natural) - Italian', lang: 'it-IT', voiceURI: 'it-elsa' },
        { name: 'Microsoft Diego Online (Natural) - Italian', lang: 'it-IT', voiceURI: 'it-diego' },
        { name: 'Microsoft Luca Online (Natural) - Italian', lang: 'it-IT', voiceURI: 'it-luca' },
        { name: 'Microsoft Isabella Online (Natural) - Italian', lang: 'it-IT', voiceURI: 'it-isabella' },
        { name: 'Microsoft Benigno Online (Natural) - Italian', lang: 'it-IT', voiceURI: 'it-benigno' },
        { name: 'Microsoft Alice Online (Natural) - Italian', lang: 'it-IT', voiceURI: 'it-alice' },
        { name: 'Microsoft Silvia Online (Natural) - Italian', lang: 'it-IT', voiceURI: 'it-silvia' },
        { name: 'Microsoft Federico Online (Natural) - Italian', lang: 'it-IT', voiceURI: 'it-federico' },
        { name: 'Microsoft Giulia Online (Natural) - Italian', lang: 'it-IT', voiceURI: 'it-giulia' },
        { name: 'Microsoft Matteo Online (Natural) - Italian', lang: 'it-IT', voiceURI: 'it-matteo' },
        { name: 'Microsoft Paolo Online (Natural) - Italian', lang: 'it-IT', voiceURI: 'it-paolo' },
        { name: 'Microsoft Cosimo Online (Natural) - Italian', lang: 'it-IT', voiceURI: 'it-cosimo' },
        { name: 'Microsoft Gianni Online (Natural) - Italian', lang: 'it-IT', voiceURI: 'it-gianni' },
      ].map((v) => ({ ...v, localService: false, default: false }));

      const spoken: Array<{ text: string; voiceName: string; voiceURI: string; pitch: number; rate: number }> = [];
      (window as unknown as { __SPOKEN_LOG__?: typeof spoken; __MOCK_VOICES__?: typeof mockVoiceDefs }).__SPOKEN_LOG__ = spoken;
      (window as unknown as { __MOCK_VOICES__?: typeof mockVoiceDefs }).__MOCK_VOICES__ = mockVoiceDefs;

      class FakeUtterance {
        text: string;
        voice: { name?: string; voiceURI?: string } | null = null;
        lang = 'it-IT';
        pitch = 1;
        rate = 1;
        constructor(text: string) {
          this.text = text;
        }
      }
      (window as unknown as { SpeechSynthesisUtterance: unknown }).SpeechSynthesisUtterance = FakeUtterance;

      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        value: {
          getVoices: () => (window as unknown as { __MOCK_VOICES__: unknown[] }).__MOCK_VOICES__ ?? [],
          cancel: () => {},
          speak: (u: FakeUtterance) => {
            spoken.push({
              text: u.text,
              voiceName: u.voice?.name ?? '',
              voiceURI: u.voice?.voiceURI ?? '',
              pitch: u.pitch,
              rate: u.rate,
            });
          },
        },
      });
    });

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');
    await page.getByTestId('enter-terrarkana-btn').click();
    await page.getByRole('button', { name: /Entra in Numeralia/i }).click();
    await expect(page.getByRole('heading', { name: 'Sanctuarium Numerorum' })).toBeVisible({
      timeout: 10_000,
    });
    await page.waitForTimeout(600);

    // 1. Parla con Eldrin: verifica voce propria (Diego), tono grave/lento, e stabilità tra battute
    const targets1 = await getTargets(page);
    const eldrin = targets1.find((t) => t.id === 'eldrin_segnaposto')!;
    await page.mouse.click(eldrin.clientX, eldrin.clientY);
    const dialogueBox = page.getByTestId('dialogue-box');
    await expect(dialogueBox).toBeVisible();
    await page.waitForTimeout(100);

    // Inietta una voce fittizia con priorità ancora maggiore a metà dialogo: la voce di Eldrin resta bloccata
    await page.evaluate(() => {
      const w = window as unknown as { __MOCK_VOICES__: Array<Record<string, unknown>> };
      w.__MOCK_VOICES__.unshift({
        name: 'Google Studio Ultra Natural Italian',
        lang: 'it-IT',
        voiceURI: 'it-studio-override',
        localService: false,
        default: true,
      });
    });

    const textArea = page.getByTestId('dialogue-text-area');
    await textArea.click(); // completa battuta 1
    await textArea.click(); // battuta 2 (ancora Eldrin)
    await page.waitForTimeout(100);
    await dialogueBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    // 2. Parla con Aren e avanza fino alla battuta di Nira (protagonista)
    const aren = targets1.find((t) => t.id === 'compagno_aren_scena')!;
    await page.mouse.click(aren.clientX, aren.clientY);
    await expect(dialogueBox).toBeVisible();
    await textArea.click(); // completa battuta 1 (Aren)
    await textArea.click(); // battuta 2 (Nira)
    await page.waitForTimeout(100);
    await dialogueBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    // 3. Vai al Molo del Sanctuarium e parla con Pelagio e Nereo
    await page.getByRole('button', { name: 'Diario' }).click();
    await page.getByTestId('diary-exit-btn-uscita_molo_sanctuarium').click();
    await page.waitForTimeout(600);
    const targetsBeforeMolo = await getTargets(page);
    await page.mouse.click(
      targetsBeforeMolo.find((t) => t.id === 'uscita_molo_sanctuarium')!.clientX,
      targetsBeforeMolo.find((t) => t.id === 'uscita_molo_sanctuarium')!.clientY
    );
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Molo del Sanctuarium');
    await page.waitForTimeout(600);

    const moloTargets = await getTargets(page);
    const pelagio = moloTargets.find((t) => t.id === 'pelagio_molo_sanctuarium')!;
    await page.mouse.click(pelagio.clientX, pelagio.clientY);
    await page.waitForTimeout(100);
    await dialogueBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    const nereo = moloTargets.find((t) => t.id === 'nereo_molo_sanctuarium')!;
    await page.mouse.click(nereo.clientX, nereo.clientY);
    await page.waitForTimeout(100);
    await dialogueBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    // 4. Passa a Enigmora e parla con Timo
    await page.getByTestId('in-game-menu-btn').click();
    await page.getByRole('button', { name: /Entra in Enigmora/i }).click();
    await expect(page.getByRole('heading', { name: 'Osservatorio della Trama' })).toBeVisible();
    await page.waitForTimeout(600);
    const enigmoraTargets = await getTargets(page);
    const timo = enigmoraTargets.find((t) => t.id === 'timo_segnaposto')!;
    await page.mouse.click(timo.clientX, timo.clientY);
    await page.waitForTimeout(100);
    await dialogueBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    const spokenLog = await page.evaluate(
      () =>
        (
          window as unknown as {
            __SPOKEN_LOG__: Array<{
              text: string;
              voiceName: string;
              voiceURI: string;
              pitch: number;
              rate: number;
            }>;
          }
        ).__SPOKEN_LOG__
    );

    const eldrinLines = spokenLog.filter((s) => s.text.includes('Benvenuti al Sanctuarium'));
    const eldrinLine2 = spokenLog.find((s) => s.text.includes('Ogni luogo custodisce'));
    const arenLine = spokenLog.find((s) => s.voiceURI === 'it-matteo');
    const niraLine = spokenLog.find((s) => s.voiceURI === 'it-elsa');
    const pelagioLine = spokenLog.find((s) => s.voiceURI === 'it-luca');
    const nereoLine = spokenLog.find((s) => s.voiceURI === 'it-federico');
    const timoLine = spokenLog.find((s) => s.voiceURI === 'it-giulia');

    expect(eldrinLines.length).toBeGreaterThanOrEqual(1);
    expect(eldrinLines[0].voiceURI).toBe('it-diego');
    if (eldrinLine2) {
      expect(eldrinLine2.voiceURI).toBe('it-diego');
    }
    expect(arenLine).toBeTruthy();
    expect(niraLine).toBeTruthy();
    expect(pelagioLine).toBeTruthy();
    expect(nereoLine).toBeTruthy();
    expect(timoLine).toBeTruthy();

    // Tutte voci distinte tra Eldrin, Aren, Nira, Pelagio, Nereo e Timo
    const distinctURIs = new Set([
      eldrinLines[0].voiceURI,
      arenLine!.voiceURI,
      niraLine!.voiceURI,
      pelagioLine!.voiceURI,
      nereoLine!.voiceURI,
      timoLine!.voiceURI,
    ]);
    expect(distinctURIs.size).toBe(6);

    // Regole aggiornate: Eldrin ha il tono più grave con velocità media; Pelagio e Nereo più gravi di Nira e Timo
    expect(eldrinLines[0].pitch).toBeLessThan(pelagioLine!.pitch);
    expect(eldrinLines[0].pitch).toBeLessThan(nereoLine!.pitch);
    expect(eldrinLines[0].pitch).toBeLessThan(niraLine!.pitch);
    expect(eldrinLines[0].pitch).toBeLessThan(timoLine!.pitch);
    expect(eldrinLines[0].rate).toBeGreaterThanOrEqual(0.90);
    expect(eldrinLines[0].rate).toBeLessThanOrEqual(1.05);
    expect(pelagioLine!.pitch).toBeLessThan(niraLine!.pitch);
    expect(nereoLine!.pitch).toBeLessThan(niraLine!.pitch);
    expect(pelagioLine!.rate).toBeLessThan(nereoLine!.rate);

    // 5. Disattiva la lettura vocale dal menù di pausa: il dialogo prosegue senza parlare né errori
    await page.getByRole('button', { name: /Pausa/i }).click();
    await page.getByRole('button', { name: /Lettura vocale/i }).click();
    await expect(page.getByRole('button', { name: /Lettura vocale/i })).toContainText('Disattiva');
    await page.getByRole('button', { name: /Riprendi esplorazione/i }).click();

    const countBeforeMute = await page.evaluate(
      () => (window as unknown as { __SPOKEN_LOG__: unknown[] }).__SPOKEN_LOG__.length
    );
    await page.mouse.click(timo.clientX, timo.clientY);
    await expect(dialogueBox).toBeVisible();
    await textArea.click();
    await expect(page.getByTestId('dialogue-speaker-name')).toHaveText('Timo');
    await expect(page.getByTestId('dialogue-line-text')).toContainText('Sniff sniff');
    await dialogueBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    const countAfterMute = await page.evaluate(
      () => (window as unknown as { __SPOKEN_LOG__: unknown[] }).__SPOKEN_LOG__.length
    );
    expect(countAfterMute).toBe(countBeforeMute);

    // 6. Simula dispositivo senza voci italiane: solo testo visibile e zero errori
    await page.evaluate(() => {
      (window as unknown as { __MOCK_VOICES__: unknown[] }).__MOCK_VOICES__ = [
        { name: 'Google US English', lang: 'en-US', voiceURI: 'en-us', localService: true, default: true },
      ];
    });
    await page.getByRole('button', { name: /Pausa/i }).click();
    await page.getByRole('button', { name: /Lettura vocale/i }).click(); // riattiva
    await page.getByRole('button', { name: /Riprendi esplorazione/i }).click();

    await page.mouse.click(timo.clientX, timo.clientY);
    await expect(dialogueBox).toBeVisible();
    await textArea.click();
    await expect(page.getByTestId('dialogue-speaker-name')).toHaveText('Timo');
    await expect(page.getByTestId('dialogue-line-text')).toContainText('Sniff sniff');
    await dialogueBox.getByRole('button', { name: /Chiudi dialogo/i }).click();

    const countWithoutItalian = await page.evaluate(
      () => (window as unknown as { __SPOKEN_LOG__: unknown[] }).__SPOKEN_LOG__.length
    );
    expect(countWithoutItalian).toBe(countBeforeMute);

    await assertNoBannedStrings(page);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Correzione 1 – Schermata Voci nel menù: voci naturali in testa, slider tono/velocità, avviso non salvate, Salva, Ripristina singolo e Ripristina tutti', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.addInitScript(() => {
      const mockVoices = [
        { name: 'Microsoft Elsa Desktop - Italian', lang: 'it-IT', voiceURI: 'it-elsa-local', localService: true, default: true },
        { name: 'Microsoft Diego Online (Natural) - Italian', lang: 'it-IT', voiceURI: 'it-diego-online', localService: false, default: false },
        { name: 'Microsoft Isabella Online (Natural) - Italian', lang: 'it-IT', voiceURI: 'it-isabella-online', localService: false, default: false },
        { name: 'Google US English', lang: 'en-US', voiceURI: 'en-us', localService: false, default: false },
      ];
      const spoken: Array<{ text: string; voiceURI: string; pitch: number; rate: number }> = [];
      (window as unknown as { __VOICE_PREVIEW_LOG__?: typeof spoken }).__VOICE_PREVIEW_LOG__ = spoken;

      class FakeUtterance {
        text: string;
        voice: { voiceURI?: string } | null = null;
        lang = 'it-IT';
        pitch = 1;
        rate = 1;
        constructor(text: string) {
          this.text = text;
        }
      }
      (window as unknown as { SpeechSynthesisUtterance: unknown }).SpeechSynthesisUtterance = FakeUtterance;
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        value: {
          getVoices: () => mockVoices,
          cancel: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          speak: (u: FakeUtterance) => {
            spoken.push({
              text: u.text,
              voiceURI: u.voice?.voiceURI ?? '',
              pitch: u.pitch,
              rate: u.rate,
            });
          },
        },
      });
    });

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');
    await page.getByTestId('enter-terrarkana-btn').click();
    await page.getByTestId('open-voices-btn').click();

    const modal = page.getByTestId('voices-modal');
    await expect(modal).toBeVisible();

    // Avviso poche voci (3 voci italiane su 9 personaggi principali)
    await expect(page.getByTestId('voices-few-warning')).toContainText(
      'Poche voci disponibili: alcuni personaggi condividono una voce'
    );

    // Le voci naturali/online sono in testa all'elenco e l'inglese è escluso
    await expect(page.getByTestId('installed-italian-voices-list')).not.toContainText('Google US English');
    await expect(page.getByTestId('italian-voice-row-0')).toContainText('Online (Natural)');

    // Ascolta funziona sia sulla voce di sistema sia sul personaggio
    await page.getByTestId('listen-device-voice-0').click();
    await page.getByTestId('listen-character-voice-eldrin').click();

    // Viandante Grigio (0.62, 0.78) più alto e lento di Eldrin (0.34, 0.96); nessun avviso con velocità >= 0.75
    await expect(page.getByTestId('voice-pitch-value-viandante_grigio')).toHaveText('0.62');
    await expect(page.getByTestId('voice-rate-value-viandante_grigio')).toHaveText('0.78');
    await expect(page.getByTestId('voice-low-warning-viandante_grigio')).toBeHidden();
    await expect(page.getByTestId('voice-pitch-value-eldrin')).toHaveText('0.20');
    await expect(page.getByTestId('voice-rate-value-eldrin')).toHaveText('0.96');
    await expect(page.getByTestId('voice-low-warning-eldrin')).toBeHidden();
    await expect(page.getByTestId('voice-pitch-value-nereo')).toHaveText('0.56');
    await expect(page.getByTestId('listen-character-voice-viandante_grigio')).toBeEnabled();

    // Abbassando solo il tono di Nira a 0.25 NON compare l'avviso; abbassando la velocità a 0.70 compare subito
    const niraPitchSlider = page.getByTestId('voice-pitch-nira');
    await niraPitchSlider.fill('0.25');
    await expect(page.getByTestId('voice-pitch-value-nira')).toHaveText('0.25');
    await expect(page.getByTestId('voice-low-warning-nira')).toBeHidden();
    await page.getByTestId('voice-rate-nira').fill('0.70');
    await expect(page.getByTestId('voice-low-warning-nira')).toContainText(
      'Velocità troppo lenta: la voce può risultare distorta su alcuni dispositivi.'
    );
    await page.getByTestId('listen-character-voice-nira').click();

    const previewLog = await page.evaluate(
      () => (window as unknown as { __VOICE_PREVIEW_LOG__: Array<{ pitch: number; rate: number }> }).__VOICE_PREVIEW_LOG__
    );
    expect(previewLog.length).toBe(3);
    expect(previewLog[2].pitch).toBeCloseTo(0.25, 2);
    expect(previewLog[2].rate).toBeCloseTo(0.70, 2);

    // Combinazione duplicata (Nira = Timo: 1.30, 1.14): mostra avviso e non salva
    await page.getByTestId('voice-pitch-nira').fill('1.30');
    await page.getByTestId('voice-rate-nira').fill('1.14');
    await expect(page.getByTestId('voices-duplicate-warning')).toBeVisible();
    await page.getByTestId('voices-save-btn').click();
    await expect(page.getByTestId('voices-dirty-status')).toHaveText('Modifiche non salvate');

    // Chiudendo senza salvare compare l'avviso "Ci sono modifiche non salvate. Vuoi salvarle?"
    await page.getByTestId('voices-close-btn').click();
    const unsavedDialog = page.getByTestId('voices-unsaved-dialog');
    await expect(unsavedDialog).toBeVisible();
    await expect(unsavedDialog).toContainText('Ci sono modifiche non salvate. Vuoi salvarle?');
    // Premendo Annulla si chiude senza salvare
    await page.getByTestId('voices-unsaved-discard-btn').click();
    await expect(modal).toBeHidden();

    // Riaprendo, Nira è tornata al valore predefinito salvato (1.26, 0.90)
    await page.getByTestId('open-voices-btn').click();
    await expect(page.getByTestId('voice-pitch-value-nira')).toHaveText('1.26');
    await expect(page.getByTestId('voice-rate-value-nira')).toHaveText('0.90');

    // Modifica Eldrin (voce), Nira (tono) e Timo (velocità), poi Salva
    await page.getByTestId('voice-select-eldrin').selectOption('it-isabella-online');
    await page.getByTestId('voice-pitch-nira').fill('1.05');
    await page.getByTestId('voice-rate-timo').fill('0.95');
    await page.getByTestId('voices-save-btn').click();
    await expect(page.getByTestId('voices-dirty-status')).toHaveText('Salvate');

    // Dopo ricaricamento i valori salvati restano
    await page.reload();
    await page.getByTestId('enter-terrarkana-btn').click();
    await page.getByTestId('open-voices-btn').click();
    await expect(page.getByTestId('voice-select-eldrin')).toHaveValue('it-isabella-online');
    await expect(page.getByTestId('voice-pitch-value-nira')).toHaveText('1.05');
    await expect(page.getByTestId('voice-rate-value-timo')).toHaveText('0.95');

    // Ripristina singolo per Timo riporta solo Timo ai nuovi valori predefiniti (1.30, 1.14)
    await page.getByTestId('reset-character-voice-timo').click();
    await expect(page.getByTestId('voice-pitch-value-timo')).toHaveText('1.30');
    await expect(page.getByTestId('voice-rate-value-timo')).toHaveText('1.14');
    await expect(page.getByTestId('voice-pitch-value-nira')).toHaveText('1.05');

    // Ripristina tutti chiede conferma e riporta tutti ai nuovi valori predefiniti
    await page.getByTestId('voices-reset-all-btn').click();
    await expect(page.getByTestId('voices-reset-all-dialog')).toBeVisible();
    await page.getByTestId('voices-reset-all-confirm-btn').click();
    await expect(page.getByTestId('voice-pitch-value-nira')).toHaveText('1.26');
    await expect(page.getByTestId('voice-rate-value-nira')).toHaveText('0.90');
    await expect(page.getByTestId('voice-pitch-value-viandante_grigio')).toHaveText('0.62');
    await expect(page.getByTestId('voice-rate-value-viandante_grigio')).toHaveText('0.78');
    await expect(page.getByTestId('voice-pitch-value-eldrin')).toHaveText('0.20');
    await page.getByTestId('voices-save-btn').click();

    await assertNoBannedStrings(page);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Schermata Voci senza voci italiane: mostra solo avviso e disabilita i pulsanti', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        value: {
          getVoices: () => [
            { name: 'Google US English', lang: 'en-US', voiceURI: 'en-us', localService: false, default: true },
          ],
          cancel: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          speak: () => {},
        },
      });
    });

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');
    await page.getByTestId('enter-terrarkana-btn').click();
    await page.getByTestId('open-voices-btn').click();

    await expect(page.getByTestId('voices-none-notice')).toBeVisible();
    await expect(page.getByTestId('character-voices-list')).toBeHidden();
    await expect(page.getByTestId('voices-save-btn')).toBeDisabled();
    await expect(page.getByTestId('voices-reset-all-btn')).toBeDisabled();
    await assertNoBannedStrings(page);
  });

  test('Correzioni 2-3-4 – Molo del Sanctuarium sull’acqua, giochi 3D senza riquadri HTML, barra minima e cambio visivo oggetto risolto', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const waitSettled = async () => {
      await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute(
        'data-transitioning',
        'false',
        { timeout: 6000 }
      );
      await page.waitForTimeout(180);
    };

    const getHelper = () =>
      page.evaluate(() => {
        const h = (
          window as unknown as {
            __TERRARKANA_SCENE_HELPER__?: {
              getProjectedTargets: () => Array<{
                id: string;
                kind: 'object' | 'exit';
                name: string;
                clientX: number;
                clientY: number;
              }>;
              hasSanctuariumPierWater: () => boolean;
              getInWorldSurfaceActive: () => boolean;
              getInWorldControls: () => Array<{
                id: string;
                kind: string;
                label: string;
                clientX: number;
                clientY: number;
              }>;
              isObjectSolvedVisual: (id: string) => boolean;
            };
          }
        ).__TERRARKANA_SCENE_HELPER__;
        return {
          targets: h?.getProjectedTargets() ?? [],
          hasWater: h?.hasSanctuariumPierWater() ?? false,
          surfaceActive: h?.getInWorldSurfaceActive() ?? false,
          controls: h?.getInWorldControls() ?? [],
          meridianaSolved: h?.isObjectSolvedVisual('meridiana_ottone') ?? false,
        };
      });

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');
    await page.getByTestId('enter-terrarkana-btn').click();
    await page.getByRole('button', { name: /Entra in Numeralia/i }).click();
    await expect(page.getByRole('heading', { name: 'Sanctuarium Numerorum' })).toBeVisible();
    await waitSettled();

    // 1. Vai al Molo del Sanctuarium e verifica acqua reale + pontile + barca + Nereo
    let snap = await getHelper();
    const toMolo = snap.targets.find((t) => t.id === 'uscita_molo_sanctuarium');
    expect(toMolo).toBeTruthy();
    await page.mouse.click(toMolo!.clientX, toMolo!.clientY);
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Molo del Sanctuarium');
    await waitSettled();

    snap = await getHelper();
    expect(snap.hasWater).toBe(true);
    expect(snap.targets.some((t) => t.id === 'nereo_molo_sanctuarium')).toBe(true);
    expect(snap.targets.some((t) => t.id === 'pelagio_molo_sanctuarium')).toBe(true);
    expect(snap.targets.some((t) => t.id === 'portale_chora_barca')).toBe(true);
    await page.screenshot({ path: 'test-results/molo_sanctuarium.png' });

    // Torna al Cortile dell'Ingresso -> acqua del molo sostituita dal cortile asciutto
    const backCortile = snap.targets.find((t) => t.id === 'uscita_molo_torna_cortile');
    expect(backCortile).toBeTruthy();
    await page.mouse.click(backCortile!.clientX, backCortile!.clientY);
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText("Cortile dell'Ingresso");
    await waitSettled();
    snap = await getHelper();
    expect(snap.hasWater).toBe(false);

    // 2. Clicca Stele della Trama -> gioco disegnato in 3D sull'oggetto, ZERO riquadro HTML
    const stele = snap.targets.find((t) => t.id === 'stele_trama');
    expect(stele).toBeTruthy();
    await page.mouse.click(stele!.clientX, stele!.clientY);
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute('data-focused-object', 'stele_trama');
    await waitSettled();

    await expect(page.getByTestId('keypad-modal')).toHaveCount(0);
    await expect(page.getByTestId('chora-sanctuary-surface')).toHaveCount(0);
    await expect(page.getByTestId('in-game-menu-btn')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Diario/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Inventario/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Sanctuarium Numerorum' })).toBeVisible();

    snap = await getHelper();
    expect(snap.surfaceActive).toBe(true);
    expect(snap.controls.some((c) => c.id === 'back')).toBe(true);
    expect(snap.controls.some((c) => c.id === 'hint_toggle')).toBe(true);
    expect(snap.controls.some((c) => c.id === 'slot_0')).toBe(true);
    expect(snap.controls.some((c) => c.id === 'submit')).toBe(true);
    await page.screenshot({ path: 'test-results/3d_stele_game.png' });

    // 3. Clicca pulsante 3D "← Esci" per tornare alla scena
    const back3D = snap.controls.find((c) => c.id === 'back')!;
    await page.mouse.click(back3D.clientX, back3D.clientY);
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute('data-focused-object', '');
    await waitSettled();
    snap = await getHelper();
    expect(snap.surfaceActive).toBe(false);

    // 4. Vai alla Terrazza della Meridiana, risolvi l'enigma (E5) coi tasti 3D sull'oggetto e verifica il cambio visivo
    const toAltare = snap.targets.find((t) => t.id === 'uscita_altare');
    expect(toAltare).toBeTruthy();
    await page.mouse.click(toAltare!.clientX, toAltare!.clientY);
    await expect(page.getByTestId('current-viewpoint-name')).toHaveText('Terrazza della Meridiana');
    await waitSettled();

    snap = await getHelper();
    const meridiana = snap.targets.find((t) => t.id === 'meridiana_ottone');
    expect(meridiana).toBeTruthy();
    await page.mouse.click(meridiana!.clientX, meridiana!.clientY);
    await expect(page.getByTestId('terrarkana-3d-scene')).toHaveAttribute('data-focused-object', 'meridiana_ottone');
    await waitSettled();

    await expect(page.getByTestId('keypad-modal')).toHaveCount(0);
    snap = await getHelper();
    const click3D = async (id: string) => {
      const s = await getHelper();
      const btn = s.controls.find((c) => c.id === id);
      expect(btn, `3D control ${id}`).toBeTruthy();
      await page.mouse.click(btn!.clientX, btn!.clientY);
      await page.waitForTimeout(160);
    };

    await click3D('key_E');
    await click3D('key_5');
    await click3D('submit');
    await page.waitForTimeout(250);
    await page.screenshot({ path: 'test-results/3d_meridiana_solved.png' });

    await click3D('back');
    await waitSettled();

    snap = await getHelper();
    expect(snap.meridianaSolved).toBe(true);
    await expect(page.getByRole('button', { name: /Inventario \(1\)/i })).toBeVisible();

    await assertNoBannedStrings(page);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});



