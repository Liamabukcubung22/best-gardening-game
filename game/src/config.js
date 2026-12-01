// Sunvale Garden — crop, season and tuning data.
// Every name, colour and number here is original to this game.
export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', light: '#bfe8a8', days: 7 },
  { id: 'summer', name: 'Summer', color: '#f2b705', light: '#ffe9a3', days: 7 },
  { id: 'autumn', name: 'Autumn', color: '#e07b39', light: '#f7c9a0', days: 7 },
  { id: 'winter', name: 'Winter', color: '#7fb3d5', light: '#cfe6f5', days: 7 },
];

export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;
export const GOAL_COINS = 300;

// Crops: cost is the seed price, sell is the harvest price, days is how many
// watered days it takes to mature, season is the crop's favourite season
// (grows 50% faster and sells for 50% more while it lasts).
export const CROPS = {
  sunberry: {
    id: 'sunberry', name: 'Sunberry', key: '1',
    cost: 4, sell: 9, days: 2, season: 'spring',
    berry: '#e63946', leaf: '#2a9d3a', desc: 'Fast red berries. Loves Spring.',
  },
  moonmelon: {
    id: 'moonmelon', name: 'Moonmelon', key: '2',
    cost: 8, sell: 20, days: 3, season: 'summer',
    berry: '#3fae6a', leaf: '#1e7a34', desc: 'Big sweet melons. Loves Summer.',
  },
  starcarrot: {
    id: 'starcarrot', name: 'Starcarrot', key: '3',
    cost: 6, sell: 15, days: 4, season: 'autumn',
    berry: '#f4842b', leaf: '#3d8b2f', desc: 'Star-leaf carrots. Loves Autumn.',
  },
  goldpumpkin: {
    id: 'goldpumpkin', name: 'Goldpumpkin', key: '4',
    cost: 12, sell: 32, days: 5, season: 'autumn',
    berry: '#f2a007', leaf: '#2f7d32', desc: 'Slow, heavy, golden. Loves Autumn.',
  },
  frostberry: {
    id: 'frostberry', name: 'Frostberry', key: '5',
    cost: 7, sell: 18, days: 3, season: 'winter',
    berry: '#5aa9e6', leaf: '#2f6f8f', desc: 'Icy blue berries. Loves Winter.',
  },
};

export const CROP_LIST = Object.values(CROPS);

export const TOOLS = {
  can: { id: 'can', name: 'Watering Can', key: 'W', desc: 'Water a bed so it grows.' },
  basket: { id: 'basket', name: 'Harvest Basket', key: 'B', desc: 'Pick ripe crops.' },
  hoe: { id: 'hoe', name: 'Garden Hoe', key: 'H', desc: 'Clear a wilted bed.' },
};

export const START_COINS = 40;
export const START_SEEDS = { sunberry: 3, moonmelon: 2, starcarrot: 2, goldpumpkin: 1, frostberry: 1 };
export const PLOTS = 12; // 4 columns x 3 rows of beds
export const RAIN_CHANCE = 0.2;
