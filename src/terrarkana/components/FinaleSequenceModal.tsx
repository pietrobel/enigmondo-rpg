import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight, Flame, Sparkles, X } from 'lucide-react';
import { FINALE_SEQUENCE_BEATS } from '../data/trama.ts';
import { getCharacterVoiceProfile, resolveEffectiveVoiceProfile } from '../data/voices.ts';
import {
  resolveLockedVoiceForDialogue,
  speakDialogueLine,
  stopSpeech,
} from '../speech.ts';
import { CharacterVoiceOverride } from '../types.ts';

interface FinaleSequenceModalProps {
  voiceEnabled: boolean;
  characterVoiceAssignments?: Record<string, string>;
  characterVoiceTuning?: Record<string, CharacterVoiceOverride>;
  onClose: () => void;
}

export const FinaleSequenceModal: React.FC<FinaleSequenceModalProps> = ({
  voiceEnabled,
  characterVoiceAssignments,
  characterVoiceTuning,
  onClose,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const finaleVoiceLockRef = useRef<Map<string, SpeechSynthesisVoice>>(new Map());
  const beat = FINALE_SEQUENCE_BEATS[stepIndex] ?? FINALE_SEQUENCE_BEATS[0];
  const isLastStep = stepIndex >= FINALE_SEQUENCE_BEATS.length - 1;

  useEffect(() => {
    if (voiceEnabled && beat) {
      const baseProfile = getCharacterVoiceProfile(beat.speakerName);
      const profile = resolveEffectiveVoiceProfile(baseProfile, characterVoiceTuning);
      const availableVoices =
        typeof window !== 'undefined' && 'speechSynthesis' in window
          ? (() => {
              try {
                return window.speechSynthesis.getVoices();
              } catch {
                return [];
              }
            })()
          : [];
      const lockedVoice = resolveLockedVoiceForDialogue(
        finaleVoiceLockRef.current,
        availableVoices,
        profile,
        undefined,
        characterVoiceAssignments
      );
      speakDialogueLine(beat.text, profile, true, lockedVoice, characterVoiceAssignments);
    }
    return () => {
      stopSpeech();
    };
  }, [stepIndex, voiceEnabled, beat, characterVoiceAssignments, characterVoiceTuning]);

  const handleAdvance = () => {
    if (isLastStep) {
      stopSpeech();
      onClose();
    } else {
      setStepIndex((idx) => Math.min(FINALE_SEQUENCE_BEATS.length - 1, idx + 1));
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="finale-sequence-title"
      data-testid="finale-sequence-modal"
      className="absolute inset-0 z-50 bg-slate-950/95 flex items-center justify-center p-[3cqw]"
    >
      <div className="w-[78cqw] rounded-[2.2cqh] bg-slate-900 border-2 border-amber-400/80 p-[2.6cqw] shadow-2xl flex flex-col gap-[2.0cqh]">
        <header className="flex items-center justify-between gap-[1.5cqw] border-b border-slate-800 pb-[1.2cqh]">
          <div className="flex items-center gap-[0.9cqw]">
            <Flame className="w-[3.2cqh] h-[3.2cqh] text-amber-300 shrink-0" aria-hidden="true" />
            <div>
              <div className="text-[1.65cqh] uppercase tracking-wider text-amber-300 font-bold">
                Sequenza Finale · Atto {stepIndex + 1} di {FINALE_SEQUENCE_BEATS.length}
              </div>
              <h2
                id="finale-sequence-title"
                className="font-display text-[3.4cqh] font-bold text-slate-50 leading-tight"
              >
                {beat.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopSpeech();
              onClose();
            }}
            data-testid="finale-close-btn"
            className="min-h-[5.8cqh] px-[1.2cqw] rounded-[1.0cqh] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-[1.95cqh] font-semibold flex items-center gap-[0.45cqw] cursor-pointer"
          >
            <X className="w-[2.0cqh] h-[2.0cqh]" aria-hidden="true" />
            <span>Chiudi</span>
          </button>
        </header>

        {/* Tre fili riuniti nella Torre */}
        <div className="flex items-center justify-center gap-[1.4cqw] py-[0.6cqh]">
          {[
            { label: 'Numeralia', color: '#38bdf8' },
            { label: 'Arithmos', color: '#f59e0b' },
            { label: 'Enigmora', color: '#a78bfa' },
          ].map((thread, idx) => (
            <div
              key={thread.label}
              className="flex items-center gap-[0.55cqw] px-[1.1cqw] py-[0.55cqh] rounded-[0.9cqh] bg-slate-950/90 border border-slate-700"
            >
              <span
                className="w-[1.8cqh] h-[1.8cqh] rounded-full shrink-0"
                style={{
                  backgroundColor: thread.color,
                  boxShadow: `0 0 12px ${thread.color}`,
                  opacity: idx <= stepIndex ? 1 : 0.45,
                }}
                aria-hidden="true"
              />
              <span className="text-[1.85cqh] font-bold text-slate-100">{thread.label}</span>
            </div>
          ))}
        </div>

        {/* Scena narrativa con ritratto e testo */}
        <div className="rounded-[1.6cqh] bg-slate-950/90 border border-slate-700/90 p-[2.0cqw] flex items-center gap-[2.0cqw]">
          <div
            className="w-[14cqh] h-[17cqh] rounded-[1.3cqh] border-2 bg-radial from-slate-800 to-slate-950 overflow-hidden shrink-0 flex items-end justify-center pt-[0.4cqh]"
            style={{ borderColor: beat.accentHex }}
          >
            <img
              src={`/${beat.portraitPath}`}
              alt={`Ritratto di ${beat.speakerName}`}
              className="w-full h-full object-contain object-bottom"
            />
          </div>

          <div className="flex-1 min-w-0 space-y-[0.9cqh]">
            <div className="inline-flex items-center gap-[0.5cqw] text-[2.2cqh] font-bold text-amber-300">
              <Sparkles className="w-[2.2cqh] h-[2.2cqh]" aria-hidden="true" />
              <span>{beat.speakerName}</span>
            </div>
            <p
              data-testid="finale-beat-text"
              className="text-[2.45cqh] text-slate-100 leading-relaxed"
            >
              {beat.text}
            </p>
          </div>
        </div>

        {/* Controlli sequenza */}
        <footer className="flex items-center justify-between gap-[1.5cqw]">
          <div className="flex items-center gap-[0.6cqw]">
            {FINALE_SEQUENCE_BEATS.map((item, idx) => (
              <span
                key={item.id}
                className={`h-[1.0cqh] rounded-[0.5cqh] transition-all ${
                  idx === stepIndex
                    ? 'w-[3.4cqw] bg-amber-400'
                    : idx < stepIndex
                    ? 'w-[1.6cqw] bg-emerald-400'
                    : 'w-[1.4cqw] bg-slate-700'
                }`}
                aria-hidden="true"
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleAdvance}
            data-testid={isLastStep ? 'finale-finish-btn' : 'finale-next-btn'}
            className="min-h-[6.6cqh] px-[2.0cqw] rounded-[1.2cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[2.25cqh] flex items-center gap-[0.6cqw] cursor-pointer shadow-xl"
          >
            <span>{isLastStep ? 'Concludi il Finale' : 'Prosegui'}</span>
            <ChevronRight className="w-[2.4cqh] h-[2.4cqh]" aria-hidden="true" />
          </button>
        </footer>
      </div>
    </div>
  );
};
