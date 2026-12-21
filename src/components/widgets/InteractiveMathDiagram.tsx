import React, { useState } from 'react';
import { Sparkles, Scale, GitBranch } from 'lucide-react';

interface InteractiveMathDiagramProps {
  hintType?: string;
  questionText?: string;
  mathExpression?: string;
  puzzleTypeId?: string;
}

export const InteractiveMathDiagram: React.FC<InteractiveMathDiagramProps> = ({
  hintType,
  puzzleTypeId = '',
}) => {
  // Local interactive states for diagrams
  const [highlightedSide, setHighlightedSide] = useState<'a' | 'b' | 'c' | null>(null);
  const [selectedFractionParts, setSelectedFractionParts] = useState<number>(3);
  const [cartesianHover, setCartesianHover] = useState<{ x: number; y: number } | null>(null);

  // Determine which diagram to render
  const isGeometry = hintType === 'triangle-sides' || puzzleTypeId.includes('pitagora') || puzzleTypeId.includes('triangol') || puzzleTypeId.includes('angoli');
  const isFraction = hintType === 'fraction-bars' || puzzleTypeId.includes('frazion');
  const isCartesian = hintType === 'cartesian-point' || puzzleTypeId.includes('cartes') || puzzleTypeId.includes('coordinate');
  const isProportion = hintType === 'proportion-balance' || puzzleTypeId.includes('proporzion');
  const isFactorTree = hintType === 'factor-tree' || puzzleTypeId.includes('mcd') || puzzleTypeId.includes('mcm') || puzzleTypeId.includes('primi');

  if (!isGeometry && !isFraction && !isCartesian && !isProportion && !isFactorTree) {
    return null;
  }

  return (
    <div className="p-4 rounded-xl bg-slate-950/90 border border-amber-500/30 space-y-3 shadow-lg">
      <div className="flex items-center justify-between text-xs font-semibold text-amber-400">
        <span className="flex items-center gap-1.5 uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Diagramma Matematico Interattivo</span>
        </span>
        <span className="text-[10px] text-slate-400 font-normal">
          Tocca gli elementi per esplorare
        </span>
      </div>

      {/* 1. GEOMETRIC TRIANGLE & PYTHAGOREAN EXPLORER */}
      {isGeometry && (
        <div className="space-y-3">
          <div className="relative w-full h-48 bg-slate-900/80 rounded-lg border border-slate-800 flex items-center justify-center overflow-hidden p-2">
            <svg viewBox="0 0 300 170" className="w-full h-full max-w-xs drop-shadow-md select-none">
              {/* Grid backdrop */}
              <defs>
                <pattern id="smallGrid" width="15" height="15" patternUnits="userSpaceOnUse">
                  <path d="M 15 0 L 0 0 0 15" fill="none" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="0.7" />
                </pattern>
              </defs>
              <rect width="300" height="170" fill="url(#smallGrid)" />

              {/* Triangle area shading */}
              <polygon
                points="40,140 240,140 40,30"
                className="fill-amber-500/10 stroke-none"
              />

              {/* Right-angle square symbol at vertex A (40, 140) */}
              <path
                d="M 40,125 L 55,125 L 55,140"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2"
              />
              <circle cx="47" cy="132" r="1.5" fill="#f59e0b" />

              {/* Cateto a (Vertical: A(40,140) to C(40,30)) */}
              <line
                x1="40"
                y1="140"
                x2="40"
                y2="30"
                stroke={highlightedSide === 'a' ? '#38bdf8' : '#64748b'}
                strokeWidth={highlightedSide === 'a' ? '4' : '2.5'}
                className="transition-all pointer-events-none"
              />
              <line
                x1="40"
                y1="140"
                x2="40"
                y2="30"
                stroke="transparent"
                strokeWidth="18"
                className="cursor-pointer"
                onClick={() => setHighlightedSide(highlightedSide === 'a' ? null : 'a')}
              />

              {/* Cateto b (Horizontal: A(40,140) to B(240,140)) */}
              <line
                x1="40"
                y1="140"
                x2="240"
                y2="140"
                stroke={highlightedSide === 'b' ? '#38bdf8' : '#64748b'}
                strokeWidth={highlightedSide === 'b' ? '4' : '2.5'}
                className="transition-all pointer-events-none"
              />
              <line
                x1="40"
                y1="140"
                x2="240"
                y2="140"
                stroke="transparent"
                strokeWidth="18"
                className="cursor-pointer"
                onClick={() => setHighlightedSide(highlightedSide === 'b' ? null : 'b')}
              />

              {/* Ipotenusa c (Diagonal: C(40,30) to B(240,140)) */}
              <line
                x1="40"
                y1="30"
                x2="240"
                y2="140"
                stroke={highlightedSide === 'c' ? '#ec4899' : '#f59e0b'}
                strokeWidth={highlightedSide === 'c' ? '4' : '3'}
                className="transition-all pointer-events-none"
              />
              <line
                x1="40"
                y1="30"
                x2="240"
                y2="140"
                stroke="transparent"
                strokeWidth="18"
                className="cursor-pointer"
                onClick={() => setHighlightedSide(highlightedSide === 'c' ? null : 'c')}
              />

              {/* Vertex Points & Labels */}
              <circle cx="40" cy="140" r="4" fill="#f59e0b" />
              <text x="25" y="152" fill="#e2e8f0" fontSize="12" fontWeight="bold">A (90°)</text>

              <circle cx="240" cy="140" r="4" fill="#38bdf8" />
              <text x="250" y="145" fill="#e2e8f0" fontSize="12" fontWeight="bold">B</text>

              <circle cx="40" cy="30" r="4" fill="#38bdf8" />
              <text x="32" y="20" fill="#e2e8f0" fontSize="12" fontWeight="bold">C</text>

              {/* Side measure indicators */}
              <text
                x="15"
                y="88"
                fill={highlightedSide === 'a' ? '#38bdf8' : '#94a3b8'}
                fontSize="11"
                fontWeight="bold"
                className="cursor-pointer"
                onClick={() => setHighlightedSide('a')}
              >
                Cateto a
              </text>

              <text
                x="125"
                y="158"
                fill={highlightedSide === 'b' ? '#38bdf8' : '#94a3b8'}
                fontSize="11"
                fontWeight="bold"
                className="cursor-pointer"
                onClick={() => setHighlightedSide('b')}
              >
                Cateto b
              </text>

              <text
                x="145"
                y="75"
                fill={highlightedSide === 'c' ? '#ec4899' : '#f59e0b'}
                fontSize="11"
                fontWeight="bold"
                className="cursor-pointer"
                onClick={() => setHighlightedSide('c')}
              >
                Ipotenusa c
              </text>
            </svg>
          </div>

          {/* Interactive controls & Pythagorean theorem badge */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setHighlightedSide(highlightedSide === 'c' ? null : 'c')}
                className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer ${
                  highlightedSide === 'c'
                    ? 'bg-pink-950 border-pink-500 text-pink-300'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                Ipotenusa (c)
              </button>
              <button
                onClick={() => setHighlightedSide(highlightedSide === 'a' ? null : 'a')}
                className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer ${
                  highlightedSide === 'a'
                    ? 'bg-sky-950 border-sky-500 text-sky-300'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                Cateto (a)
              </button>
              <button
                onClick={() => setHighlightedSide(highlightedSide === 'b' ? null : 'b')}
                className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer ${
                  highlightedSide === 'b'
                    ? 'bg-sky-950 border-sky-500 text-sky-300'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                Cateto (b)
              </button>
            </div>

            <div className="font-mono-math text-[11px] bg-slate-900 px-2.5 py-1 rounded border border-amber-500/40 text-amber-300 font-bold flex items-center gap-2">
              <span>c² = a² + b²</span>
              <span className="text-slate-500">⟹</span>
              <span className="inline-flex items-baseline">
                c = <span className="font-sans text-amber-400 ml-1">√</span><span className="border-t-[1.5px] border-amber-400 px-0.5 -ml-0.5">a² + b²</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 2. FRACTION BAR & VISUAL PIE EXPLORER */}
      {isFraction && (
        <div className="space-y-3">
          <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>Barra Frazionaria (Parti colorate: <strong>{selectedFractionParts}/5</strong>)</span>
              <span className="font-mono text-amber-300 font-bold text-sm">{selectedFractionParts} / 5</span>
            </div>

            {/* Segmented Interactive Fraction Bar */}
            <div className="grid grid-cols-5 gap-1.5 h-10 w-full">
              {[0, 1, 2, 3, 4].map((idx) => {
                const isFilled = idx < selectedFractionParts;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedFractionParts(idx + 1)}
                    className={`h-full rounded-md border transition-all cursor-pointer flex items-center justify-center font-mono text-xs font-bold ${
                      isFilled
                        ? 'bg-amber-500 border-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
                        : 'bg-slate-950/80 border-slate-800 text-slate-500 hover:bg-slate-800'
                    }`}
                    title={`Clicca per impostare ${idx + 1}/5`}
                  >
                    1/5
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Clicca sui segmenti per cambiare la frazione</span>
              <span className="text-amber-400 font-bold">Percentuale: {selectedFractionParts * 20}%</span>
            </div>
          </div>
        </div>
      )}

      {/* 3. CARTESIAN COORDINATE PLANE (PIANO CARTESIANO) */}
      {isCartesian && (
        <div className="space-y-2">
          <div className="relative w-full h-48 bg-slate-900/90 rounded-lg border border-slate-800 flex items-center justify-center overflow-hidden">
            <svg
              viewBox="-120 -80 240 160"
              className="w-full h-full max-w-sm select-none touch-none cursor-crosshair"
              onPointerMove={(e) => {
                const svg = e.currentTarget;
                const ctm = svg.getScreenCTM();
                let svgX = 0;
                let svgY = 0;
                if (ctm) {
                  const pt = svg.createSVGPoint();
                  pt.x = e.clientX;
                  pt.y = e.clientY;
                  const transformed = pt.matrixTransform(ctm.inverse());
                  svgX = transformed.x;
                  svgY = transformed.y;
                } else {
                  const rect = svg.getBoundingClientRect();
                  svgX = ((e.clientX - rect.left) / rect.width) * 240 - 120;
                  svgY = ((e.clientY - rect.top) / rect.height) * 160 - 80;
                }
                const gridX = Math.round(svgX / 20);
                const gridY = Math.round(-svgY / 15);
                setCartesianHover({
                  x: Math.max(-5, Math.min(5, gridX)),
                  y: Math.max(-4, Math.min(4, gridY)),
                });
              }}
              onPointerDown={(e) => {
                const svg = e.currentTarget;
                const ctm = svg.getScreenCTM();
                let svgX = 0;
                let svgY = 0;
                if (ctm) {
                  const pt = svg.createSVGPoint();
                  pt.x = e.clientX;
                  pt.y = e.clientY;
                  const transformed = pt.matrixTransform(ctm.inverse());
                  svgX = transformed.x;
                  svgY = transformed.y;
                } else {
                  const rect = svg.getBoundingClientRect();
                  svgX = ((e.clientX - rect.left) / rect.width) * 240 - 120;
                  svgY = ((e.clientY - rect.top) / rect.height) * 160 - 80;
                }
                const gridX = Math.round(svgX / 20);
                const gridY = Math.round(-svgY / 15);
                setCartesianHover({
                  x: Math.max(-5, Math.min(5, gridX)),
                  y: Math.max(-4, Math.min(4, gridY)),
                });
              }}
              onPointerLeave={() => setCartesianHover(null)}
            >
              {/* Grid Lines */}
              {[-4, -3, -2, -1, 1, 2, 3, 4].map((n) => (
                <React.Fragment key={n}>
                  <line x1={n * 20} y1="-75" x2={n * 20} y2="75" stroke="#334155" strokeWidth="0.8" strokeDasharray="2,2" />
                  <line x1="-110" y1={n * 15} x2="110" y2={n * 15} stroke="#334155" strokeWidth="0.8" strokeDasharray="2,2" />
                </React.Fragment>
              ))}

              {/* Main Axes */}
              <line x1="-110" y1="0" x2="110" y2="0" stroke="#94a3b8" strokeWidth="1.8" />
              <line x1="0" y1="-75" x2="0" y2="75" stroke="#94a3b8" strokeWidth="1.8" />

              {/* Arrows */}
              <polygon points="112,0 106,-3 106,3" fill="#94a3b8" />
              <polygon points="0,-76 -3,-70 3,-70" fill="#94a3b8" />

              {/* Axis Labels */}
              <text x="114" y="4" fill="#f59e0b" fontSize="10" fontWeight="bold">X</text>
              <text x="5" y="-68" fill="#f59e0b" fontSize="10" fontWeight="bold">Y</text>
              <text x="-12" y="12" fill="#64748b" fontSize="9">O(0,0)</text>

              {/* Sample Plotted Point P(3, 2) */}
              <circle cx="60" cy="-30" r="5" fill="#38bdf8" className="animate-pulse" />
              <text x="68" y="-30" fill="#38bdf8" fontSize="10" fontWeight="bold">P(3, 2)</text>

              {/* Live Touch / Pointer Coordinate Marker */}
              {cartesianHover && (
                <g className="pointer-events-none">
                  <line
                    x1={cartesianHover.x * 20}
                    y1="0"
                    x2={cartesianHover.x * 20}
                    y2={-cartesianHover.y * 15}
                    stroke="#f59e0b"
                    strokeWidth="0.9"
                    strokeDasharray="2,2"
                  />
                  <line
                    x1="0"
                    y1={-cartesianHover.y * 15}
                    x2={cartesianHover.x * 20}
                    y2={-cartesianHover.y * 15}
                    stroke="#f59e0b"
                    strokeWidth="0.9"
                    strokeDasharray="2,2"
                  />
                  <circle cx={cartesianHover.x * 20} cy={-cartesianHover.y * 15} r="4" fill="#fbbf24" stroke="#0f172a" strokeWidth="1" />
                </g>
              )}

              {/* Quadrant Watermarks */}
              <text x="50" y="-45" fill="rgba(255,255,255,0.1)" fontSize="14" fontWeight="bold">I</text>
              <text x="-65" y="-45" fill="rgba(255,255,255,0.1)" fontSize="14" fontWeight="bold">II</text>
              <text x="-65" y="45" fill="rgba(255,255,255,0.1)" fontSize="14" fontWeight="bold">III</text>
              <text x="50" y="45" fill="rgba(255,255,255,0.1)" fontSize="14" fontWeight="bold">IV</text>
            </svg>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Coordinate cartesiane: <strong>(ascissa x, ordinata y)</strong></span>
            {cartesianHover && (
              <span className="font-mono text-amber-300 font-bold">
                Puntatore: ({cartesianHover.x}, {cartesianHover.y})
              </span>
            )}
          </div>
        </div>
      )}

      {/* 4. PROPORTION BALANCE SCALE */}
      {isProportion && (
        <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-amber-400" />
              <span>Bilancia delle Proporzioni (a : b = c : d)</span>
            </span>
            <span className="font-mono text-amber-300 font-bold">a · d = b · c</span>
          </div>

          <div className="w-full h-24 flex items-center justify-center">
            <svg viewBox="0 0 200 80" className="w-full h-full max-w-xs select-none">
              {/* Fulcrum Stand */}
              <polygon points="100,35 90,65 110,65" fill="#475569" stroke="#64748b" strokeWidth="1" />
              <rect x="80" y="65" width="40" height="6" rx="2" fill="#334155" />

              {/* Horizontal Beam */}
              <line x1="30" y1="35" x2="170" y2="35" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
              <circle cx="100" cy="35" r="4" fill="#fbbf24" />

              {/* Left Pan */}
              <line x1="40" y1="35" x2="40" y2="55" stroke="#94a3b8" strokeWidth="1.5" />
              <path d="M 20,55 C 20,65 60,65 60,55 Z" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="40" y="52" fill="#38bdf8" fontSize="8" fontWeight="bold" textAnchor="middle">Estremi (a·d)</text>

              {/* Right Pan */}
              <line x1="160" y1="35" x2="160" y2="55" stroke="#94a3b8" strokeWidth="1.5" />
              <path d="M 140,55 C 140,65 180,65 180,55 Z" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="160" y="52" fill="#38bdf8" fontSize="8" fontWeight="bold" textAnchor="middle">Medi (b·c)</text>
            </svg>
          </div>
        </div>
      )}

      {/* 5. FACTOR TREE (SCOMPOSIZIONE PRIMI) */}
      {isFactorTree && (
        <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="flex items-center gap-1.5">
              <GitBranch className="w-4 h-4 text-emerald-400" />
              <span>Albero dei Fattori Primi</span>
            </span>
            <span className="text-[11px] text-emerald-400 font-bold">Fattori indivisibili</span>
          </div>

          <div className="flex items-center justify-center p-2">
            <div className="flex flex-col items-center gap-2 text-xs font-mono">
              <div className="px-3 py-1 bg-amber-500/20 border border-amber-500/50 rounded-lg text-amber-300 font-bold">
                Numero Composto
              </div>
              <div className="text-slate-600">↓ rami di scomposizione ↓</div>
              <div className="flex items-center gap-4">
                <span className="w-7 h-7 rounded-full bg-emerald-950 border border-emerald-500 text-emerald-300 flex items-center justify-center font-bold">
                  2
                </span>
                <span className="text-slate-500">×</span>
                <span className="w-7 h-7 rounded-full bg-emerald-950 border border-emerald-500 text-emerald-300 flex items-center justify-center font-bold">
                  3
                </span>
                <span className="text-slate-500">×</span>
                <span className="w-7 h-7 rounded-full bg-emerald-950 border border-emerald-500 text-emerald-300 flex items-center justify-center font-bold">
                  5
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
