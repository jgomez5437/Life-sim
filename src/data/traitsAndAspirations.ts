import type {
  AspirationId,
  EmotionType,
  RewardTraitId,
  SkillId,
  TraitId,
  WantInstance,
} from '../types/game';

export interface TraitDef {
  id: TraitId;
  label: string;
  icon: string;
  accentColor: string;
  summary: string;
  skillMultipliers?: Partial<Record<SkillId, number>>;
  socialGainMult?: number;
  romanceGainMult?: number;
  careerPerfMult?: number;
  funDecayMult?: number;
  socialDecayMult?: number;
  hygieneDecayMult?: number;
}

export const TRAITS_DATA: Record<TraitId, TraitDef> = {
  Creative: {
    id: 'Creative',
    label: 'Creative',
    icon: 'palette',
    accentColor: '#9b6bc2',
    summary: '+25% Painting & Writing XP; art & writing inspire faster',
    skillMultipliers: { painting: 1.25, writing: 1.25 },
  },
  Foodie: {
    id: 'Foodie',
    label: 'Foodie',
    icon: 'utensils',
    accentColor: '#e07a5f',
    summary: '+25% Cooking XP; cooked meals grant extra Happy Foodie moodlet',
    skillMultipliers: { cooking: 1.25 },
  },
  Warmhearted: {
    id: 'Warmhearted',
    label: 'Warmhearted',
    icon: 'users',
    accentColor: '#26a678',
    summary: '+30% Friendship gains; Social need drains slightly faster',
    socialGainMult: 1.3,
    socialDecayMult: 1.12,
  },
  Genius: {
    id: 'Genius',
    label: 'Genius',
    icon: 'brain',
    accentColor: '#4c6ef5',
    summary: '+25% Programming & Handiness XP; loves Focused tasks',
    skillMultipliers: { programming: 1.25, handiness: 1.25 },
  },
  Active: {
    id: 'Active',
    label: 'Active',
    icon: 'dumbbell',
    accentColor: '#39b54a',
    summary: '+30% Fitness XP; Energized workouts boost mood longer',
    skillMultipliers: { fitness: 1.3 },
  },
  Ambitious: {
    id: 'Ambitious',
    label: 'Ambitious',
    icon: 'briefcase',
    accentColor: '#2589bd',
    summary: '+20% Career performance gain & stronger promotion momentum',
    careerPerfMult: 1.2,
  },
  Neat: {
    id: 'Neat',
    label: 'Neat',
    icon: 'sparkles',
    accentColor: '#1b9aaa',
    summary: 'Cleaning & repairing grant Happy moodlet; slower Hygiene drain',
    skillMultipliers: { handiness: 1.15 },
    hygieneDecayMult: 0.85,
  },
  Cheerful: {
    id: 'Cheerful',
    label: 'Cheerful',
    icon: 'sun',
    accentColor: '#dda145',
    summary: 'Slower Fun decay (-20%) and frequent Sunny Disposition glow',
    funDecayMult: 0.8,
  },
  Romantic: {
    id: 'Romantic',
    label: 'Romantic',
    icon: 'heart',
    accentColor: '#e64980',
    summary: '+35% Romance gains & +20% Charisma XP',
    skillMultipliers: { charisma: 1.2 },
    romanceGainMult: 1.35,
  },
};

export const TRAIT_LIST: TraitDef[] = Object.values(TRAITS_DATA);

export interface AspirationObjectiveDef {
  id: string;
  label: string;
  spReward: number;
  target: number;
  metric:
    | 'cooking_level'
    | 'painting_level'
    | 'writing_level'
    | 'programming_level'
    | 'charisma_level'
    | 'handiness_level'
    | 'fitness_level'
    | 'meals_cooked'
    | 'paintings_finished'
    | 'painting_earnings'
    | 'books_published'
    | 'royalties_earned'
    | 'friends_count'
    | 'good_friends_count'
    | 'houses_unlocked'
    | 'visits_hosted'
    | 'skills_at_3'
    | 'skills_at_5'
    | 'career_level'
    | 'own_easel'
    | 'own_desk'
    | 'upgrades_installed';
}

