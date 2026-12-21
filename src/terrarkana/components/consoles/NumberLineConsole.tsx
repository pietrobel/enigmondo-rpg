import React, { useMemo, useRef } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { ObjectConsoleConfig } from '../../types.ts';

interface NumberLineConsoleProps {
  value: string;
  config?: ObjectConsoleConfig;
  errorMsg: string | null;
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
  onClearError: () => void;
}

function roundToStep(val: number, step: number): number {
  const decimals = (step.toString().split('.')[1] ?? '').length;
  const rounded = Math.round(val / step) * step;
  return Number(rounded.toFixed(decimals));
}

function formatItalianNumber(num: number, step: number): string {
  const decimals = (step.toString().split('.')[1] ?? '').length;
  const raw = decimals > 0 ? num.toFixed(decimals) : String(Math.round(num));
  return raw.replace('.', ',');
}

export const NumberLineConsole: React.FC<NumberLineConsoleProps> = ({
  value,
  config,
  errorMsg,
  onChange,
  onSubmit,
  onClearError,
}) => {
  const min = config?.min ?? 0;
  const max = config?.max ?? 20;
  const step = config?.step ?? 1;
  const unit = config?.unit ?? '';
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const parsedNum = useMemo(() => {
    const clean = value.replace(',', '.').trim();
    if (!clean) return min;
    const n = Number(clean);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
  }, [value, min, max]);

  const percent = max > min ? ((parsedNum - min) / (max - min)) * 100 : 0;

  const commitNumber = (nextVal: number) => {
    onClearError();
    const clamped = Math.min(max, Math.max(min, roundToStep(nextVal, step)));
    const formatted = step < 1 ? formatItalianNumber(clamped, step) : String(clamped);
    onChange(formatted);
  };

  const updateFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)));
    commitNumber(min + ratio * (max - min));
  };

  const majorTicks = useMemo(() => {
    const totalSteps = Math.max(1, Math.round((max - min) / step));
    const maxLabels = 11;
    const stride = totalSteps > maxLabels ? Math.ceil(totalSteps / 10) : 1;
    const ticks: Array<{ val: number; pct: number; isMajor: boolean }> = [];
    for (let i = 0; i <= totalSteps; i++) {
      const val = roundToStep(min + i * step, step);
      const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
      const isMajor = i % stride === 0 || i === totalSteps;
      ticks.push({ val, pct, isMajor });
    }
    return ticks;
  }, [min, max, step]);

  return (
    <div
      data-testid="console-number-line"
      className="rounded-[1.1cqh] bg-slate-900/95 border-2 border-cyan-500/65 px-[1.05cqw] py-[0.8cqh] space-y-[0.7cqh]"
    >
      <div className="flex flex-wrap items-center justify-between gap-[0.6cqw]">
        <div className="text-[1.45cqh] font-bold uppercase tracking-wider text-cyan-200">
          Colonna graduata · Posiziona il segnalino
        </div>
        <div
          data-testid="keypad-display"
          className="px-[0.85cqw] py-[0.22cqh] rounded-[0.65cqh] bg-slate-950 border border-cyan-400/60 font-mono text-[2.05cqh] font-bold text-amber-200"
        >
          {value ? `${value}${unit ? ` ${unit}` : ''}` : 'Posiziona'}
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

      {/* Retta numerica graduata */}
      <div className="rounded-[0.9cqh] bg-stone-950/95 border border-stone-600/80 px-[1.3cqw] pt-[2.8cqh] pb-[2.2cqh] select-none">
        <div
          ref={trackRef}
          data-testid="number-line-track"
          role="slider"
          aria-label="Retta numerica graduata"
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={parsedNum}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
              e.preventDefault();
              commitNumber(parsedNum + step);
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
              e.preventDefault();
              commitNumber(parsedNum - step);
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
          className="relative h-[5.2cqh] cursor-ew-resize touch-none"
        >
          {/* Barra in pietra incisa */}
          <div className="absolute left-0 right-0 top-[2.4cqh] h-[0.75cqh] rounded-full bg-gradient-to-r from-stone-700 via-stone-600 to-stone-700 border border-stone-400/60" />

          {/* Segnalino freccia mobile */}
          <div
            data-testid="number-line-marker"
            style={{ left: `${percent}%` }}
            className="absolute -top-[1.8cqh] -translate-x-1/2 flex flex-col items-center pointer-events-none"
          >
            <div className="px-[0.55cqw] py-[0.12cqh] rounded-[0.45cqh] bg-amber-400 text-slate-950 font-mono text-[1.45cqh] font-bold shadow">
              {formatItalianNumber(parsedNum, step)}
            </div>
            <div className="w-0 h-0 border-l-[0.55cqw] border-l-transparent border-r-[0.55cqw] border-r-transparent border-t-[1.1cqh] border-t-amber-400" />
            <div className="w-[1.2cqh] h-[1.2cqh] -mt-[0.25cqh] rounded-full bg-amber-300 border-2 border-slate-950 shadow" />
          </div>

          {/* Tacche graduate */}
          {majorTicks.map((t) => (
            <button
              key={t.val}
              type="button"
              data-testid={`number-line-tick-${String(t.val).replace('-', 'neg').replace('.', '_')}`}
              onClick={(e) => {
                e.stopPropagation();
                commitNumber(t.val);
              }}
              style={{ left: `${t.pct}%` }}
              className="absolute top-[1.8cqh] -translate-x-1/2 flex flex-col items-center cursor-pointer bg-transparent"
              aria-label={`Posiziona su ${t.val}`}
            >
              <span
                className={`block w-[2px] ${
                  t.isMajor ? 'h-[2.0cqh] bg-cyan-300' : 'h-[1.1cqh] bg-stone-500 mt-[0.45cqh]'
                }`}
              />
              {t.isMajor && (
                <span className="mt-[0.35cqh] font-mono text-[1.32cqh] font-semibold text-stone-200 whitespace-nowrap">
                  {formatItalianNumber(t.val, step)}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Controlli fini */}
      <div className="flex items-center justify-center gap-[0.55cqw]">
        <button
          type="button"
          data-testid="number-line-minus-btn"
          onClick={() => commitNumber(parsedNum - step)}
          className="min-h-[3.7cqh] px-[0.9cqw] rounded-[0.7cqh] bg-slate-800 hover:bg-slate-700 border border-cyan-500/45 text-cyan-100 font-bold text-[1.55cqh] flex items-center gap-[0.3cqw] cursor-pointer"
        >
          <ArrowLeft className="w-[1.55cqh] h-[1.55cqh]" aria-hidden="true" />
          <span>−{formatItalianNumber(step, step)}</span>
        </button>
        <button
          type="button"
          data-testid="number-line-plus-btn"
          onClick={() => commitNumber(parsedNum + step)}
          className="min-h-[3.7cqh] px-[0.9cqw] rounded-[0.7cqh] bg-slate-800 hover:bg-slate-700 border border-cyan-500/45 text-cyan-100 font-bold text-[1.55cqh] flex items-center gap-[0.3cqw] cursor-pointer"
        >
          <span>+{formatItalianNumber(step, step)}</span>
          <ArrowRight className="w-[1.55cqh] h-[1.55cqh]" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-[0.6cqw]">
        <button
          type="button"
          onClick={() => commitNumber(min)}
          className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold text-[1.6cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer"
        >
          <RotateCcw className="w-[1.6cqh] h-[1.6cqh]" aria-hidden="true" />
          <span>Riporta all’inizio</span>
        </button>

        <button
          type="button"
          onClick={onSubmit}
          data-testid="keypad-submit-btn"
          className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[1.72cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer shadow-md"
        >
          <CheckCircle2 className="w-[1.72cqh] h-[1.72cqh]" aria-hidden="true" />
          <span>Fissa segnalino</span>
        </button>
      </div>
    </div>
  );
};
