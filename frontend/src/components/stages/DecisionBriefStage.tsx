import React, { useState } from 'react';
import { CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { CharacterId, PractiseStep } from '../../content/schema';
import { CharacterPortrait } from '../art/CharacterPortrait';

interface DecisionBriefStageProps {
  character: CharacterId;
  characterName: string;
  step: PractiseStep;
  stepNumber: number;
  totalSteps: number;
  onChoiceResult: (args: { isCorrect: boolean; conceptTag: string }) => void;
  onContinue: () => void;
}

export const DecisionBriefStage: React.FC<DecisionBriefStageProps> = ({
  character,
  characterName,
  step,
  stepNumber,
  totalSteps,
  onChoiceResult,
  onContinue,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  // Wrong options already picked: each one may cost a shield only once.
  const [triedWrongIds, setTriedWrongIds] = useState<string[]>([]);

  const selectedOption = step.options.find((o) => o.id === selectedId);

  const handleSelect = (optId: string) => {
    if (solved || triedWrongIds.includes(optId)) return;
    const opt = step.options.find((o) => o.id === optId);
    if (!opt) return;
    if (!opt.isCorrect) {
      setTriedWrongIds((ids) => [...ids, optId]);
    }
    setSelectedId(optId);
    onChoiceResult({ isCorrect: opt.isCorrect, conceptTag: opt.conceptTag });
    if (opt.isCorrect) {
      setSolved(true);
    }
  };

  return (
    <div className="bg-[#F8FAFC] rounded-3xl border-4 border-[#0F2235] shadow-2xl p-6 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 font-game text-xs font-bold uppercase tracking-wider">
          {step.badge} · {stepNumber} of {totalSteps}
        </span>
        <span className="text-xs font-bold text-slate-500">
          Pick the safest, most responsible call
        </span>
      </div>

      {/* Brief / Scenario Header Box */}
      <div className="bg-campus-navy text-white rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <CharacterPortrait
          character={character}
          expression={selectedOption ? selectedOption.consequencePortrait : 'neutral'}
          size={76}
          className="border-white/20"
        />
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-teal-300">
            {step.briefTitle} · {characterName}
          </p>
          <p className="text-sm sm:text-base font-medium text-slate-100 mt-1 leading-relaxed">
            {step.prompt}
          </p>
        </div>
      </div>

      {/* Option Cards */}
      <div className="grid sm:grid-cols-3 gap-3.5">
        {step.options.map((opt) => {
          const isSelected = selectedId === opt.id;
          const alreadyTriedWrong = triedWrongIds.includes(opt.id);
          let cardClass =
            'border-slate-200 bg-white hover:border-campus-teal hover:bg-teal-50/30';
          if (alreadyTriedWrong && !isSelected) {
            cardClass = 'border-red-200 bg-red-50/40 opacity-60 cursor-not-allowed';
          }
          if (isSelected) {
            cardClass = opt.isCorrect
              ? 'border-emerald-500 bg-emerald-50/80 ring-2 ring-emerald-200'
              : 'border-red-400 bg-red-50/80';
          }

          return (
            <button
              key={opt.id}
              type="button"
              disabled={(solved && !isSelected) || alreadyTriedWrong}
              onClick={() => handleSelect(opt.id)}
              className={`text-left p-4 rounded-2xl border-2 transition flex flex-col justify-between gap-3 ${cardClass}`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-display font-extrabold text-sm ${
                      isSelected && opt.isCorrect
                        ? 'bg-emerald-500 text-white'
                        : isSelected && !opt.isCorrect
                          ? 'bg-red-500 text-white'
                          : 'bg-slate-100 text-campus-navy'
                    }`}
                  >
                    {opt.label}
                  </span>
                  {isSelected &&
                    (opt.isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500" />
                    ))}
                </div>
                <p className="text-sm font-semibold text-campus-navy leading-snug">{opt.text}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Consequence Reaction Panel */}
      {selectedOption && (
        <div
          className={`p-4 rounded-2xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            selectedOption.isCorrect
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-red-50 border-red-200 text-red-950'
          }`}
        >
          <div className="space-y-1">
            <p className="font-display font-extrabold text-sm">
              {selectedOption.isCorrect ? '+10 pts · ' : '-3 pts, -1 Shield · '}
              {selectedOption.consequenceTitle}
            </p>
            <p className="text-xs sm:text-sm leading-relaxed opacity-90">
              {selectedOption.explanation}
            </p>
          </div>

          {solved && (
            <button
              type="button"
              onClick={onContinue}
              className="px-5 py-2.5 rounded-2xl btn-arcade-emerald font-game font-bold text-sm inline-flex items-center gap-1.5 shrink-0"
            >
              CONTINUE <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
