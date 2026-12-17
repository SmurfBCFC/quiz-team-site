/**
 * David Essex quiz: 3 rounds of 10 questions on the singer and actor, shown
 * at /david-essex. Answers were checked against published sources in
 * December 2026; src/data/quiz.test.ts checks the shape.
 */

import { q, type QuizRound } from './quiz';

export const DAVID_ESSEX_QUIZ: readonly QuizRound[] = [
  {
    slug: 'music',
    title: 'Music',
    questions: [
      q('"Rock On" was his biggest hit in America. What position did it reach on the Billboard Hot 100?', 'No. 5'),
      q('Which American singer and actor took a cover of "Rock On" to No. 1 in the US in 1989?', 'Michael Damian'),
      q('Which follow-up to "Rock On" also reached the UK Top 10 in 1973?', 'Lamplight'),
      q('What was his first UK No. 1 single, in 1974?', 'Gonna Make You a Star'),
      q('What was his second and last UK No. 1, in 1975?', 'Hold Me Close'),
      q('Which producer of his 1970s hits later made a famous musical version of The War of the Worlds?', 'Jeff Wayne'),
      q('Which song from Evita gave him a UK No. 3 hit in 1978?', 'Oh What a Circus'),
      q('Which theme song from a film he starred in reached No. 4 in the UK in 1980?', 'Silver Dream Machine'),
      q('Which Christmas song, written by Mike Batt and Tim Rice, peaked at No. 2 in January 1983, kept off the top by Phil Collins\'s "You Can\'t Hurry Love"?', 'A Winter\'s Tale'),
      q('Which Welsh actress sang with him on a 1994 cover of Buddy Holly\'s "True Love Ways"?', 'Catherine Zeta-Jones'),
    ],
  },
  {
    slug: 'stage-and-screen',
    title: 'Stage & Screen',
    questions: [
      q('In which 1973 film did he play Jim MacLaine, a restless young man in the late 1950s?', 'That\'ll Be the Day'),
      q('Which former Beatle played Jim MacLaine\'s friend Mike in the 1973 film?', 'Ringo Starr'),
      q('What was the title of the 1974 sequel, in which he played Jim MacLaine again?', 'Stardust'),
      q('Which 1960s pop star took over the role of Mike in the 1974 sequel?', 'Adam Faith'),
      q('What is the name of Jim MacLaine\'s fictional band in the 1974 sequel?', 'The Stray Cats'),
      q('In which 1980 film did he play motorcycle racer Nick Freeman?', 'Silver Dream Racer'),
      q('Which role did he play in the original London production of Godspell in 1971?', 'Jesus'),
      q('Which character did he play in the original West End production of Evita in 1978?', 'Che'),
      q('Which character did he play on the 1978 concept album of The War of the Worlds, singing "Brave New World"?', 'The Artilleryman'),
      q('In which 1985 musical, which he co-wrote, did he play Fletcher Christian?', 'Mutiny!'),
    ],
  },
  {
    slug: 'life-and-career',
    title: 'Life & Career',
    questions: [
      q('What is David Essex\'s real name?', 'David Albert Cook'),
      q('In which year was he born?', '1947 (23 July)'),
      q('In which East London district was he born?', 'Plaistow'),
      q('What was the title of his first single, released on Fontana in 1965?', 'And the Tears Came Tumbling Down'),
      q('In the 1988 BBC sitcom The River, what was the job of his character, Davey Jackson?', 'Lock keeper (on a canal)'),
      q('Which BBC soap did he join in 2011?', 'EastEnders'),
      q('Which character did he play on joining a BBC soap in 2011?', 'Eddie Moon (father of Michael Moon)'),
      q('In 1999 he was made an OBE for charity work, especially for which organisation?', 'VSO (Voluntary Service Overseas)'),
      q('What was the title of his first autobiography, published in 2002?', 'A Charmed Life'),
      q('What was the title of his 2012 autobiography?', 'Over the Moon'),
    ],
  },
];
