/**
 * Weekly news quiz, shown at /news-quiz: the week's main stories, then a
 * round of questions about them. Fixed for the week it covers; to publish the
 * next week, replace NEWS_WEEK. Every story links to at least two sources.
 */

import { q, type QuizRound } from './quiz';

export interface NewsSource {
  name: string;
  url: string;
}

export interface NewsStory {
  /** ISO date the story broke, for example '2026-12-08'. */
  date: string;
  headline: string;
  summary: string;
  sources: readonly NewsSource[];
}

export interface NewsWeek {
  /** First and last day covered, as ISO dates. */
  from: string;
  to: string;
  stories: readonly NewsStory[];
  rounds: readonly QuizRound[];
}

export const NEWS_WEEK: NewsWeek = {
  from: '2026-12-08',
  to: '2026-12-14',
  stories: [
    {
      date: '2026-12-08',
      headline: 'Far-right AfD takes power in a German state',
      summary:
        'Ulrich Siegmund of the Alternative für Deutschland (AfD) was elected premier of Saxony-Anhalt, making it the first German state led by the far right since the Second World War. Chancellor Friedrich Merz called it a "historic turning point".',
      sources: [
        { name: 'Al Jazeera', url: 'https://www.aljazeera.com/news/2026/12/8/far-right-afds-ulrich-siegmund-elected-premier-in-germanys-saxony-anhalt' },
        { name: 'France 24', url: 'https://www.france24.com/en/live-news/20261208-german-firewall-falls-as-far-right-afd-takes-power-in-eastern-state' },
        { name: 'ABC News', url: 'https://www.abc.net.au/news/2026-12-09/germany-afd-far-right-state-government-first-since-wwii/107477448' },
      ],
    },
    {
      date: '2026-12-09',
      headline: 'Iran shuts down the country twice in a week',
      summary:
        'Iran closed government offices and public services nationwide on 9 December, citing fuel shortages and a flu outbreak, then ordered a second shutdown for 12 December. The government says energy use must fall by another 20% to get through the winter.',
      sources: [
        { name: 'CNBC', url: 'https://www.cnbc.com/2026/12/09/iran-shutdown-flu-fuel-shortage.html' },
        { name: 'RTÉ', url: 'https://www.rte.ie/news/middle-east/2026/1209/1602258-iran-shut-down/' },
        { name: 'CBS News', url: 'https://www.cbsnews.com/news/iran-saudi-arabia-houthis-second-shutdown-threaten-financial-district/' },
      ],
    },
    {
      date: '2026-12-09',
      headline: 'Drone attack targets Colombia’s president',
      summary:
        'President Abelardo de la Espriella said a drone was aimed at his helicopter during a visit to Pasto, near the border with Ecuador. It missed and hit a nearby house; reports of the death toll range from one to two people.',
      sources: [
        { name: 'Euronews', url: 'https://www.euronews.com/2026/12/10/drone-attack-on-colombian-president-de-la-espriellas-helicopter-kills-one' },
        { name: 'CBS News', url: 'https://www.cbsnews.com/news/colombian-president-chopper-targeted-drone-strike-abelardo-de-la-espriella/' },
      ],
    },
    {
      date: '2026-12-10',
      headline: 'JCB defence contract paused over Russia claims',
      summary:
        'After Channel 4 News reported that thousands of JCB machines reached Russia through third countries despite sanctions, the Ministry of Defence dropped JCB from a defence announcement and paused a £4 million contract. JCB strongly denies breaking any sanctions.',
      sources: [
        { name: 'Vertikal', url: 'https://vertikal.net/en/news/story/49835/jcbs-for-russia' },
        { name: 'The Independent (via NewsBreak)', url: 'https://www.newsbreak.com/the-independent-517119/5059587402918-jcb-has-questions-to-answer-over-equipment-supplied-to-russia-burnham-says' },
      ],
    },
    {
      date: '2026-12-12',
      headline: 'Deadly explosions at a Serbian explosives factory',
      summary:
        'Blasts at the Prva Iskra explosives plant in Barič, near Belgrade, killed at least 11 people (some reports say 14) and injured more than 1,700. The town was evacuated, and the cause is under investigation.',
      sources: [
        { name: 'Al Jazeera', url: 'https://www.aljazeera.com/news/2026/12/12/huge-blasts-at-serbian-explosives-factory-force-evacuation-of-residents' },
        { name: 'CBS News', url: 'https://www.cbsnews.com/news/serbia-explosives-factory-explosion/' },
      ],
    },
    {
      date: '2026-12-12',
      headline: 'Canada and India agree a free trade deal',
      summary:
        'Prime Ministers Mark Carney and Narendra Modi announced the end of negotiations on a deal that would cut or remove tariffs on more than 95% of trade between the two countries. They aim to sign it formally in 2027.',
      sources: [
        { name: 'CBS News', url: 'https://www.cbsnews.com/news/canada-india-free-trade-deal-tariffs/' },
        { name: 'Al Jazeera', url: 'https://www.aljazeera.com/news/2026/12/13/india-canada-announce-trade-deal-how-do-they-each-gain' },
        { name: 'CTV News', url: 'https://www.ctvnews.ca/politics/article/pm-carney-announces-conclusion-of-canada-india-trade-negotiations/' },
      ],
    },
    {
      date: '2026-12-13',
      headline: 'Aston Villa hit Coventry for six',
      summary:
        'Nicolas Jackson scored a hat-trick as Aston Villa won 6-0 at Coventry City, two days after manager Unai Emery signed a new five-year contract.',
      sources: [
        { name: 'Sky Sports', url: 'https://www.skysports.com/football/coventry-city-vs-aston-villa/7639191650982603232' },
        { name: 'ESPN', url: 'https://www.espn.com/soccer/report/_/gameId/401879208' },
        { name: 'Aston Villa FC', url: 'https://www.avfc.co.uk/news/2026/december/13/report-coventry-city-0-6-aston-villa/' },
      ],
    },
    {
      date: '2026-12-13',
      headline: 'Strictly Come Dancing finalists confirmed',
      summary:
        'Dani Dyer and Nikita Kuzmin left in the semi-final dance-off. Delta Goodrem, Tabby Stoecker and John Nellis go through to the final on 19 December.',
      sources: [
        { name: 'AOL', url: 'https://www.aol.co.uk/articles/strictly-come-dancing-reveals-2026-200124000.html' },
        { name: 'Brit Brief', url: 'https://britbrief.co.uk/entertainment/television/strictly-2026-dani-dyer-and-nikita-kuzmin-eliminated-in-semi-final.html' },
      ],
    },
    {
      date: '2026-12-13',
      headline: 'Harry Kane wins Sports Personality of the Year',
      summary:
        'The England captain won the public vote for BBC Sports Personality of the Year, ahead of a shortlist that included Luke Littler, Rory McIlroy and Josh Kerr.',
      sources: [
        { name: 'Goal', url: 'https://www.goal.com/en/news/harry-kane-bbc-sports-personality-of-the-year-2026-ballon-d-or/blt70a5a878c8251711' },
        { name: 'Yahoo Sports (shortlist)', url: 'https://sports.yahoo.com/general/articles/sports-personality-shortlist-announced-083835605.html' },
      ],
    },
  ],
  rounds: [
    {
      slug: 'this-week',
      title: 'This Week’s News',
      questions: [
        q('Which German state now has the country’s first far-right-led government since the Second World War?', 'Saxony-Anhalt'),
        q('Which party does Ulrich Siegmund, newly elected premier of a German state, belong to?', 'Alternative für Deutschland (AfD)'),
        q('Which country ordered two nationwide shutdowns this week, citing fuel shortages and a flu outbreak?', 'Iran'),
        q('Which South American president said a drone was aimed at his helicopter?', 'Abelardo de la Espriella, President of Colombia'),
        q('Which British construction-equipment maker had a £4 million defence contract paused over claims its machines reached Russia?', 'JCB'),
        q('In which country did explosions at the Prva Iskra explosives factory kill at least 11 people?', 'Serbia'),
        q('Which country agreed a free trade deal with Canada this week?', 'India'),
        q('Who scored a hat-trick as Aston Villa won 6-0 at Coventry?', 'Nicolas Jackson'),
        q('Which celebrity left Strictly Come Dancing in the semi-final dance-off?', 'Dani Dyer (with Nikita Kuzmin)'),
        q('Who won BBC Sports Personality of the Year 2026?', 'Harry Kane'),
      ],
    },
  ],
};
