// ABYSSHAUL — data: zones, species, gear, baits, contracts, feats.
// Everything the market, journal and fight systems read lives here so the
// balance can be tuned in one place.

export const ZONES = [
  { id: 'pier',    name: 'Abysshaul Pier',    depth: '2–6 m',   unlock: 0,    water: ['#0a3a52', '#020a18'], sky: '#f7a56b', note: 'Warm lagoon shallows off the market pier.' },
  { id: 'coral',   name: 'Coral Shelf',     depth: '6–14 m',  unlock: 180,  water: ['#0a4258', '#020a18'], sky: '#f29a6b', note: 'Reef ledges where the bright ones hunt.' },
  { id: 'channel', name: 'Mangrove Channel',depth: '4–10 m',  unlock: 420,  water: ['#084a4a', '#02121a'], sky: '#e88a6b', note: 'Tidal cuts, roots, and ambush predators.' },
  { id: 'drop',    name: 'The Drop',        depth: '30–80 m', unlock: 950,  water: ['#082c52', '#010614'], sky: '#f7a56b', note: 'The shelf falls away. Big shadows rise.' },
  { id: 'vent',    name: 'Volcano Vent',    depth: '50–120 m',unlock: 1900, water: ['#0a2450', '#01030f'], sky: '#ff9a5c', note: 'Warm upwellings under the smoking cone.' },
];

// shape: body proportions for the parametric fish painter.
//   len  body length factor, hgt body height, bill sword length (marlin family),
//   tail fork depth, fin dorsal height, pattern: plain|stripes|spots|bands|glow
const S = (name, zone, rarity, kg, price, body, belly, accent, shape) =>
  ({ name, zone, rarity, kg, price, body, belly, accent, shape });

export const RARITY = [
  { name: 'Common',    color: '#cfd8dc', weight: 100 },
  { name: 'Uncommon',  color: '#7fe0a8', weight: 46 },
  { name: 'Rare',      color: '#5ec8ff', weight: 18 },
  { name: 'Epic',      color: '#c792ff', weight: 6 },
  { name: 'Legendary', color: '#ffc94d', weight: 0.7 },
];

