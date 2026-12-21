import {
  AdventureId,
  ObjectStateId,
  PlaceData,
  SceneExitData,
  SceneObjectData,
  ViewpointData,
} from '../types.ts';
import { PLACE_SHEETS } from './places/index.ts';

export function formatExitDestinationLabel(
  exit: Pick<SceneExitData, 'label' | 'style'>
): string {
  return exit.label
    .trim()
    .replace(/^(?:uscita\s*:\s*|(?:sentiero|arco|porta|scalinata|molo)\s+verso\s+|verso\s+)/i, '')
    .trim();
}

// Tutti i luoghi sono generati dalle rispettive schede dedicate in src/terrarkana/data/places/
export const PLACES: PlaceData[] = PLACE_SHEETS;

export function getPlaceById(placeId: string): PlaceData | undefined {
  return PLACES.find((p) => p.id === placeId);
}

export function getPlacesByAdventure(adventureId: AdventureId): PlaceData[] {
  return PLACES.filter((p) => p.adventureId === adventureId);
}

export function getStartingPlaceForAdventure(adventureId: AdventureId): PlaceData {
  return PLACES.find((p) => p.adventureId === adventureId) ?? PLACES[0];
}

export function getViewpoint(place: PlaceData, viewpointId: string): ViewpointData {
  return place.viewpoints.find((vp) => vp.id === viewpointId) ?? place.viewpoints[0];
}

export function getObjectState(
  obj: SceneObjectData,
  objectStates: Record<string, ObjectStateId>
): ObjectStateId {
  return objectStates[obj.id] ?? obj.initialState ?? 'default';
}

export function getObjectDescription(
  obj: SceneObjectData,
  state: ObjectStateId
): string {
  return obj.stateDescriptions?.[state] ?? obj.description;
}

export function getObjectStateLabel(obj: SceneObjectData, state: ObjectStateId): string | null {
  if (obj.portable) return 'Raccoglibile';
  switch (state) {
    case 'closed':
      return 'Chiuso';
    case 'open':
      return 'Aperto';
    case 'inactive':
      return 'Spento';
    case 'active':
      return 'Attivo';
    default:
      return null;
  }
}
