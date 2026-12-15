import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Circle,
  ArrowRight,
  Star,
  Lightbulb,
  AlertCircle,
  Trophy,
  RotateCcw,
  Sparkles,
  Search,
  Flag,
} from 'lucide-react';
import { getLessonById, getLessonsForLevel } from '../../content';
import { Hotspot } from '../../content/schema';
import { useGameStore } from '../../store/useGameStore';
import { playSfx } from '../../utils/sound';
import { shufflePractiseStep, shuffleQuestion } from '../../utils/shuffle';
import { GameHUD } from '../shell/GameHUD';
import { FieldGuideDrawer } from '../shell/FieldGuideDrawer';
import { RecoveryDrillModal } from '../shell/RecoveryDrillModal';
import { CharacterPortrait, SceneBackdropBadge } from '../art/CharacterPortrait';
import { InboxDeviceStage } from '../stages/InboxDeviceStage';
import { AuthVaultStage } from '../stages/AuthVaultStage';
import { NetworkFlowStage } from '../stages/NetworkFlowStage';
import { DecisionBriefStage } from '../stages/DecisionBriefStage';

type Phase = 'learn' | 'spot_it' | 'practise' | 'check' | 'results';
type ActiveTool = 'loupe' | 'flag';

interface ScorePopup {
  id: number;
  label: string;
  positive: boolean;
}