export const SPECIES = [
  // --- Abysshaul Pier (lagoon shallows) ---
  S('Sunny Sprat',      0, 0, [0.1, 0.5],   6,  '#ffd94d', '#fff3c4', '#ff9d2e', { len: 0.7, hgt: 0.34, tail: 0.4, fin: 0.3, pattern: 'plain' }),
  S('Pier Perch',       0, 0, [0.3, 1.4],   9,  '#7fc46a', '#e8f5d8', '#3e7d3a', { len: 0.85, hgt: 0.46, tail: 0.45, fin: 0.5, pattern: 'bands' }),
  S('Glass Minnow',     0, 0, [0.05, 0.3],  8,  '#bfe8f2', '#ffffff', '#5ec8ff', { len: 0.65, hgt: 0.26, tail: 0.35, fin: 0.2, pattern: 'plain' }),
  S('Coral Damsel',     0, 1, [0.1, 0.6],   22, '#3a7bff', '#cfe6ff', '#ffd94d', { len: 0.6, hgt: 0.52, tail: 0.4, fin: 0.55, pattern: 'plain' }),
  S('Sand Whiting',     0, 0, [0.2, 0.9],   11, '#e8d9a8', '#fff8e0', '#b89a4d', { len: 0.95, hgt: 0.3, tail: 0.4, fin: 0.3, pattern: 'plain' }),
  S('Lagoon Mullet',    0, 1, [0.5, 2.2],   14, '#9fb6c4', '#eef6fa', '#5d7d8f', { len: 1.0, hgt: 0.36, tail: 0.5, fin: 0.35, pattern: 'stripes' }),
  S('Palm Trevally',    0, 2, [1.2, 5.5],   26, '#4dc9c0', '#e0fff8', '#ffcf4d', { len: 1.05, hgt: 0.5, tail: 0.7, fin: 0.6, pattern: 'plain' }),
  S('Golden Pomfret',   0, 2, [0.8, 3.4],   34, '#ffc94d', '#fff0b8', '#ff8a2e', { len: 0.8, hgt: 0.72, tail: 0.55, fin: 0.7, pattern: 'plain' }),
  S('Old One-Eye',      0, 4, [6, 11],      60, '#8a6a3a', '#e8d9a8', '#ffd94d', { len: 1.15, hgt: 0.55, tail: 0.6, fin: 0.8, pattern: 'spots' }),
  // --- Coral Shelf ---
  S('Reef Snapper',     1, 0, [0.6, 3.0],   18, '#ff7a5c', '#ffe3d8', '#c23a22', { len: 0.95, hgt: 0.48, tail: 0.5, fin: 0.55, pattern: 'plain' }),
  S('Parrot Wrasse',    1, 1, [0.4, 2.0],   30, '#2ee6a8', '#d8fff0', '#ff5c8a', { len: 0.9, hgt: 0.5, tail: 0.5, fin: 0.6, pattern: 'bands' }),
  S('Banner Angelfish', 1, 1, [0.2, 0.8],   42, '#f5f5f5', '#ffffff', '#1c2b3a', { len: 0.62, hgt: 0.85, tail: 0.35, fin: 1.0, pattern: 'bands' }),
  S('Bluefin Trevally', 1, 2, [2, 9],       30, '#2e8fd9', '#d8f2ff', '#123a5c', { len: 1.1, hgt: 0.52, tail: 0.75, fin: 0.65, pattern: 'spots' }),
  S('Coral Grouper',    1, 2, [1.5, 8],     38, '#c94d6a', '#ffd8e0', '#7a1f38', { len: 1.05, hgt: 0.55, tail: 0.5, fin: 0.5, pattern: 'spots' }),
  S('Rainbow Runner',   1, 1, [0.8, 3.6],   24, '#5ec8ff', '#e8f8ff', '#ffd94d', { len: 1.15, hgt: 0.34, tail: 0.7, fin: 0.4, pattern: 'stripes' }),
  S('Queen Trigger',    1, 3, [1, 4.5],     66, '#7a4dff', '#e6dcff', '#2ee6a8', { len: 0.85, hgt: 0.68, tail: 0.45, fin: 0.9, pattern: 'bands' }),
  S('Shelf Barracuda',  1, 3, [3, 14],      44, '#8fa8b8', '#eef6fa', '#2b3f4d', { len: 1.5, hgt: 0.3, tail: 0.6, fin: 0.35, pattern: 'bands' }),
  S('Mother of Reef',   1, 4, [12, 22],     95, '#ff5c8a', '#ffe0ec', '#ffd94d', { len: 1.2, hgt: 0.62, tail: 0.65, fin: 0.9, pattern: 'spots' }),
  // --- Mangrove Channel ---
  S('Mudskipper King',  2, 0, [0.1, 0.5],   12, '#a8895a', '#f0e6cc', '#5c4a26', { len: 0.7, hgt: 0.4, tail: 0.4, fin: 0.7, pattern: 'spots' }),
  S('Channel Catfish',  2, 0, [0.8, 4.5],   13, '#6a7d8a', '#e2ecf2', '#33424d', { len: 1.2, hgt: 0.38, tail: 0.5, fin: 0.4, pattern: 'plain', whiskers: 1 }),
  S('Archer Spitter',   2, 1, [0.2, 0.9],   28, '#d9c46a', '#fff6d8', '#1c2b3a', { len: 0.85, hgt: 0.45, tail: 0.45, fin: 0.5, pattern: 'bands' }),
  S('Mangrove Jack',    2, 2, [1.5, 7],     36, '#d94d4d', '#ffdede', '#7a1f1f', { len: 1.05, hgt: 0.52, tail: 0.6, fin: 0.6, pattern: 'plain' }),
  S('Silver Moony',     2, 1, [0.3, 1.2],   26, '#dfe9ee', '#ffffff', '#ffd94d', { len: 0.7, hgt: 0.8, tail: 0.4, fin: 0.8, pattern: 'plain' }),
  S('Root Pike',        2, 2, [2, 9],       40, '#4d8a5c', '#e2f5e6', '#ffd94d', { len: 1.45, hgt: 0.32, tail: 0.55, fin: 0.4, pattern: 'spots' }),
  S('Tide Tarpon',      2, 3, [8, 32],      52, '#b8d4de', '#ffffff', '#2e6d8a', { len: 1.4, hgt: 0.42, tail: 0.8, fin: 0.55, pattern: 'stripes' }),
  S('Ghost of the Roots',2, 4, [10, 18],    120,'#eef6f2', '#ffffff', '#2ee6a8', { len: 1.35, hgt: 0.45, tail: 0.7, fin: 0.7, pattern: 'glow' }),
  // --- The Drop ---
  S('Drop Mackerel',    3, 0, [0.5, 2.4],   20, '#3a9ad9', '#e0f4ff', '#123a5c', { len: 1.1, hgt: 0.36, tail: 0.7, fin: 0.45, pattern: 'bands' }),
  S('Yellowfin Tuna',   3, 1, [4, 28],      34, '#2e6dd9', '#e8f2ff', '#ffd94d', { len: 1.25, hgt: 0.48, tail: 0.85, fin: 0.7, pattern: 'plain' }),
  S('Mahi Sunrunner',   3, 2, [3, 18],      48, '#2ee66a', '#eaffea', '#ffd94d', { len: 1.3, hgt: 0.5, tail: 0.8, fin: 0.95, pattern: 'spots' }),
  S('Wahoo Bolt',       3, 2, [5, 24],      46, '#4d7dd9', '#e2ecff', '#0d2b52', { len: 1.55, hgt: 0.32, tail: 0.75, fin: 0.4, pattern: 'bands' }),
  S('Sailfish Kite',    3, 3, [12, 45],     72, '#5c4dd9', '#e6e2ff', '#2ee6c9', { len: 1.5, hgt: 0.4, tail: 0.85, fin: 1.5, pattern: 'stripes', bill: 0.55 }),
  S('Blue Marlin',      3, 3, [40, 180],    88, '#1c4dd9', '#d8e8ff', '#7ab8ff', { len: 1.7, hgt: 0.42, tail: 0.95, fin: 0.8, pattern: 'stripes', bill: 0.8 }),
  S('Sword of Noon',    3, 4, [90, 240],    160,'#ffd94d', '#fff6d8', '#ff8a2e', { len: 1.8, hgt: 0.45, tail: 1.0, fin: 0.9, pattern: 'glow', bill: 0.95 }),
  // --- Volcano Vent ---
  S('Vent Eel',         4, 0, [0.6, 3.2],   32, '#5c4a7a', '#e6def5', '#ff9d2e', { len: 1.7, hgt: 0.24, tail: 0.35, fin: 0.3, pattern: 'glow' }),
  S('Ember Snapper',    4, 1, [1, 5],       52, '#ff8a2e', '#ffe8d8', '#8a2e0d', { len: 0.95, hgt: 0.52, tail: 0.55, fin: 0.6, pattern: 'spots' }),
  S('Obsidian Tuna',    4, 2, [8, 42],      78, '#232b3a', '#8fa8c4', '#ff5c2e', { len: 1.3, hgt: 0.5, tail: 0.9, fin: 0.75, pattern: 'glow' }),
  S('Magma Grouper',    4, 2, [6, 30],      84, '#8a2e1f', '#ffd8c4', '#ffc94d', { len: 1.15, hgt: 0.6, tail: 0.55, fin: 0.55, pattern: 'spots' }),
  S('Ash Sailfish',     4, 3, [18, 60],     110,'#4a4a5c', '#d8d8e6', '#ff8a2e', { len: 1.55, hgt: 0.42, tail: 0.9, fin: 1.5, pattern: 'bands', bill: 0.6 }),
  S('Heart of the Cone',4, 4, [120, 320],   240,'#ff5c2e', '#ffe3d8', '#ffd94d', { len: 1.9, hgt: 0.5, tail: 1.05, fin: 1.0, pattern: 'glow', bill: 1.0 }),
];

