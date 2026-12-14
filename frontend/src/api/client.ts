const TOKEN_STORAGE_KEY = 'cyberaware_token_v1';

export interface UserProfile {
  id: string;
  nickname: string;
  email: string | null;
  isGuest: boolean;
}

export interface ProgressPayload {
  levels: Record<
    number,
    {
      levelId: number;
      livesRemaining: number;
      unlocked: boolean;
      checkpointPassed: boolean;
    }
  >;
  lessons: Record<
    string,
    {
      lessonId: string;
      levelId: number;
      bestScore: number;
      bestStars: number;
      passed: boolean;
    }
  >;
  tests: Record<
    number,
    {
      pre?: { score: number; total: number };
      post?: { score: number; total: number };
    }
  >;
  completedSurveys: number[];
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(path, { ...options, headers });
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const err = await res.json();
      if (err?.detail) detail = String(err.detail);
    } catch {
      // ignore json parse error
    }
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export const api = {
  health: () => apiFetch<{ status: string }>('/api/health'),

  guestLogin: (nickname: string) =>
    apiFetch<{ token: string; user: UserProfile }>('/api/auth/guest', {
      method: 'POST',
      body: JSON.stringify({ nickname }),
    }),

  register: (nickname: string, email: string, password: string) =>
    apiFetch<{ token: string; user: UserProfile }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ nickname, email, password }),
    }),

  login: (email: string, password: string) =>
    apiFetch<{ token: string; user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  me: () => apiFetch<{ user: UserProfile }>('/api/auth/me'),

  getProgress: () => apiFetch<ProgressPayload>('/api/progress'),

  recordAttempt: (payload: {
    lessonId: string;
    levelId: number;
    score: number;
    stars: number;
    hintsUsed: number;
    wrongAttempts: number;
    passed: boolean;
    livesRemaining: number;
    isCheckpoint: boolean;
  }) =>
    apiFetch<{ ok: boolean; livesRemaining: number; checkpointPassed: boolean }>('/api/attempts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateLives: (levelId: number, livesRemaining: number) =>
    apiFetch<{ ok: boolean; livesRemaining: number }>('/api/lives', {
      method: 'POST',
      body: JSON.stringify({ levelId, livesRemaining }),
    }),

  completeRecoveryDrill: (levelId: number, concepts: string[], passed: boolean) =>
    apiFetch<{ ok: boolean; livesRemaining: number; livesRestored: number }>('/api/recovery-drill', {
      method: 'POST',
      body: JSON.stringify({ levelId, concepts, passed }),
    }),

  submitTest: (payload: {
    levelId: number;
    phase: 'pre' | 'post';
    score: number;
    totalQuestions: number;
    answers: number[];
  }) =>
    apiFetch<{
      ok: boolean;
      phase: string;
      score: number;
      totalQuestions: number;
      preScore: number | null;
      delta: number | null;
    }>('/api/tests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  submitSurvey: (payload: {
    levelId: number;
    clarityRating: number;
    usefulnessRating: number;
    comment: string;
  }) =>
    apiFetch<{ ok: boolean }>('/api/survey', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
