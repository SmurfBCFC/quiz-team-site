import { describe, expect, test } from 'vitest';
import { CHRISTMAS_QUIZ } from './christmasQuiz';

const allQuestions = CHRISTMAS_QUIZ.flatMap((round) => round.questions);

describe('CHRISTMAS_QUIZ', () => {
  test('has 10 rounds of 20 questions: 200 in all', () => {
    expect(CHRISTMAS_QUIZ).toHaveLength(10);
    for (const round of CHRISTMAS_QUIZ) {
      expect(round.questions, round.title).toHaveLength(20);
    }
    expect(allQuestions).toHaveLength(200);
  });

  test('every question and answer has text', () => {
    for (const { question, answer } of allQuestions) {
      expect(question.trim(), question).not.toBe('');
      expect(answer.trim(), question).not.toBe('');
    }
  });

  test('no question is asked twice', () => {
    const seen = new Set<string>();
    const repeats = allQuestions
      .map(({ question }) => question.toLowerCase())
      .filter((question) => seen.size === seen.add(question).size);
    expect(repeats).toEqual([]);
  });

  test('round slugs are unique and usable as URL fragments', () => {
    const slugs = CHRISTMAS_QUIZ.map((round) => round.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z][a-z-]*$/);
  });
});