export const BAITS = [
  { id: 'shrimp', name: 'Lagoon Shrimp', cost: 2,  rare: 0,    bite: 1.0,  note: 'Everything nibbles shrimp.' },
  { id: 'crab',   name: 'Reef Crab',     cost: 6,  rare: 0.5,  bite: 0.9,  note: 'Snapper and grouper cannot resist.' },
  { id: 'squid',  name: 'Night Squid',   cost: 12, rare: 1.0,  bite: 0.8,  note: 'Big hunters track the scent trail.' },
  { id: 'gold',   name: 'Gilded Lure',   cost: 30, rare: 1.8,  bite: 0.65, note: 'Flash that legends investigate.' },
];

export const RODS = [
  { name: 'Bamboo Pier Rod',  cost: 0,    power: 1.0,  line: 1.0,  cast: 1.0 },
  { name: 'Palmheart Rod',    cost: 150,  power: 1.25, line: 1.2,  cast: 1.1 },
  { name: 'Carbon Reef Rod',  cost: 480,  power: 1.55, line: 1.45, cast: 1.2 },
  { name: 'Drop Hauler',      cost: 1200, power: 1.95, line: 1.8,  cast: 1.32 },
  { name: 'Coneheart Rod',    cost: 2800, power: 2.5,  line: 2.3,  cast: 1.45 },
];

