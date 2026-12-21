import React, { useEffect } from 'react';
import { CheckCircle2, Delete, RotateCcw } from 'lucide-react';
import { KeypadMode } from '../../types.ts';

interface ParchmentKeypadConsoleProps {
  value: string;
  keypadMode: KeypadMode;
  errorMsg: string | null;
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
  onClearError: () => void;
}

const DIGIT_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

export const ParchmentKeypadConsole: React.FC<ParchmentKeypadConsoleProps> = ({
  value,
  keypadMode,
  errorMsg,
  onChange,
  onSubmit,
  onClearError,
}) => {
  const extraKeys =
    keypadMode === 'alphanumeric_grid'
      ? ['A', 'B', 'C', 'D', 'E', 'F']
      : keypadMode === 'coordinate'
      ? ['-', ';', '(', ')', ',']
      : ['-', ',', '/'];

  const appendChar = (char: string) => {
    onClearError();
    if (value.length < 18) {
      onChange(`${value}${char}`);
    }
  };

  const handleBackspace = () => {
    onClearError();
    onChange(value.slice(0, -1));
  };

  const handleClear = () => {
    onClearError();
    onChange('');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        onSubmit();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else {
        const upper = e.key.toUpperCase();
        if (/^[0-9]$/.test(upper)) {
          appendChar(upper);
        } else if (keypadMode === 'alphanumeric_grid' && /^[A-F]$/.test(upper)) {
          appendChar(upper);
        } else if (['-', ',', '/', ';', '(', ')'].includes(e.key)) {
          if (keypadMode === 'coordinate' || ['-', ',', '/'].includes(e.key)) {
            appendChar(e.key);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div
      data-testid="in-scene-keypad"
      className="mx-auto w-[36cqw] max-w-full rounded-[1.05cqh] bg-slate-950/95 border border-amber-400/75 px-[0.95cqw] py-[0.65cqh] shadow-xl flex flex-col gap-[0.45cqh]"
    >
      <div className="flex items-center gap-[0.6cqw]">
        <span className="text-[1.35cqh] uppercase tracking-wider font-bold text-amber-200 shrink-0">
          Risposta
        </span>
        <div
          data-testid="keypad-display"
          className="flex-1 min-h-[3.6cqh] rounded-[0.7cqh] bg-slate-900 border border-amber-400/70 px-[0.8cqw] flex items-center justify-end font-mono text-[2.05cqh] font-bold text-amber-200 tracking-wider"
        >
          {value || <span className="text-slate-500 text-[1.45cqh] font-sans">Scrivi qui...</span>}
        </div>
      </div>

      {errorMsg && (
        <div
          data-testid="keypad-feedback"
          role="status"
          className="rounded-[0.7cqh] bg-rose-950/90 border border-rose-500/70 px-[0.75cqw] py-[0.35cqh] text-[1.48cqh] text-rose-100 font-medium"
        >
          {errorMsg}
        </div>
      )}

      <div
        className={`grid gap-[0.35cqw] ${
          extraKeys.length === 6
            ? 'grid-cols-6'
            : extraKeys.length === 5
            ? 'grid-cols-5'
            : 'grid-cols-3'
        }`}
      >
        {extraKeys.map((keyLabel) => (
          <button
            key={keyLabel}
            type="button"
            onClick={() => appendChar(keyLabel)}
            className="min-h-[3.25cqh] rounded-[0.65cqh] bg-slate-800 hover:bg-slate-700 border border-sky-500/45 text-sky-200 font-bold text-[1.65cqh] cursor-pointer"
          >
            {keyLabel}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-[0.35cqw]">
        {DIGIT_KEYS.map((digit) => (
          <button
            key={digit}
            type="button"
            onClick={() => appendChar(digit)}
            className="min-h-[3.35cqh] rounded-[0.65cqh] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-50 font-bold text-[1.7cqh] cursor-pointer"
          >
            {digit}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-[0.45cqw]">
        <button
          type="button"
          onClick={handleBackspace}
          className="min-h-[3.45cqh] px-[0.6cqw] rounded-[0.7cqh] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold text-[1.5cqh] flex items-center justify-center gap-[0.25cqw] cursor-pointer"
        >
          <Delete className="w-[1.5cqh] h-[1.5cqh]" aria-hidden="true" />
          <span>Canc</span>
        </button>

        <button
          type="button"
          onClick={handleClear}
          className="min-h-[3.45cqh] px-[0.6cqw] rounded-[0.7cqh] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold text-[1.5cqh] flex items-center justify-center gap-[0.25cqw] cursor-pointer"
        >
          <RotateCcw className="w-[1.5cqh] h-[1.5cqh]" aria-hidden="true" />
          <span>Svuota</span>
        </button>

        <button
          type="button"
          onClick={onSubmit}
          data-testid="keypad-submit-btn"
          className="min-h-[3.45cqh] px-[0.6cqw] rounded-[0.7cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[1.58cqh] flex items-center justify-center gap-[0.25cqw] cursor-pointer shadow-md"
        >
          <CheckCircle2 className="w-[1.58cqh] h-[1.58cqh]" aria-hidden="true" />
          <span>Invia</span>
        </button>
      </div>
    </div>
  );
};
