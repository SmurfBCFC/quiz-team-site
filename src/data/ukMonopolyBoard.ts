export type SpaceType =
  | 'corner'
  | 'property'
  | 'station'
  | 'utility'
  | 'tax'
  | 'chance'
  | 'community-chest';

export type ColourGroup =
  | 'brown'
  | 'light-blue'
  | 'pink'
  | 'orange'
  | 'red'
  | 'yellow'
  | 'green'
  | 'dark-blue';

export interface BoardSpace {
  position: number; // 0 (GO) to 39 (Mayfair)
  name: string;
  type: SpaceType;
  group?: ColourGroup;
  price?: number;
  side: 'bottom' | 'left' | 'top' | 'right' | 'corner';
}

export const UK_MONOPOLY_SPACES: BoardSpace[] = [
  // Bottom row (Right to Left: 0 -> 10)
  { position: 0, name: 'GO (Collect £200)', type: 'corner', side: 'corner' },
  { position: 1, name: 'Old Kent Road', type: 'property', group: 'brown', price: 60, side: 'bottom' },
  { position: 2, name: 'Community Chest', type: 'community-chest', side: 'bottom' },
  { position: 3, name: 'Whitechapel Road', type: 'property', group: 'brown', price: 60, side: 'bottom' },
  { position: 4, name: 'Income Tax (£200)', type: 'tax', price: 200, side: 'bottom' },
  { position: 5, name: 'Kings Cross Station', type: 'station', price: 200, side: 'bottom' },
  { position: 6, name: 'The Angel, Islington', type: 'property', group: 'light-blue', price: 100, side: 'bottom' },
  { position: 7, name: 'Chance', type: 'chance', side: 'bottom' },
  { position: 8, name: 'Euston Road', type: 'property', group: 'light-blue', price: 100, side: 'bottom' },
  { position: 9, name: 'Pentonville Road', type: 'property', group: 'light-blue', price: 120, side: 'bottom' },
  { position: 10, name: 'Jail / Just Visiting', type: 'corner', side: 'corner' },

  // Left column (Bottom to Top: 11 -> 19)
  { position: 11, name: 'Pall Mall', type: 'property', group: 'pink', price: 140, side: 'left' },
  { position: 12, name: 'Electric Company', type: 'utility', price: 150, side: 'left' },
  { position: 13, name: 'Whitehall', type: 'property', group: 'pink', price: 140, side: 'left' },
  { position: 14, name: 'Northumberland Avenue', type: 'property', group: 'pink', price: 160, side: 'left' },
  { position: 15, name: 'Marylebone Station', type: 'station', price: 200, side: 'left' },
  { position: 16, name: 'Bow Street', type: 'property', group: 'orange', price: 180, side: 'left' },
  { position: 17, name: 'Community Chest', type: 'community-chest', side: 'left' },
  { position: 18, name: 'Marlborough Street', type: 'property', group: 'orange', price: 180, side: 'left' },
  { position: 19, name: 'Vine Street', type: 'property', group: 'orange', price: 200, side: 'left' },

  // Top row (Left to Right: 20 -> 30)
  { position: 20, name: 'Free Parking', type: 'corner', side: 'corner' },
  { position: 21, name: 'Strand', type: 'property', group: 'red', price: 220, side: 'top' },
  { position: 22, name: 'Chance', type: 'chance', side: 'top' },
  { position: 23, name: 'Fleet Street', type: 'property', group: 'red', price: 220, side: 'top' },
  { position: 24, name: 'Trafalgar Square', type: 'property', group: 'red', price: 240, side: 'top' },
  { position: 25, name: 'Fenchurch St. Station', type: 'station', price: 200, side: 'top' },
  { position: 26, name: 'Leicester Square', type: 'property', group: 'yellow', price: 260, side: 'top' },
  { position: 27, name: 'Coventry Street', type: 'property', group: 'yellow', price: 260, side: 'top' },
  { position: 28, name: 'Water Works', type: 'utility', price: 150, side: 'top' },
  { position: 29, name: 'Piccadilly', type: 'property', group: 'yellow', price: 280, side: 'top' },
  { position: 30, name: 'Go To Jail', type: 'corner', side: 'corner' },

  // Right column (Top to Bottom: 31 -> 39)
  { position: 31, name: 'Regent Street', type: 'property', group: 'green', price: 300, side: 'right' },
  { position: 32, name: 'Oxford Street', type: 'property', group: 'green', price: 300, side: 'right' },
  { position: 33, name: 'Community Chest', type: 'community-chest', side: 'right' },
  { position: 34, name: 'Bond Street', type: 'property', group: 'green', price: 320, side: 'right' },
  { position: 35, name: 'Liverpool St. Station', type: 'station', price: 200, side: 'right' },
  { position: 36, name: 'Chance', type: 'chance', side: 'right' },
  { position: 37, name: 'Park Lane', type: 'property', group: 'dark-blue', price: 350, side: 'right' },
  { position: 38, name: 'Super Tax (£100)', type: 'tax', price: 100, side: 'right' },
  { position: 39, name: 'Mayfair', type: 'property', group: 'dark-blue', price: 400, side: 'right' },
];

export const GROUP_META: Record<
  ColourGroup,
  { label: string; badgeClass: string; swatchClass: string }
> = {
  brown: {
    label: 'Brown',
    badgeClass: 'bg-amber-900 text-amber-100 border-amber-700',
    swatchClass: 'bg-[#8B4513]',
  },
  'light-blue': {
    label: 'Light Blue',
    badgeClass: 'bg-sky-400 text-slate-950 border-sky-300',
    swatchClass: 'bg-sky-400',
  },
  pink: {
    label: 'Pink',
    badgeClass: 'bg-pink-500 text-white border-pink-400',
    swatchClass: 'bg-pink-500',
  },
  orange: {
    label: 'Orange',
    badgeClass: 'bg-orange-500 text-slate-950 border-orange-400',
    swatchClass: 'bg-orange-500',
  },
  red: {
    label: 'Red',
    badgeClass: 'bg-red-600 text-white border-red-500',
    swatchClass: 'bg-red-600',
  },
  yellow: {
    label: 'Yellow',
    badgeClass: 'bg-yellow-400 text-slate-950 border-yellow-300',
    swatchClass: 'bg-yellow-400',
  },
  green: {
    label: 'Green',
    badgeClass: 'bg-emerald-600 text-white border-emerald-500',
    swatchClass: 'bg-emerald-600',
  },
  'dark-blue': {
    label: 'Dark Blue',
    badgeClass: 'bg-blue-800 text-white border-blue-600',
    swatchClass: 'bg-blue-800',
  },
};
