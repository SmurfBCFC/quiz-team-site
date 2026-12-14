import { describe, expect, test } from 'vitest';
import { allQuestions, type QuizRound } from './quiz';
import { CHRISTMAS_QUIZ } from './christmasQuiz';
import { GENERAL_KNOWLEDGE_QUIZ } from './generalKnowledgeQuiz';

const quizzes: [name: string, rounds: readonly QuizRound[], perRound: number][] = [
  ['CHRISTMAS_QUIZ', CHRISTMAS_QUIZ, 20],
  ['GENERAL_KNOWLEDGE_QUIZ', GENERAL_KNOWLEDGE_QUIZ, 10],
];

describe.each(quizzes)('%s', (_name, rounds, perRound) => {
  const questions = allQuestions(rounds);

  test(`has 10 rounds of ${perRound} questions`, () => {
    expect(rounds).toHaveLength(10);
    for (const round of rounds) {
      expect(round.questions, round.title).toHaveLength(perRound);
    }
    expect(questions).toHaveLength(10 * perRound);
  });

  test('every question and answer has text', () => {
    for (const { question, answer } of questions) {
      expect(question.trim(), question).not.toBe('');
      expect(answer.trim(), question).not.toBe('');
    }
  });

  test('no question is asked twice', () => {
    const seen = new Set<string>();
    const repeats = questions
      .map(({ question }) => question.toLowerCase())
      .filter((question) => seen.size === seen.add(question).size);
    expect(repeats).toEqual([]);
  });

  test('round slugs are unique and usable as URL fragments', () => {
    const slugs = rounds.map((round) => round.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z][a-z-]*$/);
  });
});
