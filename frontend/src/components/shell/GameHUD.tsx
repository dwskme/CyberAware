import React, { useEffect, useRef, useState } from 'react';
import {
  Shield,
  ArrowLeft,
  BookOpen,
  Lightbulb,
  Volume2,
  VolumeX,
  Sparkles,
  LogOut,
  Download,
  Target,
  Star,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

interface GameHUDProps {
  lessonHud?: {
    levelId: number;
    lessonTitle: string;
    score: number;
    goalsCompleted: number;
    goalsTotal: number;
    showHintButton: boolean;
    onOpenFieldGuide: () => void;
    onRequestHint: () => void;
    hintLevelLabel?: string;
  };
}

export const GameHUD: React.FC<GameHUDProps> = ({ lessonHud }) => {
  const {
    user,
    levels,
    lessons,
    activeLevelId,
    demoMode,
    muted,
    backendOnline,
    toggleDemoMode,
    toggleMute,
    returnToMap,
    logout,
  } = useGameStore();

  // The export key lives only on the backend (printed in its console window at startup),
  // so ask the presenter for it instead of shipping it to every player's browser.
  const handleEvalExport = async () => {
    const key = window.prompt(
      'Enter the evaluation export key (shown in the CyberAware backend window at startup):'
    );
    if (!key || !key.trim()) return;
    try {
      const res = await fetch('/api/export/evaluation.csv', {
        headers: { 'X-Export-Key': key.trim() },
      });
      if (!res.ok) {
        window.alert(res.status === 403 ? 'That export key is not correct.' : `Export failed (HTTP ${res.status}).`);
        return;
      }
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement('a');
      a.href = url;
      a.download = 'cyberaware_evaluation.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      window.alert('Could not reach the CyberAware backend to export the CSV.');
    }
  };

  const lvlId = lessonHud?.levelId ?? activeLevelId;
  const lives = levels[lvlId]?.livesRemaining ?? 5;
  const totalStars = Object.values(lessons).reduce((acc, l) => acc + l.bestStars, 0);

  // Subtle shield shake animation whenever lives decrease
  const prevLives = useRef(lives);
  const [shaking, setShaking] = useState(false);

  useEffect(() => {
    if (lives < prevLives.current) {
      setShaking(true);
      const t = setTimeout(() => setShaking(false), 400);
      prevLives.current = lives;
      return () => clearTimeout(t);
    }
    prevLives.current = lives;
  }, [lives]);

  return (
    <header className="shrink-0 z-40 bg-[#0F2235] border-b-4 border-[#08131E] text-white">
      <div className="max-w-7xl mx-auto px-3 sm:px-5 h-[70px] flex items-center justify-between gap-2.5">
        {/* Left: Game Brand or Return to Campus Map */}
        <div className="flex items-center gap-2.5 min-w-0">
          {lessonHud ? (
            <button
              type="button"
              onClick={returnToMap}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl btn-arcade-navy text-sm font-extrabold shrink-0"
            >
              <ArrowLeft className="w-4 h-4 text-teal-300" /> Campus Map
            </button>
          ) : (
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-teal-500 border-b-4 border-teal-700 text-[#0F2235] flex items-center justify-center shadow">
                <Shield className="w-5 h-5 fill-current" />
              </div>
              <div className="leading-tight">
                <span className="font-game font-bold text-2xl tracking-tight text-white">
                  Cyber<span className="text-teal-300">Aware</span>
                </span>
              </div>
            </div>
          )}

          {lessonHud && (
            <div className="hidden md:block truncate pl-1">
              <p className="text-xs font-extrabold uppercase tracking-wider text-teal-300">
                Zone {lessonHud.levelId} Mission
              </p>
              <p className="font-game font-bold text-base text-white truncate">
                {lessonHud.lessonTitle}
              </p>
            </div>
          )}
        </div>

        {/* Center: Tactile Arcade Stat Pills */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* 5-Shield Pool */}
          <div
            className={`flex items-center gap-1 px-3 py-2 rounded-xl bg-[#162F48] border-2 border-[#23476A] ${
              shaking ? 'animate-shield-shake border-red-400 bg-red-950/60' : ''
            }`}
            title={`Level ${lvlId} Shields: ${lives}/5`}
            aria-label={`Level ${lvlId} Shields: ${lives} of 5 remaining`}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <Shield
                key={n}
                className={`w-4 h-4 transition-all ${
                  n <= lives
                    ? 'fill-emerald-400 text-emerald-300 drop-shadow-[0_0_4px_rgba(16,185,129,0.5)]'
                    : 'fill-slate-700 text-slate-600'
                }`}
              />
            ))}
            <span className="ml-1 font-game text-sm font-bold text-emerald-100">{lives}/5</span>
          </div>

          {!lessonHud && (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#162F48] border-2 border-[#23476A]">
              <Star className="w-4 h-4 fill-amber-400 text-amber-300" />
              <span className="font-game text-sm font-bold text-amber-100">{totalStars} Stars</span>
            </div>
          )}

          {lessonHud && (
            <>
              <div className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-950 border-2 border-indigo-400/70 text-indigo-100 font-game text-sm font-bold">
                <span>{lessonHud.score} PTS</span>
              </div>

              {lessonHud.goalsTotal > 0 && (
                <div className="hidden lg:flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-950 border-2 border-teal-400/60 text-teal-100 font-game text-sm font-bold">
                  <Target className="w-4 h-4 text-teal-300" />
                  <span>
                    {lessonHud.goalsCompleted}/{lessonHud.goalsTotal} Clues
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={lessonHud.onOpenFieldGuide}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl btn-arcade-navy text-sm font-extrabold"
                title="Open Field Guide rules"
              >
                <BookOpen className="w-4 h-4 text-teal-300" />
                <span className="hidden sm:inline">Guide</span>
              </button>

              {lessonHud.showHintButton && (
                <button
                  type="button"
                  onClick={lessonHud.onRequestHint}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl btn-arcade-amber text-sm font-extrabold"
                  title="Get a 2-tier hint (-2 pts, never costs a shield)"
                >
                  <Lightbulb className="w-4 h-4" />
                  <span>{lessonHud.hintLevelLabel ?? 'Hint (-2)'}</span>
                </button>
              )}
            </>
          )}
        </div>

        {/* Right: Utility Arcade Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {!lessonHud && (
            <>
              <button
                type="button"
                onClick={toggleDemoMode}
                className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-extrabold transition ${
                  demoMode
                    ? 'btn-arcade-indigo'
                    : 'btn-arcade-navy text-slate-100'
                }`}
                title="Toggle Presenter Demo Mode (unlocks all v1 cases)"
              >
                <Sparkles className="w-4 h-4" />
                {demoMode ? 'Demo: All Open' : 'Demo Mode'}
              </button>

              {backendOnline && (
                <button
                  type="button"
                  onClick={handleEvalExport}
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl btn-arcade-navy text-sm font-extrabold text-teal-200"
                  title="Download Pre/Post test & survey CSV (presenter key required)"
                >
                  <Download className="w-4 h-4" />
                  Eval CSV
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={toggleMute}
            className="p-2.5 rounded-xl btn-arcade-navy text-slate-100"
            title={muted ? 'Unmute gentle SFX' : 'Mute SFX'}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-300" /> : <Volume2 className="w-4 h-4 text-teal-300" />}
          </button>

          {user && !lessonHud && (
            <div className="flex items-center gap-2 pl-2 border-l border-white/15">
              <span className="hidden sm:inline font-game text-sm font-bold text-teal-200 max-w-[110px] truncate">
                {user.nickname}
              </span>
              <button
                type="button"
                onClick={logout}
                className="p-2.5 rounded-xl btn-arcade-navy text-slate-200 hover:text-red-300"
                title="Switch Player"
                aria-label="Switch Player"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
