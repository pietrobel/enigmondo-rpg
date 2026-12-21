import React, { useState } from 'react';
import { Calculator, Grid, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { soundFx } from '../../core/sound.ts';

interface CompensatoryToolboxProps {
  defaultOpen?: boolean;
}

export const CompensatoryToolbox: React.FC<CompensatoryToolboxProps> = ({ defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [activeTab, setActiveTab] = useState<'calc' | 'pitagorica' | 'formule'>('calc');

  // Calculator State
  const [calcInput, setCalcInput] = useState<string>('');
  const [calcResult, setCalcResult] = useState<string | null>(null);

  // Pitagorica Table Hover/Select State
  const [selectedRow, setSelectedRow] = useState<number | null>(null);
  const [selectedCol, setSelectedCol] = useState<number | null>(null);

  const handleCalcButton = (val: string) => {
    soundFx.playClick();
    if (val === 'C') {
      setCalcInput('');
      setCalcResult(null);
    } else if (val === '⌫') {
      setCalcInput((prev) => prev.slice(0, -1));
    } else if (val === '=') {
      try {
        let balanced = calcInput;
        const opens = (balanced.match(/\(/g) || []).length;
        const closes = (balanced.match(/\)/g) || []).length;
        if (opens > closes) {
          balanced += ')'.repeat(opens - closes);
        }

        const sanitized = balanced
          .replace(/×/g, '*')
          .replace(/÷/g, '/')
          .replace(/√\(([^)]+)\)/g, 'Math.sqrt($1)')
          .replace(/√(\d+(?:\.\d+)?)/g, 'Math.sqrt($1)')
          .replace(/\^2/g, '**2')
          .replace(/(^|[+\-*/(\s])0+(\d)/g, '$1$2');

        const withoutSafeFns = sanitized.replace(/Math\.sqrt/g, '');
        if (/^[0-9+\-*/().\s]+$/.test(withoutSafeFns)) {
          const res = Function(`"use strict"; return (${sanitized})`)();
          if (typeof res === 'number' && Number.isFinite(res)) {
            const formatted = Number.isInteger(res) ? String(res) : Number(res.toFixed(3)).toString();
            setCalcResult(formatted);
          } else {
            setCalcResult('Errore');
          }
        } else {
          setCalcResult('Errore');
        }
      } catch {
        setCalcResult('Errore');
      }
    } else if (val === '√') {
      setCalcInput((prev) => (prev && /\d$/.test(prev) ? `√(${prev})` : `${prev}√(`));
    } else if (val === 'x²') {
      setCalcInput((prev) => (prev && !/[+\-*/(]$/.test(prev) ? `${prev}^2` : prev));
    } else {
      setCalcInput((prev) => prev + val);
    }
  };

  return (
    <div className="rounded-xl border border-sky-500/30 bg-slate-900/80 overflow-hidden shadow-md">
      {/* Drawer Toggle Header */}
      <button
        type="button"
        onClick={() => {
          soundFx.playClick();
          setIsOpen(!isOpen);
        }}
        className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-sky-300 hover:text-sky-100 bg-sky-950/30 hover:bg-sky-950/50 transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400">
            <Calculator className="w-3.5 h-3.5" />
          </div>
          <span>Strumenti Compensativi PDP & Supporto Didattico</span>
          <span className="text-[10px] text-sky-400/80 font-normal hidden sm:inline">
            (Calcolatrice assistita, Tavola Pitagorica, Formulario essenziale)
          </span>
        </span>
        {isOpen ? <ChevronUp className="w-4 h-4 text-sky-400" /> : <ChevronDown className="w-4 h-4 text-sky-400" />}
      </button>

      {/* Expanded Toolbox Body */}
      {isOpen && (
        <div className="p-4 space-y-3 border-t border-slate-800 bg-slate-900/90 animate-in fade-in duration-150">
          {/* Navigation Sub-Tabs */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 border-b border-slate-800 pb-2 overflow-x-auto">
            {[
              { id: 'calc', label: 'Calcolatrice Assistita', icon: Calculator },
              { id: 'pitagorica', label: 'Tavola Pitagorica (1-10)', icon: Grid },
              { id: 'formule', label: 'Formulario & Regole', icon: BookOpen },
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    setActiveTab(tab.id as typeof activeTab);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-sky-500 text-slate-950 font-bold shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: CALCOLATRICE COMPENSATIVA */}
          {activeTab === 'calc' && (
            <div className="max-w-xs mx-auto space-y-3 p-3 bg-slate-950 rounded-xl border border-slate-800">
              {/* Display */}
              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 text-right space-y-1">
                <div className="text-xs text-slate-400 font-mono overflow-x-auto min-h-[1.25rem]">
                  {calcInput || '0'}
                </div>
                <div className="text-xl font-bold font-mono text-sky-300 min-h-[1.75rem]">
                  {calcResult !== null ? `= ${calcResult}` : ''}
                </div>
              </div>

              {/* Keypad */}
              <div className="grid grid-cols-4 gap-1.5 text-xs font-mono font-semibold">
                {['C', '⌫', '√', 'x²'].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => handleCalcButton(k)}
                    className="p-2.5 rounded-lg bg-sky-950/60 hover:bg-sky-900 border border-sky-700/50 text-sky-300 transition-colors cursor-pointer active:scale-95"
                  >
                    {k}
                  </button>
                ))}

                {['7', '8', '9', '÷'].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => handleCalcButton(k)}
                    className={`p-2.5 rounded-lg border transition-colors cursor-pointer active:scale-95 ${
                      k === '÷'
                        ? 'bg-amber-950/60 hover:bg-amber-900 border-amber-600/50 text-amber-300'
                        : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                    }`}
                  >
                    {k}
                  </button>
                ))}

                {['4', '5', '6', '×'].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => handleCalcButton(k)}
                    className={`p-2.5 rounded-lg border transition-colors cursor-pointer active:scale-95 ${
                      k === '×'
                        ? 'bg-amber-950/60 hover:bg-amber-900 border-amber-600/50 text-amber-300'
                        : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                    }`}
                  >
                    {k}
                  </button>
                ))}

                {['1', '2', '3', '-'].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => handleCalcButton(k)}
                    className={`p-2.5 rounded-lg border transition-colors cursor-pointer active:scale-95 ${
                      k === '-'
                        ? 'bg-amber-950/60 hover:bg-amber-900 border-amber-600/50 text-amber-300'
                        : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                    }`}
                  >
                    {k}
                  </button>
                ))}

                {['0', '.', '=', '+'].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => handleCalcButton(k)}
                    className={`p-2.5 rounded-lg border transition-colors cursor-pointer active:scale-95 ${
                      k === '='
                        ? 'bg-emerald-500 hover:bg-emerald-400 border-emerald-400 text-slate-950 font-black'
                        : k === '+'
                        ? 'bg-amber-950/60 hover:bg-amber-900 border-amber-600/50 text-amber-300'
                        : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: TAVOLA PITAGORICA INTERATTIVA (1-10) */}
          {activeTab === 'pitagorica' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Tocca una casella per evidenziare riga, colonna e prodotto:</span>
                {selectedRow !== null && selectedCol !== null && (
                  <span className="font-mono text-amber-300 font-bold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-600/40">
                    {selectedRow} × {selectedCol} = {selectedRow * selectedCol}
                  </span>
                )}
              </div>

              <div className="overflow-x-auto p-2 bg-slate-950 rounded-xl border border-slate-800">
                <table className="w-full text-center border-collapse text-[11px] font-mono select-none">
                  <thead>
                    <tr>
                      <th className="p-1 min-w-[26px] bg-slate-900 text-amber-400 border border-slate-800 font-bold">×</th>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((c) => (
                        <th
                          key={c}
                          className={`p-1 min-w-[26px] border border-slate-800 transition-colors ${
                            selectedCol === c ? 'bg-sky-500 text-slate-950 font-bold' : 'bg-slate-900 text-sky-300'
                          }`}
                        >
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((r) => (
                      <tr key={r}>
                        <th
                          className={`p-1 min-w-[26px] border border-slate-800 transition-colors ${
                            selectedRow === r ? 'bg-sky-500 text-slate-950 font-bold' : 'bg-slate-900 text-sky-300'
                          }`}
                        >
                          {r}
                        </th>
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((c) => {
                          const isTarget = selectedRow === r && selectedCol === c;
                          const isInPath = selectedRow === r || selectedCol === c;
                          const isDiagonal = r === c;

                          return (
                            <td
                              key={c}
                              onClick={() => {
                                soundFx.playClick();
                                setSelectedRow(r);
                                setSelectedCol(c);
                              }}
                              className={`p-1.5 min-w-[26px] border border-slate-800 cursor-pointer transition-colors ${
                                isTarget
                                  ? 'bg-amber-400 text-slate-950 font-black scale-110 shadow-md ring-2 ring-amber-300'
                                  : isInPath
                                  ? 'bg-sky-950/80 text-sky-200'
                                  : isDiagonal
                                  ? 'bg-slate-800/60 text-slate-200 font-semibold'
                                  : 'hover:bg-slate-800 text-slate-300'
                              }`}
                            >
                              {r * c}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: FORMULARIO & REGOLE DI SUPPORTO */}
          {activeTab === 'formule' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {/* Geometria Piana */}
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
                  📐 Geometria Piana
                </span>
                <ul className="space-y-1 text-slate-300">
                  <li>• <strong>Rettangolo:</strong> Area = b × h | 2p = 2 × (b + h)</li>
                  <li>• <strong>Triangolo:</strong> Area = (b × h) ÷ 2 | Somma angoli = 180°</li>
                  <li>• <strong>Rombo:</strong> Area = (D × d) ÷ 2</li>
                  <li>• <strong>Teorema di Pitagora:</strong> <span className="inline-flex items-baseline font-mono-math">i = <span className="text-amber-400 font-sans ml-1">√</span><span className="border-t-[1.5px] border-amber-400 px-0.5 -ml-0.5">c₁² + c₂²</span></span> | <span className="inline-flex items-baseline font-mono-math">c = <span className="text-amber-400 font-sans ml-1">√</span><span className="border-t-[1.5px] border-amber-400 px-0.5 -ml-0.5">i² - c₁²</span></span></li>
                </ul>
              </div>

              {/* Aritmetica & Regole dei Segni */}
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <span className="text-[11px] font-bold text-sky-400 uppercase tracking-wider block">
                  🔢 Aritmetica & Segni
                </span>
                <ul className="space-y-1 text-slate-300">
                  <li>• <strong>Regola dei segni:</strong> (+) × (+) = (+) | (-) × (-) = (+) | (+) × (-) = (-)</li>
                  <li>• <strong>Potenze basi uguali:</strong> aᵐ × aⁿ = aᵐ⁺ⁿ | aᵐ ÷ aⁿ = aᵐ⁻ⁿ</li>
                  <li>• <strong>Proporzioni:</strong> a : b = c : d ⟹ a × d = b × c</li>
                  <li>• <strong>Percentuale:</strong> x% di N = (N × x) ÷ 100</li>
                  <li>• <strong>Frazioni inverse:</strong> (a/b) ÷ (c/d) = (a/b) × (d/c)</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
