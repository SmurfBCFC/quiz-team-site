/**
 * Shared shape for the quiz pages (/christmas-quiz, /general-knowledge).
 * Each page's questions live in their own file in this folder and are drawn
 * by src/components/QuizRounds.astro.
 */

export interface QuizQuestion {
  question: string;
  answer: string;
}

export interface QuizRound {
  /** Used as the round's anchor id, for example /christmas-quiz#films. */
  slug: string;
  title: string;
  questions: readonly QuizQuestion[];
}

/** Shorthand for writing a question and its answer on one line. */
export const q = (question: string, answer: string): QuizQuestion => ({ question, answer });

/** Every question in a quiz, in order. */
export function allQuestions(rounds: readonly QuizRound[]): QuizQuestion[] {
  return rounds.flatMap((round) => round.questions);
}