export const LessonRunner: React.FC<{ lessonId: string }> = ({ lessonId }) => {
  const lesson = getLessonById(lessonId);
  const {
    levels,
    muted,
    loseLife,
    recordLessonAttempt,
    openLesson,
    openPostTest,
    returnToMap,
  } = useGameStore();

  const [phase, setPhase] = useState<Phase>('learn');

  // Shuffle answer order once per play-through (Replay bumps the round to reshuffle),
  // so the correct answer isn't always in the same position.
  const [playRound, setPlayRound] = useState(0);
  const shuffledPractise = useMemo(
    () => (lesson ? lesson.practise.map(shufflePractiseStep) : []),
    [lesson, playRound]
  );
  const shuffledCheck = useMemo(
    () => (lesson ? lesson.check.map(shuffleQuestion) : []),
    [lesson, playRound]
  );
  const [fieldGuideOpen, setFieldGuideOpen] = useState(false);

  // Typewriter RPG dialogue state for Step 1
  const fullDialogue = lesson?.scene.dialogue ?? '';
  const [typedLen, setTypedLen] = useState(0);
  const [ruleIdx, setRuleIdx] = useState(0);

  useEffect(() => {
    if (phase !== 'learn') return;
    setTypedLen(0);
    const interval = setInterval(() => {
      setTypedLen((len) => {
        if (len >= fullDialogue.length) {
          clearInterval(interval);
          return len;
        }
        return len + 2;
      });
    }, 22);
    return () => clearInterval(interval);
  }, [phase, fullDialogue]);

  // Scoring & Telemetry
  const [score, setScore] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [popups, setPopups] = useState<ScorePopup[]>([]);

  // Step 2: Spot It + Tactile Toolbelt
  const [activeTool, setActiveTool] = useState<ActiveTool>('flag');
  const [foundGoalIds, setFoundGoalIds] = useState<string[]>([]);
  const [flaggedDecoyIds, setFlaggedDecoyIds] = useState<string[]>([]);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    kind: 'good' | 'bad' | 'hint';
    text: string;
  } | null>(null);
  const [hintTierByGoal, setHintTierByGoal] = useState<Record<string, number>>({});
  const [highlightedTargetId, setHighlightedTargetId] = useState<string | null>(null);

  // Step 3: Practise
  const [practiseIdx, setPractiseIdx] = useState(0);

  // Step 4: Check
  const [checkIdx, setCheckIdx] = useState(0);
  const [checkPicked, setCheckPicked] = useState<number | null>(null);
  const [checkCorrectCount, setCheckCorrectCount] = useState(0);

  // Final stars
  const [earnedStars, setEarnedStars] = useState(0);

  const spawnPopup = (label: string, positive: boolean) => {
    const id = Date.now() + Math.random();
    setPopups((p) => [...p.slice(-3), { id, label, positive }]);
    setTimeout(() => {
      setPopups((p) => p.filter((item) => item.id !== id));
    }, 1050);
  };

  if (!lesson) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#0B1929]">
        <button onClick={returnToMap} className="px-5 py-3 btn-arcade-teal rounded-2xl font-game">
          Mission not found — Return to Campus Map
        </button>
      </div>
    );
  }

  const lives = levels[lesson.levelId]?.livesRemaining ?? 5;
  const needsRecovery = lives <= 0 && phase !== 'results';
  const goals = lesson.spotIt.goals;
  const allGoalsFound = foundGoalIds.length >= goals.length;

  const maxPossibleScore = useMemo(() => {
    return (goals.length + lesson.practise.length + lesson.check.length) * 10;
  }, [goals.length, lesson.practise.length, lesson.check.length]);

  const fireCelebration = (big: boolean) => {
    confetti({
      particleCount: big ? 80 : 35,
      spread: big ? 75 : 55,
      origin: { y: 0.65 },
      colors: ['#0F9D9A', '#4F46E5', '#F59E0B', '#10B981'],
    });
  };

  // 2-Tier Hint Handler (-2 pts each, never costs a shield)
  const handleRequestHint = () => {
    const nextGoal = goals.find((g) => !foundGoalIds.includes(g.id));
    if (!nextGoal) return;

    const currentTier = hintTierByGoal[nextGoal.id] ?? 0;
    let clueText = 'Inspect every interactive region on the 2D console carefully.';
    let targetToPulse: string | null = null;

    if (
      lesson.spotIt.kind === 'auth_vault' &&
      lesson.spotIt.passphraseChallenge?.goalId === nextGoal.id
    ) {
      const hints = lesson.spotIt.passphraseChallenge.hints;
      clueText = currentTier === 0 ? hints[0] : hints[1];
      targetToPulse = currentTier >= 1 ? 'passphrase-forge' : null;
    } else {
      const hs = lesson.spotIt.hotspots.find((h) => h.goalId === nextGoal.id && h.isThreat);
      if (hs?.hints) {
        clueText = currentTier === 0 ? hs.hints[0] : hs.hints[1];
        targetToPulse = currentTier >= 1 ? hs.targetId : null;
      }
    }

    setScore((s) => Math.max(0, s - 2));
    setHintsUsed((h) => h + 1);
    setHintTierByGoal((prev) => ({ ...prev, [nextGoal.id]: Math.min(2, currentTier + 1) }));
    setHighlightedTargetId(targetToPulse);
    spawnPopup('-2 Hint', false);
    setFeedbackBanner({
      kind: 'hint',
      text: `${currentTier === 0 ? 'Hint (Tier 1 · -2 pts)' : 'Hint (Tier 2 Highlight · -2 pts)'}: ${clueText}`,
    });
  };

  const handleSelectHotspot = (hs: Hotspot) => {
    if (hs.isThreat && hs.goalId) {
      if (foundGoalIds.includes(hs.goalId)) {
        setFeedbackBanner({ kind: 'good', text: `Already flagged: ${hs.feedback}` });
        return;
      }
      playSfx('clue', muted);
      const nextFound = [...foundGoalIds, hs.goalId];
      setFoundGoalIds(nextFound);
      setScore((s) => s + 10);
      setHighlightedTargetId(null);
      spawnPopup('+10 CLUE!', true);
      setFeedbackBanner({ kind: 'good', text: `+10 pts · ${hs.feedback}` });
      if (nextFound.length >= goals.length) {
        fireCelebration(false);
      }
    } else {
      // A decoy only costs a shield the first time it is flagged.
      if (flaggedDecoyIds.includes(hs.targetId)) {
        setFeedbackBanner({ kind: 'bad', text: `Already checked — not a threat: ${hs.feedback}` });
        return;
      }
      setFlaggedDecoyIds((ids) => [...ids, hs.targetId]);
      playSfx('wrong', muted);
      setScore((s) => Math.max(0, s - 3));
      setWrongAttempts((w) => w + 1);
      loseLife(lesson.levelId, hs.conceptTag);
      spawnPopup('-3 · -1 Shield', false);
      setFeedbackBanner({ kind: 'bad', text: `-3 pts, -1 Shield · ${hs.feedback}` });
    }
  };

  const handlePassphraseSolved = (goalId: string, feedback: string) => {
    if (foundGoalIds.includes(goalId)) return;
    playSfx('clue', muted);
    const nextFound = [...foundGoalIds, goalId];
    setFoundGoalIds(nextFound);
    setScore((s) => s + 10);
    setHighlightedTargetId(null);
    spawnPopup('+10 FORGED!', true);
    setFeedbackBanner({ kind: 'good', text: `+10 pts · ${feedback}` });
    if (nextFound.length >= goals.length) {
      fireCelebration(false);
    }
  };

  const handlePassphraseFailed = (reason: string, conceptTag: string) => {
    playSfx('wrong', muted);
    setScore((s) => Math.max(0, s - 3));
    setWrongAttempts((w) => w + 1);
    loseLife(lesson.levelId, conceptTag);
    spawnPopup('-3 · -1 Shield', false);
    setFeedbackBanner({ kind: 'bad', text: `-3 pts, -1 Shield · ${reason}` });
  };

  const handlePractiseChoice = ({ isCorrect, conceptTag }: { isCorrect: boolean; conceptTag: string }) => {
    if (isCorrect) {
      playSfx('clue', muted);
      setScore((s) => s + 10);
      spawnPopup('+10 SAFE!', true);
    } else {
      playSfx('wrong', muted);
      setScore((s) => Math.max(0, s - 3));
      setWrongAttempts((w) => w + 1);
      loseLife(lesson.levelId, conceptTag);
      spawnPopup('-3 · -1 Shield', false);
    }
  };

  const handlePractiseContinue = () => {
    if (practiseIdx + 1 < lesson.practise.length) {
      setPractiseIdx((i) => i + 1);
    } else {
      setPhase('check');
    }
  };

  const currentCheckQ = shuffledCheck[checkIdx];
  const handleCheckPick = (optIdx: number) => {
    if (checkPicked !== null) return;
    setCheckPicked(optIdx);
    const right = optIdx === currentCheckQ.correctIndex;
    if (right) {
      playSfx('clue', muted);
      setScore((s) => s + 10);
      setCheckCorrectCount((c) => c + 1);
      spawnPopup('+10!', true);
    } else {
      playSfx('wrong', muted);
      setScore((s) => Math.max(0, s - 3));
      setWrongAttempts((w) => w + 1);
      loseLife(lesson.levelId, currentCheckQ.conceptTag);
      spawnPopup('-3 · -1 Shield', false);
    }
  };

  const handleCheckNext = async () => {
    if (checkIdx + 1 < lesson.check.length) {
      setCheckIdx((i) => i + 1);
      setCheckPicked(null);
    } else {
      const ratio = maxPossibleScore > 0 ? score / maxPossibleScore : 1;
      const currentLives = useGameStore.getState().levels[lesson.levelId]?.livesRemaining ?? 5;
      let stars = 1;
      if (ratio >= 0.9 && currentLives >= 3) stars = 3;
      else if (ratio >= 0.75) stars = 2;

      setEarnedStars(stars);
      playSfx('complete', muted);
      fireCelebration(true);

      await recordLessonAttempt({
        lessonId: lesson.id,
        levelId: lesson.levelId,
        score,
        stars,
        hintsUsed,
        wrongAttempts,
        passed: true,
        isCheckpoint: lesson.isCheckpoint,
      });

      setPhase('results');
    }
  };

  const nextLesson = useMemo(() => {
    const siblings = getLessonsForLevel(lesson.levelId);
    return siblings.find((l) => l.order === lesson.order + 1) ?? null;
  }, [lesson.levelId, lesson.order]);

  const stepLabels: { id: Phase; label: string }[] = [
    { id: 'learn', label: '1. BRIEF' },
    { id: 'spot_it', label: '2. SPOT IT' },
    { id: 'practise', label: '3. DECIDE' },
    { id: 'check', label: '4. CHECK' },
  ];
  const activeStepIdx = stepLabels.findIndex((s) => s.id === phase);

  const nextUnfoundGoal = goals.find((g) => !foundGoalIds.includes(g.id));
  const nextHintTier = nextUnfoundGoal ? (hintTierByGoal[nextUnfoundGoal.id] ?? 0) : 0;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#0E2238] via-[#132E4A] to-[#0E2238] relative">
      <GameHUD
        lessonHud={{
          levelId: lesson.levelId,
          lessonTitle: lesson.title,
          score,
          goalsCompleted: foundGoalIds.length,
          goalsTotal: goals.length,
          showHintButton: phase === 'spot_it' && !allGoalsFound,
          onOpenFieldGuide: () => setFieldGuideOpen(true),
          onRequestHint: handleRequestHint,
          hintLevelLabel: nextHintTier >= 1 ? 'Highlight (-2)' : 'Hint (-2)',
        }}
      />

      {/* Floating Animated Score Popups */}
      <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none flex flex-col items-center gap-1">
        <AnimatePresence>
          {popups.map((p) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 12, scale: 0.85 }}
              animate={{ opacity: 1, y: -12, scale: 1 }}
              exit={{ opacity: 0, y: -32, scale: 0.9 }}
              className={`px-4 py-1.5 rounded-full font-game font-bold text-sm shadow-lg border-2 ${
                p.positive
                  ? 'bg-emerald-500 text-white border-emerald-200'
                  : 'bg-red-500 text-white border-red-200'
              }`}
            >
              {p.label}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Compact Arcade Phase Bar */}
      {phase !== 'results' && (
        <div className="shrink-0 bg-[#0B1929]/90 border-b border-white/10 py-2 px-4">
          <div className="max-w-6xl mx-auto flex items-center justify-center gap-2 sm:gap-5">
            {stepLabels.map((s, idx) => {
              const done = idx < activeStepIdx;
              const active = idx === activeStepIdx;
              return (
                <div
                  key={s.id}
                  className={`flex items-center gap-1.5 font-game text-xs font-bold px-3 py-1 rounded-full border transition ${
                    active
                      ? 'bg-teal-500 text-[#0F2235] border-teal-200 shadow'
                      : done
                        ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/40'
                        : 'bg-white/5 text-slate-400 border-white/10'
                  }`}
                >
                  {done && <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>{s.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Game Viewport */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-4 flex flex-col justify-center overflow-y-auto">
        <AnimatePresence mode="wait">
          {/* STEP 1: RPG DIALOGUE SCENE + SWIPEABLE FIELD RULES */}
          {phase === 'learn' && (
            <motion.div
              key="learn"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-5"
            >
              {/* RPG Character Dialogue Box */}
              <div
                onClick={() => setTypedLen(fullDialogue.length)}
                className="bg-[#0F2235] border-4 border-teal-400/50 rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col sm:flex-row items-center gap-5 cursor-pointer"
              >
                <div className="animate-float-bob">
                  <CharacterPortrait
                    character={lesson.scene.character}
                    expression={lesson.scene.expression}
                    size={104}
                    className="border-teal-300/60"
                  />
                </div>
                <div className="flex-1 space-y-2.5 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <SceneBackdropBadge backdrop={lesson.scene.backdrop} />
                    <span className="font-game text-xs font-bold text-teal-300 uppercase tracking-wider">
                      {lesson.scene.characterName}
                    </span>
                  </div>
                  <div className="bg-white text-campus-navy rounded-2xl px-5 py-4 border-2 border-slate-200 shadow-inner min-h-[72px] flex items-center">
                    <p className="font-semibold text-base sm:text-lg leading-relaxed">
                      &ldquo;{fullDialogue.slice(0, typedLen)}&rdquo;
                      {typedLen < fullDialogue.length && (
                        <span className="inline-block w-2 h-4 bg-campus-teal ml-0.5 animate-pulse" />
                      )}
                    </p>
                  </div>
                  <p className="text-sm text-teal-100 font-semibold">
                    Mission: {lesson.scene.caseGoalSummary}
                  </p>
                </div>
              </div>

              {/* Interactive Field Rule Deck */}
              <div className="bg-[#F8FAFC] rounded-3xl border-4 border-[#0F2235] p-5 shadow-xl">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-game text-sm font-bold text-campus-navy">
                    Field Rule {ruleIdx + 1} of {lesson.learnCards.length}
                  </span>
                  <div className="flex gap-1.5">
                    {lesson.learnCards.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setRuleIdx(i)}
                        className={`h-2.5 rounded-full transition-all ${
                          i === ruleIdx ? 'w-7 bg-campus-teal' : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                        }`}
                        aria-label={`View rule ${i + 1}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-3.5">
                  {lesson.learnCards.map((card, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setRuleIdx(i)}
                      className={`text-left p-4 rounded-2xl border-2 transition flex flex-col justify-between gap-2.5 ${
                        i === ruleIdx
                          ? 'bg-white border-campus-teal shadow-md scale-[1.01]'
                          : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="space-y-2">
                        <span className="inline-flex w-7 h-7 rounded-lg bg-teal-100 text-campus-teal font-game font-bold text-sm items-center justify-center">
                          {i + 1}
                        </span>
                        <h3 className="font-game font-bold text-campus-navy text-base">{card.title}</h3>
                        <p className="text-sm text-slate-700 leading-relaxed">{card.body}</p>
                      </div>
                      {card.tip && (
                        <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-xs font-semibold text-amber-950 flex items-start gap-1.5">
                          <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <span>{card.tip}</span>
                        </div>
                      )}
                    </button>
                  ))}
                </div>

                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setPhase('spot_it')}
                    className="px-7 py-3 rounded-2xl btn-arcade-teal font-game text-base font-bold inline-flex items-center gap-2"
                  >
                    LAUNCH 2D CASE CONSOLE <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 2: 16:9 INTERACTIVE 2D CASE CONSOLE + TOOLBELT */}
          {phase === 'spot_it' && (
            <motion.div
              key="spot_it"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="grid lg:grid-cols-12 gap-4 items-start"
            >
              {/* Left 8 cols: Tactile Toolbelt + 16:9 Game Stage */}
              <div className={`lg:col-span-8 space-y-2.5 ${activeTool === 'loupe' ? 'cursor-zoom-in' : 'cursor-crosshair'}`}>
                {/* Detective Case Toolbelt */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-2xl bg-[#0B1929] border-2 border-white/10 text-white text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="font-game text-[11px] text-teal-300 uppercase tracking-wider mr-1">
                      Tools:
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTool('flag')}
                      className={`px-3 py-1 rounded-xl font-game text-xs font-bold inline-flex items-center gap-1.5 transition ${
                        activeTool === 'flag'
                          ? 'bg-red-500 text-white shadow'
                          : 'bg-white/10 text-slate-300 hover:bg-white/15'
                      }`}
                    >
                      <Flag className="w-3.5 h-3.5" /> Red-Flag Pin
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTool('loupe')}
                      className={`px-3 py-1 rounded-xl font-game text-xs font-bold inline-flex items-center gap-1.5 transition ${
                        activeTool === 'loupe'
                          ? 'bg-teal-500 text-[#0F2235] shadow'
                          : 'bg-white/10 text-slate-300 hover:bg-white/15'
                      }`}
                    >
                      <Search className="w-3.5 h-3.5" /> Inspect Loupe
                    </button>
                  </div>
                  <span className="text-[11px] text-slate-400 hidden sm:inline">
                    {activeTool === 'loupe'
                      ? 'Hover links & expand headers to inspect, click threats to flag!'
                      : 'Click any suspicious clue on the 2D console to pin it!'}
                  </span>
                </div>

                {lesson.spotIt.kind === 'inbox_device' && (
                  <InboxDeviceStage
                    evidence={lesson.spotIt}
                    foundGoalIds={foundGoalIds}
                    highlightedTargetId={highlightedTargetId}
                    onSelectHotspot={handleSelectHotspot}
                  />
                )}
                {lesson.spotIt.kind === 'auth_vault' && (
                  <AuthVaultStage
                    evidence={lesson.spotIt}
                    foundGoalIds={foundGoalIds}
                    highlightedTargetId={highlightedTargetId}
                    onSelectHotspot={handleSelectHotspot}
                    onPassphraseSolved={handlePassphraseSolved}
                    onPassphraseFailed={handlePassphraseFailed}
                  />
                )}
                {lesson.spotIt.kind === 'network_flow' && (
                  <NetworkFlowStage
                    evidence={lesson.spotIt}
                    foundGoalIds={foundGoalIds}
                    highlightedTargetId={highlightedTargetId}
                    onSelectHotspot={handleSelectHotspot}
                  />
                )}

                {feedbackBanner && (
                  <motion.div
                    key={feedbackBanner.text}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-3.5 rounded-2xl border-2 text-xs sm:text-sm font-bold flex items-start gap-2.5 shadow-lg ${
                      feedbackBanner.kind === 'good'
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                        : feedbackBanner.kind === 'hint'
                          ? 'bg-amber-50 border-amber-400 text-amber-950'
                          : 'bg-red-50 border-red-400 text-red-950'
                    }`}
                  >
                    {feedbackBanner.kind === 'good' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : feedbackBanner.kind === 'hint' ? (
                      <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    )}
                    <span className="leading-snug">{feedbackBanner.text}</span>
                  </motion.div>
                )}
              </div>

              {/* Right 4 cols: Mission Goals HUD Panel */}
              <aside className="lg:col-span-4 bg-[#F8FAFC] rounded-3xl border-4 border-[#0F2235] shadow-xl p-4 space-y-3.5">
                <div className="flex items-center gap-3 pb-3 border-b-2 border-slate-200">
                  <CharacterPortrait
                    character={lesson.scene.character}
                    expression={allGoalsFound ? 'relieved' : 'worried'}
                    size={54}
                  />
                  <div>
                    <p className="font-game text-xs font-bold uppercase tracking-wider text-campus-teal">
                      Case Clues ({foundGoalIds.length}/{goals.length})
                    </p>
                    <h3 className="font-game font-bold text-campus-navy text-sm">
                      {allGoalsFound ? 'All clues pinned!' : 'Find every red flag'}
                    </h3>
                  </div>
                </div>

                <ul className="space-y-2.5">
                  {goals.map((g) => {
                    const done = foundGoalIds.includes(g.id);
                    return (
                      <li
                        key={g.id}
                        className={`p-3 rounded-xl border-2 text-sm font-bold flex items-start gap-2.5 transition ${
                          done
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-950 line-through decoration-emerald-500'
                            : 'bg-white border-slate-200 text-slate-800'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <span>{g.label}</span>
                      </li>
                    );
                  })}
                </ul>

                <div className="text-xs text-slate-700 bg-slate-100 rounded-xl p-3 font-medium leading-relaxed">
                  <strong className="text-emerald-700">+10 pts</strong> per clue ·{' '}
                  <strong className="text-red-700">-3 pts / -1 shield</strong> on false alarm ·{' '}
                  <strong className="text-amber-800">Hint (-2)</strong> never costs a shield.
                </div>

                {allGoalsFound && (
                  <button
                    type="button"
                    onClick={() => setPhase('practise')}
                    className="w-full py-3 rounded-2xl btn-arcade-emerald font-game text-sm font-bold inline-flex items-center justify-center gap-2"
                  >
                    NEXT: MAKE YOUR CALL <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </aside>
            </motion.div>
          )}

          {/* STEP 3: PRACTISE */}
          {phase === 'practise' && (
            <motion.div
              key={`practise-${practiseIdx}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="max-w-4xl mx-auto w-full"
            >
              <DecisionBriefStage
                key={`${playRound}-${shuffledPractise[practiseIdx].id}`}
                character={lesson.scene.character}
                characterName={lesson.scene.characterName}
                step={shuffledPractise[practiseIdx]}
                stepNumber={practiseIdx + 1}
                totalSteps={lesson.practise.length}
                onChoiceResult={handlePractiseChoice}
                onContinue={handlePractiseContinue}
              />
            </motion.div>
          )}

          {/* STEP 4: CHECK */}
          {phase === 'check' && currentCheckQ && (
            <motion.div
              key={`check-${checkIdx}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="max-w-2xl mx-auto w-full bg-[#F8FAFC] rounded-3xl border-4 border-[#0F2235] shadow-2xl p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-center justify-between font-game text-xs font-bold uppercase tracking-wider">
                <span className="text-campus-teal">
                  Final Check ({checkIdx + 1}/{lesson.check.length})
                </span>
                <span className="text-slate-400">Clear to earn stars</span>
              </div>

              <h2 className="font-game text-xl font-bold text-campus-navy leading-snug">
                {currentCheckQ.question}
              </h2>

              <div className="space-y-3">
                {currentCheckQ.options.map((opt, idx) => {
                  const picked = checkPicked === idx;
                  const right = idx === currentCheckQ.correctIndex;
                  let style = 'border-slate-300 hover:border-campus-teal bg-white text-slate-900 btn-arcade';
                  if (checkPicked !== null) {
                    if (right) style = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                    else if (picked) style = 'border-red-400 bg-red-50 text-red-950';
                    else style = 'border-slate-200 bg-slate-50 text-slate-500';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={checkPicked !== null}
                      onClick={() => handleCheckPick(idx)}
                      className={`w-full text-left p-4 rounded-2xl border-2 text-base font-bold transition ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {checkPicked !== null && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-white border-2 border-slate-200 text-xs sm:text-sm text-slate-700 font-medium">
                    <strong>
                      {checkPicked === currentCheckQ.correctIndex
                        ? '+10 pts · Spot on! '
                        : '-3 pts, -1 Shield · Good to know: '}
                    </strong>
                    {currentCheckQ.explanation}
                  </div>
                  <button
                    type="button"
                    onClick={handleCheckNext}
                    className="w-full py-3.5 rounded-2xl btn-arcade-teal font-game text-base font-bold"
                  >
                    {checkIdx + 1 < lesson.check.length ? 'NEXT QUESTION' : 'CLAIM STARS & FINISH CASE'}
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* RESULTS STAMP SCREEN */}
          {phase === 'results' && (
            <motion.div
              key="results"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-xl mx-auto w-full bg-[#F8FAFC] rounded-3xl border-4 border-[#0F2235] shadow-2xl p-7 text-center space-y-5 relative overflow-hidden"
            >
              {/* Tactile Case Solved Stamp */}
              <motion.div
                initial={{ scale: 1.6, rotate: -14, opacity: 0 }}
                animate={{ scale: 1, rotate: -6, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                className="inline-block px-4 py-1 rounded-xl border-4 border-emerald-600 text-emerald-700 font-game font-bold text-sm uppercase tracking-widest bg-emerald-50"
              >
                {lesson.isCheckpoint ? `LEVEL ${lesson.levelId} CHECKPOINT CLEARED!` : 'CASE SOLVED!'}
              </motion.div>

              <div>
                <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-500 mx-auto flex items-center justify-center mb-2">
                  <Trophy className="w-8 h-8" />
                </div>
                <h2 className="font-game text-2xl sm:text-3xl font-bold text-campus-navy">
                  {lesson.title}
                </h2>
              </div>

              {/* Animated Stars */}
              <div className="flex items-center justify-center gap-3">
                {[1, 2, 3].map((s) => (
                  <motion.div
                    key={s}
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: earnedStars >= s ? 1.15 : 1, rotate: 0 }}
                    transition={{ delay: s * 0.14, type: 'spring' }}
                  >
                    <Star
                      className={`w-12 h-12 ${
                        earnedStars >= s
                          ? 'fill-amber-400 text-amber-500 drop-shadow-[0_4px_0_rgba(180,83,9,0.3)]'
                          : 'text-slate-300'
                      }`}
                    />
                  </motion.div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-2xl bg-indigo-50 border-2 border-indigo-200">
                  <p className="text-[10px] font-extrabold uppercase text-indigo-600">Score</p>
                  <p className="font-game text-2xl font-bold text-indigo-900">{score}</p>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-50 border-2 border-emerald-200">
                  <p className="text-[10px] font-extrabold uppercase text-emerald-700">Shields</p>
                  <p className="font-game text-2xl font-bold text-emerald-800">{lives}/5</p>
                </div>
                <div className="p-3 rounded-2xl bg-amber-50 border-2 border-amber-200">
                  <p className="text-[10px] font-extrabold uppercase text-amber-700">Hints</p>
                  <p className="font-game text-2xl font-bold text-amber-900">{hintsUsed}</p>
                </div>
              </div>

              <p className="text-xs font-semibold text-slate-500">
                Check accuracy: {checkCorrectCount}/{lesson.check.length} · False alarms: {wrongAttempts}
                {lesson.isCheckpoint && ' · Zone 2 (Campus Café MITM Showcase) unlocked!'}
              </p>

              <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                {lesson.isCheckpoint ? (
                  <button
                    type="button"
                    onClick={() => openPostTest(lesson.levelId)}
                    className="px-5 py-3 rounded-2xl btn-arcade-indigo font-game text-sm font-bold inline-flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" /> TAKE LEVEL {lesson.levelId} POST-TEST
                  </button>
                ) : nextLesson ? (
                  <button
                    type="button"
                    onClick={() => openLesson(nextLesson.id, nextLesson.levelId)}
                    className="px-5 py-3 rounded-2xl btn-arcade-teal font-game text-sm font-bold inline-flex items-center gap-2"
                  >
                    NEXT: {nextLesson.title} <ArrowRight className="w-4 h-4" />
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={returnToMap}
                  className="px-5 py-3 rounded-2xl btn-arcade-navy font-game text-sm font-bold"
                >
                  CAMPUS MAP
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPhase('learn');
                    setPlayRound((r) => r + 1);
                    setScore(0);
                    setHintsUsed(0);
                    setWrongAttempts(0);
                    setFoundGoalIds([]);
                    setFlaggedDecoyIds([]);
                    setFeedbackBanner(null);
                    setHintTierByGoal({});
                    setHighlightedTargetId(null);
                    setPractiseIdx(0);
                    setCheckIdx(0);
                    setCheckPicked(null);
                    setCheckCorrectCount(0);
                  }}
                  className="px-4 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 border-b-4 border-slate-400 text-slate-700 font-game text-sm font-bold inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" /> REPLAY
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <FieldGuideDrawer
        open={fieldGuideOpen}
        onClose={() => setFieldGuideOpen(false)}
        cards={lesson.learnCards}
        lessonTitle={lesson.title}
      />

      {needsRecovery && (
        <RecoveryDrillModal
          levelId={lesson.levelId}
          onRecovered={() => {
            setFeedbackBanner({
              kind: 'good',
              text: 'Recovery Drill passed! +3 Shields restored — take a breath and keep investigating.',
            });
          }}
          onRestartLevel={returnToMap}
        />
      )}
    </div>
  );
};
