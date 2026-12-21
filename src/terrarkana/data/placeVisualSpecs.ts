import { PlaceVisualSpec } from '../types.ts';
import { PLACE_SHEETS, getPlaceSheet } from './places/index.ts';

// Tutte le specifiche visive provengono dalla scheda dedicata di ciascun luogo
export const PLACE_VISUAL_SPECS: Record<string, PlaceVisualSpec> = Object.fromEntries(
  PLACE_SHEETS.map((sheet) => [
    sheet.id,
    {
      placeId: sheet.placeId,
      layoutKind: sheet.layoutKind,
      landmarkName: sheet.landmarkName,
      landmarkPosition: sheet.landmarkPosition,
      landmarkAnchor: sheet.landmarkAnchor,
      landmarkRotationY: sheet.landmarkRotationY,
      palette: sheet.palette,
      propRadiusMin: sheet.propRadiusMin,
      propRadiusMax: sheet.propRadiusMax,
      propKinds: sheet.propKinds,
      bannerColors: sheet.bannerColors,
      particleColor: sheet.particleColor,
    },
  ])
);

export function getPlaceVisualSpec(placeId: string): PlaceVisualSpec {
  return PLACE_VISUAL_SPECS[placeId] ?? getPlaceSheet(placeId);
}
