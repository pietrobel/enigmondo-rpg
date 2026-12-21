import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';

interface CombinationLockConsoleProps {
  value: string;
  errorMsg: string | null;
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
  onClearError: () => void;
}

interface LockRingStop {
  token: string;
  symbol: string;
  label: string;
}

const LOCK_RING_STOPS: LockRingStop[] = [
  { token: '', symbol: '◇', label: '·' },
  { token: '0', symbol: '☉', label: '0' },
  { token: '1', symbol: '☽', label: '1' },
  { token: '2', symbol: '△', label: '2' },
  { token: '3', symbol: '❖', label: '3' },
  { token: '4', symbol: '★', label: '4' },
  { token: '5', symbol: '◈', label: '5' },
  { token: '6', symbol: '⊕', label: '6' },
  { token: '7', symbol: '⬢', label: '7' },
  { token: '8', symbol: '✴', label: '8' },
  { token: '9', symbol: '⟐', label: '9' },
  { token: '-', symbol: '⊖', label: '-' },
  { token: '/', symbol: '⊘', label: '/' },
];

const WHEEL_COUNT = 4;

function parseWheelIndices(raw: string): number[] {
  const clean = raw.replace(/\s+/g, '').slice(0, WHEEL_COUNT);
  const indices = Array.from({ length: WHEEL_COUNT }, () => 0);
  for (let i = 0; i < clean.length; i++) {
    const found = LOCK_RING_STOPS.findIndex((s) => s.token === clean[i]);
    indices[i] = found >= 0 ? found : 0;
  }
  return indices;
}

export const CombinationLockConsole: React.FC<CombinationLockConsoleProps> = ({
  value,
  errorMsg,
  onChange,
  onSubmit,
  onClearError,
}) => {
  const [wheelIndices, setWheelIndices] = useState<number[]>(() => parseWheelIndices(value));
  const dragStateRef = useRef<{ idx: number; lastY: number } | null>(null);

  useEffect(() => {
    const assembled = wheelIndices.map((idx) => LOCK_RING_STOPS[idx].token).join('');
    if (assembled !== value) {
      setWheelIndices(parseWheelIndices(value));
    }
  }, [value]);

  const stepWheel = (wheelIdx: number, delta: number) => {
    onClearError();
    const n = LOCK_RING_STOPS.length;
    const next = [...wheelIndices];
    next[wheelIdx] = (next[wheelIdx] + delta + n) % n;
    setWheelIndices(next);
    onChange(next.map((i) => LOCK_RING_STOPS[i].token).join(''));
  };

  const resetWheels = () => {
    onClearError();
    const blank = Array.from({ length: WHEEL_COUNT }, () => 0);
    setWheelIndices(blank);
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

  const activeTokens = wheelIndices.map((i) => LOCK_RING_STOPS[i].token).join('');

  return (
    <div
      data-testid="console-combination-lock"
      className="rounded-[1.1cqh] bg-[#141926]/96 border-2 border-amber-500/70 px-[1.05cqw] py-[0.8cqh] space-y-[0.65cqh]"
    >
      <div className="flex items-center justify-between gap-[0.8cqw]">
        <div className="text-[1.45cqh] font-bold uppercase tracking-wider text-violet-200">
          Ruote della serratura · Simboli e cifre
        </div>
        <div
          data-testid="keypad-display"
          className="px-[0.85cqw] py-[0.22cqh] rounded-[0.65cqh] bg-slate-950 border border-violet-400/55 font-mono text-[2.0cqh] font-bold text-amber-200"
        >
          {activeTokens || <span className="text-slate-500 text-[1.5cqh] font-sans">Ruota gli anelli</span>}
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

      <div data-testid="combination-lock-wheels" className="grid grid-cols-4 gap-[0.75cqw] px-[1.2cqw]">
        {wheelIndices.map((stopIdx, wheelIdx) => {
          const stop = LOCK_RING_STOPS[stopIdx];
          return (
            <div key={`wheel-${wheelIdx}`} className="flex flex-col items-center gap-[0.3cqh]">
              <button
                type="button"
                data-testid={`lock-up-${wheelIdx}`}
                aria-label={`Ruota avanti anello ${wheelIdx + 1}`}
                onClick={() => stepWheel(wheelIdx, 1)}
                className="w-full min-h-[3.1cqh] rounded-[0.6cqh] bg-violet-950/85 hover:bg-violet-900 border border-violet-400/55 text-violet-100 flex items-center justify-center cursor-pointer"
              >
                <ChevronUp className="w-[1.75cqh] h-[1.75cqh]" aria-hidden="true" />
              </button>

              <div
                role="spinbutton"
                aria-label={`Anello combinazione ${wheelIdx + 1}: ${stop.label}`}
                aria-valuenow={stopIdx}
                data-testid={`lock-wheel-${wheelIdx}`}
                onPointerDown={(e) => {
                  dragStateRef.current = { idx: wheelIdx, lastY: e.clientY };
                  try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                  } catch {
                    // Pointer capture opzionale
                  }
                }}
                onPointerMove={(e) => {
                  const st = dragStateRef.current;
                  if (!st || st.idx !== wheelIdx) return;
                  const delta = e.clientY - st.lastY;
                  if (delta <= -16) {
                    stepWheel(wheelIdx, 1);
                    st.lastY = e.clientY;
                  } else if (delta >= 16) {
                    stepWheel(wheelIdx, -1);
                    st.lastY = e.clientY;
                  }
                }}
                onPointerUp={() => {
                  dragStateRef.current = null;
                }}
                onPointerCancel={() => {
                  dragStateRef.current = null;
                }}
                onClick={() => stepWheel(wheelIdx, 1)}
                className="w-full select-none touch-none rounded-full aspect-square max-h-[8.6cqh] bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 border-2 border-amber-400/80 flex flex-col items-center justify-center cursor-pointer shadow-inner"
              >
                <span className="text-[1.85cqh] text-violet-300 leading-none">{stop.symbol}</span>
                <span
                  data-testid={`lock-value-${wheelIdx}`}
                  className="font-mono text-[2.15cqh] font-bold text-amber-200 leading-tight"
                >
                  {stop.label}
                </span>
              </div>

              <button
                type="button"
                data-testid={`lock-down-${wheelIdx}`}
                aria-label={`Ruota indietro anello ${wheelIdx + 1}`}
                onClick={() => stepWheel(wheelIdx, -1)}
                className="w-full min-h-[3.1cqh] rounded-[0.6cqh] bg-violet-950/85 hover:bg-violet-900 border border-violet-400/55 text-violet-100 flex items-center justify-center cursor-pointer"
              >
                <ChevronDown className="w-[1.75cqh] h-[1.75cqh]" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-[0.6cqw]">
        <button
          type="button"
          onClick={resetWheels}
          className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold text-[1.6cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer"
        >
          <RotateCcw className="w-[1.6cqh] h-[1.6cqh]" aria-hidden="true" />
          <span>Azzera ghiere</span>
        </button>

        <button
          type="button"
          onClick={onSubmit}
          data-testid="keypad-submit-btn"
          className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[1.72cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer shadow-md"
        >
          <CheckCircle2 className="w-[1.72cqh] h-[1.72cqh]" aria-hidden="true" />
          <span>Sblocca serratura</span>
        </button>
      </div>
    </div>
  );
};
