export interface Kingdom {
  id: string;
  name: string;
  lore: string;
  primary: number;    // castle body + soldier fill
  secondary: number;  // tower corners + castle stroke
  flag: number;       // flag colour
}

export const KINGDOMS: Kingdom[] = [
  { id: 'stark',     name: 'House Stark',     lore: 'The North endures through every winter.',         primary: 0x708090, secondary: 0xa0b0c0, flag: 0xffffff },
  { id: 'lannister', name: 'House Lannister', lore: 'Hear us roar — wealth buys every throne.',        primary: 0xcc9900, secondary: 0xffdd44, flag: 0xcc0000 },
  { id: 'targaryen', name: 'House Targaryen', lore: 'Fire and blood — the dragon cannot be chained.',  primary: 0xcc2200, secondary: 0xff5533, flag: 0x111111 },
  { id: 'baratheon', name: 'House Baratheon', lore: 'Ours is the fury — storm-born and unyielding.',   primary: 0x222288, secondary: 0x4444bb, flag: 0xffcc00 },
  { id: 'tyrell',    name: 'House Tyrell',    lore: 'Growing strong through patience and plenty.',      primary: 0x338833, secondary: 0x55bb55, flag: 0xffee00 },
  { id: 'martell',   name: 'House Martell',   lore: 'Unbowed, unbent, unbroken — the desert endures.', primary: 0xcc6600, secondary: 0xff9933, flag: 0xcc0000 },
  { id: 'greyjoy',   name: 'House Greyjoy',   lore: 'We do not sow — we take what the sea provides.',  primary: 0x226677, secondary: 0x449999, flag: 0xcccccc },
];
