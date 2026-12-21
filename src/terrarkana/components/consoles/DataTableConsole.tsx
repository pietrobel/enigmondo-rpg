import React from 'react';
import { CheckCircle2, Minus, Plus, RotateCcw } from 'lucide-react';
import { ObjectConsoleConfig } from '../../types.ts';

interface DataTableConsoleProps {
  value: string;
  config?: ObjectConsoleConfig;
  errorMsg: string | null;
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
  onClearError: () => void;
}

const DEFAULT_HEADERS = ['Centinaia', 'Decine', 'Unità'];

function parseDigitsIntoColumns(raw: string, colCount: number): number[] {
  const clean = raw.replace(/\D/g, '').slice(-colCount).padStart(colCount, '0');
  return clean.split('').map((ch) => {
    const n = Number(ch);
    return Number.isInteger(n) && n >= 0 && n <= 9 ? n : 0;
  });
}

function columnsToNormalizedString(cols: number[]): string {
  const joined = cols.join('').replace(/^0+(?=\d)/, '');
  return joined;
}

export const DataTableConsole: React.FC<DataTableConsoleProps> = ({
  value,
  config,
  errorMsg,
  onChange,
  onSubmit,
  onClearError,
}) => {
  const headers = config?.tableHeaders ?? DEFAULT_HEADERS;
  const isAbacus = config?.tableMode !== 'columns';
  const colValues = parseDigitsIntoColumns(value, headers.length);

  const setColDigit = (idx: number, nextDigit: number) => {
    onClearError();
    const clamped = Math.min(9, Math.max(0, nextDigit));
    const next = [...colValues];
    next[idx] = clamped;
    onChange(columnsToNormalizedString(next));
  };

  const displayVal = value ? columnsToNormalizedString(colValues) : '0';

  return (
    <div
      data-testid="console-data-table"
      className="rounded-[1.1cqh] bg-[#162028]/95 border-2 border-emerald-400/65 px-[1.05cqw] py-[0.8cqh] space-y-[0.65cqh]"
    >
      <div className="flex flex-wrap items-center justify-between gap-[0.6cqw]">
        <div className="text-[1.45cqh] font-bold uppercase tracking-wider text-emerald-200">
          {isAbacus ? 'Abaco a colonne · Aggiungi o togli grani' : 'Tabella numerica · Compila le colonne'}
        </div>
        <div
          data-testid="keypad-display"
          className="px-[0.85cqw] py-[0.22cqh] rounded-[0.65cqh] bg-slate-950 border border-emerald-400/60 font-mono text-[2.05cqh] font-bold text-amber-200"
        >
          {value ? displayVal : 'Compila'}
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

      {/* Colonne dell'abaco / tabella */}
      <div
        className="grid gap-[0.55cqw] rounded-[0.9cqh] bg-slate-950/90 border border-emerald-700/60 p-[0.65cqh]"
        style={{ gridTemplateColumns: `repeat(${headers.length}, minmax(0, 1fr))` }}
      >
        {headers.map((label, colIdx) => {
          const digit = colValues[colIdx];
          return (
            <div
              key={label}
              className="flex flex-col items-center gap-[0.35cqh] rounded-[0.7cqh] bg-slate-900/90 border border-slate-700 p-[0.45cqh]"
            >
              <div className="text-[1.32cqh] font-bold uppercase tracking-wide text-emerald-300 text-center">
                {label}
              </div>

              {isAbacus && (
                <div className="relative w-full h-[9.5cqh] flex flex-col-reverse items-center justify-start gap-[0.2cqh] pb-[0.25cqh]">
                  <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[3px] bg-stone-500/75 rounded-full" />
                  {Array.from({ length: digit }, (_, beadIdx) => (
                    <div
                      key={beadIdx}
                      className="relative z-10 w-[72%] max-w-[44px] h-[0.78cqh] rounded-full bg-amber-400 border border-amber-100 shadow-sm"
                    />
                  ))}
                </div>
              )}

              <div className="flex items-center gap-[0.28cqw] w-full justify-center">
                <button
                  type="button"
                  data-testid={`table-minus-${colIdx}`}
                  aria-label={`Diminuisci ${label}`}
                  onClick={() => setColDigit(colIdx, digit - 1)}
                  className="min-h-[3.2cqh] min-w-[3.2cqh] rounded-[0.5cqh] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-[1.45cqh] h-[1.45cqh]" aria-hidden="true" />
                </button>
                <span
                  data-testid={`table-value-${colIdx}`}
                  className="min-w-[2.4cqw] text-center font-mono text-[2.0cqh] font-bold text-amber-200"
                >
                  {digit}
                </span>
                <button
                  type="button"
                  data-testid={`table-plus-${colIdx}`}
                  aria-label={`Aumenta ${label}`}
                  onClick={() => setColDigit(colIdx, digit + 1)}
                  className="min-h-[3.2cqh] min-w-[3.2cqh] rounded-[0.5cqh] bg-emerald-900/80 hover:bg-emerald-800 border border-emerald-500/60 text-emerald-100 flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-[1.45cqh] h-[1.45cqh]" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-[0.6cqw]">
        <button
          type="button"
          onClick={() => {
            onClearError();
            onChange('');
          }}
          className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold text-[1.6cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer"
        >
          <RotateCcw className="w-[1.6cqh] h-[1.6cqh]" aria-hidden="true" />
          <span>Azzera colonne</span>
        </button>

        <button
          type="button"
          onClick={onSubmit}
          data-testid="keypad-submit-btn"
          className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[1.72cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer shadow-md"
        >
          <CheckCircle2 className="w-[1.72cqh] h-[1.72cqh]" aria-hidden="true" />
          <span>Conferma tabella</span>
        </button>
      </div>
    </div>
  );
};
