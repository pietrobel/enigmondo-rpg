import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Delete, RotateCcw } from 'lucide-react';

interface SteleDigitsConsoleProps {
  value: string;
  expectedTokens: string[];
  errorMsg: string | null;
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
  onClearError: () => void;
}

const STELE_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

export const SteleDigitsConsole: React.FC<SteleDigitsConsoleProps> = ({
  value,
  expectedTokens,
  errorMsg,
  onChange,
  onSubmit,
  onClearError,
}) => {
  const [wrongDigit, setWrongDigit] = useState<string | null>(null);
  const [steleFeedback, setSteleFeedback] = useState<string | null>(null);
  const flashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const handleDigitClick = (digit: string) => {
    onClearError();
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }

    const candidate = `${value}${digit}`;
    const hasExpectedList = expectedTokens.length > 0;
    const isPrefixValid =
      !hasExpectedList || expectedTokens.some((token) => token.startsWith(candidate));

    if (isPrefixValid) {
      setWrongDigit(null);
      setSteleFeedback(null);
      onChange(candidate);
      return;
    }

    // Mostra in rosso la sola cifra errata e azzera soltanto quella cifra lasciando intatto il prefisso valido
    setWrongDigit(digit);
    setSteleFeedback(
      `La cifra "${digit}" non corrisponde alla posizione successiva: solo quella cifra è stata annullata.`
    );
    flashTimerRef.current = window.setTimeout(() => {
      setWrongDigit(null);
      flashTimerRef.current = null;
    }, 850);
  };

  const handleBackspace = () => {
    onClearError();
    setWrongDigit(null);
    setSteleFeedback(null);
    onChange(value.slice(0, -1));
  };

  const handleClear = () => {
    onClearError();
    setWrongDigit(null);
    setSteleFeedback(null);
    onChange('');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        onSubmit();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigitClick(e.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const chars = value.split('');
  const activeFeedback = errorMsg ?? steleFeedback;

  return (
    <div
      data-testid="console-stele-digits"
      className="rounded-[1.1cqh] bg-stone-900/95 border border-stone-500/75 px-[1.05cqw] py-[0.8cqh] space-y-[0.65cqh]"
    >
      <div className="flex items-center justify-between gap-[0.8cqw]">
        <div className="text-[1.45cqh] font-bold uppercase tracking-wider text-amber-200">
          Cifre incise sulla stele (clicca nell’ordine)
        </div>
        <div
          data-testid="keypad-display"
          className="min-w-[12cqw] min-h-[3.8cqh] rounded-[0.7cqh] bg-stone-950 border border-amber-400/60 px-[0.85cqw] flex items-center justify-end gap-[0.35cqw] font-mono text-[2.2cqh] font-bold text-amber-200"
        >
          {chars.length > 0 ? (
            chars.map((ch, idx) => (
              <span
                key={`${ch}-${idx}`}
                data-testid={`stele-accepted-digit-${idx}`}
                className="px-[0.45cqw] py-[0.1cqh] rounded-[0.45cqh] bg-emerald-900/80 border border-emerald-400/70 text-emerald-100"
              >
                {ch}
              </span>
            ))
          ) : (
            <span className="text-stone-400 text-[1.55cqh] font-sans">
              Seleziona le cifre...
            </span>
          )}
          {wrongDigit && (
            <span
              data-testid="stele-wrong-slot"
              className="px-[0.45cqw] py-[0.1cqh] rounded-[0.45cqh] bg-rose-700 border border-rose-300 text-rose-50 animate-pulse"
            >
              {wrongDigit}
            </span>
          )}
        </div>
      </div>

      {activeFeedback && (
        <div
          data-testid="keypad-feedback"
          role="status"
          className="rounded-[0.75cqh] bg-rose-950/90 border border-rose-500/75 px-[0.85cqw] py-[0.4cqh] text-[1.55cqh] text-rose-100 font-medium"
        >
          {activeFeedback}
        </div>
      )}

      <div className="grid grid-cols-5 gap-[0.45cqw]">
        {STELE_DIGITS.map((digit) => {
          const isWrong = wrongDigit === digit;
          return (
            <button
              key={digit}
              type="button"
              data-testid={`stele-digit-btn-${digit}`}
              data-wrong-digit={isWrong ? 'true' : 'false'}
              onClick={() => handleDigitClick(digit)}
              className={`min-h-[4.2cqh] rounded-[0.75cqh] border-2 font-mono text-[2.05cqh] font-bold cursor-pointer transition-colors ${
                isWrong
                  ? 'bg-rose-700 border-rose-300 text-rose-50 shadow-[0_0_12px_rgba(244,63,94,0.65)]'
                  : 'bg-stone-800 hover:bg-stone-700 border-stone-500/80 text-amber-100'
              }`}
            >
              {digit}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-[0.55cqw]">
        <button
          type="button"
          onClick={handleBackspace}
          className="min-h-[4.0cqh] px-[0.75cqw] rounded-[0.8cqh] bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-100 font-semibold text-[1.62cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer"
        >
          <Delete className="w-[1.65cqh] h-[1.65cqh]" aria-hidden="true" />
          <span>Cancella</span>
        </button>

        <button
          type="button"
          onClick={handleClear}
          className="min-h-[4.0cqh] px-[0.75cqw] rounded-[0.8cqh] bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-100 font-semibold text-[1.62cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer"
        >
          <RotateCcw className="w-[1.65cqh] h-[1.65cqh]" aria-hidden="true" />
          <span>Svuota</span>
        </button>

        <button
          type="button"
          onClick={onSubmit}
          data-testid="keypad-submit-btn"
          className="min-h-[4.0cqh] px-[0.75cqw] rounded-[0.8cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[1.72cqh] flex items-center justify-center gap-[0.35cqw] cursor-pointer shadow-md"
        >
          <CheckCircle2 className="w-[1.75cqh] h-[1.75cqh]" aria-hidden="true" />
          <span>Incidi sulla stele</span>
        </button>
      </div>
    </div>
  );
};
