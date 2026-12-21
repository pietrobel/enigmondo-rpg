import React from 'react';
import { CheckCircle2, Minus, RotateCcw } from 'lucide-react';
import { ObjectConsoleConfig } from '../../types.ts';

interface BalanceScaleConsoleProps {
  value: string;
  config?: ObjectConsoleConfig;
  errorMsg: string | null;
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
  onClearError: () => void;
}

const DEFAULT_WEIGHTS = [1, 2, 5, 10];

export const BalanceScaleConsole: React.FC<BalanceScaleConsoleProps> = ({
  value,
  config,
  errorMsg,
  onChange,
  onSubmit,
  onClearError,
}) => {
  const weights = config?.weights ?? DEFAULT_WEIGHTS;
  const varLabel = config?.balanceVariableLabel ?? 'x';
  const hasEquation =
    typeof config?.balanceLeftCoeff === 'number' &&
    typeof config?.balanceRightValue === 'number';

  const currentNum = Number(value.replace(',', '.')) || 0;

  // Calcola lo sbilanciamento solo da equazione data (mai svelando la soluzione in anticipo come testo)
  let leftLoad = currentNum;
  let rightLoad = config?.balanceTarget ?? 0;
  let showBeamBalance = false;

  if (hasEquation) {
    const lCoeff = config!.balanceLeftCoeff!;
    const lConst = config?.balanceLeftConstant ?? 0;
    const rCoeff = config?.balanceRightCoeff ?? 0;
    const rVal = config!.balanceRightValue!;
    leftLoad = lCoeff * currentNum + lConst;
    rightLoad = rCoeff * currentNum + rVal;
    showBeamBalance = value.trim().length > 0;
  } else if (typeof config?.balanceTarget === 'number') {
    showBeamBalance = value.trim().length > 0;
  }

  const diff = leftLoad - rightLoad;
  const tiltDeg = showBeamBalance
    ? Math.max(-14, Math.min(14, diff * -1.4))
    : 0;
  const isLevel = showBeamBalance && Math.abs(diff) < 1e-6;

  const adjustValue = (delta: number) => {
    onClearError();
    const min = config?.min ?? 0;
    const max = config?.max ?? 60;
    const next = Math.min(max, Math.max(min, currentNum + delta));
    onChange(String(next));
  };

  return (
    <div
      data-testid="console-balance-scale"
      className="rounded-[1.1cqh] bg-[#1e1812]/95 border-2 border-amber-500/70 px-[1.05cqw] py-[0.8cqh] space-y-[0.65cqh]"
    >
      <div className="flex flex-wrap items-center justify-between gap-[0.6cqw]">
        <div className="text-[1.45cqh] font-bold uppercase tracking-wider text-amber-200">
          Bilancia dei pesi · Trova il valore di {varLabel}
        </div>
        <div
          data-testid="keypad-display"
          className="px-[0.85cqw] py-[0.22cqh] rounded-[0.65cqh] bg-stone-950 border border-amber-400/60 font-mono text-[2.05cqh] font-bold text-amber-200"
        >
          {value ? `${varLabel} = ${value}` : `${varLabel} = ?`}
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

      {/* Bilancia SVG con braccio oscillante */}
      <div className="rounded-[0.9cqh] bg-stone-950/95 border border-amber-700/60 px-[0.9cqw] py-[0.6cqh] flex flex-col items-center">
        <svg viewBox="0 0 360 128" className="w-full max-w-[360px] h-[14.5cqh]" aria-label="Bilancia con pesi e contrappesi">
          {/* Base e fulcro */}
          <rect x="130" y="108" width="100" height="10" rx="4" fill="#78350f" stroke="#d97706" strokeWidth="1.5" />
          <rect x="174" y="34" width="12" height="76" rx="3" fill="#92400e" stroke="#f59e0b" strokeWidth="1.5" />
          <polygon points="180,18 190,36 170,36" fill="#fbbf24" />

          {/* Braccio basculante */}
          <g
            transform={`rotate(${tiltDeg} 180 34)`}
            className="transition-transform duration-300"
          >
            <rect
              x="44"
              y="30"
              width="272"
              height="8"
              rx="4"
              fill={isLevel ? '#10b981' : '#d97706'}
              stroke="#fef3c7"
              strokeWidth="1.2"
            />
            {/* Piatto sinistro */}
            <line x1="68" y1="36" x2="48" y2="76" stroke="#fcd34d" strokeWidth="2" />
            <line x1="68" y1="36" x2="88" y2="76" stroke="#fcd34d" strokeWidth="2" />
            <path d="M 30 76 Q 68 92 106 76 Z" fill="#44403c" stroke={isLevel ? '#34d399' : '#f59e0b'} strokeWidth="2" />
            <text x="68" y="69" textAnchor="middle" fill="#fde68a" fontSize="13" fontWeight="700" className="font-mono">
              {hasEquation ? `${leftLoad}` : `${currentNum}`}
            </text>

            {/* Piatto destro */}
            <line x1="292" y1="36" x2="272" y2="76" stroke="#fcd34d" strokeWidth="2" />
            <line x1="292" y1="36" x2="312" y2="76" stroke="#fcd34d" strokeWidth="2" />
            <path d="M 254 76 Q 292 92 330 76 Z" fill="#44403c" stroke={isLevel ? '#34d399' : '#f59e0b'} strokeWidth="2" />
            <text x="292" y="69" textAnchor="middle" fill="#bae6fd" fontSize="13" fontWeight="700" className="font-mono">
              {hasEquation || typeof config?.balanceTarget === 'number' ? `${rightLoad}` : '?'}
            </text>
          </g>
        </svg>

        <div
          data-testid="balance-status-text"
          className={`text-[1.45cqh] font-semibold ${
            isLevel ? 'text-emerald-300' : 'text-amber-200/90'
          }`}
        >
          {!showBeamBalance
            ? 'Aggiungi o rimuovi pesi per trovare l’equilibrio.'
            : isLevel
            ? 'I piatti sono in equilibrio! Premi Conferma.'
            : diff > 0
            ? 'Il piatto sinistro pesa di più.'
            : 'Il piatto destro pesa di più.'}
        </div>
      </div>

      {/* Pesi d'ottone cliccabili */}
      <div className="space-y-[0.45cqh]">
        <div className="flex flex-wrap items-center justify-center gap-[0.45cqw]">
          {weights.map((w) => (
            <button
              key={`add-${w}`}
              type="button"
              data-testid={`balance-add-${w}`}
              onClick={() => adjustValue(w)}
              className="min-h-[3.9cqh] px-[0.85cqw] rounded-[0.7cqh] bg-amber-800/90 hover:bg-amber-700 border border-amber-400/75 text-amber-50 font-mono text-[1.7cqh] font-bold cursor-pointer shadow-sm"
            >
              +{w}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-[0.45cqw]">
          {weights.map((w) => (
            <button
              key={`sub-${w}`}
              type="button"
              data-testid={`balance-sub-${w}`}
              onClick={() => adjustValue(-w)}
              className="min-h-[3.5cqh] px-[0.85cqw] rounded-[0.7cqh] bg-stone-800 hover:bg-stone-700 border border-stone-500 text-stone-200 font-mono text-[1.55cqh] font-bold flex items-center gap-[0.2cqw] cursor-pointer"
            >
              <Minus className="w-[1.35cqh] h-[1.35cqh]" aria-hidden="true" />
              <span>{w}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-[0.6cqw]">
        <button
          type="button"
          onClick={() => {
            onClearError();
            onChange('');
          }}
          className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-100 font-semibold text-[1.6cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer"
        >
          <RotateCcw className="w-[1.6cqh] h-[1.6cqh]" aria-hidden="true" />
          <span>Svuota piatti</span>
        </button>

        <button
          type="button"
          onClick={onSubmit}
          data-testid="keypad-submit-btn"
          className="min-h-[3.9cqh] px-[0.8cqw] rounded-[0.8cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[1.72cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer shadow-md"
        >
          <CheckCircle2 className="w-[1.72cqh] h-[1.72cqh]" aria-hidden="true" />
          <span>Verifica equilibrio</span>
        </button>
      </div>
    </div>
  );
};
