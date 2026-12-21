import React, { useMemo } from 'react';
import { CheckCircle2, Minus, Plus, RotateCcw } from 'lucide-react';
import { ObjectConsoleConfig } from '../../types.ts';

interface FractionPieConsoleProps {
  value: string;
  config?: ObjectConsoleConfig;
  errorMsg: string | null;
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
  onClearError: () => void;
}

function parseFractionSelection(raw: string, fallbackTotal: number): { selected: number; total: number } {
  const trimmed = raw.trim();
  const match = /^(\d+)\s*\/\s*(\d+)$/.exec(trimmed);
  if (match) {
    const num = Math.max(0, Number(match[1]));
    const den = Math.min(12, Math.max(2, Number(match[2])));
    return { selected: Math.min(num, den), total: den };
  }
  return { selected: 0, total: Math.min(12, Math.max(2, fallbackTotal)) };
}

function buildWedgePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const x1 = cx + r * Math.cos(startAngle);
  const y1 = cy + r * Math.sin(startAngle);
  const x2 = cx + r * Math.cos(endAngle);
  const y2 = cy + r * Math.sin(endAngle);
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
  return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

export const FractionPieConsole: React.FC<FractionPieConsoleProps> = ({
  value,
  config,
  errorMsg,
  onChange,
  onSubmit,
  onClearError,
}) => {
  const defaultTotal = Math.min(12, Math.max(2, config?.totalSlices ?? 6));
  const { selected: selectedCount, total: totalSlices } = parseFractionSelection(value, defaultTotal);

  const [selectedSet, setSelectedSet] = React.useState<number[]>(() =>
    Array.from({ length: selectedCount }, (_, i) => i)
  );
  const [sliceCount, setSliceCount] = React.useState<number>(totalSlices);

  React.useEffect(() => {
    const parsed = parseFractionSelection(value, defaultTotal);
    if (parsed.total !== sliceCount || parsed.selected !== selectedSet.length) {
      setSliceCount(parsed.total);
      setSelectedSet(Array.from({ length: parsed.selected }, (_, i) => i));
    }
  }, [value, defaultTotal]);

  const commit = (nextSelected: number[], nextSlices: number) => {
    onClearError();
    setSelectedSet(nextSelected);
    setSliceCount(nextSlices);
    if (nextSelected.length === 0) {
      onChange('');
    } else {
      onChange(`${nextSelected.length}/${nextSlices}`);
    }
  };

  const toggleSlice = (idx: number) => {
    const exists = selectedSet.includes(idx);
    const next = exists ? selectedSet.filter((i) => i !== idx) : [...selectedSet, idx];
    commit(next, sliceCount);
  };

  const changeTotalSlices = (delta: number) => {
    const nextSlices = Math.min(12, Math.max(2, sliceCount + delta));
    if (nextSlices === sliceCount) return;
    const clamped = selectedSet.filter((i) => i < nextSlices);
    commit(clamped, nextSlices);
  };

  const slices = useMemo(() => {
    const cx = 100;
    const cy = 100;
    const r = 84;
    const step = (Math.PI * 2) / sliceCount;
    return Array.from({ length: sliceCount }, (_, i) => {
      const start = -Math.PI / 2 + i * step;
      const end = start + step;
      const mid = (start + end) / 2;
      return {
        idx: i,
        d: buildWedgePath(cx, cy, r, start, end),
        labelX: cx + r * 0.62 * Math.cos(mid),
        labelY: cy + r * 0.62 * Math.sin(mid),
      };
    });
  }, [sliceCount]);

  return (
    <div
      data-testid="console-fraction-pie"
      className="rounded-[1.1cqh] bg-stone-900/95 border-2 border-amber-500/65 px-[1.05cqw] py-[0.8cqh] space-y-[0.65cqh]"
    >
      <div className="flex flex-wrap items-center justify-between gap-[0.6cqw]">
        <div className="text-[1.45cqh] font-bold uppercase tracking-wider text-amber-200">
          Pietra circolare · Seleziona le fette richieste
        </div>
        <div
          data-testid="keypad-display"
          className="px-[0.85cqw] py-[0.22cqh] rounded-[0.65cqh] bg-stone-950 border border-amber-400/60 font-mono text-[2.05cqh] font-bold text-amber-200"
        >
          {selectedSet.length}/{sliceCount}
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

      <div className="flex flex-wrap items-center justify-center gap-[1.6cqw]">
        <svg
          viewBox="0 0 200 200"
          data-testid="fraction-pie-svg"
          className="w-[21cqh] h-[21cqh] max-w-[190px] max-h-[190px] drop-shadow-lg select-none"
          aria-label={`Pietra circolare divisa in ${sliceCount} fette uguali`}
        >
          <circle cx="100" cy="100" r="90" fill="#1c1917" stroke="#78716c" strokeWidth="4" />
          {slices.map((s) => {
            const isSelected = selectedSet.includes(s.idx);
            return (
              <g
                key={s.idx}
                role="button"
                tabIndex={0}
                aria-label={`Fetta ${s.idx + 1} di ${sliceCount}`}
                aria-pressed={isSelected}
                data-testid={`fraction-slice-${s.idx}`}
                data-selected={isSelected ? 'true' : 'false'}
                onClick={() => toggleSlice(s.idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleSlice(s.idx);
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <path
                  d={s.d}
                  fill={isSelected ? '#f59e0b' : '#44403c'}
                  stroke="#e7e5e4"
                  strokeWidth="2.4"
                  className="transition-colors hover:brightness-110"
                />
                <text
                  x={s.labelX}
                  y={s.labelY}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isSelected ? '#0f172a' : '#d6d3d1'}
                  fontSize="12"
                  fontWeight="700"
                  className="pointer-events-none select-none font-mono"
                >
                  {s.idx + 1}
                </text>
              </g>
            );
          })}
          <circle cx="100" cy="100" r="10" fill="#292524" stroke="#f59e0b" strokeWidth="2" />
        </svg>

        <div className="space-y-[0.7cqh] min-w-[16cqw]">
          <div className="rounded-[0.8cqh] bg-stone-950/90 border border-stone-600/70 px-[0.9cqw] py-[0.55cqh] text-center">
            <div className="text-[1.35cqh] text-stone-400 uppercase tracking-wide">
              Fette selezionate
            </div>
            <div
              data-testid="fraction-pie-count"
              className="font-mono text-[2.2cqh] font-bold text-amber-200"
            >
              {selectedSet.length} su {sliceCount}
            </div>
          </div>

          <div className="space-y-[0.3cqh]">
            <div className="text-[1.32cqh] text-stone-300 text-center font-semibold">
              Divisioni della pietra
            </div>
            <div className="flex items-center justify-center gap-[0.5cqw]">
              <button
                type="button"
                data-testid="fraction-slices-minus"
                aria-label="Meno fette"
                onClick={() => changeTotalSlices(-1)}
                className="min-h-[3.6cqh] min-w-[3.6cqh] rounded-[0.65cqh] bg-stone-800 hover:bg-stone-700 border border-stone-500 text-stone-100 flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-[1.6cqh] h-[1.6cqh]" aria-hidden="true" />
              </button>
              <span
                data-testid="fraction-slices-total"
                className="min-w-[3.4cqw] text-center font-mono text-[1.9cqh] font-bold text-amber-100"
              >
                {sliceCount}
              </span>
              <button
                type="button"
                data-testid="fraction-slices-plus"
                aria-label="Più fette"
                onClick={() => changeTotalSlices(1)}
                className="min-h-[3.6cqh] min-w-[3.6cqh] rounded-[0.65cqh] bg-stone-800 hover:bg-stone-700 border border-stone-500 text-stone-100 flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-[1.6cqh] h-[1.6cqh]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-[0.6cqw]">
        <button
          type="button"
          onClick={() => commit([], sliceCount)}
          className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-100 font-semibold text-[1.6cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer"
        >
          <RotateCcw className="w-[1.6cqh] h-[1.6cqh]" aria-hidden="true" />
          <span>Svuota fette</span>
        </button>

        <button
          type="button"
          onClick={onSubmit}
          data-testid="keypad-submit-btn"
          className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[1.72cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer shadow-md"
        >
          <CheckCircle2 className="w-[1.72cqh] h-[1.72cqh]" aria-hidden="true" />
          <span>Conferma frazione</span>
        </button>
      </div>
    </div>
  );
};
