import {
  LessonSpec,
  LessonSpecSchema,
  PrePostTestSchema,
  PrePostTestSpec,
  RecoveryBankSchema,
  CheckQuestion,
} from './schema';

import l1Phishing01 from './level1/l1-phishing-01.json';
import l1Phishing02 from './level1/l1-phishing-02.json';
import l1Passwords01 from './level1/l1-passwords-01.json';
import l1Mfa01 from './level1/l1-mfa-01.json';
import l1Checkpoint from './level1/l1-checkpoint.json';
import l2Mitm01 from './level2/l2-mitm-01.json';
import level1TestRaw from './level1/level1-test.json';
import recoveryBankRaw from './recovery-bank.json';

export interface LevelZoneMeta {
  id: number;
  name: string;
  tier: string;
  setting: string;
  description: string;
  accentColor: string;
  badgeBg: string;
  playableInV1: boolean;
  plannedTopics: string[];
}

export const LEVEL_ZONES: LevelZoneMeta[] = [
  {
    id: 1,
    name: 'Dorm & Campus Hub',
    tier: 'Level 1 · Beginner',
    setting: 'Everyday Student Foundations',
    description: 'Spot phishing emails, defend against fake attachments, forge strong passphrases, and stop midnight MFA attacks.',
    accentColor: '#0F9D9A',
    badgeBg: 'bg-teal-50 text-teal-800 border-teal-200',
    playableInV1: true,
    plannedTopics: ['Phishing & Scams', 'Passwords & Login'],
  },
  {
    id: 2,
    name: 'Campus Café & Freelance Desk',
    tier: 'Level 2 · Intermediate',
    setting: 'Network & Web Judgement',
    description: 'Detect Man-in-the-Middle attacks on public Wi-Fi, inspect ARP/TLS clues, and choose responsible client testing methods.',
    accentColor: '#4F46E5',
    badgeBg: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    playableInV1: true,
    plannedTopics: ['Man in the Middle (Showcase)', 'Networks & Web (Coming Soon)'],
  },
  {
    id: 3,
    name: 'Security Ops Internship',
    tier: 'Level 3 · Advanced',
    setting: 'Forensics & Incident Response',
    description: 'Spot attack patterns across server logs, reconstruct incident timelines, and contain breaches while preserving evidence.',
    accentColor: '#D97706',
    badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
    playableInV1: false,
    plannedTopics: ['Log Analysis', 'Incident Response'],
  },
  {
    id: 4,
    name: 'Capstone AI Security Lab',
    tier: 'Level 4 · Expert',
    setting: 'AI Security & Threat Modelling',
    description: 'Defend LLM apps against prompt injection and data leaks, rank architectural risks, and select practical controls.',
    accentColor: '#0F2235',
    badgeBg: 'bg-slate-100 text-slate-800 border-slate-300',
    playableInV1: false,
    plannedTopics: ['AI & LLM Security', 'Threat Modelling'],
  },
];

// Validate all lesson JSON specs at module load via Zod
export const ALL_LESSONS: LessonSpec[] = [
  l1Phishing01,
  l1Phishing02,
  l1Passwords01,
  l1Mfa01,
  l1Checkpoint,
  l2Mitm01,
].map((raw) => LessonSpecSchema.parse(raw));

export const LEVEL_TESTS: Record<number, PrePostTestSpec> = {
  1: PrePostTestSchema.parse(level1TestRaw),
};

export const RECOVERY_BANK: CheckQuestion[] = RecoveryBankSchema.parse(recoveryBankRaw);

export function getLessonsForLevel(levelId: number): LessonSpec[] {
  return ALL_LESSONS.filter((l) => l.levelId === levelId).sort((a, b) => a.order - b.order);
}

export function getLessonById(lessonId: string): LessonSpec | undefined {
  return ALL_LESSONS.find((l) => l.id === lessonId);
}

export function buildRecoveryDrillQuestions(missedConcepts: string[]): CheckQuestion[] {
  const uniqueTags = Array.from(new Set(missedConcepts));
  const targeted = RECOVERY_BANK.filter((q) => uniqueTags.includes(q.conceptTag));
  const fallback = RECOVERY_BANK.filter((q) => !uniqueTags.includes(q.conceptTag));
  return [...targeted, ...fallback].slice(0, 3);
}
