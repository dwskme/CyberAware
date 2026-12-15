import type { PractiseStep } from '../content/schema';

/** Returns a shuffled copy of the array (Fisher–Yates). */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Shuffles a multiple-choice question's options and remaps `correctIndex`.
 * `originalIndices[displayIdx]` gives the option's index in the content file,
 * so recorded answers can stay comparable across players.
 */
export function shuffleQuestion<Q extends { options: string[]; correctIndex: number }>(
  question: Q
): Q & { originalIndices: number[] } {
  const originalIndices = shuffleArray(question.options.map((_, i) => i));
  return {
    ...question,
    options: originalIndices.map((i) => question.options[i]),
    correctIndex: originalIndices.indexOf(question.correctIndex),
    originalIndices,
  };
}

/** Shuffles a Decide step's option cards and re-letters them A, B, C… in their new order. */
export function shufflePractiseStep(step: PractiseStep): PractiseStep {
  return {
    ...step,
    options: shuffleArray(step.options).map((opt, i) => ({
      ...opt,
      label: String.fromCharCode(65 + i),
    })),
  };
}