export interface AspirationStageDef {
  stageNumber: 1 | 2 | 3;
  title: string;
  objectives: AspirationObjectiveDef[];
}

export interface AspirationDef {
  id: AspirationId;
  name: string;
  tagline: string;
  icon: string;
  accentColor: string;
  bonusTraitId: RewardTraitId;
  bonusTraitLabel: string;
  bonusTraitSummary: string;
  stages: [AspirationStageDef, AspirationStageDef, AspirationStageDef];
}

export const ASPIRATIONS_DATA: AspirationDef[] = [
  {
    id: 'master_chef',
    name: 'Master Chef',
    tagline: 'Cook delicious coastal meals and master the culinary arts.',
    icon: 'utensils',
    accentColor: '#e07a5f',
    bonusTraitId: 'fresh_chef',
    bonusTraitLabel: 'Fresh Chef',
    bonusTraitSummary: 'Home-cooked stove meals never spawn dirty dishes & grant Gourmet Inspiration!',
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1 · Kitchen Apprentice',
        objectives: [
          { id: 'mc_1_cook2', label: 'Cook 2 meals on Fridge/Stove', spReward: 75, target: 2, metric: 'meals_cooked' },
          { id: 'mc_1_lv2', label: 'Reach Cooking Skill Lv 2', spReward: 100, target: 2, metric: 'cooking_level' },
        ],
      },
      {
        stageNumber: 2,
        title: 'Stage 2 · Bistro Artisan',
        objectives: [
          { id: 'mc_2_lv4', label: 'Reach Cooking Skill Lv 4', spReward: 150, target: 4, metric: 'cooking_level' },
          { id: 'mc_2_cook5', label: 'Cook 5 total meals', spReward: 150, target: 5, metric: 'meals_cooked' },
        ],
      },
      {
        stageNumber: 3,
        title: 'Stage 3 · Sunnyside Master Chef',
        objectives: [
          { id: 'mc_3_lv6', label: 'Reach Cooking Skill Lv 6', spReward: 250, target: 6, metric: 'cooking_level' },
          { id: 'mc_3_cook8', label: 'Cook 8 total meals', spReward: 250, target: 8, metric: 'meals_cooked' },
        ],
      },
    ],
  },
  {
    id: 'painter_extraordinaire',
    name: 'Painter Extraordinaire',
    tagline: 'Own an easel, experiment with styles, and sell gallery-worthy canvases.',
    icon: 'palette',
    accentColor: '#9b6bc2',
    bonusTraitId: 'expressionistic',
    bonusTraitLabel: 'Expressionistic',
    bonusTraitSummary: '+40% Simoleon value when selling paintings & higher Masterpiece odds!',
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1 · Sketchbook Dreamer',
        objectives: [
          { id: 'pe_1_easel', label: 'Own an Artist Easel', spReward: 75, target: 1, metric: 'own_easel' },
          { id: 'pe_1_paint1', label: 'Finish 1 canvas on an Easel', spReward: 100, target: 1, metric: 'paintings_finished' },
        ],
      },
      {
        stageNumber: 2,
        title: 'Stage 2 · Studio Colorist',
        objectives: [
          { id: 'pe_2_lv3', label: 'Reach Painting Skill Lv 3', spReward: 150, target: 3, metric: 'painting_level' },
          { id: 'pe_2_paint3', label: 'Finish 3 total canvases', spReward: 150, target: 3, metric: 'paintings_finished' },
        ],
      },
      {
        stageNumber: 3,
        title: 'Stage 3 · Gallery Icon',
        objectives: [
          { id: 'pe_3_lv6', label: 'Reach Painting Skill Lv 6', spReward: 250, target: 6, metric: 'painting_level' },
          { id: 'pe_3_earn400', label: 'Earn §400 selling paintings', spReward: 275, target: 400, metric: 'painting_earnings' },
        ],
      },
    ],
  },
  {
    id: 'bestselling_author',
    name: 'Bestselling Author',
    tagline: 'Set up a Laptop Desk, write stories, and build lasting passive royalties.',
    icon: 'book',
    accentColor: '#1b9aaa',
    bonusTraitId: 'poetic',
    bonusTraitLabel: 'Poetic',
    bonusTraitSummary: '+50% daily book royalties & faster Writing skill mastery!',
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1 · Aspiring Wordsmith',
        objectives: [
          { id: 'ba_1_desk', label: 'Own a Coastal Laptop Desk', spReward: 75, target: 1, metric: 'own_desk' },
          { id: 'ba_1_lv2', label: 'Reach Writing Skill Lv 2', spReward: 100, target: 2, metric: 'writing_level' },
        ],
      },
      {
        stageNumber: 2,
        title: 'Stage 2 · Published Storyteller',
        objectives: [
          { id: 'ba_2_pub2', label: 'Publish 2 books at a Desk', spReward: 150, target: 2, metric: 'books_published' },
          { id: 'ba_2_lv4', label: 'Reach Writing Skill Lv 4', spReward: 150, target: 4, metric: 'writing_level' },
        ],
      },
      {
        stageNumber: 3,
        title: 'Stage 3 · Sunnyside Laureate',
        objectives: [
          { id: 'ba_3_pub4', label: 'Publish 4 total books', spReward: 250, target: 4, metric: 'books_published' },
          { id: 'ba_3_roy150', label: 'Earn §150 from royalties', spReward: 250, target: 150, metric: 'royalties_earned' },
        ],
      },
    ],
  },
  {
    id: 'friend_of_sunnyside',
    name: 'Friend of Sunnyside',
    tagline: 'Meet every neighbor on Sunnyside Lane, host visitors, and build lasting bonds.',
    icon: 'users',
    accentColor: '#26a678',
    bonusTraitId: 'beloved',
    bonusTraitLabel: 'Beloved',
    bonusTraitSummary: '+35% Friendship & Romance gains with all Sunnyside neighbors!',
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1 · Warm Neighbor',
        objectives: [
          { id: 'fs_1_friends2', label: 'Have 2 Friends (Rel 35+)', spReward: 75, target: 2, metric: 'friends_count' },
          { id: 'fs_1_house1', label: 'Visit 1 neighbor house', spReward: 100, target: 1, metric: 'houses_unlocked' },
        ],
      },
      {
        stageNumber: 2,
        title: 'Stage 2 · Neighborhood Connector',
        objectives: [
          { id: 'fs_2_charisma3', label: 'Reach Charisma Skill Lv 3', spReward: 150, target: 3, metric: 'charisma_level' },
          { id: 'fs_2_host2', label: 'Host 2 visitors at home', spReward: 150, target: 2, metric: 'visits_hosted' },
        ],
      },
      {
        stageNumber: 3,
        title: 'Stage 3 · Beloved Icon',
        objectives: [
          { id: 'fs_3_good3', label: 'Have 3 Good Friends (Rel 65+)', spReward: 250, target: 3, metric: 'good_friends_count' },
          { id: 'fs_3_houses3', label: 'Unlock all 3 neighbor houses', spReward: 275, target: 3, metric: 'houses_unlocked' },
        ],
      },
    ],
  },
  {
    id: 'renaissance_sim',
    name: 'Renaissance Sim',
    tagline: 'Dabble across hobbies, careers, and home upgrades to become well-rounded.',
    icon: 'award',
    accentColor: '#228be6',
    bonusTraitId: 'savant',
    bonusTraitLabel: 'Savant',
    bonusTraitSummary: '+25% faster XP gain across every single Skill permanently!',
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1 · Curious Polymath',
        objectives: [
          { id: 'rs_1_up1', label: 'Install 1 appliance upgrade', spReward: 90, target: 1, metric: 'upgrades_installed' },
          { id: 'rs_1_sk2', label: 'Reach Lv 3 in 2 different skills', spReward: 110, target: 2, metric: 'skills_at_3' },
        ],
      },
      {
        stageNumber: 2,
        title: 'Stage 2 · Rising Talent',
        objectives: [
          { id: 'rs_2_career3', label: 'Reach Career Level 3', spReward: 175, target: 3, metric: 'career_level' },
          { id: 'rs_2_sk3', label: 'Reach Lv 3 in 3 different skills', spReward: 175, target: 3, metric: 'skills_at_3' },
        ],
      },
      {
        stageNumber: 3,
        title: 'Stage 3 · True Savant',
        objectives: [
          { id: 'rs_3_sk5', label: 'Reach Lv 5 in 2 different skills', spReward: 300, target: 2, metric: 'skills_at_5' },
          { id: 'rs_3_handy4', label: 'Reach Handiness Skill Lv 4', spReward: 250, target: 4, metric: 'handiness_level' },
        ],
      },
    ],
  },
];

