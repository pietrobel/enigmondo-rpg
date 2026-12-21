import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ShoppingBag,
  Percent,
  Tag,
  Plus,
  Minus,
  RotateCcw,
  Lightbulb,
  CheckCircle2,
  AlertCircle,
  Trophy,
  ChevronRight,
  Coins,
  BookOpen,
  X,
  Star,
  Clock,
  Sparkles,
} from 'lucide-react';
import { soundFx } from '../../core/sound.ts';
import {
  MarketCatalogItem,
  MarketLevel,
  HANDCRAFTED_MARKET_LEVELS,
  computeMarketCartSummary,
} from './marketData.ts';

interface LegacyMarketItem {
  name: string;
  emoji: string;
  unitPrice: number;
  quantity?: number;
}

interface MarketMathGameProps {
  initialLevelIndex?: number; // 0..11
  onLevelComplete?: (levelNum: number, stagesCompleted: number, starsEarned: number) => void;
  onSolveSuccess?: (attempts: number, secondsTaken: number) => void;
  items?: LegacyMarketItem[];
  discountPercent?: number;
  budgetCoins?: number;
  questionContext?: string;
}

function buildLegacyMarketLevel(
  items: LegacyMarketItem[],
  discountPercent: number,
  budgetCoins: number,
  questionContext?: string
): MarketLevel {
  const catalog: MarketCatalogItem[] = items.map((it, idx) => ({
    id: `leg_${idx}`,
    name: it.name,
    emoji: it.emoji || '🧺',
    unitPrice: it.unitPrice,
    discountPercent: discountPercent > 0 ? discountPercent : undefined,
  }));

  const req: Record<string, number> = {};
  for (let i = 0; i < items.length; i++) {
    req[`leg_${i}`] = items[i].quantity || 1;
  }
  const summary = computeMarketCartSummary(catalog, req);
  const paid = Math.max(budgetCoins, summary.netTotal + 10);

  return {
    id: 'legacy_market_lvl',
    levelNumber: 1,
    nameItalian: 'Bottega Reale di Summaterra',
    loreItalian: questionContext || 'Componi la spesa richiesta e calcola il resto al banco.',
    difficulty: 'Medio',
    mode: 'SHOPPING_CHANGE',
    paidCoins: paid,
    items: catalog,
    requiredQuantities: req,
    suggestedSolution: req,
    hints: [
      'Inserisci nel cesto esattamente le quantità indicate nella lista della spesa.',
      discountPercent > 0
        ? `Calcola il subtotale lordo (${summary.grossTotal} fiorini) e applica lo sconto del ${discountPercent}%.`
        : `Somma i prezzi di tutti gli articoli: ${summary.grossTotal} fiorini.`,
      `La spesa netta è ${summary.netTotal} fiorini: sottraila da ${paid} per ottenere ${paid - summary.netTotal} fiorini di resto.`,
    ],
    ruleExplanationItalian: `Spesa netta = ${summary.netTotal} fiorini; Resto da ${paid} = ${paid - summary.netTotal} fiorini.`,
  };
}

