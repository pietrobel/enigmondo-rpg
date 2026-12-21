import React, { useEffect, useState } from 'react';
import { CheckCircle2, Delete, RotateCcw } from 'lucide-react';

interface ChalkboardTilesConsoleProps {
  value: string;
  errorMsg: string | null;
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
  onClearError: () => void;
}

const GRID_SLOTS = 6;
const DIGIT_TILES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const SYMBOL_TILES = ['-', '/', ','];
const FRACTION_TILES = ['1/2', '1/3', '2/3', '1/4', '3/4', '1/5', '3/5'];

function parseTilesFromString(raw: string): string[] {
  const cells = Array.from({ length: GRID_SLOTS }, () => '');
  let cursor = 0;
  let cellIdx = 0;
  while (cursor < raw.length && cellIdx < GRID_SLOTS) {
    const matchedFrac = FRACTION_TILES.find((frac) => raw.startsWith(frac, cursor));
    if (matchedFrac) {
      cells[cellIdx++] = matchedFrac;
      cursor += matchedFrac.length;
    } else {
      cells[cellIdx++] = raw[cursor];
      cursor += 1;
    }
  }
  return cells;
}

export const ChalkboardTilesConsole: React.FC<ChalkboardTilesConsoleProps> = ({
  value,
  errorMsg,
  onChange,
  onSubmit,
  onClearError,
}) => {
  const [cells, setCells] = useState<string[]>(() => parseTilesFromString(value));
  const [selectedCellIdx, setSelectedCellIdx] = useState<number>(0);

  useEffect(() => {
    const joined = cells.join('');
    if (joined !== value) {
      setCells(parseTilesFromString(value));
    }
  }, [value]);

  const commitCells = (nextCells: string[], nextSelectIdx?: number) => {
    onClearError();
    setCells(nextCells);
    if (typeof nextSelectIdx === 'number') {
      setSelectedCellIdx(nextSelectIdx);
    }
    onChange(nextCells.join(''));
  };

  const placeTileAt = (token: string, preferredIdx?: number) => {
    const targetIdx =
      typeof preferredIdx === 'number'
        ? preferredIdx
        : !cells[selectedCellIdx]
        ? selectedCellIdx
        : cells.findIndex((c) => !c);
    if (targetIdx < 0 || targetIdx >= GRID_SLOTS) return;
    const next = [...cells];
    next[targetIdx] = token;
    const nextEmpty = next.findIndex((c, i) => i > targetIdx && !c);
    const fallbackEmpty = next.findIndex((c) => !c);
    const nextFocus = nextEmpty >= 0 ? nextEmpty : fallbackEmpty >= 0 ? fallbackEmpty : targetIdx;
    commitCells(next, nextFocus);
  };

  const clearLastTile = () => {
    const next = [...cells];
    for (let i = GRID_SLOTS - 1; i >= 0; i--) {
      if (next[i]) {
        next[i] = '';
        commitCells(next, i);
        return;
      }
    }
  };

  const clearBoard = () => {
    commitCells(Array.from({ length: GRID_SLOTS }, () => ''), 0);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        onSubmit();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        clearLastTile();
      } else if (/^[0-9]$/.test(e.key) || ['-', '/', ','].includes(e.key)) {
        e.preventDefault();
        placeTileAt(e.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div
      data-testid="console-chalkboard-tiles"
      className="rounded-[1.1cqh] bg-[#14231d]/96 border-2 border-[#8b5a34] px-[1.05cqw] py-[0.8cqh] space-y-[0.6cqh]"
    >
      <div className="flex items-center justify-between gap-[0.8cqw]">
        <div className="text-[1.45cqh] font-bold uppercase tracking-wider text-emerald-200">
          Griglia sulla lavagna · Trascina o clicca le tessere
        </div>
        <div
          data-testid="keypad-display"
          className="px-[0.85cqw] py-[0.22cqh] rounded-[0.65cqh] bg-slate-950 border border-emerald-400/55 font-mono text-[2.05cqh] font-bold text-amber-200"
        >
          {cells.join('') || <span className="text-slate-500 text-[1.5cqh] font-sans">Griglia vuota</span>}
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

      {/* Griglia a 6 caselle sulla lavagna */}
      <div
        data-testid="chalkboard-drop-grid"
        className="grid grid-cols-6 gap-[0.45cqw] rounded-[0.85cqh] bg-[#101c17] border border-emerald-700/60 p-[0.55cqh]"
      >
        {cells.map((token, idx) => {
          const isSelected = idx === selectedCellIdx;
          return (
            <button
              key={`cell-${idx}`}
              type="button"
              data-testid={`chalkboard-cell-${idx}`}
              draggable={Boolean(token)}
              onDragStart={(e) => {
                if (!token) return;
                e.dataTransfer.setData('text/plain', token);
                e.dataTransfer.setData('application/x-source-cell', String(idx));
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const droppedToken = e.dataTransfer.getData('text/plain');
                if (!droppedToken) return;
                const sourceCellRaw = e.dataTransfer.getData('application/x-source-cell');
                const next = [...cells];
                if (sourceCellRaw !== '') {
                  const srcIdx = Number(sourceCellRaw);
                  if (Number.isInteger(srcIdx) && srcIdx >= 0 && srcIdx < GRID_SLOTS) {
                    const prevDest = next[idx];
                    next[idx] = droppedToken;
                    next[srcIdx] = prevDest;
                    commitCells(next, idx);
                    return;
                  }
                }
                placeTileAt(droppedToken, idx);
              }}
              onClick={() => {
                if (token) {
                  const next = [...cells];
                  next[idx] = '';
                  commitCells(next, idx);
                } else {
                  setSelectedCellIdx(idx);
                }
              }}
              title={token ? `Rimuovi tessera ${token}` : `Casella ${idx + 1}`}
              className={`min-h-[4.6cqh] rounded-[0.7cqh] border-2 font-mono text-[2.05cqh] font-bold flex items-center justify-center cursor-pointer transition-colors ${
                token
                  ? 'bg-[#e7dec6] border-amber-400 text-slate-950 shadow-sm'
                  : isSelected
                  ? 'bg-emerald-950/75 border-amber-300 text-amber-200 border-dashed'
                  : 'bg-slate-900/75 border-emerald-700/60 text-slate-500 border-dashed'
              }`}
            >
              {token || '·'}
            </button>
          );
        })}
      </div>

      {/* Vassoio tessere numeri e frazioni */}
      <div data-testid="chalkboard-tile-tray" className="space-y-[0.45cqh]">
        <div className="grid grid-cols-10 gap-[0.35cqw]">
          {DIGIT_TILES.map((tile) => (
            <button
              key={tile}
              type="button"
              draggable
              data-testid={`chalkboard-tile-${tile}`}
              onDragStart={(e) => e.dataTransfer.setData('text/plain', tile)}
              onClick={() => placeTileAt(tile)}
              className="min-h-[3.7cqh] rounded-[0.65cqh] bg-[#f0e5ca] hover:bg-amber-200 border border-[#9c7238] text-slate-950 font-mono text-[1.85cqh] font-bold cursor-grab active:cursor-grabbing shadow-sm"
            >
              {tile}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-10 gap-[0.35cqw]">
          {SYMBOL_TILES.map((tile) => (
            <button
              key={tile}
              type="button"
              draggable
              data-testid={`chalkboard-tile-${tile}`}
              onDragStart={(e) => e.dataTransfer.setData('text/plain', tile)}
              onClick={() => placeTileAt(tile)}
              className="min-h-[3.6cqh] rounded-[0.65cqh] bg-sky-200 hover:bg-sky-100 border border-sky-500 text-slate-950 font-mono text-[1.85cqh] font-bold cursor-grab active:cursor-grabbing"
            >
              {tile}
            </button>
          ))}
          {FRACTION_TILES.map((tile) => (
            <button
              key={tile}
              type="button"
              draggable
              data-testid={`chalkboard-tile-${tile.replace('/', '_')}`}
              onDragStart={(e) => e.dataTransfer.setData('text/plain', tile)}
              onClick={() => placeTileAt(tile)}
              className="min-h-[3.6cqh] rounded-[0.65cqh] bg-amber-200 hover:bg-amber-100 border border-amber-600 text-slate-950 font-mono text-[1.55cqh] font-bold cursor-grab active:cursor-grabbing"
            >
              {tile}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-[0.55cqw]">
        <button
          type="button"
          onClick={clearLastTile}
          className="min-h-[3.9cqh] px-[0.75cqw] rounded-[0.8cqh] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold text-[1.6cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer"
        >
          <Delete className="w-[1.6cqh] h-[1.6cqh]" aria-hidden="true" />
          <span>Togli ultima</span>
        </button>

        <button
          type="button"
          onClick={clearBoard}
          className="min-h-[3.9cqh] px-[0.75cqw] rounded-[0.8cqh] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold text-[1.6cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer"
        >
          <RotateCcw className="w-[1.6cqh] h-[1.6cqh]" aria-hidden="true" />
          <span>Pulisci</span>
        </button>

        <button
          type="button"
          onClick={onSubmit}
          data-testid="keypad-submit-btn"
          className="min-h-[3.9cqh] px-[0.75cqw] rounded-[0.8cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[1.72cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer shadow-md"
        >
          <CheckCircle2 className="w-[1.72cqh] h-[1.72cqh]" aria-hidden="true" />
          <span>Verifica lavagna</span>
        </button>
      </div>
    </div>
  );
};
