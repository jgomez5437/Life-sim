import type { CareerTrackId, EmotionType, SkillId } from '../types/game';

export const MAX_SKILL_LEVEL = 10;

export const SKILL_ORDER: SkillId[] = [
  'cooking',
  'painting',
  'writing',
  'programming',
  'charisma',
  'fitness',
  'handiness',
];

export interface SkillMeta {
  id: SkillId;
  label: string;
  icon: string;
  accentColor: string;
  idealEmotion: EmotionType;
  description: string;
  unlocks: Array<{ level: number; text: string }>;
}

export const SKILLS_META: Record<SkillId, SkillMeta> = {
  cooking: {
    id: 'cooking',
    label: 'Cooking',
    icon: 'utensils',
    accentColor: '#e07a5f',
    idealEmotion: 'inspired',
    description: 'Prep gourmet home recipes for stronger Hunger & Inspired meals.',
    unlocks: [
      { level: 2, text: 'Avocado Toast recipe on Range Stove' },
      { level: 4, text: 'Herb Roast Salmon gourmet dish' },
      { level: 6, text: 'Truffle Risotto signature dish' },
    ],
  },
  painting: {
    id: 'painting',
    label: 'Painting',
    icon: 'palette',
    accentColor: '#9b6bc2',
    idealEmotion: 'inspired',
    description: 'Create original 3D canvases on the Easel & sell for high Simoleons.',
    unlocks: [
      { level: 2, text: 'Pop Art canvas style unlocked' },
      { level: 4, text: 'Impressionist canvases & high values' },
      { level: 6, text: 'Higher Masterpiece chance' },
    ],
  },
  writing: {
    id: 'writing',
    label: 'Writing',
    icon: 'book',
    accentColor: '#1b9aaa',
    idealEmotion: 'inspired',
    description: 'Draft stories & coastal novels at a Laptop Desk for 7-day daily royalties.',
    unlocks: [
      { level: 2, text: 'Publish Short Stories for daily royalties' },
      { level: 4, text: 'Publish Coastal Novels (big payouts)' },
      { level: 6, text: 'Higher Bestseller royalty odds' },
    ],
  },
  programming: {
    id: 'programming',
    label: 'Programming',
    icon: 'code',
    accentColor: '#2589bd',
    idealEmotion: 'focused',
    description: 'Take freelance coding gigs or ship Indie Apps for passive royalties.',
    unlocks: [
      { level: 2, text: 'Freelance Bug Fixes (+§ instant)' },
      { level: 3, text: 'Ship Indie Apps for 7-day royalties' },
      { level: 6, text: 'Higher Viral App payout bonus' },
    ],
  },
  charisma: {
    id: 'charisma',
    label: 'Charisma',
    icon: 'smile',
    accentColor: '#228be6',
    idealEmotion: 'confident',
    description: 'Boosts Friendship & Romance gains by +5% per level and unlocks guitar jams.',
    unlocks: [
      { level: 2, text: '+10% Friendship & Romance boost' },
      { level: 3, text: 'Improvise Sunset Set on Acoustic Guitar' },
      { level: 5, text: '+25% social charm across Sunnyside' },
    ],
  },
  fitness: {
    id: 'fitness',
    label: 'Fitness',
    icon: 'dumbbell',
    accentColor: '#39b54a',
    idealEmotion: 'energized',
    description: 'Train on the Yoga & Fitness Mat for Energized/Focused moods and stamina.',
    unlocks: [
      { level: 2, text: 'HIIT Cardio Burst unlocked' },
      { level: 5, text: 'Athletic Stamina: -18% Energy decay' },
      { level: 8, text: 'Peak recovery from workouts' },
    ],
  },
  handiness: {
    id: 'handiness',
    label: 'Handiness',
    icon: 'wrench',
    accentColor: '#3b89b8',
    idealEmotion: 'focused',
    description: 'Repair appliances faster, salvage parts, and install permanent upgrades.',
    unlocks: [
      { level: 1, text: 'Eco Saver Module (-15% weekly bills)' },
      { level: 2, text: 'Self-Cleaning Coat upgrade' },
      { level: 3, text: 'Precision Calibration (+25% speed)' },
      { level: 4, text: 'Unbreakable Build upgrade' },
    ],
  },
};

export const CAREER_PRIMARY_SKILL: Record<CareerTrackId, SkillId> = {
  culinary: 'cooking',
  tech_guru: 'programming',
  painter: 'painting',
  writer: 'writing',
  barista: 'charisma',
};

export const PAINTING_CATALOG_POOL: Record<
  string,
  Array<{ title: string; palette: [string, string, string] }>
> = {
  classic: [
    { title: 'Cypress Dawn Horizon', palette: ['#f3b778', '#5fa89f', '#2f5d62'] },
    { title: 'Sunlit Terracotta Still Life', palette: ['#e07a5f', '#f4d38a', '#3d5a80'] },
    { title: 'Harbor Pier Reflections', palette: ['#89c2d9', '#468faf', '#f6e7cb'] },
  ],
  pop_art: [
    { title: 'Neon Tangerine Citrus', palette: ['#ff6b6b', '#ffd166', '#118ab2'] },
    { title: 'Electric Sunnyside Pop', palette: ['#d63384', '#4cc9f0', '#fee440'] },
    { title: 'Retro Espresso Quartet', palette: ['#f77f00', '#2ec4b6', '#2b2d42'] },
  ],
  impressionism: [
    { title: 'Mist Over Cypress Cove', palette: ['#a8dadc', '#457b9d', '#f1faee'] },
    { title: 'Wildflower Meadow Breeze', palette: ['#e9c46a', '#52b788', '#e76f51'] },
    { title: 'Golden Hour Pergola', palette: ['#f4a261', '#9b6bc2', '#264653'] },
  ],
  flirty: [
    { title: 'Blush Rose Reverie', palette: ['#ff758f', '#ffb3c1', '#c9184a'] },
    { title: 'Warm Twilight Sparks', palette: ['#e64980', '#ffba08', '#7209b7'] },
  ],
  confident: [
    { title: 'Cobalt Sovereign Peak', palette: ['#1d3557', '#4ea8de', '#ffd166'] },
    { title: 'Gilded Monolith Study', palette: ['#228be6', '#f59f00', '#182b3a'] },
  ],
};

export const BOOK_TITLE_POOL: Record<'short_story' | 'novel', string[]> = {
  short_story: [
    'Postcards from Cypress Lane',
    'The Midnight Espresso Club',
    'Sea Glass & Morning Fog',
    'Rain on Terracotta Tiles',
  ],
  novel: [
    'Tides of Sunnyside Bay',
    'Letters Never Mailed to Harbor View',
    'The Last Summer at Breezeview',
    'Portrait in Coastal Gold',
  ],
};

export const INDIE_APP_TITLE_POOL: string[] = [
  'Plumbob Tasker Pro',
  'Sunnyside Weather Widget',
  'Blicblock Arcade Remix',
  'Roaster Bean Timer',
  'Cozy Room Planner Lite',
];
