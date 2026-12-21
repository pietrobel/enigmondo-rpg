import React, { useRef, useState, useEffect } from 'react';
import { Pen, Eraser, RotateCcw, ChevronDown, ChevronUp, Calculator } from 'lucide-react';

interface MathScratchpadProps {
  defaultOpen?: boolean;
}

export const MathScratchpad: React.FC<MathScratchpadProps> = ({ defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [color, setColor] = useState<string>('#38bdf8');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const targetW = Math.round(rect.width * 2);
      const targetH = Math.round(rect.height * 2);
      if (canvas.width === targetW && canvas.height === targetH) return;

      // Preserve existing drawing if resizing
      let snapshot: HTMLCanvasElement | null = null;
      if (canvas.width > 0 && canvas.height > 0) {
        snapshot = document.createElement('canvas');
        snapshot.width = canvas.width;
        snapshot.height = canvas.height;
        const snapCtx = snapshot.getContext('2d');
        snapCtx?.drawImage(canvas, 0, 0);
      }

      canvas.width = targetW;
      canvas.height = targetH;
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (snapshot) {
        ctx.drawImage(snapshot, 0, 0, rect.width, rect.height);
      }
    };

    resizeCanvas();
    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [isOpen]);

  const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unsupported
    }
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    isDrawingRef.current = true;
    lastPointRef.current = { x, y };

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.arc(x, y, tool === 'eraser' ? 8 : 1.25, 0, Math.PI * 2);
      ctx.fillStyle = tool === 'eraser' ? '#090d16' : color;
      ctx.fill();
    }
  };

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(x, y);

    if (tool === 'eraser') {
      ctx.strokeStyle = '#090d16'; // background color
      ctx.lineWidth = 16;
    } else {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
    }

    ctx.stroke();
    lastPointRef.current = { x, y };
  };

  const stopDrawing = (e?: React.PointerEvent<HTMLCanvasElement>) => {
    if (e && canvasRef.current) {
      try {
        if (canvasRef.current.hasPointerCapture(e.pointerId)) {
          canvasRef.current.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
    }
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/70 overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-300 hover:text-slate-100 bg-slate-900/60 hover:bg-slate-900 transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2">
          <Calculator className="w-4 h-4 text-amber-400" />
          <span>Lavagna di Bozza per i Calcoli</span>
          <span className="text-[10px] text-amber-400/80 font-normal hidden sm:inline">
            (Disegna, scrivi o fai conti a colonna)
          </span>
        </span>
        {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {isOpen && (
        <div className="p-3 space-y-2 border-t border-slate-800 animate-in fade-in duration-150">
          {/* Toolbar */}
          <div className="flex items-center justify-between gap-2 text-xs flex-wrap">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setTool('pen')}
                className={`p-1.5 rounded-lg border transition-colors cursor-pointer flex items-center gap-1 ${
                  tool === 'pen'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
                title="Penna per scrivere"
              >
                <Pen className="w-3.5 h-3.5" />
                <span className="text-[11px] font-medium hidden sm:inline">Penna</span>
              </button>

              <button
                type="button"
                onClick={() => setTool('eraser')}
                className={`p-1.5 rounded-lg border transition-colors cursor-pointer flex items-center gap-1 ${
                  tool === 'eraser'
                    ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
                title="Gomma per cancellare"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span className="text-[11px] font-medium hidden sm:inline">Gomma</span>
              </button>

              {/* Color pickers */}
              {tool === 'pen' && (
                <div className="flex items-center gap-1 ml-1">
                  {['#38bdf8', '#f59e0b', '#10b981', '#f43f5e', '#ffffff'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-5 h-5 rounded-full border cursor-pointer transition-transform ${
                        color === c ? 'scale-125 border-white ring-1 ring-white/50' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c }}
                      title={`Colore ${c}`}
                    />
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={clearCanvas}
              className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
              title="Pulisci tutto il foglio"
            >
              <RotateCcw className="w-3 h-3 text-slate-400" />
              <span>Cancella Tutto</span>
            </button>
          </div>

          {/* Canvas area */}
          <div className="relative w-full h-40 bg-[#090d16] rounded-lg border border-slate-800 overflow-hidden cursor-crosshair">
            <canvas
              ref={canvasRef}
              onPointerDown={startDrawing}
              onPointerMove={draw}
              onPointerUp={stopDrawing}
              onPointerLeave={stopDrawing}
              onPointerCancel={stopDrawing}
              className="w-full h-full touch-none"
            />
            <div className="absolute bottom-1 right-2 text-[10px] text-slate-600 pointer-events-none select-none font-mono">
              Foglietto di bozza libero
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
