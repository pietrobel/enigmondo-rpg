import React from 'react';
import { ArrowRight, BookOpen, Coins, Compass, KeyRound, MapPin, Navigation, Trash2, X } from 'lucide-react';
import { ADVENTURES, CHORA_ADVENTURE } from '../data/adventures.ts';
import { CHORA_GAME_LIST, getChoraGameProgressSummary } from '../data/chora.ts';
import { formatExitDestinationLabel, getPlacesByAdventure } from '../data/places.ts';
import { getProtagonistDef } from '../data/protagonists.ts';
import { getPlaceExerciseProgress } from '../data/curriculumRegistry.ts';
import { getTramaProgress } from '../data/trama.ts';
import { SceneExitData, TerrarkanaSaveData } from '../types.ts';
import { ExitStyleIcon } from './ExitStyleIcon.tsx';

interface DiaryModalProps {
  saveData: TerrarkanaSaveData;
  currentPlaceName: string;
  currentViewpointName: string;
  currentExits: SceneExitData[];
  onFocusExit: (exit: SceneExitData) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

function formatVisitDate(iso?: string): string {
  if (!iso) return 'Non ancora visitato';
  try {
    return new Date(iso).toLocaleString('it-IT', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Visitato';
  }
}

export const DiaryModal: React.FC<DiaryModalProps> = ({
  saveData,
  currentPlaceName,
  currentViewpointName,
  currentExits,
  onFocusExit,
  onResetProgress,
  onClose,
}) => {
  const trama = getTramaProgress(saveData.inventoryItems, saveData.storyFlags);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="diary-title"
      data-testid="diary-modal"
      className="absolute inset-0 z-50 bg-slate-950/92 flex items-center justify-center p-[3cqw]"
    >
      <div className="w-[78cqw] max-h-[88cqh] rounded-[2cqh] bg-slate-900 border border-slate-700 p-[2.4cqw] shadow-2xl flex flex-col gap-[1.8cqh]">
        <header className="flex items-center justify-between gap-[1.5cqw] border-b border-slate-800 pb-[1.4cqh]">
          <div className="flex items-center gap-[0.9cqw]">
            <BookOpen className="w-[3.2cqh] h-[3.2cqh] text-amber-300 shrink-0" aria-hidden="true" />
            <div>
              <h2 id="diary-title" className="font-display text-[3.6cqh] font-bold text-slate-50 leading-tight">
                Diario di Sommaterra
              </h2>
              <p className="text-[2.0cqh] text-slate-300 flex flex-wrap items-center gap-x-[0.8cqw]">
                <span>Alla guida: <strong className="text-amber-300">{getProtagonistDef(saveData.activeProtagonist).name}</strong></span>
                <span>· Luoghi: {saveData.visitedPlaces.length}</span>
                <span>· Indizi: {saveData.unlockedClues.length}</span>
                <span>· Nodi della Trama: {trama.collectedCount}/{trama.totalCount}</span>
                <span className="inline-flex items-center gap-[0.3cqw] text-amber-200 font-semibold">
                  <Coins className="w-[1.9cqh] h-[1.9cqh] text-amber-300" aria-hidden="true" />
                  <span>{saveData.coins} monete</span>
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi diario"
            className="min-h-[6.5cqh] px-[1.4cqw] rounded-[1.1cqh] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-[2.1cqh] font-semibold flex items-center gap-[0.5cqw] cursor-pointer"
          >
            <X className="w-[2.2cqh] h-[2.2cqh]" aria-hidden="true" />
            <span>Chiudi</span>
          </button>
        </header>

        <div className="overflow-y-auto pr-[0.6cqw] space-y-[1.8cqh]">
          <section
            data-testid="diary-exits-section"
            className="rounded-[1.4cqh] bg-slate-950/90 border border-amber-400/50 p-[1.5cqw] space-y-[1.0cqh]"
          >
            <div className="flex items-center justify-between gap-[1cqw] border-b border-slate-800 pb-[0.8cqh]">
              <div className="flex items-center gap-[0.6cqw] text-[2.3cqh] font-bold text-amber-300">
                <Navigation className="w-[2.2cqh] h-[2.2cqh]" aria-hidden="true" />
                <span>Uscite da qui</span>
              </div>
              <span className="text-[1.85cqh] text-slate-300">
                {currentPlaceName} · {currentViewpointName}
              </span>
            </div>

            {currentExits.length === 0 ? (
              <p className="text-[1.95cqh] text-slate-400">
                Nessun passaggio diretto visibile da questo punto di vista.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-[0.85cqw]">
                {currentExits.map((exit) => {
                  const destName = formatExitDestinationLabel(exit);
                  return (
                    <button
                      key={exit.id}
                      type="button"
                      data-testid={`diary-exit-btn-${exit.id}`}
                      onClick={() => onFocusExit(exit)}
                      className="min-h-[6.2cqh] px-[1.2cqw] py-[0.8cqh] rounded-[1.0cqh] bg-slate-900 hover:bg-slate-800 border border-amber-400/45 hover:border-amber-300 text-slate-100 font-semibold text-[2.1cqh] flex items-center justify-between gap-[0.8cqw] cursor-pointer transition-colors text-left"
                    >
                      <span className="flex items-center gap-[0.65cqw] min-w-0">
                        <ExitStyleIcon
                          style={exit.style}
                          className="w-[2.1cqh] h-[2.1cqh] text-amber-300 shrink-0"
                        />
                        <span className="truncate">{destName}</span>
                      </span>
                      <span className="flex items-center gap-[0.35cqw] text-[1.75cqh] text-sky-300 shrink-0">
                        <span>Sposta camera</span>
                        <ArrowRight className="w-[1.8cqh] h-[1.8cqh]" aria-hidden="true" />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <div className="grid grid-cols-3 gap-[1.5cqw]">
            {ADVENTURES.map((adv) => {
              const places = getPlacesByAdventure(adv.id);
              return (
                <section
                  key={adv.id}
                  className="rounded-[1.4cqh] bg-slate-950/85 border border-slate-800 p-[1.5cqw] flex flex-col gap-[1.2cqh]"
                >
                  <div className="flex items-center gap-[0.7cqw] border-b border-slate-800 pb-[0.9cqh]">
                    <span
                      className="w-[1.8cqh] h-[1.8cqh] rounded-full shrink-0"
                      style={{ backgroundColor: adv.accentHex }}
                      aria-hidden="true"
                    />
                    <h3 className="font-display text-[2.6cqh] font-bold text-slate-100">
                      {adv.name}
                    </h3>
                  </div>

                  <ul className="space-y-[1cqh]">
                    {places.map((pl) => {
                      const visited = saveData.visitedPlaces.includes(pl.id);
                      const hasPlaceDraft = Object.entries(saveData.exerciseDrafts).some(
                        ([k, v]) => k.startsWith(`${pl.id}::`) && v.length > 0
                      );
                      const exProg = getPlaceExerciseProgress(
                        pl.id,
                        pl.adventureId,
                        saveData.exerciseProgressByPlace[pl.id],
                        hasPlaceDraft
                      );
                      return (
                        <li
                          key={pl.id}
                          data-testid={`diary-place-card-${pl.id}`}
                          className={`rounded-[1cqh] border px-[1.1cqw] py-[1cqh] ${
                            visited
                              ? 'bg-slate-900 border-amber-400/50 text-slate-100'
                              : 'bg-slate-900/40 border-slate-800 text-slate-400'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-[0.5cqw] text-[2.0cqh] font-semibold">
                            <span className="flex items-center gap-[0.5cqw] min-w-0">
                              <MapPin
                                className={`w-[2cqh] h-[2cqh] shrink-0 ${
                                  visited ? 'text-amber-300' : 'text-slate-600'
                                }`}
                                aria-hidden="true"
                              />
                              <span className="truncate">{pl.name}</span>
                            </span>
                            {exProg.totalCount > 0 && (
                              <span
                                className={`text-[1.45cqh] font-bold shrink-0 ${
                                  exProg.status === 'completato'
                                    ? 'text-emerald-300'
                                    : exProg.status === 'in_corso'
                                    ? 'text-sky-300'
                                    : 'text-slate-400'
                                }`}
                              >
                                {exProg.statusLabel} · {exProg.percent}%
                              </span>
                            )}
                          </div>
                          {exProg.totalCount > 0 && (
                            <div className="text-[1.55cqh] text-slate-300 mt-[0.35cqh]">
                              Prove: {exProg.solvedCount}/{exProg.totalCount} · Nucleo {exProg.nucleoSolved}/{exProg.nucleoTotal} · Appr. {exProg.approfondimentiSolved}/{exProg.approfondimentiTotal}
                            </div>
                          )}
                          <div className="text-[1.65cqh] text-slate-400 mt-[0.3cqh]">
                            {visited
                              ? `Ultima visita: ${formatVisitDate(saveData.lastVisitedAt[pl.id])}`
                              : 'Non ancora raggiunto'}
                            {exProg.completed70 ? ' · Soglia 70% completata' : ''}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
          </div>

          <section className="rounded-[1.4cqh] bg-slate-950/85 border border-teal-700/60 p-[1.5cqw] space-y-[1cqh]">
            <div className="flex items-center justify-between gap-[1cqw] border-b border-slate-800 pb-[0.8cqh]">
              <div className="flex items-center gap-[0.6cqw] text-[2.3cqh] font-bold text-teal-300">
                <Compass className="w-[2.2cqh] h-[2.2cqh]" aria-hidden="true" />
                <span>{CHORA_ADVENTURE.name}</span>
              </div>
              <span className="text-[1.9cqh] text-slate-300">
                Santuari superati: {CHORA_GAME_LIST.filter((g) => saveData.solvedPuzzleIds.includes(g.puzzleId)).length}/{CHORA_GAME_LIST.length}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-[0.8cqw]">
              {CHORA_GAME_LIST.map((g) => {
                const solved = saveData.solvedPuzzleIds.includes(g.puzzleId);
                const summary = getChoraGameProgressSummary(
                  g.id,
                  saveData.choraProgress[g.id],
                  solved
                );
                return (
                  <div
                    key={g.id}
                    data-testid={`diary-chora-card-${g.id}`}
                    className={`rounded-[0.9cqh] border px-[0.9cqw] py-[0.7cqh] text-[1.75cqh] space-y-[0.25cqh] ${
                      summary.status === 'completato' || solved
                        ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-100'
                        : summary.status === 'in_corso'
                        ? 'bg-sky-950/50 border-sky-500/50 text-sky-100'
                        : 'bg-slate-900/50 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-[0.4cqw] font-semibold">
                      <span className="truncate">{g.title}</span>
                      <span className="text-[1.45cqh] font-bold shrink-0">
                        {summary.statusLabel}
                      </span>
                    </div>
                    <div className="text-[1.48cqh] opacity-90">
                      {summary.completedStages}/{summary.totalStages} ({summary.percent}%) · Livelli {summary.completedLevels}/{summary.totalLevels}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section
            data-testid="diary-story-fragments-section"
            className="rounded-[1.4cqh] bg-slate-950/85 border border-sky-700/60 p-[1.5cqw] space-y-[1cqh]"
          >
            <div className="flex items-center justify-between gap-[1cqw]">
              <div className="flex items-center gap-[0.7cqw] text-[2.3cqh] font-bold text-sky-300">
                <BookOpen className="w-[2.2cqh] h-[2.2cqh]" aria-hidden="true" />
                <span>Frammenti di Storia (Approfondimenti)</span>
              </div>
              <span className="text-[1.85cqh] text-slate-300">
                {saveData.storyFragments.length} sbloccati
              </span>
            </div>
            {saveData.storyFragments.length === 0 ? (
              <p className="text-[1.95cqh] text-slate-400">
                Completa gli approfondimenti nei vari luoghi per raccogliere qui i frammenti di storia e i relativi oggetti.
              </p>
            ) : (
              <ul className="space-y-[0.7cqh]">
                {saveData.storyFragments.map((frag, idx) => (
                  <li
                    key={idx}
                    data-testid={`diary-story-fragment-${idx}`}
                    className="rounded-[1cqh] bg-slate-900 border border-sky-700/50 px-[1.2cqw] py-[0.9cqh] text-[1.95cqh] text-sky-100"
                  >
                    {frag}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-[1.4cqh] bg-slate-950/85 border border-slate-800 p-[1.5cqw] space-y-[1cqh]">
            <div className="flex items-center gap-[0.7cqw] text-[2.3cqh] font-bold text-amber-300">
              <KeyRound className="w-[2.2cqh] h-[2.2cqh]" aria-hidden="true" />
              <span>Indizi e Battute Chiave</span>
            </div>
            {saveData.unlockedClues.length === 0 ? (
              <p className="text-[2.0cqh] text-slate-400">
                Parla con i personaggi nei diversi luoghi per annotare qui le informazioni decisive.
              </p>
            ) : (
              <ul className="space-y-[0.7cqh]">
                {saveData.unlockedClues.map((clue, idx) => (
                  <li
                    key={idx}
                    className="rounded-[1cqh] bg-slate-900 border border-slate-800 px-[1.2cqw] py-[0.9cqh] text-[2.05cqh] text-slate-200"
                  >
                    {clue}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <footer className="flex items-center justify-between border-t border-slate-800 pt-[1.3cqh]">
          <span className="text-[1.9cqh] text-slate-400">
            I progressi sono salvati automaticamente in questo browser.
          </span>
          <button
            type="button"
            onClick={onResetProgress}
            className="min-h-[6.5cqh] px-[1.3cqw] rounded-[1.1cqh] bg-rose-950/80 hover:bg-rose-900 border border-rose-700/70 text-rose-100 text-[2.0cqh] font-semibold flex items-center gap-[0.6cqw] cursor-pointer"
          >
            <Trash2 className="w-[2.0cqh] h-[2.0cqh]" aria-hidden="true" />
            <span>Azzera diario</span>
          </button>
        </footer>
      </div>
    </div>
  );
};