export const ASPIRATIONS_BY_ID: Record<AspirationId, AspirationDef> = Object.fromEntries(
  ASPIRATIONS_DATA.map((a) => [a.id, a]),
) as Record<AspirationId, AspirationDef>;

export interface RewardStoreItem {
  id: string;
  kind: 'potion' | 'trait';
  name: string;
  description: string;
  costSp: number;
  icon: string;
  accentColor: string;
  traitId?: RewardTraitId;
  moodletDefId?: string;
  potionEffect?: 'sleep' | 'moodlet_solver' | 'moodlet_boost';
}

export const REWARD_STORE_ITEMS: RewardStoreItem[] = [
  {
    id: 'inspired_potion',
    kind: 'potion',
    name: 'Inspired Potion',
    description: 'Instant +3 Inspired moodlet for 4 hours — great for Cooking, Painting & Writing.',
    costSp: 120,
    icon: 'flask',
    accentColor: '#1b9aaa',
    moodletDefId: 'potion_inspired',
    potionEffect: 'moodlet_boost',
  },
  {
    id: 'focused_potion',
    kind: 'potion',
    name: 'Focused Potion',
    description: 'Instant +3 Focused moodlet for 4 hours — supercharges Coding & Handiness.',
    costSp: 120,
    icon: 'flask',
    accentColor: '#4c6ef5',
    moodletDefId: 'potion_focused',
    potionEffect: 'moodlet_boost',
  },
  {
    id: 'flirty_potion',
    kind: 'potion',
    name: 'Flirty Potion',
    description: 'Instant +3 Flirty moodlet for 4 hours — unlocks Flirty art & boosts romance.',
    costSp: 120,
    icon: 'heart',
    accentColor: '#e64980',
    moodletDefId: 'potion_flirty',
    potionEffect: 'moodlet_boost',
  },
  {
    id: 'sleep_replacement',
    kind: 'potion',
    name: 'Sleep Replacement',
    description: 'Instantly restores Energy to 100% without missing a beat.',
    costSp: 150,
    icon: 'zap',
    accentColor: '#39b54a',
    potionEffect: 'sleep',
  },
  {
    id: 'moodlet_solver',
    kind: 'potion',
    name: 'Moodlet Solver',
    description: 'Refreshes all 6 Needs to crisp green levels right away.',
    costSp: 250,
    icon: 'sparkles',
    accentColor: '#26a678',
    potionEffect: 'moodlet_solver',
  },
  {
    id: 'morning_sim',
    kind: 'trait',
    name: 'Morning Sim',
    description: '+30% faster Skill XP gain every morning between 6 AM and 12 PM.',
    costSp: 300,
    icon: 'sun',
    accentColor: '#dda145',
    traitId: 'morning_sim',
  },
  {
    id: 'steel_bladder',
    kind: 'trait',
    name: 'Steel Bladder',
    description: 'Bladder decays 60% slower permanently.',
    costSp: 400,
    icon: 'shield',
    accentColor: '#2589bd',
    traitId: 'steel_bladder',
  },
  {
    id: 'hardly_hungry',
    kind: 'trait',
    name: 'Hardly Hungry',
    description: 'Hunger decays 45% slower permanently.',
    costSp: 450,
    icon: 'apple',
    accentColor: '#e07a5f',
    traitId: 'hardly_hungry',
  },
  {
    id: 'entrepreneurial',
    kind: 'trait',
    name: 'Entrepreneurial',
    description: '+25% faster Career promotions & +25% bonus on daily Royalties.',
    costSp: 500,
    icon: 'briefcase',
    accentColor: '#228be6',
    traitId: 'entrepreneurial',
  },
  {
    id: 'savant',
    kind: 'trait',
    name: 'Savant',
    description: '+25% faster Skill XP gain across ALL 7 skills permanently!',
    costSp: 650,
    icon: 'award',
    accentColor: '#9b6bc2',
    traitId: 'savant',
  },
];

