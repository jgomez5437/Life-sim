import { MAX_HANDINESS_LEVEL } from '../data/householdData';
import {
  BOOK_TITLE_POOL,
  INDIE_APP_TITLE_POOL,
  MAX_SKILL_LEVEL,
  PAINTING_CATALOG_POOL,
  SKILL_ORDER,
} from '../data/skillsData';
import { TRAITS_DATA } from '../data/traitsAndAspirations';
import type {
  CanvasArtData,
  CraftQuality,
  EmotionIntensity,
  EmotionType,
  RewardTraitId,
  RoyaltyItem,
  SimSkills,
  SkillId,
  TraitId,
} from '../types/game';
import { getEmotionSkillMultiplier } from './emotions';

export function getSkillMaxLevel(skillId: SkillId): number {
  return skillId === 'handiness' ? MAX_HANDINESS_LEVEL : MAX_SKILL_LEVEL;
}

export function createInitialSkills(handinessLevel = 1, handinessXp = 0): SimSkills {
  const clampedHandy = Math.max(1, Math.min(MAX_HANDINESS_LEVEL, Math.round(handinessLevel)));
  return {
    cooking: { level: 0, xp: 0 },
    painting: { level: 0, xp: 0 },
    writing: { level: 0, xp: 0 },
    programming: { level: 0, xp: 0 },
    charisma: { level: 0, xp: 0 },
    fitness: { level: 0, xp: 0 },
    handiness: { level: clampedHandy, xp: Math.max(0, handinessXp) },
  };
}

export function getSkillXpForNextLevel(level: number): number {
  if (level >= MAX_SKILL_LEVEL) return 0;
  if (level <= 0) return 40;
  return 60 + level * 40;
}

export function getSkillProgressPct(skills: SimSkills, skillId: SkillId): number {
  const prog = skills[skillId];
  if (!prog) return 0;
  const maxLv = getSkillMaxLevel(skillId);
  if (prog.level >= maxLv) return 100;
  const needed = getSkillXpForNextLevel(prog.level);
  if (needed <= 0) return 100;
  return Math.max(0, Math.min(100, Math.round((prog.xp / needed) * 100)));
}

export function getCombinedSkillMultiplier(
  skillId: SkillId,
  emotion: EmotionType,
  intensity: EmotionIntensity,
  traits: TraitId[],
  rewardTraits: RewardTraitId[],
  hour: number,
): number {
  let mult = getEmotionSkillMultiplier(emotion, intensity, skillId);

  for (const traitId of traits) {
    const traitMult = TRAITS_DATA[traitId]?.skillMultipliers?.[skillId];
    if (traitMult) {
      mult *= traitMult;
    }
  }

  if (rewardTraits.includes('morning_sim') && hour >= 6 && hour < 12) {
    mult *= 1.3;
  }
  if (rewardTraits.includes('savant')) {
    mult *= 1.25;
  }
  if (skillId === 'writing' && rewardTraits.includes('poetic')) {
    mult *= 1.2;
  }

  return Number(mult.toFixed(3));
}

export function awardSkillXp(
  skills: SimSkills,
  skillId: SkillId,
  rawXp: number,
  multiplier = 1,
): {
  nextSkills: SimSkills;
  leveledUp: boolean;
  oldLevel: number;
  newLevel: number;
  progressPct: number;
} {
  const current = skills[skillId] ?? { level: 0, xp: 0 };
  const oldLevel = current.level;
  let level = current.level;
  let xp = current.xp + Math.max(0, rawXp * multiplier);

  while (level < MAX_SKILL_LEVEL) {
    const needed = getSkillXpForNextLevel(level);
    if (needed > 0 && xp >= needed) {
      xp -= needed;
      level += 1;
    } else {
      break;
    }
  }

  if (level >= MAX_SKILL_LEVEL) {
    level = MAX_SKILL_LEVEL;
    xp = 0;
  }

  const nextSkills: SimSkills = {
    ...skills,
    [skillId]: {
      level,
      xp,
    },
  };

  return {
    nextSkills,
    leveledUp: level > oldLevel,
    oldLevel,
    newLevel: level,
    progressPct: getSkillProgressPct(nextSkills, skillId),
  };
}

export function rollCraftQuality(
  skillLevel: number,
  emotion: EmotionType,
  intensity: EmotionIntensity,
  idealEmotion: EmotionType,
  rewardTraits: RewardTraitId[],
  seed: number,
  isCreativeTrait = false,
): CraftQuality {
  let score = skillLevel * 12 + (Math.abs(Math.floor(seed)) % 28);
  if (emotion === idealEmotion) {
    score += intensity === 'very' ? 22 : 12;
  }
  if (isCreativeTrait) {
    score += 10;
  }
  if (rewardTraits.includes('expressionistic')) {
    score += 16;
  }

  if (score >= 95) return 'masterpiece';
  if (score >= 66) return 'excellent';
  if (score >= 38) return 'good';
  return 'normal';
}

