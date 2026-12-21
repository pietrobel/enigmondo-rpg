import React from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { ObjectConsoleConfig } from '../../types.ts';

interface CoordinateGridConsoleProps {
  value: string;
  config?: ObjectConsoleConfig;
  errorMsg: string | null;
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
  onClearError: () => void;
}

export const CoordinateGridConsole: React.FC<CoordinateGridConsoleProps> = ({
  value,
  config,
  errorMsg,
  onChange,
  onSubmit,
  onClearError,
}) => {
  const mode = config?.gridMode ?? 'alphanumeric';
  const normalizedVal = value.trim().toUpperCase().replace(/[()]/g, '');

  const selectCell = (token: string) => {
    onClearError();
    onChange(token);
  };

  if (mode === 'cartesian') {
    const range = Math.min(8, Math.max(4, config?.cartesianRange ?? 7));
    const xs = Array.from({ length: range + 1 }, (_, i) => i);
    const ys = Array.from({ length: range + 1 }, (_, i) => range - i);
    const stepPx = 30;
    const pad = 26;
    const svgW = pad * 2 + range * stepPx;
    const svgH = pad * 2 + range * stepPx;

    return (
      <div
        data-testid="console-coordinate-grid"
        className="rounded-[1.1cqh] bg-slate-950/95 border-2 border-indigo-400/70 px-[1.05cqw] py-[0.8cqh] space-y-[0.65cqh]"
      >
        <div className="flex flex-wrap items-center justify-between gap-[0.6cqw]">
          <div className="text-[1.45cqh] font-bold uppercase tracking-wider text-indigo-200">
            Tavolo cartesiano · Clicca il punto richiesto
          </div>
          <div
            data-testid="keypad-display"
            className="px-[0.85cqw] py-[0.22cqh] rounded-[0.65cqh] bg-slate-900 border border-indigo-400/60 font-mono text-[2.05cqh] font-bold text-amber-200"
          >
            {value ? `(${value})` : 'Seleziona punto'}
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

        <div className="flex justify-center">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-[29cqh] h-[29cqh] max-w-[270px] max-h-[270px] rounded-[0.8cqh] bg-slate-900 border border-slate-700"
            aria-label="Piano cartesiano cliccabile"
          >
            {xs.map((x) => {
              const px = pad + x * stepPx;
              return (
                <line
                  key={`vx-${x}`}
                  x1={px}
                  y1={pad}
                  x2={px}
                  y2={pad + range * stepPx}
                  stroke={x === 0 ? '#94a3b8' : '#334155'}
                  strokeWidth={x === 0 ? 2 : 1}
                />
              );
            })}
            {ys.map((y) => {
              const py = pad + (range - y) * stepPx;
              return (
                <line
                  key={`hy-${y}`}
                  x1={pad}
                  y1={py}
                  x2={pad + range * stepPx}
                  y2={py}
                  stroke={y === 0 ? '#94a3b8' : '#334155'}
                  strokeWidth={y === 0 ? 2 : 1}
                />
              );
            })}

            {/* Retta guida A(1;3) -> B(3;7) per enigma mappa Enigmora */}
            <line
              x1={pad + 1 * stepPx}
              y1={pad + (range - 3) * stepPx}
              x2={pad + 3 * stepPx}
              y2={pad + (range - 7) * stepPx}
              stroke="#38bdf8"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <circle cx={pad + 1 * stepPx} cy={pad + (range - 3) * stepPx} r="5" fill="#38bdf8" />
            <circle cx={pad + 3 * stepPx} cy={pad + (range - 7) * stepPx} r="5" fill="#38bdf8" />
            <text x={pad + 1 * stepPx + 7} y={pad + (range - 3) * stepPx + 4} fill="#7dd3fc" fontSize="10" fontWeight="700">A</text>
            <text x={pad + 3 * stepPx + 7} y={pad + (range - 7) * stepPx + 4} fill="#7dd3fc" fontSize="10" fontWeight="700">B</text>

            {/* Etichette assi */}
            {xs.map((x) => (
              <text
                key={`lx-${x}`}
                x={pad + x * stepPx}
                y={pad + range * stepPx + 15}
                textAnchor="middle"
                fill="#cbd5e1"
                fontSize="10"
                className="font-mono"
              >
                {x}
              </text>
            ))}
            {ys.map((y) => (
              <text
                key={`ly-${y}`}
                x={pad - 12}
                y={pad + (range - y) * stepPx + 4}
                textAnchor="middle"
                fill="#cbd5e1"
                fontSize="10"
                className="font-mono"
              >
                {y}
              </text>
            ))}

            {/* Punti cliccabili */}
            {ys.map((y) =>
              xs.map((x) => {
                const token = `${x};${y}`;
                const isSelected = normalizedVal === token;
                const px = pad + x * stepPx;
                const py = pad + (range - y) * stepPx;
                return (
                  <g
                    key={token}
                    role="button"
                    tabIndex={0}
                    data-testid={`coord-point-${x}-${y}`}
                    aria-label={`Punto (${x}; ${y})`}
                    onClick={() => selectCell(token)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectCell(token);
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={px}
                      cy={py}
                      r={isSelected ? 8 : 9}
                      fill={isSelected ? '#f59e0b' : 'transparent'}
                      stroke={isSelected ? '#fef3c7' : 'transparent'}
                      strokeWidth="2"
                    />
                  </g>
                );
              })
            )}
          </svg>
        </div>

        <div className="grid grid-cols-2 gap-[0.6cqw]">
          <button
            type="button"
            onClick={() => selectCell('')}
            className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold text-[1.6cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer"
          >
            <RotateCcw className="w-[1.6cqh] h-[1.6cqh]" aria-hidden="true" />
            <span>Azzera punto</span>
          </button>

          <button
            type="button"
            onClick={onSubmit}
            data-testid="keypad-submit-btn"
            className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[1.72cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer shadow-md"
          >
            <CheckCircle2 className="w-[1.72cqh] h-[1.72cqh]" aria-hidden="true" />
            <span>Conferma coordinate</span>
          </button>
        </div>
      </div>
    );
  }

  // Modalità alfanumerica (es. Mappa di Numeralia A-F × 1-6)
  const cols = config?.cols ?? ['A', 'B', 'C', 'D', 'E', 'F'];
  const rows = config?.rows ?? [1, 2, 3, 4, 5, 6];
  const startCell = config?.startCell?.toUpperCase();

  return (
    <div
      data-testid="console-coordinate-grid"
      className="rounded-[1.1cqh] bg-slate-950/95 border-2 border-sky-400/70 px-[1.05cqw] py-[0.8cqh] space-y-[0.65cqh]"
    >
      <div className="flex flex-wrap items-center justify-between gap-[0.6cqw]">
        <div className="text-[1.45cqh] font-bold uppercase tracking-wider text-sky-200">
          Griglia di coordinate · Clicca la casella finale
        </div>
        <div
          data-testid="keypad-display"
          className="px-[0.85cqw] py-[0.22cqh] rounded-[0.65cqh] bg-slate-900 border border-sky-400/60 font-mono text-[2.05cqh] font-bold text-amber-200"
        >
          {normalizedVal || 'Seleziona'}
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

      <div className="flex justify-center">
        <div
          className="grid gap-[0.3cqw]"
          style={{ gridTemplateColumns: `repeat(${cols.length + 1}, minmax(2.5rem, 1fr))` }}
        >
          <div />
          {cols.map((col) => (
            <div
              key={col}
              className="flex items-center justify-center font-display text-[1.65cqh] font-bold text-amber-300"
            >
              {col}
            </div>
          ))}
          {rows.map((row) => (
            <React.Fragment key={row}>
              <div className="flex items-center justify-center font-display text-[1.65cqh] font-bold text-amber-300">
                {row}
              </div>
              {cols.map((col) => {
                const coord = `${col}${row}`;
                const isSelected = normalizedVal === coord;
                const isStart = startCell === coord;
                return (
                  <button
                    key={coord}
                    type="button"
                    data-testid={`coord-cell-${coord}`}
                    aria-pressed={isSelected}
                    onClick={() => selectCell(coord)}
                    className={`min-h-[3.8cqh] min-w-[3.8cqh] rounded-[0.55cqh] border-2 font-mono text-[1.5cqh] font-bold cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-amber-500 border-amber-200 text-slate-950 shadow-md'
                        : isStart
                        ? 'bg-sky-700/70 border-sky-300 text-sky-50'
                        : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                  >
                    {isSelected || isStart ? coord : '·'}
                  </button>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-[0.6cqw]">
        <button
          type="button"
          onClick={() => selectCell('')}
          className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold text-[1.6cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer"
        >
          <RotateCcw className="w-[1.6cqh] h-[1.6cqh]" aria-hidden="true" />
          <span>Deseleziona</span>
        </button>

        <button
          type="button"
          onClick={onSubmit}
          data-testid="keypad-submit-btn"
          className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[1.72cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer shadow-md"
        >
          <CheckCircle2 className="w-[1.72cqh] h-[1.72cqh]" aria-hidden="true" />
          <span>Conferma casella</span>
        </button>
      </div>
    </div>
  );
};
