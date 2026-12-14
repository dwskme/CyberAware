import { create } from 'zustand';
import { api, getStoredToken, setStoredToken, UserProfile } from '../api/client';

export type ScreenView = 'welcome' | 'map' | 'lesson' | 'pretest' | 'posttest' | 'survey';

export interface LevelState {
  levelId: number;
  livesRemaining: number;
  unlocked: boolean;
  checkpointPassed: boolean;
}

export interface LessonProgressState {
  lessonId: string;
  levelId: number;
  bestScore: number;
  bestStars: number;
  passed: boolean;
}

export interface TestProgressState {
  pre?: { score: number; total: number };
  post?: { score: number; total: number };
}

interface GameStore {
  screen: ScreenView;
  user: UserProfile | null;
  backendOnline: boolean;
  demoMode: boolean;
  muted: boolean;

  activeLevelId: number;
  activeLessonId: string | null;

  levels: Record<number, LevelState>;
  lessons: Record<string, LessonProgressState>;
  tests: Record<number, TestProgressState>;
  completedSurveys: number[];
  missedConcepts: string[];

  // Actions
  initSession: () => Promise<void>;
  startGuest: (nickname: string, enableDemo?: boolean) => Promise<void>;
  registerAccount: (nickname: string, email: string, password: string) => Promise<void>;
  loginAccount: (email: string, password: string) => Promise<void>;
  logout: () => void;

  toggleDemoMode: () => void;
  toggleMute: () => void;
  setScreen: (screen: ScreenView) => void;

  openLesson: (lessonId: string, levelId: number) => void;
  openPreTest: (levelId: number) => void;
  openPostTest: (levelId: number) => void;
  openSurvey: (levelId: number) => void;
  returnToMap: () => void;

  loseLife: (levelId: number, conceptTag?: string) => number;
  resetLevelLives: (levelId: number) => Promise<void>;
  completeRecoveryDrill: (levelId: number, concepts: string[]) => Promise<void>;
  recordLessonAttempt: (args: {
    lessonId: string;
    levelId: number;
    score: number;
    stars: number;
    hintsUsed: number;
    wrongAttempts: number;
    passed: boolean;
    isCheckpoint: boolean;
  }) => Promise<void>;
  submitLevelTest: (args: {
    levelId: number;
    phase: 'pre' | 'post';
    score: number;
    totalQuestions: number;
    answers: number[];
  }) => Promise<{ preScore: number | null; delta: number | null }>;
  submitLevelSurvey: (args: {
    levelId: number;
    clarityRating: number;
    usefulnessRating: number;
    comment: string;
  }) => Promise<void>;
}

function defaultLevels(): Record<number, LevelState> {
  return {
    1: { levelId: 1, livesRemaining: 5, unlocked: true, checkpointPassed: false },
    2: { levelId: 2, livesRemaining: 5, unlocked: false, checkpointPassed: false },
    3: { levelId: 3, livesRemaining: 5, unlocked: false, checkpointPassed: false },
    4: { levelId: 4, livesRemaining: 5, unlocked: false, checkpointPassed: false },
  };
}

function hasUrlDemoFlag(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('demo') === '1';
}

