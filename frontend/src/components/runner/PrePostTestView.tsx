import React, { useMemo, useState } from 'react';
import { ClipboardCheck, ArrowRight, Sparkles, ArrowLeft } from 'lucide-react';
import { LEVEL_TESTS } from '../../content';
import { useGameStore } from '../../store/useGameStore';
import { GameHUD } from '../shell/GameHUD';
import { shuffleQuestion } from '../../utils/shuffle';

interface PrePostTestViewProps {
  levelId: number;
  phase: 'pre' | 'post';
}

export const PrePostTestView: React.FC<PrePostTestViewProps> = ({ levelId, phase }) => {
  const { submitLevelTest, returnToMap, openSurvey } = useGameStore();
  const spec = LEVEL_TESTS[levelId];
  // Shuffled once per attempt; answers are stored as the option's original index
  // so pre/post results remain comparable in the evaluation export.
  const shuffledQuestions = useMemo(
    () => (spec ? spec.questions.map(shuffleQuestion) : []),
    [spec]
  );

  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<{
    score: number;
    total: number;
    preScore: number | null;
    delta: number | null;
  } | null>(null);

  if (!spec) {
    return (
      <div className="min-h-screen bg-[#F5F7FA]">
        <GameHUD />
        <div className="max-w-xl mx-auto p-8 text-center">
          <p className="text-slate-600">No test configured for Level {levelId} yet.</p>
          <button
            type="button"
            onClick={returnToMap}
            className="mt-4 px-5 py-2.5 rounded-xl bg-campus-navy text-white font-bold text-sm"
          >
            Back to Map
          </button>
        </div>
      </div>
    );
  }

  const current = shuffledQuestions[qIndex];

  const handlePick = async (displayIdx: number) => {
    const nextAnswers = [...answers, current.originalIndices[displayIdx]];
    setAnswers(nextAnswers);

    if (qIndex + 1 < spec.questions.length) {
      setQIndex((i) => i + 1);
    } else {
      const score = nextAnswers.reduce(
        (acc, ans, idx) => acc + (ans === spec.questions[idx].correctIndex ? 1 : 0),
        0
      );
      const res = await submitLevelTest({
        levelId,
        phase,
        score,
        totalQuestions: spec.questions.length,
        answers: nextAnswers,
      });
      setResult({
        score,
        total: spec.questions.length,
        preScore: res.preScore,
        delta: res.delta,
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] pb-16">
      <GameHUD />

      <main className="max-w-2xl mx-auto px-4 pt-10">
        {!result ? (
          <div className="bg-white rounded-3xl border-2 border-slate-200 shadow-game p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-extrabold uppercase tracking-wider">
                <ClipboardCheck className="w-4 h-4" />
                Level {levelId} {phase === 'pre' ? 'Pre-Test' : 'Post-Test'}
              </span>
              <span className="text-xs font-bold text-slate-400">
                Question {qIndex + 1} of {spec.questions.length}
              </span>
            </div>

            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-campus-indigo transition-all"
                style={{ width: `${((qIndex + 1) / spec.questions.length) * 100}%` }}
              />
            </div>

            <h2 className="font-display text-xl font-extrabold text-campus-navy leading-snug">
              {current.question}
            </h2>

            <div className="space-y-3">
              {current.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handlePick(idx)}
                  className="w-full text-left p-4 rounded-2xl border-2 border-slate-200 hover:border-campus-indigo hover:bg-indigo-50/40 text-sm font-medium text-slate-700 transition flex items-center justify-between gap-3"
                >
                  <span>{opt}</span>
                  <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />
                </button>
              ))}
            </div>

            <div className="pt-2 flex justify-between items-center text-xs text-slate-400">
              <span>
                {phase === 'pre'
                  ? 'No lives lost here — answers stay hidden until your Post-Test!'
                  : 'Same 5 scenarios to measure your learning improvement.'}
              </span>
              <button
                type="button"
                onClick={returnToMap}
                className="font-bold text-slate-500 hover:text-slate-700 inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border-2 border-slate-200 shadow-game p-8 text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-indigo-100 text-campus-indigo mx-auto flex items-center justify-center">
              <Sparkles className="w-8 h-8" />
            </div>

            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-campus-teal">
                Level {levelId} {phase === 'pre' ? 'Pre-Test Recorded' : 'Post-Test Complete'}
              </p>
              <h2 className="font-display text-3xl font-extrabold text-campus-navy mt-1">
                {result.score} / {result.total} Correct
              </h2>
            </div>

            {phase === 'pre' ? (
              <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                Your baseline is saved! Now play through Level {levelId} cases—at the end, you will take these same 5 scenarios again to see how much sharper your judgement became.
              </p>
            ) : (
              <div className="space-y-4">
                {result.preScore !== null && (
                  <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                      <p className="text-[11px] font-bold text-slate-500 uppercase">Before</p>
                      <p className="font-display text-2xl font-extrabold text-slate-700">
                        {result.preScore}/{result.total}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200">
                      <p className="text-[11px] font-bold text-indigo-600 uppercase">After</p>
                      <p className="font-display text-2xl font-extrabold text-indigo-800">
                        {result.score}/{result.total}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                      <p className="text-[11px] font-bold text-emerald-700 uppercase">Growth</p>
                      <p className="font-display text-2xl font-extrabold text-emerald-700">
                        {result.delta! >= 0 ? `+${result.delta}` : result.delta}
                      </p>
                    </div>
                  </div>
                )}

                <div className="text-left space-y-2 pt-2">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    Answer Review
                  </p>
                  {spec.questions.map((q, idx) => {
                    const right = answers[idx] === q.correctIndex;
                    return (
                      <div
                        key={q.id}
                        className={`p-3 rounded-xl border text-xs ${
                          right ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' : 'bg-amber-50/70 border-amber-200 text-amber-900'
                        }`}
                      >
                        <p className="font-bold">
                          Q{idx + 1}: {right ? 'Correct' : 'Review'} — {q.explanation}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {phase === 'post' && (
                <button
                  type="button"
                  onClick={() => openSurvey(levelId)}
                  className="px-6 py-3 rounded-xl bg-campus-teal hover:bg-teal-700 text-white font-display font-bold text-sm shadow-game-teal transition"
                >
                  Continue to 30s Feedback Survey
                </button>
              )}
              <button
                type="button"
                onClick={returnToMap}
                className="px-6 py-3 rounded-xl bg-campus-navy hover:bg-slate-800 text-white font-display font-bold text-sm transition"
              >
                Return to Campus Map
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
