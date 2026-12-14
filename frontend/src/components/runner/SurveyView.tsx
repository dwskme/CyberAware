import React, { useState } from 'react';
import { MessageSquareHeart, CheckCircle2 } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { GameHUD } from '../shell/GameHUD';

export const SurveyView: React.FC<{ levelId: number }> = ({ levelId }) => {
  const { submitLevelSurvey, returnToMap } = useGameStore();
  const [clarity, setClarity] = useState(5);
  const [usefulness, setUsefulness] = useState(5);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitLevelSurvey({
      levelId,
      clarityRating: clarity,
      usefulnessRating: usefulness,
      comment,
    });
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] pb-16">
      <GameHUD />
      <main className="max-w-xl mx-auto px-4 pt-10">
        {!submitted ? (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl border-2 border-slate-200 shadow-game p-8 space-y-6"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-teal-100 text-campus-teal flex items-center justify-center">
                <MessageSquareHeart className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-campus-teal">
                  Level {levelId} Feedback Survey
                </p>
                <h2 className="font-display text-xl font-extrabold text-campus-navy">
                  Help Improve CyberAware
                </h2>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-campus-navy mb-2">
                1. How clear were the 2D scenes, clues, and explanations? (1–5)
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setClarity(n)}
                    className={`py-2.5 rounded-xl border-2 font-display font-extrabold text-sm transition ${
                      clarity === n
                        ? 'bg-campus-teal text-white border-campus-teal'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-teal-300'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-campus-navy mb-2">
                2. How useful was this level for real-world cybersecurity judgement? (1–5)
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setUsefulness(n)}
                    className={`py-2.5 rounded-xl border-2 font-display font-extrabold text-sm transition ${
                      usefulness === n
                        ? 'bg-campus-indigo text-white border-campus-indigo'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-indigo-300'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-campus-navy mb-1.5">
                3. Any confusing clue or favorite moment? (Optional)
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell the CyberAware team what worked well or what we should polish..."
                className="w-full p-3.5 rounded-xl border-2 border-slate-200 focus:border-campus-teal focus:outline-none text-sm"
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={returnToMap}
                className="px-4 py-2.5 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-100"
              >
                Skip
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-campus-teal hover:bg-teal-700 text-white font-display font-bold text-sm shadow-game-teal transition"
              >
                Submit Feedback
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-white rounded-3xl border-2 border-slate-200 shadow-game p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h2 className="font-display text-2xl font-extrabold text-campus-navy">
              Feedback Saved!
            </h2>
            <p className="text-sm text-slate-600">
              Thanks for contributing to the CyberAware university evaluation. Ready to explore Zone 2?
            </p>
            <button
              type="button"
              onClick={returnToMap}
              className="px-6 py-3 rounded-xl bg-campus-navy hover:bg-slate-800 text-white font-display font-bold text-sm transition"
            >
              Back to Campus Map
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