export const useGameStore = create<GameStore>((set, get) => ({
  screen: 'welcome',
  user: null,
  backendOnline: false,
  demoMode: hasUrlDemoFlag(),
  muted: false,

  activeLevelId: 1,
  activeLessonId: null,

  levels: defaultLevels(),
  lessons: {},
  tests: {},
  completedSurveys: [],
  missedConcepts: [],

  initSession: async () => {
    let online = false;
    try {
      await api.health();
      online = true;
    } catch {
      online = false;
    }
    set({ backendOnline: online });

    const token = getStoredToken();
    if (online && token) {
      try {
        const [{ user }, progress] = await Promise.all([api.me(), api.getProgress()]);
        set({
          user,
          levels: { ...defaultLevels(), ...progress.levels },
          lessons: progress.lessons,
          tests: progress.tests,
          completedSurveys: progress.completedSurveys,
          screen: 'map',
        });
      } catch {
        setStoredToken(null);
      }
    }
  },

  startGuest: async (nickname, enableDemo = false) => {
    const clean = nickname.trim() || 'Campus Player';
    const demo = enableDemo || get().demoMode;
    try {
      const res = await api.guestLogin(clean);
      setStoredToken(res.token);
      const progress = await api.getProgress();
      set({
        user: res.user,
        backendOnline: true,
        demoMode: demo,
        levels: { ...defaultLevels(), ...progress.levels },
        lessons: progress.lessons,
        tests: progress.tests,
        completedSurveys: progress.completedSurveys,
        screen: 'map',
      });
    } catch {
      // Offline graceful fallback so frontend stays 100% playable standalone
      set({
        user: { id: 'local-guest', nickname: clean, email: null, isGuest: true },
        backendOnline: false,
        demoMode: demo,
        levels: defaultLevels(),
        screen: 'map',
      });
    }
  },

  registerAccount: async (nickname, email, password) => {
    const res = await api.register(nickname, email, password);
    setStoredToken(res.token);
    const progress = await api.getProgress();
    set({
      user: res.user,
      backendOnline: true,
      levels: { ...defaultLevels(), ...progress.levels },
      lessons: progress.lessons,
      tests: progress.tests,
      completedSurveys: progress.completedSurveys,
      screen: 'map',
    });
  },

  loginAccount: async (email, password) => {
    const res = await api.login(email, password);
    setStoredToken(res.token);
    const progress = await api.getProgress();
    set({
      user: res.user,
      backendOnline: true,
      levels: { ...defaultLevels(), ...progress.levels },
      lessons: progress.lessons,
      tests: progress.tests,
      completedSurveys: progress.completedSurveys,
      screen: 'map',
    });
  },

  logout: () => {
    setStoredToken(null);
    set({
      user: null,
      screen: 'welcome',
      levels: defaultLevels(),
      lessons: {},
      tests: {},
      completedSurveys: [],
      missedConcepts: [],
      activeLessonId: null,
    });
  },

  toggleDemoMode: () => set((s) => ({ demoMode: !s.demoMode })),
  toggleMute: () => set((s) => ({ muted: !s.muted })),
  setScreen: (screen) => set({ screen }),

  openLesson: (lessonId, levelId) =>
    set({ activeLessonId: lessonId, activeLevelId: levelId, screen: 'lesson' }),

  openPreTest: (levelId) => set({ activeLevelId: levelId, screen: 'pretest' }),
  openPostTest: (levelId) => set({ activeLevelId: levelId, screen: 'posttest' }),
  openSurvey: (levelId) => set({ activeLevelId: levelId, screen: 'survey' }),
  returnToMap: () => set({ activeLessonId: null, screen: 'map' }),

  loseLife: (levelId, conceptTag) => {
    const cur = get().levels[levelId] ?? {
      levelId,
      livesRemaining: 5,
      unlocked: true,
      checkpointPassed: false,
    };
    const nextLives = Math.max(0, cur.livesRemaining - 1);
    set((s) => ({
      levels: {
        ...s.levels,
        [levelId]: { ...cur, livesRemaining: nextLives },
      },
      missedConcepts: conceptTag ? [...s.missedConcepts, conceptTag] : s.missedConcepts,
    }));
    if (get().backendOnline) {
      api.updateLives(levelId, nextLives).catch(() => {});
    }
    return nextLives;
  },

  resetLevelLives: async (levelId) => {
    set((s) => ({
      levels: {
        ...s.levels,
        [levelId]: { ...(s.levels[levelId] ?? defaultLevels()[levelId]), livesRemaining: 5 },
      },
    }));
    if (get().backendOnline) {
      await api.updateLives(levelId, 5).catch(() => {});
    }
  },

  completeRecoveryDrill: async (levelId, concepts) => {
    set((s) => ({
      levels: {
        ...s.levels,
        [levelId]: {
          ...(s.levels[levelId] ?? defaultLevels()[levelId]),
          livesRemaining: Math.max(s.levels[levelId]?.livesRemaining ?? 0, 3),
        },
      },
      missedConcepts: [],
    }));
    if (get().backendOnline) {
      await api.completeRecoveryDrill(levelId, concepts, true).catch(() => {});
    }
  },

  recordLessonAttempt: async ({
    lessonId,
    levelId,
    score,
    stars,
    hintsUsed,
    wrongAttempts,
    passed,
    isCheckpoint,
  }) => {
    const livesRemaining = get().levels[levelId]?.livesRemaining ?? 5;
    set((s) => {
      const prevLesson = s.lessons[lessonId];
      const nextLessons = {
        ...s.lessons,
        [lessonId]: {
          lessonId,
          levelId,
          bestScore: prevLesson ? Math.max(prevLesson.bestScore, score) : score,
          bestStars: prevLesson ? Math.max(prevLesson.bestStars, stars) : stars,
          passed: Boolean(passed || prevLesson?.passed),
        },
      };
      const nextLevels = { ...s.levels };
      if (isCheckpoint && passed) {
        nextLevels[levelId] = { ...nextLevels[levelId], checkpointPassed: true };
        if (levelId < 4 && nextLevels[levelId + 1]) {
          nextLevels[levelId + 1] = { ...nextLevels[levelId + 1], unlocked: true };
        }
      }
      return { lessons: nextLessons, levels: nextLevels };
    });

    if (get().backendOnline) {
      await api
        .recordAttempt({
          lessonId,
          levelId,
          score,
          stars,
          hintsUsed,
          wrongAttempts,
          passed,
          livesRemaining,
          isCheckpoint,
        })
        .catch(() => {});
    }
  },

  submitLevelTest: async ({ levelId, phase, score, totalQuestions, answers }) => {
    const existingPre = get().tests[levelId]?.pre?.score ?? null;
    set((s) => ({
      tests: {
        ...s.tests,
        [levelId]: {
          ...(s.tests[levelId] ?? {}),
          [phase]: { score, total: totalQuestions },
        },
      },
    }));

    if (get().backendOnline) {
      try {
        const res = await api.submitTest({ levelId, phase, score, totalQuestions, answers });
        return { preScore: res.preScore, delta: res.delta };
      } catch {
        // fallback to local calculation
      }
    }
    const delta = phase === 'post' && existingPre !== null ? score - existingPre : null;
    return { preScore: existingPre, delta };
  },

  submitLevelSurvey: async ({ levelId, clarityRating, usefulnessRating, comment }) => {
    set((s) => ({
      completedSurveys: Array.from(new Set([...s.completedSurveys, levelId])),
    }));
    if (get().backendOnline) {
      await api
        .submitSurvey({ levelId, clarityRating, usefulnessRating, comment })
        .catch(() => {});
    }
  },
}));
