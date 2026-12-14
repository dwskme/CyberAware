import { z } from 'zod';

export const CharacterIdSchema = z.enum(['alex', 'sam', 'maya', 'player']);
export const ExpressionSchema = z.enum(['neutral', 'worried', 'shocked', 'relieved']);
export const BackdropIdSchema = z.enum([
  'dorm_day',
  'dorm_night',
  'library',
  'cafe_wifi',
  'freelance_desk',
]);

export const LearnCardSchema = z.object({
  title: z.string(),
  body: z.string(),
  tip: z.string().optional(),
  icon: z.enum([
    'mail',
    'clock',
    'link',
    'paperclip',
    'key',
    'shield',
    'smartphone',
    'wifi',
    'lock',
    'file-check',
  ]),
});

export const GoalItemSchema = z.object({
  id: z.string(),
  label: z.string(),
});

export const HotspotSchema = z.object({
  id: z.string(),
  targetId: z.string(),
  goalId: z.string().optional(),
  isThreat: z.boolean(),
  conceptTag: z.string(),
  feedback: z.string(),
  hints: z.tuple([z.string(), z.string()]).optional(),
});

export const InboxEvidenceSchema = z.object({
  kind: z.literal('inbox_device'),
  deviceLabel: z.string(),
  fromName: z.string(),
  fromAddress: z.string(),
  replyTo: z.string().optional(),
  spfStatus: z.enum(['PASS', 'FAIL', 'NONE']).optional(),
  toAddress: z.string(),
  timestamp: z.string(),
  subject: z.string(),
  greeting: z.string(),
  urgencyBanner: z.string().optional(),
  bodyParagraphs: z.array(z.string()),
  ctaLink: z
    .object({
      label: z.string(),
      actualUrl: z.string(),
    })
    .optional(),
  attachment: z
    .object({
      filename: z.string(),
      size: z.string(),
    })
    .optional(),
  signature: z.string(),
  goals: z.array(GoalItemSchema),
  hotspots: z.array(HotspotSchema),
});

export const AuthVaultEvidenceSchema = z.object({
  kind: z.literal('auth_vault'),
  variant: z.enum(['password_lab', 'mfa_phone']),
  deskTitle: z.string(),
  stickyNotes: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        content: z.string(),
        subtext: z.string(),
        color: z.enum(['yellow', 'blue', 'pink', 'green']),
      })
    )
    .optional(),
  passphraseChallenge: z
    .object({
      goalId: z.string(),
      forbiddenTerms: z.array(z.string()),
      minLength: z.number().default(14),
      minWords: z.number().default(3),
      placeholder: z.string(),
      successFeedback: z.string(),
      hints: z.tuple([z.string(), z.string()]),
    })
    .optional(),
  phoneScenario: z
    .object({
      clockTime: z.string(),
      pushNotification: z.object({
        id: z.string(),
        app: z.string(),
        title: z.string(),
        location: z.string(),
        device: z.string(),
      }),
      smsMessage: z.object({
        id: z.string(),
        sender: z.string(),
        text: z.string(),
      }),
      safeAppCard: z.object({
        id: z.string(),
        title: z.string(),
        code: z.string(),
        note: z.string(),
      }),
      laptopAlert: z.object({
        id: z.string(),
        title: z.string(),
        detail: z.string(),
      }),
    })
    .optional(),
  goals: z.array(GoalItemSchema),
  hotspots: z.array(HotspotSchema),
});

export const NetworkFlowEvidenceSchema = z.object({
  kind: z.literal('network_flow'),
  wifiName: z.string(),
  browserUrl: z.string(),
  certStatus: z.enum(['valid', 'invalid']),
  certDetail: z.string(),
  nodes: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      sublabel: z.string(),
      role: z.enum(['student', 'router', 'attacker', 'website']),
      x: z.number(),
      y: z.number(),
    })
  ),
  edges: z.array(
    z.object({
      id: z.string(),
      source: z.string(),
      target: z.string(),
      label: z.string().optional(),
      suspicious: z.boolean().optional(),
    })
  ),
  logs: z.array(
    z.object({
      id: z.string(),
      timestamp: z.string(),
      text: z.string(),
    })
  ),
  goals: z.array(GoalItemSchema),
  hotspots: z.array(HotspotSchema),
});

export const SpotItSchema = z.discriminatedUnion('kind', [
  InboxEvidenceSchema,
  AuthVaultEvidenceSchema,
  NetworkFlowEvidenceSchema,
]);

export const PractiseOptionSchema = z.object({
  id: z.string(),
  label: z.string(),
  text: z.string(),
  isCorrect: z.boolean(),
  consequencePortrait: ExpressionSchema,
  consequenceTitle: z.string(),
  explanation: z.string(),
  conceptTag: z.string(),
});

export const PractiseStepSchema = z.object({
  id: z.string(),
  badge: z.string(),
  briefTitle: z.string(),
  prompt: z.string(),
  options: z.array(PractiseOptionSchema),
});

export const CheckQuestionSchema = z.object({
  id: z.string(),
  question: z.string(),
  options: z.array(z.string()),
  correctIndex: z.number(),
  explanation: z.string(),
  conceptTag: z.string(),
});

export const LessonSpecSchema = z.object({
  id: z.string(),
  levelId: z.number().int().min(1).max(4),
  order: z.number().int().min(1),
  title: z.string(),
  topic: z.string(),
  subtitle: z.string(),
  isCheckpoint: z.boolean().default(false),
  estimatedMinutes: z.number().int().default(4),
  scene: z.object({
    backdrop: BackdropIdSchema,
    character: CharacterIdSchema,
    characterName: z.string(),
    expression: ExpressionSchema,
    dialogue: z.string(),
    caseGoalSummary: z.string(),
  }),
  learnCards: z.array(LearnCardSchema),
  spotIt: SpotItSchema,
  practise: z.array(PractiseStepSchema),
  check: z.array(CheckQuestionSchema),
});

export const PrePostTestSchema = z.object({
  levelId: z.number().int().min(1).max(4),
  title: z.string(),
  subtitle: z.string(),
  questions: z.array(CheckQuestionSchema),
});

export const RecoveryBankSchema = z.array(CheckQuestionSchema);

export type CharacterId = z.infer<typeof CharacterIdSchema>;
export type Expression = z.infer<typeof ExpressionSchema>;
export type BackdropId = z.infer<typeof BackdropIdSchema>;
export type LearnCard = z.infer<typeof LearnCardSchema>;
export type GoalItem = z.infer<typeof GoalItemSchema>;
export type Hotspot = z.infer<typeof HotspotSchema>;
export type InboxEvidence = z.infer<typeof InboxEvidenceSchema>;
export type AuthVaultEvidence = z.infer<typeof AuthVaultEvidenceSchema>;
export type NetworkFlowEvidence = z.infer<typeof NetworkFlowEvidenceSchema>;
export type PractiseStep = z.infer<typeof PractiseStepSchema>;
export type CheckQuestion = z.infer<typeof CheckQuestionSchema>;
export type LessonSpec = z.infer<typeof LessonSpecSchema>;
export type PrePostTestSpec = z.infer<typeof PrePostTestSchema>;
