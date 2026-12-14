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
      <div className="max-w-7xl mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-2">
        {/* Left: Game Brand or Return to Campus Map */}
        <div className="flex items-center gap-2.5 min-w-0">
          {lessonHud ? (
            <button
              type="button"
              onClick={returnToMap}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl btn-arcade-navy text-xs font-extrabold shrink-0"
            >
              <ArrowLeft className="w-4 h-4 text-teal-300" /> Campus Map
            </button>
          ) : (
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-500 border-b-4 border-teal-700 text-[#0F2235] flex items-center justify-center shadow">
                <Shield className="w-5 h-5 fill-current" />
              </div>
              <div className="leading-tight">
                <span className="font-game font-bold text-xl tracking-tight text-white">
                  Cyber<span className="text-teal-300">Aware</span>
                </span>
              </div>
            </div>
          )}

          {lessonHud && (
            <div className="hidden md:block truncate pl-1">
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-teal-300">
                Zone {lessonHud.levelId} Mission
              </p>
              <p className="font-game font-bold text-sm text-white truncate">
                {lessonHud.lessonTitle}
              </p>
            </div>
          )}
        </div>

        {/* Center: Tactile Arcade Stat Pills */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* 5-Shield Pool */}
          <div
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#162F48] border-2 border-[#23476A] ${
              shaking ? 'animate-shield-shake border-red-400 bg-red-950/60' : ''
            }`}
            title={`Level ${lvlId} Shields: ${lives}/5`}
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
            <span className="ml-1 font-game text-xs font-bold text-emerald-200">{lives}/5</span>
          </div>

          {!lessonHud && (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#162F48] border-2 border-[#23476A]">
              <Star className="w-4 h-4 fill-amber-400 text-amber-300" />
              <span className="font-game text-xs font-bold text-amber-200">{totalStars} Stars</span>
            </div>
          )}

          {lessonHud && (
            <>
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-950 border-2 border-indigo-500/60 text-indigo-200 font-game text-xs font-bold">
                <span>{lessonHud.score} PTS</span>
              </div>

              {lessonHud.goalsTotal > 0 && (
                <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-950 border-2 border-teal-500/50 text-teal-200 font-game text-xs font-bold">
                  <Target className="w-3.5 h-3.5 text-teal-300" />
                  <span>
                    {lessonHud.goalsCompleted}/{lessonHud.goalsTotal} Clues
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={lessonHud.onOpenFieldGuide}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl btn-arcade-navy text-xs font-extrabold"
                title="Open Field Guide rules"
              >
                <BookOpen className="w-4 h-4 text-teal-300" />
                <span className="hidden sm:inline">Guide</span>
              </button>

              {lessonHud.showHintButton && (
                <button
                  type="button"
                  onClick={lessonHud.onRequestHint}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl btn-arcade-amber text-xs font-extrabold"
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
                className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
                  demoMode
                    ? 'btn-arcade-indigo'
                    : 'btn-arcade-navy text-slate-200'
                }`}
                title="Toggle Presenter Demo Mode (unlocks all v1 cases)"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {demoMode ? 'Demo: All Open' : 'Demo Mode'}
              </button>

              {backendOnline && (
                <a
                  href="/api/export/evaluation.csv?key=cyberaware-eval"
                  download="cyberaware_evaluation.csv"
                  className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl btn-arcade-navy text-xs font-extrabold text-teal-200"
                  title="Download anonymized Pre/Post test & survey CSV"
                >
                  <Download className="w-3.5 h-3.5" />
                  Eval CSV
                </a>
              )}
            </>
          )}

          <button
            type="button"
            onClick={toggleMute}
            className="p-2 rounded-xl btn-arcade-navy text-slate-200"
            title={muted ? 'Unmute gentle SFX' : 'Mute SFX'}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-teal-300" />}
          </button>

          {user && !lessonHud && (
            <div className="flex items-center gap-2 pl-1.5 border-l border-white/10">
              <span className="hidden sm:inline font-game text-xs font-bold text-teal-200 max-w-[96px] truncate">
                {user.nickname}
              </span>
              <button
                type="button"
                onClick={logout}
                className="p-2 rounded-xl btn-arcade-navy text-slate-300 hover:text-red-300"
                title="Switch Player"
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