export const MarketMathGame: React.FC<MarketMathGameProps> = ({
  initialLevelIndex = 0,
  onLevelComplete,
  onSolveSuccess,
  items: legacyItems,
  discountPercent = 0,
  budgetCoins = 60,
  questionContext,
}) => {
  const isLegacySingle = Boolean(legacyItems && legacyItems.length > 0 && initialLevelIndex === 0 && !onLevelComplete);

  const [levelNumber, setLevelNumber] = useState<number>(() =>
    Math.max(1, Math.min(HANDCRAFTED_MARKET_LEVELS.length, initialLevelIndex + 1))
  );

  const currentLevel = useMemo<MarketLevel>(() => {
    if (isLegacySingle && legacyItems) {
      return buildLegacyMarketLevel(legacyItems, discountPercent, budgetCoins, questionContext);
    }
    return HANDCRAFTED_MARKET_LEVELS[levelNumber - 1] || HANDCRAFTED_MARKET_LEVELS[0];
  }, [isLegacySingle, legacyItems, discountPercent, budgetCoins, questionContext, levelNumber]);

  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [changeInput, setChangeInput] = useState<string>('0');
  const [revealedHints, setRevealedHints] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [seconds, setSeconds] = useState<number>(0);
  const [isSolved, setIsSolved] = useState<boolean>(false);
  const [earnedStars, setEarnedStars] = useState<number>(3);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showTutorial, setShowTutorial] = useState<boolean>(false);

  const resetLevelState = useCallback(() => {
    setQuantities({});
    setChangeInput('0');
    setRevealedHints(0);
    setAttempts(0);
    setSeconds(0);
    setIsSolved(false);
    setErrorMessage(null);
  }, []);

  useEffect(() => {
    resetLevelState();
  }, [currentLevel.id, resetLevelState]);

  useEffect(() => {
    if (!showTutorial) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setShowTutorial(false);
      }
    };
    window.addEventListener('keydown', handleEsc, true);
    return () => window.removeEventListener('keydown', handleEsc, true);
  }, [showTutorial]);

  useEffect(() => {
    if (isSolved) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [isSolved]);

  const cartSummary = useMemo(
    () => computeMarketCartSummary(currentLevel.items, quantities),
    [currentLevel.items, quantities]
  );

  const adjustQty = (itemId: string, delta: number) => {
    if (isSolved) return;
    soundFx.playClick();
    setQuantities((prev) => {
      const next = Math.max(0, Math.min(12, (prev[itemId] || 0) + delta));
      return { ...prev, [itemId]: next };
    });
    setErrorMessage(null);
  };

  const adjustChange = (delta: number) => {
    if (isSolved) return;
    soundFx.playClick();
    const cur = parseInt(changeInput, 10) || 0;
    setChangeInput(String(Math.max(0, cur + delta)));
    setErrorMessage(null);
  };

  const handleSelectLevel = (lvlNum: number) => {
    soundFx.playClick();
    setLevelNumber(lvlNum);
  };

  const handleRevealHint = () => {
    soundFx.playClick();
    setRevealedHints((prev) => Math.min(3, prev + 1));
  };

  const handleCheckout = () => {
    if (isSolved) return;
    const nextAtt = attempts + 1;
    setAttempts(nextAtt);

    const totalCount = Object.values(quantities).reduce((a, b) => a + b, 0);
    if (totalCount === 0) {
      soundFx.playWrongBuzzer();
      setErrorMessage('Il cesto è vuoto! Usa i pulsanti + per inserire i prodotti prima di andare alla cassa.');
      return;
    }

    if (currentLevel.mode === 'EXACT_BUDGET') {
      const target = currentLevel.targetTotal || 0;
      if (cartSummary.netTotal < target) {
        soundFx.playWrongBuzzer();
        const diff = target - cartSummary.netTotal;
        setErrorMessage(
          `Mancano ${diff} fiorin${diff === 1 ? 'o' : 'i'} nel cesto (totale attuale ${cartSummary.netTotal} su ${target} fiorini).`
        );
        return;
      }
      if (cartSummary.netTotal > target) {
        soundFx.playWrongBuzzer();
        const diff = cartSummary.netTotal - target;
        setErrorMessage(
          `Hai speso ${diff} fiorin${diff === 1 ? 'o' : 'i'} di troppo! Togli qualche articolo per arrivare esattamente a ${target} fiorini.`
        );
        return;
      }
    } else {
      // SHOPPING_CHANGE: verify required shopping list first, then exact change
      const req = currentLevel.requiredQuantities || {};
      for (const item of currentLevel.items) {
        const expectedQty = req[item.id] || 0;
        const actualQty = quantities[item.id] || 0;
        if (actualQty < expectedQty) {
          soundFx.playWrongBuzzer();
          const missing = expectedQty - actualQty;
          setErrorMessage(
            `Controlla la lista della spesa: manca${missing === 1 ? '' : 'no'} ${missing} × ${item.name} nel cesto.`
          );
          return;
        }
        if (actualQty > expectedQty) {
          soundFx.playWrongBuzzer();
          const extra = actualQty - expectedQty;
          setErrorMessage(
            expectedQty === 0
              ? `${item.name} non è nella lista della spesa: rimuovilo dal cesto.`
              : `Hai inserito ${extra} × ${item.name} in più rispetto alla lista (richiesti ${expectedQty}).`
          );
          return;
        }
      }

      const paid = currentLevel.paidCoins || 0;
      const expectedChange = paid - cartSummary.netTotal;
      const enteredChange = parseInt(changeInput, 10);
      if (Number.isNaN(enteredChange)) {
        soundFx.playWrongBuzzer();
        setErrorMessage('Inserisci il valore numerico del resto da ricevere alla cassa.');
        return;
      }
      if (enteredChange !== expectedChange) {
        soundFx.playWrongBuzzer();
        const diff = Math.abs(enteredChange - expectedChange);
        setErrorMessage(
          enteredChange < expectedChange
            ? `Spesa netta = ${cartSummary.netTotal} fiorini su ${paid} pagati: nel tuo resto mancano ${diff} fiorini.`
            : `Spesa netta = ${cartSummary.netTotal} fiorini su ${paid} pagati: hai indicato ${diff} fiorini di resto in più.`
        );
        return;
      }
    }

    // Solved!
    soundFx.playVictoryFanfare();
    const stars = nextAtt <= 1 ? 3 : nextAtt === 2 ? 2 : 1;
    setEarnedStars(stars);
    setIsSolved(true);
    setErrorMessage(null);
    onLevelComplete?.(currentLevel.levelNumber, 8, stars);
    onSolveSuccess?.(nextAtt, seconds);
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-2.5 text-slate-100 select-none">
      {/* Header & 12-Level Progress Strip */}
      <div className="rounded-xl bg-slate-950/90 border border-amber-500/35 px-3 py-2 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="p-1.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-400 shrink-0">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-bold text-amber-200 truncate">
                Bottega Reale · Lv.{currentLevel.levelNumber} {currentLevel.nameItalian}
              </h3>
              <p className="text-[11px] text-slate-400 truncate">{currentLevel.loreItalian}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="flex items-center gap-1 px-2 py-1 rounded bg-slate-900 border border-slate-800 text-[11px] font-mono-math text-slate-300">
              <Clock className="w-3 h-3 text-amber-400" />
              {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                setShowTutorial(true);
              }}
              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Regole</span>
            </button>

            <button
              type="button"
              onClick={handleRevealHint}
              disabled={revealedHints >= 3 || isSolved}
              className="px-2 py-1 rounded bg-amber-950/60 hover:bg-amber-900/70 disabled:opacity-45 border border-amber-600/40 text-[11px] font-semibold text-amber-300 flex items-center gap-1 cursor-pointer"
              title="Scopri un indizio alla volta (massimo 3)"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Indizio ({revealedHints}/3)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                resetLevelState();
              }}
              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold text-slate-300 flex items-center gap-1 cursor-pointer"
              title="Svuota cesto e ricomincia livello"
            >
              <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
            </button>
          </div>
        </div>

        {!isLegacySingle && (
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {HANDCRAFTED_MARKET_LEVELS.map((lvl) => {
                const active = lvl.levelNumber === levelNumber;
                const isBoss = lvl.levelNumber === 12;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => handleSelectLevel(lvl.levelNumber)}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors cursor-pointer shrink-0 ${
                      active
                        ? 'bg-amber-400 text-slate-950'
                        : isBoss
                        ? 'bg-rose-950/60 hover:bg-rose-900/70 border border-rose-700/50 text-rose-300'
                        : 'bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300'
                    }`}
                  >
                    {isBoss ? 'L12★' : `L${lvl.levelNumber}`}
                  </button>
                );
              })}
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-amber-300 shrink-0">
              {currentLevel.difficulty}
            </span>
          </div>
        )}
      </div>

      {/* Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        {/* Left: Merchant Shelf + Progressive Hints */}
        <div className="lg:col-span-7 rounded-xl bg-slate-950 border border-slate-800 p-3.5 flex flex-col justify-between gap-3">
          <div className="space-y-2.5">
            {/* Objective Banner */}
            <div className="p-2.5 rounded-xl bg-amber-950/25 border border-amber-500/35 flex flex-wrap items-center justify-between gap-2 text-xs">
              {currentLevel.mode === 'EXACT_BUDGET' ? (
                <div className="flex items-center gap-2 text-amber-200">
                  <Coins className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    Obiettivo Spesa Esatta:{' '}
                    <strong className="text-amber-300 font-mono-math text-sm">
                      {currentLevel.targetTotal} fiorini
                    </strong>
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-amber-200">
                  <Coins className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    Lista della Spesa · Paghi con{' '}
                    <strong className="text-amber-300 font-mono-math text-sm">
                      {currentLevel.paidCoins} fiorini
                    </strong>
                  </span>
                </div>
              )}
              <span className="text-[11px] font-mono-math text-slate-300">
                Nel cesto: <strong className="text-emerald-300">{cartSummary.netTotal} 🪙</strong>
              </span>
            </div>

            {/* Required Shopping List strip when mode = SHOPPING_CHANGE */}
            {currentLevel.mode === 'SHOPPING_CHANGE' && currentLevel.requiredQuantities && (
              <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-slate-400 font-bold mr-1">Lista richiesta:</span>
                {currentLevel.items
                  .filter((it) => (currentLevel.requiredQuantities?.[it.id] || 0) > 0)
                  .map((it) => {
                    const targetQ = currentLevel.requiredQuantities![it.id];
                    const curQ = quantities[it.id] || 0;
                    const match = curQ === targetQ;
                    return (
                      <span
                        key={it.id}
                        className={`px-2 py-0.5 rounded border font-semibold ${
                          match
                            ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                            : 'bg-slate-950 border-slate-700 text-slate-200'
                        }`}
                      >
                        {it.emoji} {targetQ}× {it.name}
                      </span>
                    );
                  })}
              </div>
            )}

            {/* Interactive Catalog Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentLevel.items.map((item) => {
                const qty = quantities[item.id] || 0;
                return (
                  <div
                    key={item.id}
                    data-market-item={item.id}
                    className={`p-3 rounded-xl border transition-all flex flex-col justify-between gap-2.5 ${
                      qty > 0
                        ? 'bg-amber-950/20 border-amber-500/60'
                        : 'bg-slate-900/80 border-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-2xl shrink-0">{item.emoji}</span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-100 truncate">{item.name}</div>
                          <div className="text-[11px] font-mono-math text-amber-300 font-bold">
                            {item.unitPrice} fiorini / pz
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1 shrink-0">
                        {item.discountPercent && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-500/50 text-[10px] font-bold text-emerald-300">
                            <Percent className="w-2.5 h-2.5" />
                            -{item.discountPercent}%
                          </span>
                        )}
                        {item.offerThreeForTwo && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-purple-950 border border-purple-500/50 text-[10px] font-bold text-purple-300">
                            <Sparkles className="w-2.5 h-2.5" />
                            3×2
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
                      <button
                        type="button"
                        disabled={isSolved || qty === 0}
                        aria-label={`Rimuovi 1 ${item.name}`}
                        data-market-minus={item.id}
                        onClick={() => adjustQty(item.id, -1)}
                        className="min-w-[44px] min-h-[44px] rounded-lg bg-slate-950 hover:bg-slate-800 disabled:opacity-35 border border-slate-700 flex items-center justify-center text-rose-300 cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span
                        data-market-qty={item.id}
                        className="font-mono-math font-black text-base text-slate-100 px-2"
                      >
                        {qty}
                      </span>
                      <button
                        type="button"
                        disabled={isSolved}
                        aria-label={`Aggiungi 1 ${item.name}`}
                        data-market-plus={item.id}
                        onClick={() => adjustQty(item.id, 1)}
                        className="min-w-[44px] min-h-[44px] rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-bold flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3-Step Progressive Hints Box */}
          {revealedHints > 0 && (
            <div className="space-y-1.5 p-2.5 rounded-xl bg-amber-950/35 border border-amber-500/40 text-xs">
              {currentLevel.hints.slice(0, revealedHints).map((hintText, idx) => (
                <div key={idx} className="flex items-start gap-2 text-amber-200">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-amber-300">Indizio {idx + 1}/3:</strong> {hintText}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Receipt Ledger, Change Register, Diagnostic Errors & Checkout */}
        <div className="lg:col-span-5 rounded-xl bg-slate-950 border border-slate-800 p-3.5 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800">
              <span className="font-bold text-amber-300 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" />
                <span>Scontrino della Bottega</span>
              </span>
              <span className="text-[11px] text-slate-400">{cartSummary.lines.length} voci</span>
            </div>

            {cartSummary.lines.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-900/70 border border-dashed border-slate-800 text-xs text-slate-400 text-center">
                Il tuo cesto è vuoto. Premi <strong>+</strong> sui prodotti a sinistra per riempirlo.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1 text-xs">
                {cartSummary.lines.map((line) => (
                  <div
                    key={line.item.id}
                    className="p-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-200 truncate">
                        {line.item.emoji} {line.qty}× {line.item.name}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {line.freeUnits > 0 && <span className="text-purple-300 mr-1.5">3×2 ({line.freeUnits} gratis)</span>}
                        {line.discountSavings > 0 && (
                          <span className="text-emerald-300">-{line.item.discountPercent}% (-{line.discountSavings}f)</span>
                        )}
                      </div>
                    </div>
                    <span className="font-mono-math font-bold text-amber-300 shrink-0">
                      {line.netTotal} 🪙
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Totals Breakdown */}
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Totale lordo:</span>
                <span className="font-mono-math">{cartSummary.grossTotal} fiorini</span>
              </div>
              {cartSummary.offerSavings > 0 && (
                <div className="flex justify-between text-purple-300">
                  <span>Risparmio offerta 3×2:</span>
                  <span className="font-mono-math">-{cartSummary.offerSavings} fiorini</span>
                </div>
              )}
              {cartSummary.discountSavings > 0 && (
                <div className="flex justify-between text-emerald-300">
                  <span>Risparmio sconti %:</span>
                  <span className="font-mono-math">-{cartSummary.discountSavings} fiorini</span>
                </div>
              )}
              <div className="flex justify-between pt-1.5 border-t border-slate-800 font-bold text-sm text-amber-300">
                <span>Totale netto:</span>
                <span className="font-mono-math" data-market-net-total={cartSummary.netTotal}>
                  {cartSummary.netTotal} fiorini
                </span>
              </div>
            </div>

            {/* Change Calculator for SHOPPING_CHANGE */}
            {currentLevel.mode === 'SHOPPING_CHANGE' && (
              <div className="p-3 rounded-xl bg-slate-900/90 border border-cyan-500/35 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-cyan-300">Calcola il Resto (da {currentLevel.paidCoins}f):</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={0}
                    disabled={isSolved}
                    value={changeInput}
                    onChange={(e) => {
                      setChangeInput(e.target.value);
                      setErrorMessage(null);
                    }}
                    aria-label="Resto in fiorini"
                    data-market-change-input="true"
                    className="w-24 h-10 px-2.5 rounded-lg bg-slate-950 border border-slate-700 focus:border-cyan-400 font-mono-math font-black text-base text-cyan-200 outline-none"
                  />
                  <div className="flex flex-wrap gap-1 flex-1">
                    {[-1, +1, +5, +10].map((d) => (
                      <button
                        key={d}
                        type="button"
                        disabled={isSolved}
                        onClick={() => adjustChange(d)}
                        className="px-2 py-1.5 min-h-[36px] rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 font-mono-math font-bold text-xs text-slate-200 cursor-pointer"
                      >
                        {d > 0 ? `+${d}` : d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            {errorMessage && (
              <div
                data-market-error="true"
                className="p-2.5 rounded-lg bg-rose-950/60 border border-rose-500/50 text-xs text-rose-200 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {!isSolved ? (
              <button
                type="button"
                onClick={handleCheckout}
                data-market-checkout="true"
                className="w-full min-h-[44px] py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{currentLevel.mode === 'EXACT_BUDGET' ? 'Vai alla Cassa · Verifica Spesa' : 'Paga e Verifica Resto'}</span>
              </button>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/60 space-y-2">
                <div className="flex items-start justify-between gap-2 text-xs">
                  <div className="flex items-start gap-2">
                    <Trophy className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-emerald-300">
                        Conto Perfetto! ({earnedStars}/3 ★)
                      </div>
                      <p className="text-slate-300">{currentLevel.ruleExplanationItalian}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= earnedStars ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                {!isLegacySingle && levelNumber < HANDCRAFTED_MARKET_LEVELS.length && (
                  <button
                    type="button"
                    onClick={() => handleSelectLevel(levelNumber + 1)}
                    className="w-full min-h-[44px] py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Prossimo Livello (Lv.{levelNumber + 1})</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {showTutorial && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Regole della Bottega Reale"
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-slate-900 border border-amber-500/40 rounded-2xl p-5 shadow-2xl space-y-3 text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2 font-bold text-sm text-amber-300">
                <BookOpen className="w-4 h-4" />
                <span>Come Funziona la Bottega Reale</span>
              </div>
              <button
                type="button"
                aria-label="Chiudi guida"
                onClick={() => setShowTutorial(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-slate-300">
              <p><strong>1. Riempi il cesto:</strong> usa i pulsanti + e − sugli articoli per comporre la spesa richiesta.</p>
              <p><strong>2. Offerte 3×2 e Sconti %:</strong> con il 3×2 ogni 3 pezzi uguali ne paghi solo 2; lo sconto % si applica poi sull’importo.</p>
              <p><strong>3. Vai alla cassa:</strong> nei livelli con resto, inserisci la differenza esatta tra i fiorini pagati e il totale netto.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowTutorial(false)}
              className="w-full py-2 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              Torna alla Bottega
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
