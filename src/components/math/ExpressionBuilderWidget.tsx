import React, { useState, useEffect } from 'react';
import { Check, Delete, RotateCcw } from 'lucide-react';
import { soundFx } from '../../core/sound.ts';

interface ExpressionBuilderWidgetProps {
  mode: 'BOX_COMPLETION' | 'EXPRESSION_BUILDER';
  interactionData: Record<string, unknown>;
  disabled?: boolean;
  onSubmitAnswer: (userAnswer: string) => void;
}

export const ExpressionBuilderWidget: React.FC<ExpressionBuilderWidgetProps> = ({
  mode,
  interactionData,
  disabled = false,
  onSubmitAnswer,
}) => {
  const [boxVal, setBoxVal] = useState('');
  const [builtTokens, setBuiltTokens] = useState<string[]>([]);

  useEffect(() => {
    setBoxVal('');
    setBuiltTokens([]);
  }, [interactionData]);

  if (mode === 'BOX_COMPLETION') {
    const segments = (interactionData.segments as Array<{ type: string; value?: string; placeholder?: string }>) || [];
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (boxVal.trim()) onSubmitAnswer(boxVal.trim());
        }}
        className="p-4 rounded-xl bg-slate-950/90 border border-purple-500/30 space-y-3"
      >
        <div className="text-xs font-semibold text-purple-300">Completa la casella mancante:</div>
        <div className="flex flex-wrap items-center justify-center gap-2 py-2 text-lg font-mono-math font-bold text-slate-100">
          {segments.map((seg, i) =>
            seg.type === 'blank' ? (
              <input
                key={i}
                type="text"
                inputMode="numeric"
                value={boxVal}
                disabled={disabled}
                onChange={(e) => setBoxVal(e.target.value)}
                placeholder={seg.placeholder || '?'}
                aria-label="Valore della casella mancante"
                className="w-20 h-11 text-center rounded-lg bg-slate-900 border-2 border-amber-400 text-amber-300 outline-none"
              />
            ) : (
              <span key={i}>{seg.value}</span>
            )
          )}
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={disabled || !boxVal.trim()}
            className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Verifica Casella</span>
          </button>
        </div>
      </form>
    );
  }

  const availableTokens = (interactionData.availableTokens as string[]) || [];

  return (
    <div className="p-4 rounded-xl bg-slate-950/90 border border-purple-500/30 space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-purple-300">Costruttore di Espressioni / Formule</span>
        <span className="text-slate-400">Seleziona i blocchi nell&apos;ordine corretto</span>
      </div>

      {/* Construction zone */}
      <div className="min-h-[48px] px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center gap-1.5 font-mono-math">
        {builtTokens.length === 0 ? (
          <span className="text-xs text-slate-500">Clicca i tasselli qui sotto per comporre...</span>
        ) : (
          builtTokens.map((tok, i) => (
            <span
              key={i}
              className="px-2.5 py-1 rounded-md bg-purple-500/20 border border-purple-400/50 text-amber-200 font-bold text-sm"
            >
              {tok}
            </span>
          ))
        )}
      </div>

      {/* Token pool */}
      <div className="flex flex-wrap gap-1.5">
        {availableTokens.map((tok, i) => (
          <button
            key={`${tok}-${i}`}
            type="button"
            disabled={disabled}
            onClick={() => {
              soundFx.playClick();
              setBuiltTokens((prev) => [...prev, tok]);
            }}
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-mono-math font-bold text-slate-100 cursor-pointer min-w-[42px]"
          >
            {tok}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={disabled || builtTokens.length === 0}
            onClick={() => {
              soundFx.playClick();
              setBuiltTokens((prev) => prev.slice(0, -1));
            }}
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 flex items-center gap-1 cursor-pointer"
          >
            <Delete className="w-3.5 h-3.5" />
            <span>Indietro</span>
          </button>
          <button
            type="button"
            disabled={disabled || builtTokens.length === 0}
            onClick={() => setBuiltTokens([])}
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Svuota</span>
          </button>
        </div>

        <button
          type="button"
          disabled={disabled || builtTokens.length === 0}
          onClick={() => onSubmitAnswer(builtTokens.join(' '))}
          className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>Verifica Espressione</span>
        </button>
      </div>
    </div>
  );
};
