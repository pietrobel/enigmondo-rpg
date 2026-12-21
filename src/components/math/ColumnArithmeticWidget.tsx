import React, { useState, useEffect } from 'react';
import { Check, Delete } from 'lucide-react';
import { soundFx } from '../../core/sound.ts';

interface ColumnArithmeticWidgetProps {
  operator: '+' | '-' | '×';
  topOperand: string;
  bottomOperand: string;
  expectedResult: string;
  hasDecimals?: boolean;
  disabled?: boolean;
  onSubmitAnswer: (userAnswer: string) => void;
}

export const ColumnArithmeticWidget: React.FC<ColumnArithmeticWidgetProps> = ({
  operator,
  topOperand,
  bottomOperand,
  expectedResult,
  disabled = false,
  onSubmitAnswer,
}) => {
  const maxLen = Math.max(topOperand.length, bottomOperand.length, expectedResult.length);
  const padChars = (str: string) => str.padStart(maxLen, ' ').split('');

  const topChars = padChars(topOperand);
  const bottomChars = padChars(bottomOperand);
  const expectedChars = padChars(expectedResult);

  // User fills result slots right-to-left (skipping decimal dot positions auto-filled)
  const [userDigits, setUserDigits] = useState<string[]>(() =>
    expectedChars.map((ch) => (ch === '.' || ch === ' ' ? ch : ''))
  );
  const [activeSlot, setActiveSlot] = useState<number>(() => expectedChars.length - 1);

  useEffect(() => {
    const initial = expectedChars.map((ch) => (ch === '.' || ch === ' ' ? ch : ''));
    setUserDigits(initial);
    // Start active cursor at rightmost editable digit
    let idx = expectedChars.length - 1;
    while (idx > 0 && (expectedChars[idx] === '.' || expectedChars[idx] === ' ')) idx--;
    setActiveSlot(idx);
  }, [topOperand, bottomOperand, expectedResult]);

  const setDigitAtSlot = (slotIdx: number, digit: string) => {
    if (disabled) return;
    if (expectedChars[slotIdx] === '.' || expectedChars[slotIdx] === ' ') return;
    soundFx.playClick();
    setUserDigits((prev) => {
      const next = [...prev];
      next[slotIdx] = digit;
      return next;
    });
    // Advance cursor left to previous editable digit for natural right-to-left column math
    let nextIdx = slotIdx - 1;
    while (nextIdx >= 0 && (expectedChars[nextIdx] === '.' || expectedChars[nextIdx] === ' ')) {
      nextIdx--;
    }
    if (nextIdx >= 0) {
      setActiveSlot(nextIdx);
    }
  };

  const handleBackspace = () => {
    if (disabled) return;
    soundFx.playClick();
    setUserDigits((prev) => {
      const next = [...prev];
      next[activeSlot] = '';
      return next;
    });
  };

  const assembled = userDigits.join('').trim();
  const isComplete = expectedChars.every((ch, idx) => ch === ' ' || ch === '.' || userDigits[idx].length === 1);

  return (
    <div className="p-4 rounded-xl bg-slate-950/90 border border-amber-500/30 space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span className="font-semibold text-amber-300">Operazione in Colonna (compila da destra)</span>
        <span>Clicca una casella o usa il tastierino</span>
      </div>

      {/* Column Grid */}
      <div className="flex justify-center">
        <div className="inline-flex flex-col items-end gap-1.5 px-5 py-3 rounded-xl bg-slate-900 border border-slate-800 font-mono-math">
          {/* Top operand */}
          <div className="flex items-center gap-1.5">
            <span className="w-7 text-center text-slate-600" aria-hidden="true" />
            {topChars.map((ch, idx) => (
              <span
                key={`t-${idx}`}
                className="w-9 h-9 flex items-center justify-center text-lg font-bold text-slate-100 rounded bg-slate-950/60"
              >
                {ch === '.' ? ',' : ch}
              </span>
            ))}
          </div>

          {/* Bottom operand + operator */}
          <div className="flex items-center gap-1.5">
            <span className="w-7 text-center text-xl font-black text-amber-400">{operator}</span>
            {bottomChars.map((ch, idx) => (
              <span
                key={`b-${idx}`}
                className="w-9 h-9 flex items-center justify-center text-lg font-bold text-slate-200 rounded bg-slate-950/60"
              >
                {ch === '.' ? ',' : ch}
              </span>
            ))}
          </div>

          <div className="w-full h-0.5 bg-amber-400/70 my-0.5 rounded" />

          {/* Result editable cells */}
          <div className="flex items-center gap-1.5">
            <span className="w-7 text-center text-base font-bold text-emerald-400">=</span>
            {expectedChars.map((ch, idx) => {
              if (ch === '.') {
                return (
                  <span
                    key={`r-${idx}`}
                    className="w-9 h-10 flex items-center justify-center text-xl font-black text-amber-300"
                  >
                    ,
                  </span>
                );
              }
              if (ch === ' ') {
                return <span key={`r-${idx}`} className="w-9 h-10" />;
              }
              const isSelected = activeSlot === idx;
              return (
                <button
                  key={`r-${idx}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => setActiveSlot(idx)}
                  aria-label={`Cifra risultato posizione ${expectedChars.length - idx}`}
                  className={`w-9 h-10 rounded-lg text-lg font-black transition-all cursor-pointer border-2 ${
                    isSelected
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : userDigits[idx]
                      ? 'bg-slate-800 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-950 border-slate-700 text-slate-400'
                  }`}
                >
                  {userDigits[idx] || '_'}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Compact Numeric Keypad */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button
            key={d}
            type="button"
            disabled={disabled}
            onClick={() => setDigitAtSlot(activeSlot, d)}
            className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-bold text-slate-100 cursor-pointer transition-colors"
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          disabled={disabled}
          onClick={handleBackspace}
          title="Cancella cifra selezionata"
          aria-label="Cancella cifra"
          className="px-3 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-rose-300 flex items-center gap-1 cursor-pointer"
        >
          <Delete className="w-4 h-4" />
        </button>
        <button
          type="button"
          disabled={disabled || !isComplete}
          onClick={() => onSubmitAnswer(assembled)}
          className="px-4 h-10 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>Verifica Risultato</span>
        </button>
      </div>
    </div>
  );
};
