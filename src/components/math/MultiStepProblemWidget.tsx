import React, { useState, useEffect } from 'react';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { soundFx } from '../../core/sound.ts';

interface ProblemStage {
  prompt: string;
  options?: string[];
  correctIndex?: number;
  inputType?: 'number';
  expectedValue?: string;
}

interface MultiStepProblemWidgetProps {
  stages: ProblemStage[];
  expectedFinalAnswer: string;
  disabled?: boolean;
  onSubmitFinalAnswer: (userAnswer: string) => void;
}

export const MultiStepProblemWidget: React.FC<MultiStepProblemWidgetProps> = ({
  stages,
  expectedFinalAnswer,
  disabled = false,
  onSubmitFinalAnswer,
}) => {
  const [stageIdx, setStageIdx] = useState(0);
  const [inputVal, setInputVal] = useState('');
  const [stageError, setStageError] = useState<string | null>(null);

  useEffect(() => {
    setStageIdx(0);
    setInputVal('');
    setStageError(null);
  }, [stages]);

  const current = stages[stageIdx];
  if (!current) return null;

  const advanceOrFinish = () => {
    soundFx.playCorrectChime();
    setStageError(null);
    setInputVal('');
    if (stageIdx < stages.length - 1) {
      setStageIdx((s) => s + 1);
    } else {
      onSubmitFinalAnswer(expectedFinalAnswer);
    }
  };

  const handleOptionPick = (optIdx: number) => {
    if (disabled) return;
    if (optIdx === current.correctIndex) {
      advanceOrFinish();
    } else {
      soundFx.playWrongBuzzer();
      setStageError('Rileggi con attenzione il testo del problema prima di scegliere.');
    }
  };

  const handleNumericCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled) return;
    const clean = inputVal.trim().replace(',', '.');
    if (clean === String(current.expectedValue)) {
      advanceOrFinish();
    } else {
      soundFx.playWrongBuzzer();
      setStageError('Il calcolo parziale non corrisponde: ricontrolla i passaggi precedenti.');
    }
  };

  return (
    <div className="p-4 rounded-xl bg-slate-950/90 border border-emerald-500/30 space-y-3">
      {/* Progress Track */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-emerald-300">
          Risoluzione Guidata a Tappe ({stageIdx + 1} di {stages.length})
        </span>
        <div className="flex items-center gap-1">
          {stages.map((_, idx) => (
            <span
              key={idx}
              className={`h-2 w-6 rounded-full ${
                idx < stageIdx ? 'bg-emerald-400' : idx === stageIdx ? 'bg-amber-400' : 'bg-slate-800'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="text-sm font-semibold text-slate-100">{current.prompt}</div>

      {current.options ? (
        <div className="space-y-1.5">
          {current.options.map((opt, idx) => (
            <button
              key={idx}
              type="button"
              disabled={disabled}
              onClick={() => handleOptionPick(idx)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-400/70 text-left text-xs font-medium text-slate-200 flex items-center justify-between gap-2 cursor-pointer transition-colors"
            >
              <span>{opt}</span>
              <ArrowRight className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            </button>
          ))}
        </div>
      ) : (
        <form onSubmit={handleNumericCheck} className="flex items-center gap-2">
          <input
            type="text"
            inputMode="decimal"
            value={inputVal}
            disabled={disabled}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Risultato..."
            className="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 focus:border-amber-400 text-sm font-mono-math font-bold text-amber-300 outline-none"
          />
          <button
            type="submit"
            disabled={disabled || !inputVal.trim()}
            className="px-4 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{stageIdx === stages.length - 1 ? 'Concludi Problema' : 'Avanti'}</span>
          </button>
        </form>
      )}

      {stageError && (
        <div className="text-xs text-rose-300 flex items-center gap-1.5">
          <XCircle className="w-4 h-4 shrink-0" />
          <span>{stageError}</span>
        </div>
      )}
    </div>
  );
};
