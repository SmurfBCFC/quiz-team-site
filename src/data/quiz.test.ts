import { describe, expect, test } from 'vitest';
import { allQuestions, type QuizRound } from './quiz';
import { CHRISTMAS_QUIZ } from './christmasQuiz';
import { GENERAL_KNOWLEDGE_QUIZ } from './generalKnowledgeQuiz';
import { NEWS_WEEK } from './newsQuiz';
import { DAVID_ESSEX_QUIZ } from './davidEssexQuiz';

const quizzes: [name: string, rounds: readonly QuizRound[], roundCount: number, perRound: number][] = [
  ['CHRISTMAS_QUIZ', CHRISTMAS_QUIZ, 10, 20],
  ['GENERAL_KNOWLEDGE_QUIZ', GENERAL_KNOWLEDGE_QUIZ, 10, 10],
  ['DAVID_ESSEX_QUIZ', DAVID_ESSEX_QUIZ, 3, 10],
  ['NEWS_WEEK.rounds', NEWS_WEEK.rounds, 1, 10],
];

describe.each(quizzes)('%s', (_name, rounds, roundCount, perRound) => {
  const questions = allQuestions(rounds);

  test(`has ${roundCount} round(s) of ${perRound} questions`, () => {
    expect(rounds).toHaveLength(roundCount);
    for (const round of rounds) {
      expect(round.questions, round.title).toHaveLength(perRound);
    }
    expect(questions).toHaveLength(roundCount * perRound);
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

describe('NEWS_WEEK', () => {
  const day = (iso: string) => new Date(iso).valueOf();

  test('covers seven days, and every story falls inside them', () => {
    expect((day(NEWS_WEEK.to) - day(NEWS_WEEK.from)) / 86_400_000).toBe(6);
    for (const story of NEWS_WEEK.stories) {
      expect(day(story.date), story.headline).toBeGreaterThanOrEqual(day(NEWS_WEEK.from));
      expect(day(story.date), story.headline).toBeLessThanOrEqual(day(NEWS_WEEK.to));
    }
  });

  test('every story has text and at least two https sources', () => {
    for (const story of NEWS_WEEK.stories) {
      expect(story.headline.trim()).not.toBe('');
      expect(story.summary.trim(), story.headline).not.toBe('');
      expect(story.sources.length, story.headline).toBeGreaterThanOrEqual(2);
      for (const source of story.sources) expect(source.url).toMatch(/^https:\/\//);
    }
  });

  test('stories are in date order', () => {
    const dates = NEWS_WEEK.stories.map((story) => story.date);
    expect(dates).toEqual([...dates].sort());
  });
});
