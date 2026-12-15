import React, { useMemo, useState } from 'react';
import { ShieldAlert, ShieldCheck, RotateCcw, CheckCircle2 } from 'lucide-react';
import { buildRecoveryDrillQuestions } from '../../content';
import { useGameStore } from '../../store/useGameStore';
import { shuffleQuestion } from '../../utils/shuffle';

interface RecoveryDrillModalProps {
  levelId: number;
  onRecovered: () => void;
  onRestartLevel: () => void;
}

export const RecoveryDrillModal: React.FC<RecoveryDrillModalProps> = ({
  levelId,
  onRecovered,
  onRestartLevel,
}) => {
  const { missedConcepts, completeRecoveryDrill, resetLevelLives } = useGameStore();
  const questions = useMemo(
    () => buildRecoveryDrillQuestions(missedConcepts).map(shuffleQuestion),
    [missedConcepts]
  );

  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const current = questions[index];

  const handleAnswer = (optIdx: number) => {
    if (selected !== null) return;
    setSelected(optIdx);
    const isRight = optIdx === current.correctIndex;
    if (isRight) {
      setCorrectCount((c) => c + 1);
      setFeedback(`Correct! ${current.explanation}`);
    } else {
      setFeedback(`Not quite — ${current.explanation}`);
    }
  };

  const handleNext = async () => {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelected(null);
      setFeedback(null);
    } else {
      // Pass if at least 2/3 correct, otherwise let them retry cleanly
      if (correctCount >= 2) {
        await completeRecoveryDrill(
          levelId,
          questions.map((q) => q.conceptTag)
        );
        onRecovered();
      } else {
        setIndex(0);
        setSelected(null);
        setCorrectCount(0);
        setFeedback('You need at least 2/3 right to restore shields — take a breath and try again!');
      }
    }
  };

  const handleRestart = async () => {
    await resetLevelLives(levelId);
    onRestartLevel();
  };

  return (
    <div className="fixed inset-0 z-50 bg-campus-navy/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="max-w-lg w-full bg-white rounded-3xl border-2 border-slate-200 shadow-2xl overflow-hidden">
        <div className="bg-red-50 border-b border-red-100 p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-red-600">
              Level {levelId} Shields Depleted (0/5)
            </p>
            <h3 className="font-display text-xl font-extrabold text-campus-navy">
              Time to Regroup
            </h3>
          </div>
        </div>

        <div className="p-6">
          {!started ? (
            <div className="space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">
                You ran out of shields in Level {levelId}. Complete a quick <strong>3-question Recovery Drill</strong> based on the concepts you missed to restore <strong>3 shields</strong> and continue right where you left off—or restart Level {levelId} with 5 fresh shields.
              </p>

              <div className="flex flex-col gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStarted(true)}
                  className="w-full py-3.5 px-5 rounded-xl bg-campus-teal hover:bg-teal-700 text-white font-display font-bold text-sm shadow-game-teal flex items-center justify-center gap-2 transition"
                >
                  <ShieldCheck className="w-5 h-5" />
                  Run Recovery Drill (Restore +3 Shields)
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="w-full py-3 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center gap-2 transition"
                >
                  <RotateCcw className="w-4 h-4" />
                  Return to Map & Reset Level {levelId} Shields (5/5)
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>
                  Recovery Question {index + 1} of {questions.length}
                </span>
                <span className="text-emerald-600">Correct: {correctCount}</span>
              </div>

              <h4 className="font-display font-bold text-campus-navy text-base leading-snug">
                {current.question}
              </h4>

              <div className="space-y-2.5">
                {current.options.map((opt, idx) => {
                  const isPicked = selected === idx;
                  const isRight = idx === current.correctIndex;
                  let style = 'border-slate-200 hover:border-campus-teal bg-white text-slate-700';
                  if (selected !== null) {
                    if (isRight) style = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                    else if (isPicked) style = 'border-red-400 bg-red-50 text-red-900';
                    else style = 'border-slate-100 bg-slate-50 text-slate-400';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={selected !== null}
                      onClick={() => handleAnswer(idx)}
                      className={`w-full text-left p-3.5 rounded-xl border-2 text-sm font-medium transition ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {feedback && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-campus-teal shrink-0 mt-0.5" />
                  <span>{feedback}</span>
                </div>
              )}

              {selected !== null && (
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-full py-3 rounded-xl bg-campus-navy hover:bg-slate-800 text-white font-bold text-sm transition"
                >
                  {index + 1 < questions.length ? 'Next Question' : 'Finish Recovery Drill'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
