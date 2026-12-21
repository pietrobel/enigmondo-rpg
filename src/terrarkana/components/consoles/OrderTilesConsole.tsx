import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { ObjectConsoleConfig } from '../../types.ts';

interface OrderTilesConsoleProps {
  value: string;
  config?: ObjectConsoleConfig;
  errorMsg: string | null;
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
  onClearError: () => void;
}

const DEFAULT_DIGIT_TILES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '/'];

export const OrderTilesConsole: React.FC<OrderTilesConsoleProps> = ({
  value,
  config,
  errorMsg,
  onChange,
  onSubmit,
  onClearError,
}) => {
  const isSortMode = config?.orderMode === 'sort_pick_median' && Array.isArray(config?.tilePool) && config!.tilePool!.length > 0;
  const pool = useMemo(() => config?.tilePool ?? DEFAULT_DIGIT_TILES, [config?.tilePool]);

  const [slots, setSlots] = useState<string[]>(() => {
    if (isSortMode) return [];
    return value ? value.split('').slice(0, 6) : [];
  });
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const commitSort = (nextSlots: string[], nextPickedIdx: number | null) => {
    onClearError();
    setSlots(nextSlots);
    setSelectedIndex(nextPickedIdx);
    if (nextPickedIdx !== null && nextSlots[nextPickedIdx] !== undefined) {
      onChange(nextSlots[nextPickedIdx]);
    } else if (nextSlots.length === pool.length) {
      const sorted = [...nextSlots].map(Number).every((n) => Number.isFinite(n))
        ? nextSlots.every((t, i, arr) => i === 0 || Number(arr[i - 1]) <= Number(t))
        : true;
      if (sorted) {
        const mid = Math.floor(nextSlots.length / 2);
        setSelectedIndex(mid);
        onChange(nextSlots[mid]);
      } else {
        onChange('');
      }
    } else {
      onChange('');
    }
  };

  const commitDigits = (nextSlots: string[]) => {
    onClearError();
    setSlots(nextSlots);
    onChange(nextSlots.join(''));
  };

  const swapSlots = (idxA: number, idxB: number) => {
    if (idxB < 0 || idxB >= slots.length) return;
    const next = [...slots];
    const tmp = next[idxA];
    next[idxA] = next[idxB];
    next[idxB] = tmp;
    if (isSortMode) {
      commitSort(next, null);
    } else {
      commitDigits(next);
    }
  };

  if (isSortMode) {
    const remaining = pool.filter((item, idx) => {
      const countInPoolUpTo = pool.slice(0, idx + 1).filter((v) => v === item).length;
      const countUsed = slots.filter((v) => v === item).length;
      return countInPoolUpTo > countUsed;
    });
    const isFull = slots.length === pool.length;
    const isSortedAsc =
      isFull &&
      slots.every((t, i, arr) => i === 0 || Number(arr[i - 1]) <= Number(t));

    return (
      <div
        data-testid="console-order-tiles"
        className="rounded-[1.1cqh] bg-stone-900/95 border-2 border-teal-500/70 px-[1.05cqw] py-[0.8cqh] space-y-[0.65cqh]"
      >
        <div className="flex flex-wrap items-center justify-between gap-[0.6cqw]">
          <div className="text-[1.45cqh] font-bold uppercase tracking-wider text-teal-200">
            Tessere da ordinare · Metti in ordine crescente
          </div>
          <div
            data-testid="keypad-display"
            className="px-[0.85cqw] py-[0.22cqh] rounded-[0.65cqh] bg-stone-950 border border-teal-400/60 font-mono text-[2.05cqh] font-bold text-amber-200"
          >
            {value || 'Ordina'}
          </div>
        </div>

        {errorMsg && (
          <div
            data-testid="keypad-feedback"
            role="status"
            className="rounded-[0.75cqh] bg-rose-950/90 border border-rose-500/75 px-[0.85cqw] py-[0.4cqh] text-[1.55cqh] text-rose-100 font-medium"
          >
            {errorMsg}
          </div>
        )}

        {/* Lastra ordinata */}
        <div className="rounded-[0.85cqh] bg-stone-950/90 border border-teal-700/70 p-[0.6cqh] space-y-[0.35cqh]">
          <div className="text-[1.35cqh] text-stone-300 font-semibold">
            Sequenza sulla lastra {isSortedAsc ? '· Ordine crescente corretto! Clicca la tessera centrale.' : ''}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-[0.5cqw] min-h-[5.4cqh]">
            {slots.length === 0 ? (
              <span className="text-[1.45cqh] text-stone-500">
                Clicca le tessere qui sotto dalla più piccola alla più grande
              </span>
            ) : (
              slots.map((tok, idx) => {
                const isPicked = selectedIndex === idx;
                return (
                  <div key={`${tok}-${idx}`} className="flex items-center gap-[0.18cqw]">
                    <button
                      type="button"
                      aria-label={`Sposta ${tok} a sinistra`}
                      onClick={() => swapSlots(idx, idx - 1)}
                      disabled={idx === 0}
                      className="p-[0.2cqh] rounded bg-stone-800 text-stone-300 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowLeft className="w-[1.35cqh] h-[1.35cqh]" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      data-testid={`order-slot-${idx}`}
                      onClick={() => {
                        if (isFull) {
                          commitSort(slots, idx);
                        } else {
                          const next = slots.filter((_, i) => i !== idx);
                          commitSort(next, null);
                        }
                      }}
                      className={`min-h-[4.3cqh] min-w-[4.5cqw] px-[0.7cqw] rounded-[0.65cqh] border-2 font-mono text-[1.95cqh] font-bold cursor-pointer ${
                        isPicked
                          ? 'bg-amber-400 border-amber-100 text-slate-950 shadow-md'
                          : 'bg-[#e7dec6] border-teal-400 text-slate-950'
                      }`}
                    >
                      {tok}
                    </button>
                    <button
                      type="button"
                      aria-label={`Sposta ${tok} a destra`}
                      onClick={() => swapSlots(idx, idx + 1)}
                      disabled={idx === slots.length - 1}
                      className="p-[0.2cqh] rounded bg-stone-800 text-stone-300 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowRight className="w-[1.35cqh] h-[1.35cqh]" aria-hidden="true" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Tessere disponibili */}
        {remaining.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-[0.5cqw]">
            {remaining.map((tok, idx) => (
              <button
                key={`pool-${tok}-${idx}`}
                type="button"
                data-testid={`order-pool-${tok}`}
                onClick={() => commitSort([...slots, tok], null)}
                className="min-h-[4.1cqh] min-w-[4.8cqw] px-[0.7cqw] rounded-[0.65cqh] bg-stone-800 hover:bg-stone-700 border border-amber-400/60 text-amber-100 font-mono text-[1.85cqh] font-bold cursor-pointer shadow-sm"
              >
                {tok}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-[0.6cqw]">
          <button
            type="button"
            onClick={() => commitSort([], null)}
            className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-100 font-semibold text-[1.6cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer"
          >
            <RotateCcw className="w-[1.6cqh] h-[1.6cqh]" aria-hidden="true" />
            <span>Rimescola tessere</span>
          </button>

          <button
            type="button"
            onClick={onSubmit}
            data-testid="keypad-submit-btn"
            className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[1.72cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer shadow-md"
          >
            <CheckCircle2 className="w-[1.72cqh] h-[1.72cqh]" aria-hidden="true" />
            <span>Conferma ordine</span>
          </button>
        </div>
      </div>
    );
  }

  // Modalità composizione e riordino tessere sulla lastra
  return (
    <div
      data-testid="console-order-tiles"
      className="rounded-[1.1cqh] bg-stone-900/95 border-2 border-teal-500/70 px-[1.05cqw] py-[0.8cqh] space-y-[0.65cqh]"
    >
      <div className="flex flex-wrap items-center justify-between gap-[0.6cqw]">
        <div className="text-[1.45cqh] font-bold uppercase tracking-wider text-teal-200">
          Lastra a tessere mobili · Componi e riordina
        </div>
        <div
          data-testid="keypad-display"
          className="px-[0.85cqw] py-[0.22cqh] rounded-[0.65cqh] bg-stone-950 border border-teal-400/60 font-mono text-[2.05cqh] font-bold text-amber-200"
        >
          {slots.join('') || 'Vuota'}
        </div>
      </div>

      {errorMsg && (
        <div
          data-testid="keypad-feedback"
          role="status"
          className="rounded-[0.75cqh] bg-rose-950/90 border border-rose-500/75 px-[0.85cqw] py-[0.4cqh] text-[1.55cqh] text-rose-100 font-medium"
        >
          {errorMsg}
        </div>
      )}

      {/* Tessere disposte sulla lastra (con frecce per riordinare) */}
      <div className="flex flex-wrap items-center justify-center gap-[0.45cqw] min-h-[5.4cqh] rounded-[0.85cqh] bg-stone-950/90 border border-teal-700/70 p-[0.55cqh]">
        {slots.length === 0 ? (
          <span className="text-[1.45cqh] text-stone-500">
            Seleziona le tessere di pietra e ordinale sulla lastra
          </span>
        ) : (
          slots.map((tok, idx) => (
            <div key={`d-${idx}`} className="flex items-center gap-[0.15cqw]">
              <button
                type="button"
                aria-label={`Sposta a sinistra tessera ${idx + 1}`}
                onClick={() => swapSlots(idx, idx - 1)}
                disabled={idx === 0}
                className="p-[0.18cqh] rounded bg-stone-800 text-stone-300 disabled:opacity-30 cursor-pointer"
              >
                <ArrowLeft className="w-[1.3cqh] h-[1.3cqh]" aria-hidden="true" />
              </button>
              <button
                type="button"
                data-testid={`order-placed-${idx}`}
                title="Clicca per togliere"
                onClick={() => commitDigits(slots.filter((_, i) => i !== idx))}
                className="min-h-[4.1cqh] min-w-[3.8cqw] rounded-[0.6cqh] bg-[#e7dec6] border-2 border-teal-400 text-slate-950 font-mono text-[1.95cqh] font-bold cursor-pointer"
              >
                {tok}
              </button>
              <button
                type="button"
                aria-label={`Sposta a destra tessera ${idx + 1}`}
                onClick={() => swapSlots(idx, idx + 1)}
                disabled={idx === slots.length - 1}
                className="p-[0.18cqh] rounded bg-stone-800 text-stone-300 disabled:opacity-30 cursor-pointer"
              >
                <ArrowRight className="w-[1.3cqh] h-[1.3cqh]" aria-hidden="true" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Vassoio tessere */}
      <div className="grid grid-cols-6 gap-[0.38cqw]">
        {pool.map((tile) => (
          <button
            key={tile}
            type="button"
            data-testid={`order-tile-${tile}`}
            onClick={() => {
              if (slots.length < 6) {
                commitDigits([...slots, tile]);
              }
            }}
            className="min-h-[3.7cqh] rounded-[0.65cqh] bg-stone-800 hover:bg-stone-700 border border-teal-400/55 text-amber-100 font-mono text-[1.85cqh] font-bold cursor-pointer"
          >
            {tile}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-[0.6cqw]">
        <button
          type="button"
          onClick={() => commitDigits([])}
          className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-100 font-semibold text-[1.6cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer"
        >
          <RotateCcw className="w-[1.6cqh] h-[1.6cqh]" aria-hidden="true" />
          <span>Pulisci lastra</span>
        </button>

        <button
          type="button"
          onClick={onSubmit}
          data-testid="keypad-submit-btn"
          className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[1.72cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer shadow-md"
        >
          <CheckCircle2 className="w-[1.72cqh] h-[1.72cqh]" aria-hidden="true" />
          <span>Conferma tessere</span>
        </button>
      </div>
    </div>
  );
};
