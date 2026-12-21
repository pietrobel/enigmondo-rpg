import React, { useEffect, useRef } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';

interface AnalogDialConsoleProps {
  value: string;
  errorMsg: string | null;
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
  onClearError: () => void;
}

const ROLLER_DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
const ROLLER_COUNT = 4;

export function parseAnalogDialRollers(raw: string): number[] {
  const clean = raw.replace(/\D/g, '').slice(-ROLLER_COUNT).padStart(ROLLER_COUNT, '0');
  return clean.split('').map((ch) => {
    const num = Number(ch);
    return Number.isInteger(num) && num >= 0 && num <= 9 ? num : 0;
  });
}

export function normalizeAnalogDialValue(raw: string): string {
  const clean = raw.replace(/\D/g, '');
  if (!clean) return '';
  return clean.replace(/^0+(?=\d)/, '');
}

export const AnalogDialConsole: React.FC<AnalogDialConsoleProps> = ({
  value,
  errorMsg,
  onChange,
  onSubmit,
  onClearError,
}) => {
  const rollers = parseAnalogDialRollers(value);
  const dragStateRef = useRef<{ idx: number; lastY: number } | null>(null);

  const stepRoller = (rollerIdx: number, delta: number) => {
    onClearError();
    const next = [...rollers];
    next[rollerIdx] = (next[rollerIdx] + delta + 10) % 10;
    onChange(next.map(String).join(''));
  };

  const handleReset = () => {
    onClearError();
    onChange('');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        onSubmit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const displayNormalized = normalizeAnalogDialValue(value) || '0000';

  return (
    <div
      data-testid="console-analog-dial"
      className="rounded-[1.1cqh] bg-[#201811]/95 border border-amber-500/65 px-[1.1cqw] py-[0.8cqh] space-y-[0.65cqh]"
    >
      <div className="flex items-center justify-between gap-[0.8cqw]">
        <div className="text-[1.45cqh] font-bold uppercase tracking-wider text-amber-200">
          Quadrante a rulli · Trascina o clicca le cifre
        </div>
        <div
          data-testid="keypad-display"
          className="px-[0.85cqw] py-[0.25cqh] rounded-[0.65cqh] bg-slate-950 border border-amber-400/60 font-mono text-[2.05cqh] font-bold text-amber-200"
        >
          {value ? normalizeAnalogDialValue(value) : displayNormalized}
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

      <div className="grid grid-cols-4 gap-[0.75cqw] px-[1.4cqw]">
        {rollers.map((digit, idx) => {
          const prevDigit = ROLLER_DIGITS[(digit + 9) % 10];
          const currDigit = ROLLER_DIGITS[digit];
          const nextDigit = ROLLER_DIGITS[(digit + 1) % 10];
          return (
            <div
              key={`roller-${idx}`}
              className="flex flex-col items-center gap-[0.3cqh]"
            >
              <button
                type="button"
                data-testid={`dial-up-${idx}`}
                aria-label={`Aumenta rullo ${idx + 1}`}
                onClick={() => stepRoller(idx, 1)}
                className="w-full min-h-[3.2cqh] rounded-[0.6cqh] bg-amber-900/75 hover:bg-amber-800 border border-amber-400/55 text-amber-100 flex items-center justify-center cursor-pointer"
              >
                <ChevronUp className="w-[1.8cqh] h-[1.8cqh]" aria-hidden="true" />
              </button>

              <div
                role="spinbutton"
                aria-label={`Rullo cifre ${idx + 1}`}
                aria-valuemin={0}
                aria-valuemax={9}
                aria-valuenow={digit}
                data-testid={`dial-roller-${idx}`}
                onPointerDown={(e) => {
                  dragStateRef.current = { idx, lastY: e.clientY };
                  try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                  } catch {
                    // Pointer capture opzionale nei test sintetici
                  }
                }}
                onPointerMove={(e) => {
                  const st = dragStateRef.current;
                  if (!st || st.idx !== idx) return;
                  const delta = e.clientY - st.lastY;
                  if (delta <= -16) {
                    stepRoller(idx, 1);
                    st.lastY = e.clientY;
                  } else if (delta >= 16) {
                    stepRoller(idx, -1);
                    st.lastY = e.clientY;
                  }
                }}
                onPointerUp={() => {
                  dragStateRef.current = null;
                }}
                onPointerCancel={() => {
                  dragStateRef.current = null;
                }}
                onWheel={(e) => {
                  e.preventDefault();
                  stepRoller(idx, e.deltaY < 0 ? 1 : -1);
                }}
                className="w-full select-none touch-none rounded-[0.85cqh] bg-gradient-to-b from-stone-950 via-stone-800 to-stone-950 border-2 border-amber-400/75 py-[0.35cqh] flex flex-col items-center cursor-ns-resize shadow-inner"
              >
                <span className="font-mono text-[1.45cqh] text-stone-400 leading-none">
                  {prevDigit}
                </span>
                <span
                  data-testid={`dial-value-${idx}`}
                  className="font-mono text-[2.6cqh] font-bold text-amber-200 leading-tight my-[0.15cqh] px-[0.6cqw] rounded-[0.4cqh] bg-amber-500/15 border-y border-amber-400/45"
                >
                  {currDigit}
                </span>
                <span className="font-mono text-[1.45cqh] text-stone-400 leading-none">
                  {nextDigit}
                </span>
              </div>

              <button
                type="button"
                data-testid={`dial-down-${idx}`}
                aria-label={`Diminuisci rullo ${idx + 1}`}
                onClick={() => stepRoller(idx, -1)}
                className="w-full min-h-[3.2cqh] rounded-[0.6cqh] bg-amber-900/75 hover:bg-amber-800 border border-amber-400/55 text-amber-100 flex items-center justify-center cursor-pointer"
              >
                <ChevronDown className="w-[1.8cqh] h-[1.8cqh]" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-[0.6cqw]">
        <button
          type="button"
          onClick={handleReset}
          className="min-h-[4.0cqh] px-[0.8cqw] rounded-[0.8cqh] bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-100 font-semibold text-[1.62cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer"
        >
          <RotateCcw className="w-[1.65cqh] h-[1.65cqh]" aria-hidden="true" />
          <span>Azzera rulli</span>
        </button>

        <button
          type="button"
          onClick={onSubmit}
          data-testid="keypad-submit-btn"
          className="min-h-[4.0cqh] px-[0.8cqw] rounded-[0.8cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[1.75cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer shadow-md"
        >
          <CheckCircle2 className="w-[1.75cqh] h-[1.75cqh]" aria-hidden="true" />
          <span>Conferma quadrante</span>
        </button>
      </div>
    </div>
  );
};
