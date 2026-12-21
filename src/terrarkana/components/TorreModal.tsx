import React from 'react';
import { CheckCircle2, Flame, Lock, Sparkles, X } from 'lucide-react';
import { PROTAGONISTS } from '../data/protagonists.ts';
import { TRAMA_NODES, TramaProgress } from '../data/trama.ts';

interface TorreModalProps {
  tramaProgress: TramaProgress;
  onIgniteTower: () => void;
  onReplayFinale?: () => void;
  onClose: () => void;
}

export const TorreModal: React.FC<TorreModalProps> = ({
  tramaProgress,
  onIgniteTower,
  onReplayFinale,
  onClose,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="torre-modal-title"
      data-testid="torre-primo-legame-modal"
      className="absolute inset-0 z-50 bg-slate-950/92 flex items-center justify-center p-[3cqw]"
    >
      <div className="w-[82cqw] max-h-[86cqh] rounded-[2cqh] bg-slate-900 border-2 border-amber-400/75 p-[2.4cqw] shadow-2xl flex flex-col gap-[1.8cqh]">
        <header className="flex items-center justify-between gap-[1.5cqw] border-b border-slate-800 pb-[1.3cqh]">
          <div className="flex items-center gap-[0.9cqw]">
            <Flame className="w-[3.4cqh] h-[3.4cqh] text-amber-300 shrink-0" aria-hidden="true" />
            <div>
              <h2
                id="torre-modal-title"
                className="font-display text-[3.5cqh] font-bold text-slate-50 leading-tight"
              >
                La Torre del Primo Legame
              </h2>
              <p className="text-[2.0cqh] text-slate-300">
                Riunisci i tre Nodi e Frammenti della Trama conquistati tra Numeralia, Arithmos ed Enigmora.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi Torre del Primo Legame"
            className="min-h-[6.5cqh] px-[1.4cqw] rounded-[1.1cqh] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-[2.1cqh] font-semibold flex items-center gap-[0.5cqw] cursor-pointer"
          >
            <X className="w-[2.2cqh] h-[2.2cqh]" aria-hidden="true" />
            <span>Chiudi</span>
          </button>
        </header>

        {/* Protagonisti riuniti e stato dei 3 Nodi / Frammenti */}
        <div className="grid grid-cols-[0.72fr_1.28fr] gap-[2.0cqw] items-center">
          <div className="rounded-[1.6cqh] bg-slate-950/90 border border-slate-800 p-[1.5cqw] flex flex-col items-center gap-[1.2cqh]">
            <div className="flex items-end justify-center gap-[1.2cqw]">
              {[PROTAGONISTS.nira, PROTAGONISTS.aren].map((p) => (
                <div key={p.id} className="flex flex-col items-center gap-[0.5cqh]">
                  <div className="w-[10.5cqh] h-[12.5cqh] rounded-[1.2cqh] border border-slate-700 bg-radial from-slate-800 to-slate-950 overflow-hidden flex items-end justify-center pt-[0.4cqh]">
                    <img
                      src={`/${p.portraitPath}`}
                      alt={`Ritratto di ${p.name}`}
                      className="w-full h-full object-contain object-bottom"
                    />
                  </div>
                  <span className="font-display text-[2.2cqh] font-bold text-slate-100">
                    {p.name}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-center text-[1.9cqh] text-slate-300 leading-snug">
              {tramaProgress.isTowerRestored
                ? 'Le bussole di Nira e Aren brillano all’unisono sulla sommità della Torre!'
                : `Fili della Trama collegati finora: ${tramaProgress.collectedCount} su ${tramaProgress.totalCount}.`}
            </p>
          </div>

          <div className="space-y-[1.1cqh]">
            {TRAMA_NODES.map((node) => {
              const isCollected = tramaProgress.collectedNodeIds.includes(node.itemId);
              const hasFragment = tramaProgress.activeFragmentIds.includes(node.fragmentFlag);
              return (
                <div
                  key={node.itemId}
                  data-testid={`trama-node-${node.adventureId}`}
                  className={`rounded-[1.3cqh] border-2 px-[1.5cqw] py-[1.2cqh] flex items-center justify-between gap-[1cqw] ${
                    isCollected
                      ? 'bg-slate-800/90 border-amber-400/80'
                      : 'bg-slate-950/75 border-slate-800 opacity-85'
                  }`}
                >
                  <div className="flex items-center gap-[1cqw]">
                    <span
                      className="w-[2.4cqh] h-[2.4cqh] rounded-full border border-white/40 shrink-0"
                      style={{
                        backgroundColor: isCollected ? node.accentHex : '#334155',
                      }}
                      aria-hidden="true"
                    />
                    <div>
                      <div className="font-display text-[2.45cqh] font-bold text-slate-50 leading-tight">
                        {hasFragment
                          ? `Frammento & Nodo: ${node.adventureName}`
                          : `Nodo della Trama: ${node.adventureName}`}
                      </div>
                      <div className="text-[1.85cqh] text-slate-300">{node.locationHint}</div>
                    </div>
                  </div>

                  {isCollected ? (
                    <span className="inline-flex items-center gap-[0.4cqw] px-[1cqw] py-[0.4cqh] rounded-[0.8cqh] bg-emerald-950 border border-emerald-500/70 text-emerald-200 text-[1.85cqh] font-bold shrink-0">
                      <CheckCircle2 className="w-[2cqh] h-[2cqh]" aria-hidden="true" />
                      <span>{hasFragment ? 'Frammento Attivo' : 'Attivo'}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-[0.4cqw] px-[1cqw] py-[0.4cqh] rounded-[0.8cqh] bg-slate-900 border border-slate-700 text-slate-400 text-[1.85cqh] font-semibold shrink-0">
                      <Lock className="w-[1.9cqh] h-[1.9cqh]" aria-hidden="true" />
                      <span>Da conquistare</span>
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Esito o pulsante finale */}
        {tramaProgress.isTowerRestored ? (
          <div className="flex flex-col gap-[1.0cqh]">
            <div
              data-testid="tower-restored-badge"
              className="rounded-[1.4cqh] bg-emerald-950/90 border-2 border-emerald-400/75 px-[2cqw] py-[1.2cqh] flex items-center justify-center gap-[0.9cqw] text-emerald-100 text-[2.2cqh] font-bold"
            >
              <Sparkles className="w-[2.5cqh] h-[2.5cqh] text-amber-300 shrink-0" aria-hidden="true" />
              <span>
                La Torre del Primo Legame risplende! Tutti i collegamenti di Sommaterra sono stati ristabiliti!
              </span>
            </div>
            {onReplayFinale && (
              <button
                type="button"
                onClick={onReplayFinale}
                data-testid="replay-finale-btn"
                className="w-full min-h-[6.2cqh] px-[1.8cqw] rounded-[1.2cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[2.2cqh] flex items-center justify-center gap-[0.7cqw] cursor-pointer shadow-lg"
              >
                <Sparkles className="w-[2.3cqh] h-[2.3cqh]" aria-hidden="true" />
                <span>Rivedi Sequenza Finale</span>
              </button>
            )}
          </div>
        ) : tramaProgress.allCollected ? (
          <button
            type="button"
            onClick={onIgniteTower}
            data-testid="ignite-tower-btn"
            className="w-full min-h-[7.2cqh] px-[2cqw] rounded-[1.3cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[2.45cqh] flex items-center justify-center gap-[0.7cqw] cursor-pointer shadow-xl"
          >
            <Flame className="w-[2.6cqh] h-[2.6cqh]" aria-hidden="true" />
            <span>Riaccendi la Torre del Primo Legame e Avvia il Finale</span>
          </button>
        ) : (
          <div className="rounded-[1.3cqh] bg-slate-950/85 border border-slate-800 px-[1.8cqw] py-[1.2cqh] text-center text-[2.0cqh] text-slate-300">
            Completa il nucleo o conquista i 3 Nodi della Trama nelle tre avventure per sbloccare il finale della Torre del Primo Legame.
          </div>
        )}
      </div>
    </div>
  );
};
