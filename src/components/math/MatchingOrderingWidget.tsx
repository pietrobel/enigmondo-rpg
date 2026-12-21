import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Check, Link2, RotateCcw } from 'lucide-react';
import { soundFx } from '../../core/sound.ts';

interface MatchingOrderingWidgetProps {
  mode: 'MATCHING_PAIRS' | 'ORDERING';
  interactionData: Record<string, unknown>;
  disabled?: boolean;
  onSubmitAnswer: (userAnswer: string) => void;
}

export const MatchingOrderingWidget: React.FC<MatchingOrderingWidgetProps> = ({
  mode,
  interactionData,
  disabled = false,
  onSubmitAnswer,
}) => {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedMap, setMatchedMap] = useState<Record<string, string>>({});
  const [orderItems, setOrderItems] = useState<Array<{ id: string; label: string }>>([]);

  useEffect(() => {
    setSelectedLeft(null);
    setMatchedMap({});
    if (mode === 'ORDERING') {
      const init = (interactionData.initialItems as Array<{ id: string; label: string }>) || [];
      setOrderItems(init);
    }
  }, [mode, interactionData]);

  if (mode === 'ORDERING') {
    const moveItem = (idx: number, delta: -1 | 1) => {
      if (disabled) return;
      const targetIdx = idx + delta;
      if (targetIdx < 0 || targetIdx >= orderItems.length) return;
      soundFx.playClick();
      setOrderItems((prev) => {
        const next = [...prev];
        const tmp = next[idx];
        next[idx] = next[targetIdx];
        next[targetIdx] = tmp;
        return next;
      });
    };

    const assembledStr = orderItems.map((i) => i.label).join(' < ');

    return (
      <div className="p-4 rounded-xl bg-slate-950/90 border border-sky-500/30 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-sky-300">Ordinamento Crescente (sinistra = minore)</span>
          <span className="text-slate-400">Usa le frecce per spostare i blocchi</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {orderItems.map((item, idx) => (
            <div
              key={item.id}
              className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 flex flex-col items-center gap-2"
            >
              <span className="text-[10px] font-mono-math text-slate-500">Pos. {idx + 1}</span>
              <span className="text-sm font-mono-math font-bold text-amber-300">{item.label}</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={disabled || idx === 0}
                  onClick={() => moveItem(idx, -1)}
                  aria-label={`Sposta ${item.label} a sinistra`}
                  className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-200 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={disabled || idx === orderItems.length - 1}
                  onClick={() => moveItem(idx, 1)}
                  aria-label={`Sposta ${item.label} a destra`}
                  className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-200 cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            disabled={disabled || orderItems.length === 0}
            onClick={() => onSubmitAnswer(assembledStr)}
            className="px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Conferma Ordine</span>
          </button>
        </div>
      </div>
    );
  }

  // MATCHING_PAIRS
  const pairs =
    (interactionData.pairs as Array<{ leftId: string; leftLabel: string; rightId: string; rightLabel: string }>) ||
    [];
  const rightColumn = (interactionData.rightColumn as Array<{ id: string; label: string }>) || [];
  const allMatched = pairs.length > 0 && pairs.every((p) => Boolean(matchedMap[p.leftId]));

  const handleRightPick = (rightId: string) => {
    if (disabled || !selectedLeft) return;
    soundFx.playClick();
    setMatchedMap((prev) => {
      const cleaned = { ...prev };
      for (const k of Object.keys(cleaned)) {
        if (cleaned[k] === rightId) delete cleaned[k];
      }
      cleaned[selectedLeft] = rightId;
      return cleaned;
    });
    setSelectedLeft(null);
  };

  const buildSubmittedString = () => {
    return pairs
      .map((p) => {
        const chosenRight = rightColumn.find((r) => r.id === matchedMap[p.leftId]);
        return `${p.leftLabel} = ${chosenRight?.label || '?'}`;
      })
      .join(' | ');
  };

  return (
    <div className="p-4 rounded-xl bg-slate-950/90 border border-amber-500/30 space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-amber-300">Associazione di Coppie Equivalenti</span>
        <span className="text-slate-400">1. Scegli a sinistra · 2. Abbina a destra</span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          {pairs.map((p) => {
            const linkedRightId = matchedMap[p.leftId];
            const linkedRight = rightColumn.find((r) => r.id === linkedRightId);
            const isSel = selectedLeft === p.leftId;
            return (
              <button
                key={p.leftId}
                type="button"
                disabled={disabled}
                onClick={() => {
                  soundFx.playClick();
                  setSelectedLeft(isSel ? null : p.leftId);
                }}
                className={`w-full px-3 py-2 rounded-lg border text-xs font-mono-math font-bold text-left flex items-center justify-between gap-2 cursor-pointer transition-all ${
                  isSel
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : linkedRight
                    ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
                    : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500'
                }`}
              >
                <span className="truncate">{p.leftLabel}</span>
                {linkedRight && (
                  <span className="text-[10px] text-emerald-300 flex items-center gap-0.5 shrink-0">
                    <Link2 className="w-3 h-3" />
                    {linkedRight.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="space-y-1.5">
          {rightColumn.map((r) => {
            const isUsed = Object.values(matchedMap).includes(r.id);
            return (
              <button
                key={r.id}
                type="button"
                disabled={disabled || !selectedLeft}
                onClick={() => handleRightPick(r.id)}
                className={`w-full px-3 py-2 rounded-lg border text-xs font-mono-math font-bold text-center cursor-pointer transition-all ${
                  selectedLeft
                    ? 'bg-sky-950/60 border-sky-400/70 text-sky-100 hover:bg-sky-900'
                    : isUsed
                    ? 'bg-emerald-950/30 border-emerald-600/40 text-emerald-300'
                    : 'bg-slate-900 border-slate-700 text-slate-300'
                }`}
              >
                {r.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            setSelectedLeft(null);
            setMatchedMap({});
          }}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Ricomincia</span>
        </button>

        <button
          type="button"
          disabled={disabled || !allMatched}
          onClick={() => onSubmitAnswer(buildSubmittedString())}
          className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>Verifica Associazioni</span>
        </button>
      </div>
    </div>
  );
};