const QUALITY_MULT: Record<CraftQuality, number> = {
  normal: 1.0,
  good: 1.35,
  excellent: 1.85,
  masterpiece: 2.75,
};

export function createPaintingArt(params: {
  style: string;
  skillLevel: number;
  emotion: EmotionType;
  intensity: EmotionIntensity;
  traits: TraitId[];
  rewardTraits: RewardTraitId[];
  seed: number;
}): CanvasArtData {
  const pool = PAINTING_CATALOG_POOL[params.style] ?? PAINTING_CATALOG_POOL.classic;
  const template = pool[Math.abs(Math.floor(params.seed)) % pool.length];
  const quality = rollCraftQuality(
    params.skillLevel,
    params.emotion,
    params.intensity,
    'inspired',
    params.rewardTraits,
    params.seed,
    params.traits.includes('Creative'),
  );
  const styleBase =
    params.style === 'impressionism'
      ? 110
      : params.style === 'pop_art'
        ? 85
        : params.style === 'flirty' || params.style === 'confident'
          ? 95
          : 65;

  const expBonus = params.rewardTraits.includes('expressionistic') ? 1.4 : 1.0;
  const value = Math.round(styleBase * QUALITY_MULT[quality] * (1 + params.skillLevel * 0.08) * expBonus);

  return {
    title: template.title,
    style: params.style,
    quality,
    value,
    palette: template.palette,
  };
}

export function createRoyaltyWork(params: {
  id: string;
  kind: 'book' | 'app';
  style?: string;
  skillLevel: number;
  emotion: EmotionType;
  intensity: EmotionIntensity;
  traits: TraitId[];
  rewardTraits: RewardTraitId[];
  currentDay: number;
  seed: number;
}): RoyaltyItem {
  const quality = rollCraftQuality(
    params.skillLevel,
    params.emotion,
    params.intensity,
    params.kind === 'book' ? 'inspired' : 'focused',
    params.rewardTraits,
    params.seed,
    params.traits.includes('Creative'),
  );

  let title: string;
  let baseDaily = 28;
  if (params.kind === 'book') {
    const bookKind = params.style === 'novel' ? 'novel' : 'short_story';
    const titles = BOOK_TITLE_POOL[bookKind];
    title = titles[Math.abs(Math.floor(params.seed)) % titles.length];
    baseDaily = bookKind === 'novel' ? 48 : 26;
  } else {
    title = INDIE_APP_TITLE_POOL[Math.abs(Math.floor(params.seed)) % INDIE_APP_TITLE_POOL.length];
    baseDaily = 42;
  }

  const dailyPayout = Math.round(baseDaily * QUALITY_MULT[quality] * (1 + params.skillLevel * 0.06));
  return {
    id: params.id,
    kind: params.kind,
    title,
    quality,
    dailyPayout,
    daysRemaining: 7,
    createdDay: params.currentDay,
  };
}

export function computeFreelancePay(
  skillLevel: number,
  emotion: EmotionType,
  rewardTraits: RewardTraitId[],
): number {
  let pay = 55 + skillLevel * 18;
  if (emotion === 'focused') pay = Math.round(pay * 1.2);
  if (rewardTraits.includes('entrepreneurial')) pay = Math.round(pay * 1.25);
  return pay;
}

export function collectDailyRoyalties(
  royalties: RoyaltyItem[],
  rewardTraits: RewardTraitId[],
): {
  totalPaid: number;
  bookCount: number;
  appCount: number;
  nextRoyalties: RoyaltyItem[];
} {
  if (royalties.length === 0) {
    return { totalPaid: 0, bookCount: 0, appCount: 0, nextRoyalties: [] };
  }

  const poeticBonus = rewardTraits.includes('poetic') ? 1.5 : 1.0;
  const entBonus = rewardTraits.includes('entrepreneurial') ? 1.25 : 1.0;

  let totalPaid = 0;
  let bookCount = 0;
  let appCount = 0;
  const nextRoyalties: RoyaltyItem[] = [];

  for (const item of royalties) {
    if (item.daysRemaining <= 0) continue;
    const mult = (item.kind === 'book' ? poeticBonus : 1.0) * entBonus;
    totalPaid += Math.round(item.dailyPayout * mult);
    if (item.kind === 'book') bookCount += 1;
    else appCount += 1;

    if (item.daysRemaining - 1 > 0) {
      nextRoyalties.push({
        ...item,
        daysRemaining: item.daysRemaining - 1,
      });
    }
  }

  return { totalPaid, bookCount, appCount, nextRoyalties };
}

export function countSkillsAtOrAbove(skills: SimSkills, minLevel: number): number {
  let count = 0;
  for (const id of SKILL_ORDER) {
    if ((skills[id]?.level ?? 0) >= minLevel) {
      count += 1;
    }
  }
  return count;
}
