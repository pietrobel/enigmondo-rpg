import React from 'react';
import { Compass, Maximize2, Sparkles } from 'lucide-react';
import { EntrySceneBackdrop } from '../three/EntrySceneBackdrop.tsx';

interface EntryScreenProps {
  onEnterTerrarkana: () => void;
}

export const EntryScreen: React.FC<EntryScreenProps> = ({ onEnterTerrarkana }) => {
  return (
    <div
      data-testid="entry-screen"
      className="relative w-full h-full overflow-hidden flex flex-col items-start justify-start px-[5.5cqw] pt-[7cqh] pb-[5cqh] text-left text-slate-100 bg-radial from-slate-900 via-slate-950 to-black"
    >
      {/* Sfondo 3D animato della schermata iniziale */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <EntrySceneBackdrop />
      </div>

      {/* Strato scuro semitrasparente orientato a sinistra per proteggere il testo lasciando libera la torre */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] pointer-events-none bg-[linear-gradient(100deg,rgba(5,8,22,0.86)_0%,rgba(8,12,28,0.68)_34%,rgba(10,12,28,0.18)_62%,rgba(6,8,20,0.22)_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] pointer-events-none bg-[linear-gradient(180deg,rgba(5,8,22,0.52)_0%,rgba(8,10,24,0.08)_38%,rgba(4,6,16,0.34)_100%)]"
      />

      <div className="relative z-10 max-w-[42cqw] flex flex-col items-start gap-[2.8cqh]">
        <div className="inline-flex items-center gap-[0.8cqw] px-[1.6cqw] py-[0.8cqh] rounded-[1.1cqh] bg-amber-500/15 border border-amber-400/45 text-amber-200 text-[2.2cqh] font-semibold">
          <Compass className="w-[2.4cqh] h-[2.4cqh] text-amber-300" aria-hidden="true" />
          <span>Il Regno di Sommaterra</span>
        </div>

        <h1 className="font-display text-[10.5cqh] font-black tracking-[0.08em] text-slate-50 leading-none">
          Terrarkana
        </h1>

        <p className="text-[2.7cqh] text-slate-300 leading-relaxed max-w-[40cqw]">
          La Torre del Primo Legame si è spenta. Entra nel regno in schermo intero per scegliere la tua avventura, gestire i salvataggi e ristabilire i fili della Trama.
        </p>

        <button
          type="button"
          onClick={onEnterTerrarkana}
          data-testid="enter-terrarkana-btn"
          className="mt-[1.4cqh] min-h-[8.8cqh] px-[3.8cqw] py-[1.6cqh] rounded-[1.6cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[3.1cqh] flex items-center justify-center gap-[1.0cqw] cursor-pointer shadow-2xl focus-visible:outline-2 focus-visible:outline-white transition-transform active:scale-[0.98]"
        >
          <Sparkles className="w-[3.0cqh] h-[3.0cqh] shrink-0" aria-hidden="true" />
          <span>Entra in Terrarkana</span>
          <Maximize2 className="w-[2.6cqh] h-[2.6cqh] shrink-0" aria-hidden="true" />
        </button>

        <p className="text-[2.0cqh] text-slate-400">
          Premendo il pulsante si attiva la modalità a schermo intero 16:9.
        </p>
      </div>
    </div>
  );
};