export const REWARD_TRAIT_META: Record<
  RewardTraitId,
  { label: string; summary: string; accentColor: string }
> = {
  steel_bladder: {
    label: 'Steel Bladder',
    summary: '-60% Bladder decay',
    accentColor: '#2589bd',
  },
  hardly_hungry: {
    label: 'Hardly Hungry',
    summary: '-45% Hunger decay',
    accentColor: '#e07a5f',
  },
  morning_sim: {
    label: 'Morning Sim',
    summary: '+30% morning Skill XP',
    accentColor: '#dda145',
  },
  entrepreneurial: {
    label: 'Entrepreneurial',
    summary: '+25% Career & Royalties',
    accentColor: '#228be6',
  },
  savant: {
    label: 'Savant',
    summary: '+25% All Skill XP',
    accentColor: '#9b6bc2',
  },
  fresh_chef: {
    label: 'Fresh Chef',
    summary: 'Spotless gourmet cooking',
    accentColor: '#e07a5f',
  },
  expressionistic: {
    label: 'Expressionistic',
    summary: '+40% Painting value',
    accentColor: '#9b6bc2',
  },
  poetic: {
    label: 'Poetic',
    summary: '+50% Book royalties',
    accentColor: '#1b9aaa',
  },
  beloved: {
    label: 'Beloved',
    summary: '+35% Social & Romance',
    accentColor: '#26a678',
  },
};