export const REELS = [
  { name: 'Hand Spool',       cost: 0,    speed: 1.0,  drag: 1.0 },
  { name: 'Brass Spinner',    cost: 120,  speed: 1.2,  drag: 1.15 },
  { name: 'Lagoon Winch',     cost: 420,  speed: 1.45, drag: 1.35 },
  { name: 'Marlin Brake',     cost: 1100, speed: 1.75, drag: 1.65 },
  { name: 'Abysshaul Engine',   cost: 2600, speed: 2.15, drag: 2.05 },
];

export const WEATHERS = [
  { id: 'calm',   name: 'Glass Calm',  bite: 1.0,  rare: 0,    wind: 0.1, note: 'Mirror water. Fish see everything.' },
  { id: 'breeze', name: 'Trade Breeze',bite: 1.15, rare: 0.3,  wind: 0.45,note: 'A working breeze. Good fishing.' },
  { id: 'squall', name: 'Noon Squall', bite: 0.8,  rare: 0.9,  wind: 1.0, note: 'Rain walls and brave fish.' },
  { id: 'gold',   name: 'Golden Calm', bite: 1.05, rare: 1.3,  wind: 0.2, note: 'Rare light. Legends stir.' },
];

// Daily market contracts: catch N of a family, paid on the spot.
export const CONTRACTS = [
  { text: 'Market wants 5 lagoon fish',      zone: 0, need: 5, pay: 90 },
  { text: 'Reef stall: 4 coral fish',        zone: 1, need: 4, pay: 160 },
  { text: 'Channel smokehouse: 4 fish',      zone: 2, need: 4, pay: 220 },
  { text: 'Drop fleet order: 3 big fish',    zone: 3, need: 3, pay: 420 },
  { text: 'Vent delicacy: 2 vent fish',      zone: 4, need: 2, pay: 650 },
  { text: 'Any 8 fish before dusk',          zone: -1, need: 8, pay: 200 },
  { text: 'One Rare or better, any water',   zone: -2, need: 1, pay: 300 },
];

export const FEATS = [
  { id: 'first',   name: 'First Haul',       note: 'Land your first fish' },
  { id: 'ten',     name: 'Pier Regular',     note: 'Land 10 fish in a day' },
  { id: 'rare',    name: 'Bright Scales',    note: 'Land a Rare fish' },
  { id: 'epic',    name: 'Deep Colour',      note: 'Land an Epic fish' },
  { id: 'legend',  name: 'Legend Hauler',    note: 'Land a Legendary fish' },
  { id: 'heavy',   name: 'Back Breaker',     note: 'Land a fish over 50 kg' },
  { id: 'streak',  name: 'Hot Hands',        note: '5 catches without a snap' },
  { id: 'rich',    name: 'Market Day',       note: 'Earn 1,000 coins in a day' },
  { id: 'zones',   name: 'All Waters',       note: 'Unlock every zone' },
  { id: 'journal', name: 'Half the Sea',     note: 'Record 20 species' },
];

export const FISHER_NAMES = ['Mara', 'Tomas', 'Ibu Sari', 'Kaito', 'Old Bram'];
