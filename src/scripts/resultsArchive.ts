/**
 * Progressive enhancement for /results (docs/adr/0002). Without this script
 * the page shows every night newest first. With it, the filter form applies
 * live, the view is kept in the URL, and a #result-id link always reaches its
 * card. Filtering and sorting rules come from the shared lib, so they match
 * what the build renders.
 */
import {
  activeFilterCount,
  matchesFilters,
  parseQuery,
  serializeQuery,
  sortResults,
  type ArchiveOptions,
  type ArchiveQuery,
  type ResultFacts,
} from '../lib/results';

type Card = ResultFacts & { el: HTMLElement };

/** Tailwind's `sm` breakpoint: above it the filter controls always show. */
const WIDE_SCREEN = window.matchMedia('(min-width: 40rem)');

const form = document.getElementById('results-filters');
if (form instanceof HTMLFormElement) initArchive(form);

function initArchive(form: HTMLFormElement): void {
  const list = document.getElementById('results-list')!;
  const status = document.getElementById('results-status')!;
  const panel = document.getElementById('filters-panel') as HTMLDetailsElement;
  const activeCount = panel.querySelector<HTMLElement>('[data-active-count]');

  const cards: Card[] = [...list.querySelectorAll<HTMLElement>('[data-testid="result-card"]')].map(
    (el) => ({ ...readFacts(el), el })
  );
  const options: ArchiveOptions = {
    venues: optionValues(form, 'venue'),
    years: optionValues(form, 'year').map(Number),
  };

  // Changes apply live, so the Apply button is only for visitors without JS.
  const apply = form.querySelector<HTMLElement>('[data-apply-filters]');
  if (apply?.parentElement) apply.parentElement.hidden = true;

  let query = parseQuery(new URLSearchParams(location.search), options);

  function update(next: ArchiveQuery): void {
    query = next;
    syncForm(form, query);
    render(cards, list, status, query);
    if (activeCount) {
      const count = activeFilterCount(query);
      activeCount.textContent = count > 0 ? ` (${count} active)` : '';
    }
    // replaceState: tweaking filters shouldn't fill the back button's history.
    history.replaceState(history.state, '', `${location.pathname}${serializeQuery(query)}${location.hash}`);
  }

  /**
   * A #result-id link always reaches its card: if the filters hide it, they
   * are cleared (the sort is kept). The card's details are opened either way.
   */
  function revealHashTarget(): void {
    let id: string;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return; // A malformed hash such as #%E0 names no result.
    }
    if (!id) return;
    // getElementById: result ids start with a digit, invalid in a CSS #selector.
    const target = cards.find((card) => card.el === document.getElementById(id));
    if (!target) return;

    if (!matchesFilters(target, query)) update({ sort: query.sort });
    const details = target.el.querySelector('details');
    if (details) details.open = true;
    target.el.scrollIntoView({ block: 'start' });
  }

  form.addEventListener('change', () => update(readForm(form, options)));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    update(readForm(form, options));
  });
  window.addEventListener('hashchange', revealHashTarget);

  // The panel is open in the HTML for visitors without JS. Collapse it on
  // phones, and reopen it on wider screens, where its toggle is hidden.
  panel.open = WIDE_SCREEN.matches;
  WIDE_SCREEN.addEventListener('change', (event) => {
    if (event.matches) panel.open = true;
  });

  update(query);
  revealHashTarget();
}

function readFacts(el: HTMLElement): ResultFacts {
  const data = el.dataset;
  return {
    date: new Date(data.date!),
    venue: data.venue!,
    // Pending cards carry no outcome attributes.
    outcome:
      data.score === undefined
        ? undefined
        : {
            score: Number(data.score),
            maxScore: data.maxScore === undefined ? undefined : Number(data.maxScore),
            position: Number(data.position),
            tied: data.tied === 'true',
            totalTeams: Number(data.totalTeams),
          },
  };
}

/** The non-empty option values of one select: what the archive contains. */
function optionValues(form: HTMLFormElement, name: string): string[] {
  const select = form.elements.namedItem(name) as HTMLSelectElement;
  return [...select.options].map((option) => option.value).filter(Boolean);
}

function readForm(form: HTMLFormElement, options: ArchiveOptions): ArchiveQuery {
  const params = new URLSearchParams();
  for (const [key, value] of new FormData(form)) params.set(key, String(value));
  return parseQuery(params, options);
}

function syncForm(form: HTMLFormElement, query: ArchiveQuery): void {
  const set = (name: string, value: string) => {
    (form.elements.namedItem(name) as HTMLSelectElement).value = value;
  };
  set('venue', query.venue ?? '');
  set('year', query.year?.toString() ?? '');
  set('finish', query.finish ?? '');
  set('sort', query.sort);
}

function render(cards: Card[], list: HTMLElement, status: HTMLElement, query: ArchiveQuery): void {
  let shown = 0;
  for (const card of cards) {
    const visible = matchesFilters(card, query);
    card.el.hidden = !visible;
    if (visible) shown += 1;
  }
  // Appending moves each card, so this reorders the list in place.
  list.append(...sortResults(cards, query.sort).map((card) => card.el));

  if (shown === 0) {
    status.replaceChildren(
      'No results match these filters. ',
      Object.assign(document.createElement('a'), {
        href: '/results',
        textContent: 'Clear filters',
        className: 'font-semibold text-accent-400 underline underline-offset-4 hover:text-accent-300',
      })
    );
  } else {
    const nights = cards.length === 1 ? 'night' : 'nights';
    status.textContent = `Showing ${shown} of ${cards.length} ${nights}`;
  }
}
