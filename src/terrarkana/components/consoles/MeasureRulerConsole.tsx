import React, { useMemo, useRef } from 'react';
import { CheckCircle2, RotateCcw, Ruler } from 'lucide-react';
import { ObjectConsoleConfig } from '../../types.ts';

interface MeasureRulerConsoleProps {
  value: string;
  config?: ObjectConsoleConfig;
  errorMsg: string | null;
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
  onClearError: () => void;
}

export const MeasureRulerConsole: React.FC<MeasureRulerConsoleProps> = ({
  value,
  config,
  errorMsg,
  onChange,
  onSubmit,
  onClearError,
}) => {
  const min = config?.min ?? 0;
  const max = config?.max ?? 60;
  const step = config?.step ?? 1;
  const unit = config?.unit ?? 'cm';
  const barRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const currentVal = useMemo(() => {
    const clean = value.replace(',', '.').trim();
    if (!clean) return min;
    const n = Number(clean);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
  }, [value, min, max]);

  const pct = max > min ? ((currentVal - min) / (max - min)) * 100 : 0;

  const commit = (raw: number) => {
    onClearError();
    const clamped = Math.min(max, Math.max(min, Math.round(raw / step) * step));
    onChange(String(clamped));
  };

  const updateFromClientX = (clientX: number) => {
    const el = barRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)));
    commit(min + ratio * (max - min));
  };

  const ticks = useMemo(() => {
    const count = 10;
    return Array.from({ length: count + 1 }, (_, i) => ({
      pct: (i / count) * 100,
      label: Math.round(min + ((max - min) * i) / count),
    }));
  }, [min, max]);

  const largeJump = Math.max(step * 5, Math.round((max - min) / 10));

  return (
    <div
      data-testid="console-measure-ruler"
      className="rounded-[1.1cqh] bg-[#1e1b16]/95 border-2 border-amber-400/70 px-[1.05cqw] py-[0.8cqh] space-y-[0.65cqh]"
    >
      <div className="flex flex-wrap items-center justify-between gap-[0.6cqw]">
        <div className="text-[1.45cqh] font-bold uppercase tracking-wider text-amber-200 flex items-center gap-[0.35cqw]">
          <Ruler className="w-[1.6cqh] h-[1.6cqh]" aria-hidden="true" />
          <span>Righello d’ottone · Scorri il cursore</span>
        </div>
        <div
          data-testid="keypad-display"
          className="px-[0.85cqw] py-[0.22cqh] rounded-[0.65cqh] bg-stone-950 border border-amber-400/60 font-mono text-[2.05cqh] font-bold text-amber-200"
        >
          {value ? `${value} ${unit}` : `0 ${unit}`}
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

      {/* Asta graduata e cursore a calibro */}
      <div className="rounded-[0.9cqh] bg-stone-950/95 border border-amber-700/60 px-[1.2cqw] pt-[2.2cqh] pb-[1.8cqh] select-none">
        {config?.shapeLabel && (
          <div className="text-[1.35cqh] text-amber-200/85 font-semibold mb-[1.2cqh] text-center">
            {config.shapeLabel}
          </div>
        )}

        <div
          ref={barRef}
          data-testid="ruler-track"
          role="slider"
          aria-label="Righello graduato"
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={currentVal}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              commit(currentVal + step);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              commit(currentVal - step);
            } else if (e.key === 'Enter') {
              e.preventDefault();
              onSubmit();
            }
          }}
          onPointerDown={(e) => {
            draggingRef.current = true;
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // opzionale
            }
            updateFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (draggingRef.current) updateFromClientX(e.clientX);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          onPointerCancel={() => {
            draggingRef.current = false;
          }}
          className="relative h-[6.2cqh] rounded-[0.45cqh] bg-gradient-to-b from-amber-700 via-amber-500 to-amber-700 border-2 border-amber-200/80 shadow-inner cursor-ew-resize touch-none"
        >
          {/* Barra di misura evidenziata */}
          <div
            style={{ width: `${pct}%` }}
            className="absolute left-0 top-0 bottom-0 rounded-l-[0.35cqh] bg-emerald-500/35 border-r-[3px] border-emerald-200 pointer-events-none"
          />

          {/* Tacche del righello */}
          {ticks.map((t) => (
            <div
              key={t.label}
              style={{ left: `${t.pct}%` }}
              className="absolute top-0 -translate-x-1/2 flex flex-col items-center pointer-events-none"
            >
              <div className="w-[2px] h-[1.9cqh] bg-stone-950/90" />
              <span className="mt-[0.5cqh] font-mono text-[1.28cqh] font-bold text-stone-950">
                {t.label}
              </span>
            </div>
          ))}

          {/* Ganasce mobili del calibro */}
          <div
            data-testid="ruler-cursor"
            style={{ left: `${pct}%` }}
            className="absolute -top-[1.5cqh] -translate-x-1/2 flex flex-col items-center pointer-events-none"
          >
            <div className="px-[0.5cqw] py-[0.1cqh] rounded-[0.4cqh] bg-emerald-300 text-slate-950 font-mono text-[1.35cqh] font-bold shadow">
              {currentVal}
            </div>
            <div className="w-[0.45cqw] h-[7.2cqh] bg-emerald-300 border border-slate-950 shadow" />
          </div>
        </div>
      </div>

      {/* Controlli di precisione */}
      <div className="flex flex-wrap items-center justify-center gap-[0.45cqw]">
        <button
          type="button"
          onClick={() => commit(currentVal - largeJump)}
          className="min-h-[3.6cqh] px-[0.75cqw] rounded-[0.65cqh] bg-stone-800 hover:bg-stone-700 border border-amber-400/50 text-amber-100 font-mono text-[1.55cqh] font-bold cursor-pointer"
        >
          −{largeJump}
        </button>
        <button
          type="button"
          onClick={() => commit(currentVal - step)}
          className="min-h-[3.6cqh] px-[0.75cqw] rounded-[0.65cqh] bg-stone-800 hover:bg-stone-700 border border-amber-400/50 text-amber-100 font-mono text-[1.55cqh] font-bold cursor-pointer"
        >
          −{step}
        </button>
        <button
          type="button"
          data-testid="ruler-plus-step"
          onClick={() => commit(currentVal + step)}
          className="min-h-[3.6cqh] px-[0.75cqw] rounded-[0.65cqh] bg-stone-800 hover:bg-stone-700 border border-amber-400/50 text-amber-100 font-mono text-[1.55cqh] font-bold cursor-pointer"
        >
          +{step}
        </button>
        <button
          type="button"
          onClick={() => commit(currentVal + largeJump)}
          className="min-h-[3.6cqh] px-[0.75cqw] rounded-[0.65cqh] bg-stone-800 hover:bg-stone-700 border border-amber-400/50 text-amber-100 font-mono text-[1.55cqh] font-bold cursor-pointer"
        >
          +{largeJump}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-[0.6cqw]">
        <button
          type="button"
          onClick={() => commit(min)}
          className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-100 font-semibold text-[1.6cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer"
        >
          <RotateCcw className="w-[1.6cqh] h-[1.6cqh]" aria-hidden="true" />
          <span>Azzera calibro</span>
        </button>

        <button
          type="button"
          onClick={onSubmit}
          data-testid="keypad-submit-btn"
          className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[1.72cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer shadow-md"
        >
          <CheckCircle2 className="w-[1.72cqh] h-[1.72cqh]" aria-hidden="true" />
          <span>Conferma misura</span>
        </button>
      </div>
    </div>
  );
};
