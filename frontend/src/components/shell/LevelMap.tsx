import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star,
  Lock,
  Play,
  ClipboardCheck,
  MessageSquareHeart,
  ShieldAlert,
  Sparkles,
  X,
  CheckCircle2,
  Award,
  MailWarning,
  KeyRound,
  Wifi,
  Compass,
} from 'lucide-react';
import { ALL_LESSONS, LEVEL_ZONES, getLessonsForLevel } from '../../content';
import { useGameStore } from '../../store/useGameStore';
import { GameHUD } from './GameHUD';
import { CharacterPortrait } from '../art/CharacterPortrait';

export const LevelMap: React.FC = () => {
  const {
    user,
    levels,
    lessons,
    tests,
    completedSurveys,
    demoMode,
    openLesson,
    openPreTest,
    openPostTest,
    openSurvey,
    resetLevelLives,
  } = useGameStore();

  const [selectedZoneId, setSelectedZoneId] = useState<number | null>(null);

  const l1State = levels[1] ?? { levelId: 1, livesRemaining: 5, unlocked: true, checkpointPassed: false };
  const l2State = levels[2] ?? { levelId: 2, livesRemaining: 5, unlocked: false, checkpointPassed: false };
  const l2Unlocked = l2State.unlocked || demoMode;

  const l1Lessons = getLessonsForLevel(1);
  const l2Lessons = getLessonsForLevel(2);

  const l1Stars = l1Lessons.reduce((acc, l) => acc + (lessons[l.id]?.bestStars ?? 0), 0);
  const l2Stars = l2Lessons.reduce((acc, l) => acc + (lessons[l.id]?.bestStars ?? 0), 0);

  const isLessonUnlocked = (levelId: number, order: number): boolean => {
    if (demoMode) return true;
    const lvl = levels[levelId];
    if (!lvl?.unlocked) return false;
    if (order === 1) return true;
    const prev = getLessonsForLevel(levelId).find((l) => l.order === order - 1);
    return prev ? Boolean(lessons[prev.id]?.passed) : true;
  };

  // Next recommended playable mission for 1-click Quick-Play dock
  const nextRecommended = useMemo(() => {
    for (const lesson of ALL_LESSONS) {
      const unlocked = isLessonUnlocked(lesson.levelId, lesson.order);
      if (unlocked && !lessons[lesson.id]?.passed) {
        return lesson;
      }
    }
    return ALL_LESSONS[0];
  }, [lessons, levels, demoMode]);

  const getNodeIcon = (topic: string, isCheckpoint: boolean) => {
    if (isCheckpoint) return <Award className="w-5 h-5" />;
    if (topic.includes('Phishing')) return <MailWarning className="w-5 h-5" />;
    if (topic.includes('Password')) return <KeyRound className="w-5 h-5" />;
    return <Wifi className="w-5 h-5" />;
  };

  const selectedZone = selectedZoneId ? LEVEL_ZONES.find((z) => z.id === selectedZoneId) : null;
  const selectedLessons = selectedZoneId ? getLessonsForLevel(selectedZoneId) : [];

  const l1PreDone = Boolean(tests[1]?.pre);
  const l1PostDone = Boolean(tests[1]?.post);
  const l1SurveyDone = completedSurveys.includes(1);

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#123A52]">
      <GameHUD />

      {/* Full-Viewport 2D Illustrated Campus World Map */}
      <div className="relative flex-1 overflow-hidden select-none bg-gradient-to-b from-[#7DD3FC] via-[#BAE6FD] to-[#86EFAC]">
        {/* Interactive 2D Illustrated Campus Landscape SVG */}
        <svg
          className="absolute inset-0 w-full h-full object-cover"
          viewBox="0 0 1280 680"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          {/* Sky & Sun */}
          <circle cx="1120" cy="88" r="44" fill="#FEF08A" />
          <circle cx="1120" cy="88" r="58" fill="#FEF08A" fillOpacity="0.28" />

          {/* Drifting Clouds */}
          <g className="animate-cloud" fill="#FFFFFF" fillOpacity="0.88">
            <rect x="90" y="62" width="130" height="32" rx="16" />
            <circle cx="130" cy="60" r="22" />
            <circle cx="170" cy="56" r="26" />
          </g>
          <g className="animate-cloud-slow" fill="#FFFFFF" fillOpacity="0.82">
            <rect x="610" y="45" width="150" height="34" rx="17" />
            <circle cx="655" cy="44" r="22" />
            <circle cx="705" cy="40" r="28" />
          </g>

          {/* Rolling Campus Lawns */}
          <path d="M0 245 Q320 185 640 235 T1280 210 L1280 680 L0 680 Z" fill="#4ADE80" />
          <path d="M0 320 Q420 270 860 330 T1280 295 L1280 680 L0 680 Z" fill="#22C55E" />
          <path d="M0 490 Q360 445 780 510 T1280 475 L1280 680 L0 680 Z" fill="#16A34A" />

          {/* Campus Pond */}
          <ellipse cx="640" cy="520" rx="115" ry="42" fill="#38BDF8" stroke="#7DD3FC" strokeWidth="6" />
          <ellipse cx="615" cy="512" rx="34" ry="8" fill="#BAE6FD" fillOpacity="0.6" />

          {/* Winding Stone Campus Road connecting Zones 1 -> 2 -> 3 -> 4 */}
          <path
            d="M 210 430 C 310 380, 410 355, 515 350 C 640 344, 720 385, 845 365 C 960 345, 1020 305, 1085 280"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="30"
            strokeLinecap="round"
          />
          <path
            d="M 210 430 C 310 380, 410 355, 515 350 C 640 344, 720 385, 845 365 C 960 345, 1020 305, 1085 280"
            fill="none"
            stroke="#0F9D9A"
            strokeWidth="5"
            strokeDasharray="12 12"
            strokeLinecap="round"
          />

          {/* Cartoon Campus Trees */}
          {[
            [95, 340], [340, 265], [390, 495], [750, 255], [965, 480], [1190, 410],
          ].map(([tx, ty], i) => (
            <g key={i} transform={`translate(${tx}, ${ty})`}>
              <rect x="-5" y="12" width="10" height="22" rx="3" fill="#78350F" />
              <circle cx="0" cy="4" r="22" fill="#15803D" />
              <circle cx="-8" cy="-4" r="14" fill="#16A34A" />
            </g>
          ))}
        </svg>

        {/* Top-Left Floating World Banner */}
        <div className="absolute top-4 left-4 z-20 hidden sm:flex items-center gap-3 bg-[#0F2235]/90 backdrop-blur text-white px-4 py-2.5 rounded-2xl border-2 border-white/15 shadow-lg">
          <CharacterPortrait character="player" expression="relieved" size={44} className="border-teal-400/50" />
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-teal-300">
              Campus World Map · {user?.nickname}
            </p>
            <p className="font-game text-sm font-bold">
              Tap a campus building to launch cases!
            </p>
          </div>
        </div>

        {/* Before/After Delta Floating Pill if Post-Test completed */}
        {l1PreDone && l1PostDone && (
          <div className="absolute top-4 right-4 z-20 bg-emerald-950/90 text-emerald-200 border-2 border-emerald-400/60 px-4 py-2 rounded-2xl shadow-lg flex items-center gap-2 text-xs font-extrabold">
            <Sparkles className="w-4 h-4 text-emerald-300" />
            Level 1 Growth: {tests[1].pre!.score}/{tests[1].pre!.total} → {tests[1].post!.score}/{tests[1].post!.total} (
            {tests[1].post!.score - tests[1].pre!.score >= 0 ? '+' : ''}
            {tests[1].post!.score - tests[1].pre!.score})
          </div>
        )}

        {/* INTERACTIVE 2D CAMPUS BUILDINGS LAYER */}
        <div className="relative z-10 w-full h-full max-w-7xl mx-auto">
          {/* ZONE 1: Dorm & Campus Hub (Bottom-Left) */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setSelectedZoneId(1)}
            className="absolute left-[6%] sm:left-[9%] top-[46%] sm:top-[44%] group text-left focus:outline-none"
          >
            <div className="relative flex flex-col items-center">
              {/* Floating Active Beacon */}
              <span className="mb-1.5 px-3 py-1 rounded-full bg-teal-500 text-white font-game text-xs font-bold shadow-md border-2 border-white animate-float-bob flex items-center gap-1">
                <Play className="w-3 h-3 fill-current" /> ZONE 1 · PLAYABLE
              </span>

              {/* Illustrated 2D Dorm Hall SVG */}
              <svg width="168" height="128" viewBox="0 0 170 130" className="drop-shadow-[0_10px_8px_rgba(15,34,53,0.35)]">
                <rect x="15" y="38" width="140" height="84" rx="10" fill="#F8FAFC" stroke="#0F2235" strokeWidth="4" />
                <polygon points="6,42 85,6 164,42" fill="#0F9D9A" stroke="#0F2235" strokeWidth="4" strokeLinejoin="round" />
                {/* Dorm Windows */}
                <rect x="30" y="54" width="24" height="22" rx="4" fill="#FDE68A" stroke="#0F2235" strokeWidth="3" />
                <rect x="73" y="54" width="24" height="22" rx="4" fill="#BAE6FD" stroke="#0F2235" strokeWidth="3" />
                <rect x="116" y="54" width="24" height="22" rx="4" fill="#FDE68A" stroke="#0F2235" strokeWidth="3" />
                {/* Front Door */}
                <rect x="70" y="88" width="30" height="34" rx="6" fill="#0F2235" />
                <circle cx="92" cy="106" r="2.5" fill="#FBBF24" />
              </svg>

              {/* Building Nameplate */}
              <div className="-mt-2 px-3.5 py-1.5 rounded-2xl bg-[#0F2235] text-white border-2 border-teal-400 shadow-lg text-center">
                <p className="font-game text-xs sm:text-sm font-bold leading-tight">Dorm &amp; Campus Hub</p>
                <p className="text-[11px] font-bold text-amber-300 flex items-center justify-center gap-1 mt-0.5">
                  <Star className="w-3 h-3 fill-amber-300" /> {l1Stars}/15 · Level 1
                </p>
              </div>
            </div>
          </motion.button>

          {/* ZONE 2: Campus Café & Freelance Desk (Center) */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setSelectedZoneId(2)}
            className="absolute left-[36%] sm:left-[38%] top-[28%] sm:top-[26%] group text-left focus:outline-none"
          >
            <div className="relative flex flex-col items-center">
              <span
                className={`mb-1.5 px-3 py-1 rounded-full font-game text-xs font-bold shadow-md border-2 border-white flex items-center gap-1 ${
                  l2Unlocked
                    ? 'bg-campus-indigo text-white animate-float-bob'
                    : 'bg-slate-700 text-slate-200'
                }`}
              >
                {l2Unlocked ? <Wifi className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                ZONE 2 · MITM SHOWCASE
              </span>

              {/* Illustrated 2D Campus Café SVG */}
              <svg width="166" height="124" viewBox="0 0 170 126" className="drop-shadow-[0_10px_8px_rgba(15,34,53,0.35)]">
                <rect x="16" y="34" width="138" height="84" rx="10" fill="#FFFBEB" stroke="#0F2235" strokeWidth="4" />
                {/* Striped Awning */}
                <rect x="8" y="22" width="154" height="24" rx="8" fill="#4F46E5" stroke="#0F2235" strokeWidth="4" />
                <rect x="34" y="24" width="22" height="20" fill="#818CF8" />
                <rect x="78" y="24" width="22" height="20" fill="#818CF8" />
                <rect x="122" y="24" width="22" height="20" fill="#818CF8" />
                {/* Café Window & Wi-Fi Sign */}
                <rect x="28" y="58" width="60" height="40" rx="6" fill="#BAE6FD" stroke="#0F2235" strokeWidth="3" />
                <rect x="102" y="64" width="36" height="54" rx="6" fill="#0F2235" />
                <circle cx="128" cy="92" r="2.5" fill="#FBBF24" />
              </svg>

              <div className={`-mt-2 px-3.5 py-1.5 rounded-2xl bg-[#0F2235] text-white border-2 shadow-lg text-center ${l2Unlocked ? 'border-indigo-400' : 'border-slate-500'}`}>
                <p className="font-game text-xs sm:text-sm font-bold leading-tight">Campus Café</p>
                <p className="text-[11px] font-bold text-indigo-300 flex items-center justify-center gap-1 mt-0.5">
                  {l2Unlocked ? (
                    <>
                      <Star className="w-3 h-3 fill-amber-300 text-amber-300" /> {l2Stars}/3 · Level 2
                    </>
                  ) : (
                    'Pass L1 Checkpoint or Demo'
                  )}
                </p>
              </div>
            </div>
          </motion.button>

          {/* ZONE 3: SOC Ops Internship Tower (Center-Right, Locked Preview) */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            onClick={() => setSelectedZoneId(3)}
            className="hidden md:block absolute left-[63%] top-[40%] text-left focus:outline-none opacity-90"
          >
            <div className="flex flex-col items-center">
              <span className="mb-1 px-2.5 py-0.5 rounded-full bg-amber-500/90 text-[#0F2235] font-game text-[11px] font-bold border border-white flex items-center gap-1">
                <Lock className="w-3 h-3" /> ZONE 3 · NEXT RELEASE
              </span>
              <svg width="132" height="122" viewBox="0 0 132 122" className="drop-shadow-md">
                <rect x="26" y="28" width="80" height="86" rx="8" fill="#CBD5E1" stroke="#0F2235" strokeWidth="4" />
                <line x1="66" y1="6" x2="66" y2="28" stroke="#0F2235" strokeWidth="4" />
                <circle cx="66" cy="8" r="6" fill="#F59E0B" stroke="#0F2235" strokeWidth="3" />
                <rect x="40" y="44" width="52" height="16" rx="4" fill="#1E293B" />
                <rect x="40" y="70" width="52" height="16" rx="4" fill="#1E293B" />
              </svg>
              <div className="-mt-2 px-3 py-1 rounded-xl bg-[#0F2235]/90 text-slate-200 border border-amber-400/60 text-center">
                <p className="font-game text-xs font-bold">SOC Ops Tower</p>
                <p className="text-[10px] text-amber-300">Log Forensics · L3</p>
              </div>
            </div>
          </motion.button>

          {/* ZONE 4: Capstone AI Security Dome (Far Right, Locked Preview) */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            onClick={() => setSelectedZoneId(4)}
            className="hidden lg:block absolute right-[5%] top-[20%] text-left focus:outline-none opacity-90"
          >
            <div className="flex flex-col items-center">
              <span className="mb-1 px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-200 font-game text-[11px] font-bold border border-white/50 flex items-center gap-1">
                <Lock className="w-3 h-3" /> ZONE 4 · EXPERT
              </span>
              <svg width="136" height="106" viewBox="0 0 136 106" className="drop-shadow-md">
                <path d="M18 96 A50 50 0 0 1 118 96 Z" fill="#E2E8F0" stroke="#0F2235" strokeWidth="4" />
                <rect x="12" y="90" width="112" height="12" rx="6" fill="#0F2235" />
                <circle cx="68" cy="64" r="14" fill="#4F46E5" stroke="#0F2235" strokeWidth="3" />
              </svg>
              <div className="-mt-1 px-3 py-1 rounded-xl bg-[#0F2235]/90 text-slate-200 border border-slate-500 text-center">
                <p className="font-game text-xs font-bold">AI Security Dome</p>
                <p className="text-[10px] text-slate-400">LLM &amp; Threat Model · L4</p>
              </div>
            </div>
          </motion.button>
        </div>

        {/* Bottom Floating Quick-Launch Arcade Dock */}
        <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-2 bg-[#0F2235]/95 backdrop-blur text-white p-2.5 rounded-2xl border-2 border-white/15 shadow-xl">
            <button
              type="button"
              onClick={() => openLesson(nextRecommended.id, nextRecommended.levelId)}
              className="px-4 py-2.5 rounded-xl btn-arcade-teal font-game text-xs sm:text-sm font-bold flex items-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              Next Mission: {nextRecommended.title}
            </button>
            <button
              type="button"
              onClick={() => setSelectedZoneId(1)}
              className="px-3.5 py-2.5 rounded-xl btn-arcade-navy font-game text-xs font-bold hidden sm:inline-flex items-center gap-1.5"
            >
              <Compass className="w-4 h-4 text-teal-300" />
              All Missions
            </button>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            {!l1PreDone && (
              <button
                type="button"
                onClick={() => openPreTest(1)}
                className="px-4 py-2.5 rounded-xl btn-arcade-indigo font-game text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-lg"
              >
                <ClipboardCheck className="w-4 h-4" />
                Take L1 Pre-Test
              </button>
            )}
            <button
              type="button"
              onClick={() => openSurvey(1)}
              className="px-3.5 py-2.5 rounded-xl btn-arcade-amber font-game text-xs font-bold flex items-center gap-1.5 shadow-lg"
            >
              <MessageSquareHeart className="w-4 h-4" />
              {l1SurveyDone ? 'Survey Done' : '30s Survey'}
            </button>
          </div>
        </div>

        {/* SLIDE-OVER MISSION BOARD DRAWER (Inside 100vh Viewport) */}
        <AnimatePresence>
          {selectedZone && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 bg-[#081523]/55 backdrop-blur-[2px] flex justify-end"
              onClick={() => setSelectedZoneId(null)}
            >
              <motion.aside
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-[#F8FAFC] h-full border-l-4 border-[#0F2235] shadow-2xl flex flex-col"
              >
                {/* Drawer Header */}
                <div className="p-5 bg-[#0F2235] text-white flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-teal-300">
                      {selectedZone.tier}
                    </span>
                    <h2 className="font-game text-xl font-bold mt-0.5">
                      {selectedZone.name}
                    </h2>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {selectedZone.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedZoneId(null)}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
                    aria-label="Close Mission Board"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Drawer Body */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {selectedZone.id === 1 && (
                    <div className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-indigo-50 border-2 border-indigo-200">
                      <div className="text-xs">
                        <p className="font-extrabold text-indigo-900">
                          Level 1 Pre-Test {l1PreDone ? `(${tests[1].pre!.score}/${tests[1].pre!.total})` : '(5 Quick Qs)'}
                        </p>
                        <p className="text-indigo-700/80 text-[11px]">Baseline check before starting cases</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openPreTest(1)}
                        className="px-3 py-1.5 rounded-xl btn-arcade-indigo font-game text-xs font-bold shrink-0"
                      >
                        {l1PreDone ? 'Retake' : 'Start'}
                      </button>
                    </div>
                  )}

                  {selectedZone.id === 1 && l1State.livesRemaining === 0 && (
                    <button
                      type="button"
                      onClick={() => resetLevelLives(1)}
                      className="w-full p-3 rounded-2xl bg-red-50 border-2 border-red-200 text-red-800 text-xs font-extrabold flex items-center justify-center gap-2"
                    >
                      <ShieldAlert className="w-4 h-4 text-red-600" />
                      Shields at 0/5 — Reset Level 1 Shields
                    </button>
                  )}

                  {selectedZone.playableInV1 ? (
                    <>
                      {selectedLessons.map((lesson) => {
                        const unlocked = isLessonUnlocked(selectedZone.id, lesson.order);
                        const prog = lessons[lesson.id];
                        const passed = Boolean(prog?.passed);
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            disabled={!unlocked}
                            onClick={() => openLesson(lesson.id, selectedZone.id)}
                            className={`w-full text-left p-3.5 rounded-2xl border-2 transition flex items-center gap-3.5 ${
                              !unlocked
                                ? 'bg-slate-100 border-slate-200 opacity-60 cursor-not-allowed'
                                : lesson.isCheckpoint
                                  ? 'bg-amber-50 border-amber-300 hover:border-amber-500 btn-arcade'
                                  : passed
                                    ? 'bg-emerald-50/70 border-emerald-300 hover:border-emerald-500 btn-arcade'
                                    : 'bg-white border-teal-300 hover:border-campus-teal btn-arcade'
                            }`}
                          >
                            <div
                              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                                !unlocked
                                  ? 'bg-slate-200 text-slate-400'
                                  : lesson.isCheckpoint
                                    ? 'bg-amber-400 text-[#0F2235]'
                                    : passed
                                      ? 'bg-emerald-500 text-white'
                                      : 'bg-campus-teal text-white'
                              }`}
                            >
                              {unlocked ? getNodeIcon(lesson.topic, lesson.isCheckpoint) : <Lock className="w-5 h-5" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                                  Case {lesson.levelId}.{lesson.order} · {lesson.topic}
                                </span>
                                <div className="flex items-center gap-0.5">
                                  {[1, 2, 3].map((s) => (
                                    <Star
                                      key={s}
                                      className={`w-3.5 h-3.5 ${
                                        (prog?.bestStars ?? 0) >= s
                                          ? 'fill-amber-400 text-amber-500'
                                          : 'text-slate-300'
                                      }`}
                                    />
                                  ))}
                                </div>
                              </div>
                              <p className="font-game font-bold text-campus-navy text-sm truncate">
                                {lesson.title}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">{lesson.subtitle}</p>
                            </div>
                            {passed && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />}
                          </button>
                        );
                      })}

                      {selectedZone.id === 1 && (
                        <div className="p-3.5 rounded-2xl bg-teal-50 border-2 border-teal-200 flex items-center justify-between gap-3">
                          <div className="text-xs">
                            <p className="font-extrabold text-teal-950">Level 1 Post-Test</p>
                            <p className="text-[11px] text-teal-700">
                              {l1PostDone
                                ? `Completed: ${tests[1].post!.score}/${tests[1].post!.total}`
                                : l1State.checkpointPassed || demoMode
                                  ? 'See your before-and-after growth!'
                                  : 'Unlocks after Checkpoint'}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={!l1State.checkpointPassed && !demoMode}
                            onClick={() => openPostTest(1)}
                            className="px-3 py-1.5 rounded-xl btn-arcade-teal font-game text-xs font-bold disabled:opacity-40"
                          >
                            {l1PostDone ? 'Retake' : 'Start'}
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="p-5 rounded-2xl bg-white border-2 border-dashed border-slate-300 text-center space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                        <Lock className="w-6 h-6" />
                      </div>
                      <h3 className="font-game font-bold text-campus-navy text-base">
                        Locked Expansion Chapter
                      </h3>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        This zone is architected for future JSON lesson packs ({selectedZone.plannedTopics.join(' · ')}).
                      </p>
                    </div>
                  )}
                </div>
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
