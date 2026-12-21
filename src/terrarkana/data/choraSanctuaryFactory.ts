import {
  AmbientPropKind,
  ChoraGameId,
  EnvironmentTheme,
  ExitStyle,
  MeshVariant,
  PlaceLayoutKind,
  PlaceSheet,
  PlaceVisualPalette,
} from '../types.ts';
import { CHORA_GAMES } from './chora.ts';

export interface ChoraSanctuaryConfig {
  index: number;
  id: string;
  slug: string;
  gameId: ChoraGameId;
  name: string;
  subtitle: string;
  landmarkName: string;
  environmentTheme: EnvironmentTheme;
  layoutKind: PlaceLayoutKind;
  returnPlaceId: string;
  returnPlaceLabel: string;
  returnViewpointId: string;
  returnExitStyle: ExitStyle;
  gameObjectName: string;
  gameObjectDescription: string;
  gameMeshVariant: MeshVariant;
  sagratoDescription: string;
  altareDescription: string;
  sagratoRelicName: string;
  sagratoRelicDesc: string;
  sagratoRelicVariant: MeshVariant;
  palette: PlaceVisualPalette;
  propKinds: AmbientPropKind[];
  bannerColors: [number, number, number];
  particleColor: number;
}

export function createChoraSanctuarySheet(cfg: ChoraSanctuaryConfig): PlaceSheet {
  const game = CHORA_GAMES[cfg.gameId];
  const i = cfg.index;
  const shiftX = ((i % 5) - 2) * 0.28;
  const shiftZ = (Math.floor(i / 5) - 1) * 0.24;
  const landmarkX = Number((shiftX * 1.15).toFixed(2));
  const landmarkZ = Number((-4.65 - (i % 3) * 0.22).toFixed(2));

  return {
    id: cfg.id,
    placeId: cfg.id,
    adventureId: 'chora',
    name: cfg.name,
    subtitle: cfg.subtitle,
    buildingKind: 'Tempio antico del santuario della Chora',
    buildingMatchSummary: `Il santuario mostra un tempio con portico a colonne, gradinata di pietra e oggetto cerimoniale integrato per ${game.title}.`,
    environmentTheme: cfg.environmentTheme,
    layoutKind: cfg.layoutKind,
    landmarkName: cfg.landmarkName,
    landmarkPosition: [landmarkX, 0, landmarkZ],
    landmarkAnchor: [landmarkX, 2.3, landmarkZ],
    landmarkRotationY: Number((((i % 3) - 1) * 0.14).toFixed(2)),
    palette: cfg.palette,
    propRadiusMin: 5.5,
    propRadiusMax: 8.6,
    propKinds: cfg.propKinds,
    bannerColors: cfg.bannerColors,
    particleColor: cfg.particleColor,
    initialViewpointId: `vp_sagrato_${cfg.slug}`,
    partnerPosition: [
      Number((1.05 + i * 0.05).toFixed(2)),
      0,
      Number((2.35 - (i % 4) * 0.08).toFixed(2)),
    ],
    viewpoints: [
      {
        id: `vp_sagrato_${cfg.slug}`,
        name: `Sagrato del ${cfg.name}`,
        description: cfg.sagratoDescription,
        cameraPosition: [
          Number((-0.9 + i * 0.15).toFixed(2)),
          3.6,
          Number((10.55 - (i % 3) * 0.14).toFixed(2)),
        ],
        cameraLookAt: [
          Number((shiftX * 0.35).toFixed(2)),
          1.5,
          -0.9,
        ],
        maxTrees: 10,
        objects: [
          {
            id: `stele_sagrato_${cfg.slug}`,
            name: cfg.sagratoRelicName,
            description: cfg.sagratoRelicDesc,
            kind: 'object',
            meshVariant: cfg.sagratoRelicVariant,
            position: [
              Number((-1.55 - (i % 3) * 0.12).toFixed(2)),
              0,
              Number((1.85 + (i % 2) * 0.12).toFixed(2)),
            ],
            rotationY: 0.25,
            scale: 1,
          },
        ],
        exits: [
          {
            id: `ritorno_${cfg.slug}_isola`,
            label: cfg.returnPlaceLabel,
            description: `Ritorna verso ${cfg.returnPlaceLabel} sul sentiero dell’isola.`,
            targetPlaceId: cfg.returnPlaceId,
            targetViewpointId: cfg.returnViewpointId,
            style: cfg.returnExitStyle,
            position: [
              Number((-5.6 + (i % 3) * 0.08).toFixed(2)),
              0,
              Number((0.45 - (i % 2) * 0.12).toFixed(2)),
            ],
            rotationY: 0.78,
          },
          {
            id: `uscita_altare_${cfg.slug}`,
            label: `Altare del ${cfg.name}`,
            description: `Sali i gradini del tempio verso la prova di ${game.title}.`,
            targetViewpointId: `vp_altare_${cfg.slug}`,
            style: 'steps',
            position: [
              Number((5.5 - (i % 3) * 0.08).toFixed(2)),
              0,
              Number((0.25 + shiftZ * 0.3).toFixed(2)),
            ],
            rotationY: -0.78,
          },
        ],
      },
      {
        id: `vp_altare_${cfg.slug}`,
        name: `Altare del ${cfg.name}`,
        description: cfg.altareDescription,
        cameraPosition: [
          Number((3.15 - i * 0.12).toFixed(2)),
          3.65,
          Number((9.75 + (i % 3) * 0.14).toFixed(2)),
        ],
        cameraLookAt: [
          Number((shiftX * 0.3).toFixed(2)),
          1.45,
          -1.15,
        ],
        maxTrees: 10,
        objects: [
          {
            id: `gioco_${cfg.slug}`,
            name: cfg.gameObjectName,
            description: cfg.gameObjectDescription,
            kind: 'object',
            meshVariant: cfg.gameMeshVariant,
            position: [
              Number((0.15 + shiftX * 0.25).toFixed(2)),
              0,
              Number((1.45 - (i % 2) * 0.15).toFixed(2)),
            ],
            rotationY: Number((-0.15 + (i % 3) * 0.1).toFixed(2)),
            scale: 1,
            choraGameId: cfg.gameId,
            choraSurfaceKind: game.surfaceKind,
            choraSurfaceLabel: game.surfaceLabel,
            consoleType: game.consoleType,
            puzzleActionLabel: `Apri ${cfg.gameObjectName}`,
          },
        ],
        exits: [
          {
            id: `ritorno_sagrato_${cfg.slug}`,
            label: `Sagrato del ${cfg.name}`,
            description: `Scendi la scalinata verso il sagrato esterno del tempio.`,
            targetViewpointId: `vp_sagrato_${cfg.slug}`,
            style: 'steps',
            position: [
              Number((-5.25 + (i % 3) * 0.12).toFixed(2)),
              0,
              Number((0.45 - (i % 2) * 0.12).toFixed(2)),
            ],
            rotationY: 0.78,
          },
        ],
      },
    ],
  };
}