export interface WantTemplate {
  templateId: string;
  label: string;
  hint: string;
  icon: string;
  spReward: number;
  emotionTag?: EmotionType;
  requiredTraits?: TraitId[];
  requiredEmotion?: EmotionType;
  matchKind: WantInstance['matchKind'];
  matchTarget?: string;
  matchMinLevel?: number;
}

export const WANT_TEMPLATES: WantTemplate[] = [
  {
    templateId: 'want_cook_pasta',
    label: 'Cook Basil Pasta',
    hint: 'Use the Sunbeam Range Stove',
    icon: 'flame',
    spReward: 35,
    emotionTag: 'inspired',
    matchKind: 'interaction',
    matchTarget: 'cook_pasta',
  },
  {
    templateId: 'want_brew_latte',
    label: 'Brew an Oat Latte',
    hint: 'Use the Barista Espresso Counter',
    icon: 'coffee',
    spReward: 25,
    emotionTag: 'energized',
    matchKind: 'interaction',
    matchTarget: 'brew_latte',
  },
  {
    templateId: 'want_steamy_shower',
    label: 'Take a Steamy Shower',
    hint: 'Refresh at the Glass Rain Shower',
    icon: 'sparkles',
    spReward: 25,
    emotionTag: 'happy',
    matchKind: 'interaction',
    matchTarget: 'steamy_shower',
  },
  {
    templateId: 'want_socialize_neighbor',
    label: 'Chat with a Neighbor',
    hint: 'Call or talk face-to-face with any friend',
    icon: 'users',
    spReward: 35,
    emotionTag: 'happy',
    matchKind: 'social_any',
  },
  {
    templateId: 'want_mirror_pep',
    label: 'Do a Mirror Pep Talk',
    hint: 'Use the Vanity Sink or Brass Arch Mirror',
    icon: 'smile',
    spReward: 30,
    emotionTag: 'confident',
    matchKind: 'interaction',
    matchTarget: 'mirror_pep_talk',
  },
  {
    templateId: 'want_read_novel',
    label: 'Read a Cozy Novel',
    hint: 'Pick up a book at the Heirloom Bookshelf',
    icon: 'book',
    spReward: 30,
    emotionTag: 'inspired',
    matchKind: 'interaction',
    matchTarget: 'read_novel',
  },
  {
    templateId: 'want_paint_canvas',
    label: 'Paint a Canvas',
    hint: 'Finish a painting on an Artist Easel',
    icon: 'palette',
    spReward: 45,
    emotionTag: 'inspired',
    requiredTraits: ['Creative'],
    matchKind: 'craft',
    matchTarget: 'painting',
  },
  {
    templateId: 'want_write_journal',
    label: 'Sketch & Journal',
    hint: 'Use the Bistro Dining Set or Laptop Desk',
    icon: 'pen',
    spReward: 30,
    emotionTag: 'inspired',
    requiredTraits: ['Creative'],
    matchKind: 'interaction',
    matchTarget: 'journal_sketch',
  },
  {
    templateId: 'want_foodie_pancakes',
    label: 'Flip Berry Pancakes',
    hint: 'Cook Berry Pancakes on the Range Stove',
    icon: 'utensils',
    spReward: 35,
    emotionTag: 'happy',
    requiredTraits: ['Foodie'],
    matchKind: 'interaction',
    matchTarget: 'bake_pancakes',
  },
  {
    templateId: 'want_buy_easel',
    label: 'Buy an Artist Easel',
    hint: 'Open Build & Buy → Fun to place an Easel',
    icon: 'palette',
    spReward: 50,
    emotionTag: 'inspired',
    matchKind: 'buy_catalog',
    matchTarget: 'studio_easel',
  },
  {
    templateId: 'want_buy_desk',
    label: 'Buy a Laptop Desk',
    hint: 'Open Build & Buy → Tables to place a Desk',
    icon: 'laptop',
    spReward: 50,
    emotionTag: 'focused',
    matchKind: 'buy_catalog',
    matchTarget: 'writer_desk',
  },
  {
    templateId: 'want_tidy_home',
    label: 'Clean or Repair Home Item',
    hint: 'Scrub a dirty appliance, mop a mess, or repair',
    icon: 'wrench',
    spReward: 40,
    emotionTag: 'happy',
    matchKind: 'clean_or_repair',
  },
  {
    templateId: 'want_stretch_fitness',
    label: 'Energizing Stretch or Yoga',
    hint: 'Stretch via Maya or use a Yoga Mat',
    icon: 'dumbbell',
    spReward: 30,
    emotionTag: 'energized',
    matchKind: 'interaction',
    matchTarget: 'power_stretch',
  },
  {
    templateId: 'want_watch_comedy',
    label: 'Watch a Cozy Sitcom',
    hint: 'Relax in front of the Horizon Smart TV',
    icon: 'tv',
    spReward: 25,
    emotionTag: 'playful',
    matchKind: 'interaction',
    matchTarget: 'watch_comedy',
  },
  {
    templateId: 'want_play_console',
    label: 'Play Co-op Game',
    hint: 'Play a game on the Horizon Smart TV',
    icon: 'gamepad',
    spReward: 30,
    emotionTag: 'energized',
    matchKind: 'interaction',
    matchTarget: 'play_console',
  },
  {
    templateId: 'want_flirty_vibe',
    label: 'Flirt with a Neighbor',
    hint: 'Use Compliment & Flirt face-to-face',
    icon: 'heart',
    spReward: 45,
    emotionTag: 'flirty',
    requiredEmotion: 'flirty',
    matchKind: 'interaction',
    matchTarget: 'f2f_flirt',
  },
  {
    templateId: 'want_focused_code',
    label: 'Practice Programming',
    hint: 'Code at a Coastal Laptop Desk',
    icon: 'code',
    spReward: 40,
    emotionTag: 'focused',
    requiredEmotion: 'focused',
    matchKind: 'interaction',
    matchTarget: 'practice_coding',
  },
  {
    templateId: 'want_publish_book',
    label: 'Publish a Short Story or Novel',
    hint: 'Write and publish at a Coastal Laptop Desk',
    icon: 'book',
    spReward: 60,
    emotionTag: 'inspired',
    matchKind: 'craft',
    matchTarget: 'book',
  },
];
