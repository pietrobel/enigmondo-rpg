import React from 'react';
import { Compass, Lock, Map as MapIcon, MapPin, Navigation, X } from 'lucide-react';
import { getAdventureById } from '../data/adventures.ts';
import { getPlacesByAdventure } from '../data/places.ts';
import { AdventureId } from '../types.ts';

interface MapModalProps {
  adventureId: AdventureId;
  currentPlaceId: string;
  visitedPlaces: string[];
  onTravelToPlace: (placeId: string, initialViewpointId: string) => void;
  onClose: () => void;
}

export const MapModal: React.FC<MapModalProps> = ({
  adventureId,
  currentPlaceId,
  visitedPlaces,
  onTravelToPlace,
  onClose,
}) => {
  const adventure = getAdventureById(adventureId);
  const places = getPlacesByAdventure(adventureId);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="map-modal-title"
      data-testid="adventure-map-modal"
      className="absolute inset-0 z-50 bg-slate-950/92 flex items-center justify-center p-[3cqw]"
    >
      <div className="w-[82cqw] max-h-[84cqh] rounded-[2cqh] bg-slate-900 border-2 border-amber-400/70 p-[2.4cqw] shadow-2xl flex flex-col gap-[2.0cqh]">
        <header className="flex items-center justify-between gap-[1.5cqw] border-b border-slate-800 pb-[1.4cqh]">
          <div className="flex items-center gap-[1.0cqw]">
            <MapIcon className="w-[3.4cqh] h-[3.4cqh] text-amber-300 shrink-0" aria-hidden="true" />
            <div>
              <h2
                id="map-modal-title"
                className="font-display text-[3.6cqh] font-bold text-slate-50 leading-tight"
              >
                Mappa di {adventure.name}
              </h2>
              <p className="text-[2.05cqh] text-slate-300">
                Clicca un luogo già visitato per spostarti subito con la bussola di Sommaterra.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi mappa"
            className="min-h-[6.5cqh] px-[1.4cqw] rounded-[1.1cqh] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-[2.1cqh] font-semibold flex items-center gap-[0.5cqw] cursor-pointer"
          >
            <X className="w-[2.2cqh] h-[2.2cqh]" aria-hidden="true" />
            <span>Chiudi</span>
          </button>
        </header>

        <div className="rounded-[1.6cqh] bg-slate-950/90 border border-slate-800 p-[2.0cqw] space-y-[1.8cqh] overflow-y-auto">
          <div className="flex items-center gap-[0.7cqw] text-[2.0cqh] text-amber-300 font-semibold">
            <Compass className="w-[2.2cqh] h-[2.2cqh]" aria-hidden="true" />
            <span>Nodi della Trama collegati in {adventure.name}</span>
          </div>

          <div className={`grid gap-[1.5cqw] ${places.length >= 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
            {places.map((pl) => {
              const isVisited = visitedPlaces.includes(pl.id);
              const isCurrent = pl.id === currentPlaceId;

              return (
                <div
                  key={pl.id}
                  data-testid={`map-place-${pl.id}`}
                  className={`rounded-[1.4cqh] border-2 p-[1.8cqw] flex flex-col justify-between gap-[1.4cqh] ${
                    isCurrent
                      ? 'bg-slate-800/90 border-amber-400'
                      : isVisited
                      ? 'bg-slate-900 border-sky-400/60'
                      : 'bg-slate-950/60 border-slate-800 opacity-75'
                  }`}
                >
                  <div className="space-y-[0.7cqh]">
                    <div className="flex items-center justify-between gap-[0.8cqw]">
                      <div className="flex items-center gap-[0.6cqw]">
                        <MapPin
                          className="w-[2.4cqh] h-[2.4cqh] shrink-0"
                          style={{ color: isVisited ? adventure.accentHex : '#64748b' }}
                          aria-hidden="true"
                        />
                        <h3 className="font-display text-[2.7cqh] font-bold text-slate-50 leading-tight">
                          {pl.name}
                        </h3>
                      </div>

                      {isCurrent && (
                        <span className="px-[0.9cqw] py-[0.3cqh] rounded-[0.8cqh] bg-amber-500 text-slate-950 text-[1.75cqh] font-bold">
                          Sei qui
                        </span>
                      )}
                    </div>

                    <p className="text-[2.0cqh] text-slate-300 leading-snug">{pl.subtitle}</p>
                  </div>

                  {isCurrent ? (
                    <div className="min-h-[6.5cqh] px-[1.2cqw] rounded-[1.0cqh] bg-slate-900 border border-slate-700 text-slate-300 text-[2.0cqh] font-semibold flex items-center justify-center">
                      Posizione attuale
                    </div>
                  ) : isVisited ? (
                    <button
                      type="button"
                      onClick={() => onTravelToPlace(pl.id, pl.initialViewpointId)}
                      className="w-full min-h-[6.5cqh] px-[1.4cqw] rounded-[1.0cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[2.15cqh] flex items-center justify-center gap-[0.6cqw] cursor-pointer shadow-md"
                    >
                      <Navigation className="w-[2.1cqh] h-[2.1cqh]" aria-hidden="true" />
                      <span>Vai a {pl.name}</span>
                    </button>
                  ) : (
                    <div className="min-h-[6.5cqh] px-[1.2cqw] rounded-[1.0cqh] bg-slate-950 border border-slate-800 text-slate-500 text-[1.9cqh] font-semibold flex items-center justify-center gap-[0.5cqw]">
                      <Lock className="w-[2.0cqh] h-[2.0cqh]" aria-hidden="true" />
                      <span>Raggiungilo prima a piedi</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
