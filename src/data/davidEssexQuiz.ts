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
      q('Which 1973 song, written for the film That\'ll Be the Day but left out of it, was David Essex\'s first hit for CBS?', 'Rock On'),
      q('"Rock On" was his biggest hit in America. What position did it reach on the Billboard Hot 100?', 'No. 5'),
      q('Which American singer and actor took a cover of "Rock On" to No. 1 in the US in 1989?', 'Michael Damian'),
      q('Which follow-up to "Rock On" also reached the UK Top 10 in 1973?', 'Lamplight'),
      q('What was his first UK No. 1 single, in 1974?', 'Gonna Make You a Star'),
      q('What was his second and last UK No. 1, in 1975?', 'Hold Me Close'),
      q('Which producer of his 1970s hits later made a famous musical version of The War of the Worlds?', 'Jeff Wayne'),
      q('Which song from Evita gave him a UK No. 3 hit in 1978?', 'Oh What a Circus'),
      q('Which song from the film Silver Dream Racer reached No. 4 in the UK in 1980?', 'Silver Dream Machine'),
      q('Which Christmas song, written by Mike Batt and Tim Rice, peaked at No. 2 in January 1983, kept off the top by Phil Collins\'s "You Can\'t Hurry Love"?', 'A Winter\'s Tale'),
    ],
  },
  {
    slug: 'stage-and-screen',
    title: 'Stage & Screen',
    questions: [
      q('In which 1973 film did he play Jim MacLaine?', 'That\'ll Be the Day'),
      q('Which former Beatle played his friend Mike in That\'ll Be the Day?', 'Ringo Starr'),
      q('What was the title of the 1974 sequel to That\'ll Be the Day?', 'Stardust'),
      q('Which 1960s pop star took over the role of Mike in Stardust?', 'Adam Faith'),
      q('What is the name of Jim MacLaine\'s fictional band in Stardust?', 'The Stray Cats'),
      q('In the 1980 film Silver Dream Racer, what sport does his character Nick Freeman take part in?', 'Motorcycle racing'),
      q('Which role did he play in the original London production of Godspell in 1971?', 'Jesus'),
      q('Which character did he play in the original West End production of Evita in 1978?', 'Che'),
      q('Which character did he play on Jeff Wayne\'s 1978 album of The War of the Worlds, singing "Brave New World"?', 'The Artilleryman'),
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
      q('Which character did he play in EastEnders?', 'Eddie Moon (father of Michael Moon)'),
      q('In 1999 he was made an OBE for charity work, especially for which organisation?', 'VSO (Voluntary Service Overseas)'),
      q('What was the title of his first autobiography, published in 2002?', 'A Charmed Life'),
      q('What was the title of his 2012 autobiography?', 'Over the Moon'),
    ],
  },
];
