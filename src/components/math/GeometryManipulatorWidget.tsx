import React, { useState, useEffect } from 'react';
import { Check, Minus, Plus } from 'lucide-react';
import { soundFx } from '../../core/sound.ts';

interface GeometryManipulatorWidgetProps {
  interactionData: Record<string, unknown>;
  disabled?: boolean;
  onSubmitAnswer: (userAnswer: string) => void;
}

export const GeometryManipulatorWidget: React.FC<GeometryManipulatorWidgetProps> = ({
  interactionData,
  disabled = false,
  onSubmitAnswer,
}) => {
  const variant = String(interactionData.variant || 'ANGLE_COMPLEMENTARY');
  const min = Number(interactionData.min ?? 5);
  const max = Number(interactionData.max ?? 90);
  const step = Number(interactionData.step ?? 5);
  const unit = String(interactionData.unit || '°');

  const [value, setValue] = useState<number>(() => Math.round((min + max) / 2 / step) * step);

  useEffect(() => {
    setValue(Math.round((min + max) / 2 / step) * step);
  }, [min, max, step, variant, interactionData]);

  const fixedValue = Number(interactionData.fixedValue ?? 45);
  const angA = Number(interactionData.angA ?? 50);
  const angB = Number(interactionData.angB ?? 60);
  const fixedLeg = Number(interactionData.fixedLeg ?? 3);
  const targetHyp = Number(interactionData.targetHypotenuse ?? 5);
  const baseSide = Number(interactionData.baseSide ?? 4);
  const baseArea = Number(interactionData.baseArea ?? 16);

  const computedHyp = variant === 'PYTHAGORAS_TRIANGLE'
    ? Math.round(Math.sqrt(fixedLeg * fixedLeg + value * value) * 100) / 100
    : 0;
  const computedVol = variant === 'PRISM_HEIGHT' ? baseArea * value : 0;

  return (
    <div className="p-4 rounded-xl bg-slate-950/90 border border-cyan-500/30 space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-cyan-300">Laboratorio Geometrico Interattivo</span>
        <span className="font-mono-math text-amber-300 font-bold">Valore impostato: {value}{unit}</span>
      </div>

      {/* Interactive Dynamic SVG Diagram */}
      <div className="flex justify-center bg-slate-900/90 border border-slate-800 rounded-xl p-2">
        {variant === 'ANGLE_COMPLEMENTARY' && (
          <svg viewBox="0 0 220 140" className="w-56 h-32">
            <line x1="30" y1="120" x2="195" y2="120" stroke="#64748b" strokeWidth="2.5" />
            <line x1="30" y1="120" x2="30" y2="15" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 3" />
            {/* Fixed angle */}
            {(() => {
              const rad = (fixedValue * Math.PI) / 180;
              const x = 30 + 110 * Math.cos(rad);
              const y = 120 - 110 * Math.sin(rad);
              const totalRad = ((fixedValue + value) * Math.PI) / 180;
              const tx = 30 + 110 * Math.cos(totalRad);
              const ty = 120 - 110 * Math.sin(totalRad);
              return (
                <>
                  <path d={`M 30 120 L 90 120 A 60 60 0 0 0 ${30 + 60 * Math.cos(rad)} ${120 - 60 * Math.sin(rad)} Z`} fill="#0ea5e9" fillOpacity="0.28" />
                  <path d={`M 30 120 L ${30 + 60 * Math.cos(rad)} ${120 - 60 * Math.sin(rad)} A 60 60 0 0 0 ${30 + 60 * Math.cos(totalRad)} ${120 - 60 * Math.sin(totalRad)} Z`} fill="#f59e0b" fillOpacity="0.35" />
                  <line x1="30" y1="120" x2={x} y2={y} stroke="#38bdf8" strokeWidth="2.5" />
                  <line x1="30" y1="120" x2={tx} y2={ty} stroke="#fbbf24" strokeWidth="3" />
                  <text x="135" y="45" fill="#e2e8f0" fontSize="12" fontWeight="bold">
                    β = {fixedValue}°
                  </text>
                  <text x="135" y="65" fill="#fbbf24" fontSize="12" fontWeight="bold">
                    α = {value}°
                  </text>
                  <text x="135" y="88" fill={fixedValue + value === 90 ? '#34d399' : '#94a3b8'} fontSize="12" fontWeight="bold">
                    Somma = {fixedValue + value}°
                  </text>
                </>
              );
            })()}
          </svg>
        )}

        {variant === 'TRIANGLE_ANGLE' && (
          <svg viewBox="0 0 220 130" className="w-56 h-32">
            <polygon points="35,108 185,108 110,24" fill="#0ea5e9" fillOpacity="0.16" stroke="#38bdf8" strokeWidth="2.5" />
            <text x="48" y="100" fill="#e2e8f0" fontSize="11" fontWeight="bold">{angA}°</text>
            <text x="150" y="100" fill="#e2e8f0" fontSize="11" fontWeight="bold">{angB}°</text>
            <text x="98" y="48" fill="#fbbf24" fontSize="12" fontWeight="bold">{value}°</text>
            <text x="110" y="124" textAnchor="middle" fill={angA + angB + value === 180 ? '#34d399' : '#f87171'} fontSize="11" fontWeight="bold">
              Totale angoli: {angA + angB + value}° (obiettivo 180°)
            </text>
          </svg>
        )}

        {variant === 'PYTHAGORAS_TRIANGLE' && (
          <svg viewBox="0 0 230 135" className="w-60 h-32">
            {(() => {
              const scaleW = Math.min(115, Math.max(30, value * 7.5));
              const scaleH = Math.min(80, Math.max(30, fixedLeg * 10));
              const x0 = 55;
              const y0 = 105;
              return (
                <>
                  <polygon
                    points={`${x0},${y0} ${x0 + scaleW},${y0} ${x0},${y0 - scaleH}`}
                    fill="#06b6d4"
                    fillOpacity="0.2"
                    stroke="#22d3ee"
                    strokeWidth="2.5"
                  />
                  <rect x={x0} y={y0 - 10} width="10" height="10" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
                  <text x={x0 - 28} y={y0 - scaleH / 2} fill="#e2e8f0" fontSize="11" fontWeight="bold">a={fixedLeg}</text>
                  <text x={x0 + scaleW / 2} y={y0 + 16} textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="bold">b={value}</text>
                  <text x={x0 + scaleW / 2 + 16} y={y0 - scaleH / 2 - 4} fill="#34d399" fontSize="11" fontWeight="bold">
                    i = {computedHyp} (target {targetHyp})
                  </text>
                </>
              );
            })()}
          </svg>
        )}

        {variant === 'PRISM_HEIGHT' && (
          <svg viewBox="0 0 230 135" className="w-60 h-32">
            {(() => {
              const hPx = Math.min(72, Math.max(16, value * 6));
              const yBottom = 108;
              const yTop = yBottom - hPx;
              return (
                <>
                  <polygon
                    points={`45,${yTop} 95,${yTop} 115,${yTop - 16} 65,${yTop - 16}`}
                    fill="#a855f7"
                    fillOpacity="0.35"
                    stroke="#c084fc"
                    strokeWidth="1.8"
                  />
                  <rect x="45" y={yTop} width="50" height={hPx} fill="#6366f1" fillOpacity="0.28" stroke="#a5b4fc" strokeWidth="1.8" />
                  <polygon
                    points={`95,${yTop} 115,${yTop - 16} 115,${yBottom - 16} 95,${yBottom}`}
                    fill="#4f46e5"
                    fillOpacity="0.4"
                    stroke="#a5b4fc"
                    strokeWidth="1.8"
                  />
                  <text x="132" y="45" fill="#e2e8f0" fontSize="11">Spigolo base: {baseSide} cm</text>
                  <text x="132" y="65" fill="#fbbf24" fontSize="11" fontWeight="bold">Altezza h: {value} cm</text>
                  <text x="132" y="88" fill="#34d399" fontSize="11" fontWeight="bold">Volume: {computedVol} cm³</text>
                </>
              );
            })()}
          </svg>
        )}
      </div>

      {/* Controls: Stepper & Range Slider */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={disabled || value <= min}
          onClick={() => {
            soundFx.playClick();
            setValue((v) => Math.max(min, v - step));
          }}
          aria-label="Diminuisci misura"
          className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-200 cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>

        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          aria-label="Regola valore geometrico"
          onChange={(e) => setValue(Number(e.target.value))}
          className="flex-1 accent-cyan-400 cursor-pointer"
        />

        <button
          type="button"
          disabled={disabled || value >= max}
          onClick={() => {
            soundFx.playClick();
            setValue((v) => Math.min(max, v + step));
          }}
          aria-label="Aumenta misura"
          className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-200 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onSubmitAnswer(`${value}${unit}`)}
          className="px-4 h-10 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Check className="w-4 h-4" />
          <span>Applica {value}{unit}</span>
        </button>
      </div>
    </div>
  );
};
