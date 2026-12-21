import React, { useState, useEffect } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { soundFx } from '../../core/sound.ts';

interface FractionManipulatorWidgetProps {
  totalSlices: number;
  expectedSlices: number;
  targetFractionLabel: string;
  shape?: 'bar' | 'circle';
  disabled?: boolean;
  onSubmitAnswer: (userAnswer: string) => void;
}

export const FractionManipulatorWidget: React.FC<FractionManipulatorWidgetProps> = ({
  totalSlices,
  expectedSlices,
  targetFractionLabel,
  shape = 'bar',
  disabled = false,
  onSubmitAnswer,
}) => {
  const [shadedIndices, setShadedIndices] = useState<boolean[]>(() =>
    Array.from({ length: totalSlices }, () => false)
  );

  useEffect(() => {
    setShadedIndices(Array.from({ length: totalSlices }, () => false));
  }, [totalSlices, expectedSlices, targetFractionLabel]);

  const toggleSlice = (idx: number) => {
    if (disabled) return;
    soundFx.playClick();
    setShadedIndices((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const count = shadedIndices.filter(Boolean).length;
  const pct = Math.round((count / totalSlices) * 100);

  return (
    <div className="p-4 rounded-xl bg-slate-950/90 border border-emerald-500/30 space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-emerald-300">
          Manipolatore Frazioni ({shape === 'circle' ? 'Ruota' : 'Barra'} da {totalSlices} parti)
        </span>
        <span className="font-mono-math text-slate-300">
          Selezionate: <strong className="text-amber-300">{count}/{totalSlices}</strong> ({pct}%)
        </span>
      </div>

      {/* Interactive Fraction Shape */}
      <div className="flex items-center justify-center py-2">
        {shape === 'bar' ? (
          <div className="flex w-full max-w-md h-14 rounded-xl overflow-hidden border-2 border-slate-700 bg-slate-900">
            {shadedIndices.map((isShaded, idx) => (
              <button
                key={idx}
                type="button"
                disabled={disabled}
                onClick={() => toggleSlice(idx)}
                aria-label={`Settore ${idx + 1} di ${totalSlices}${isShaded ? ' colorato' : ' vuoto'}`}
                aria-pressed={isShaded}
                className={`flex-1 h-full border-r last:border-r-0 border-slate-700 transition-colors cursor-pointer flex items-center justify-center text-xs font-mono-math font-bold ${
                  isShaded
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-500'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        ) : (
          <svg viewBox="0 0 180 180" className="w-40 h-40">
            {shadedIndices.map((isShaded, idx) => {
              const startAngle = (idx / totalSlices) * 2 * Math.PI - Math.PI / 2;
              const endAngle = ((idx + 1) / totalSlices) * 2 * Math.PI - Math.PI / 2;
              const r = 78;
              const x1 = 90 + r * Math.cos(startAngle);
              const y1 = 90 + r * Math.sin(startAngle);
              const x2 = 90 + r * Math.cos(endAngle);
              const y2 = 90 + r * Math.sin(endAngle);
              const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
              const pathD = `M 90 90 L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
              return (
                <path
                  key={idx}
                  d={pathD}
                  onClick={() => toggleSlice(idx)}
                  fill={isShaded ? '#10b981' : '#1e293b'}
                  stroke="#475569"
                  strokeWidth="2"
                  className={disabled ? '' : 'cursor-pointer hover:opacity-85 transition-opacity'}
                />
              );
            })}
            <circle cx="90" cy="90" r="18" fill="#0f172a" stroke="#334155" strokeWidth="2" />
            <text x="90" y="94" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="bold">
              {count}/{totalSlices}
            </text>
          </svg>
        )}
      </div>

      {/* Sync Number Line 0..1 */}
      <div className="px-2">
        <div className="relative h-5 flex items-center">
          <div className="w-full h-1 bg-slate-800 rounded" />
          <div
            className="absolute left-0 h-1.5 bg-emerald-400 rounded transition-all"
            style={{ width: `${(count / totalSlices) * 100}%` }}
          />
          <div
            className="absolute w-3.5 h-3.5 rounded-full bg-amber-400 border-2 border-slate-950 -translate-x-1/2 transition-all"
            style={{ left: `${(count / totalSlices) * 100}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] font-mono-math text-slate-500">
          <span>0</span>
          <span>1/2</span>
          <span>1 ({totalSlices}/{totalSlices})</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setShadedIndices(Array.from({ length: totalSlices }, () => false))}
          className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Azzera</span>
        </button>
        <button
          type="button"
          disabled={disabled || count === 0}
          onClick={() => onSubmitAnswer(`${count}/${totalSlices}`)}
          className="px-4 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>Conferma {count}/{totalSlices}</span>
        </button>
      </div>
    </div>
  );
};
