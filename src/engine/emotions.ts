import { MOODLET_BY_ID } from '../data/moodletsData';
import { SKILLS_META } from '../data/skillsData';
import type {
  EmotionIntensity,
  EmotionType,
  HouseholdBillsState,
  MoodletInstance,
  SimNeeds,
  SkillId,
  TraitId,
} from '../types/game';
import { getAverageNeeds } from './simulation';

const TARGETED_POSITIVE_EMOTIONS: EmotionType[] = [
  'inspired',
  'energized',
  'focused',
  'playful',
  'confident',
  'flirty',
];

const NEGATIVE_EMOTIONS: EmotionType[] = ['exhausted', 'uncomfortable', 'tense'];

export function buildDynamicMoodlets(
  needs: SimNeeds,
  environmentPenalty: number,
  bills: HouseholdBillsState,
  _traits?: TraitId[],
): MoodletInstance[] {
  const list: MoodletInstance[] = [];
  const pushDef = (defId: string) => {
    const def = MOODLET_BY_ID[defId];
    if (!def) return;
    list.push({
      id: `dyn_${defId}`,
      defId: def.id,
      label: def.label,
      source: def.source,
      emotion: def.emotion,
      strength: def.strength,
      icon: def.icon,
      expiresAtSimMinute: null,
    });
  };

  if (needs.energy < 20) pushDef('dyn_exhausted');
  if (needs.hunger < 22) pushDef('dyn_starving');
  if (needs.bladder < 20) pushDef('dyn_bladder');
  if (needs.hygiene < 20) pushDef('dyn_grimy');
  if (needs.fun < 24) pushDef('dyn_bored');
  if (needs.social < 22) pushDef('dyn_lonely');
  if (environmentPenalty >= 2) pushDef('dyn_filthy');
  if (bills.powerShutoff) pushDef('dyn_power_out');
  if (bills.waterShutoff) pushDef('dyn_water_out');

  if (list.length === 0 && getAverageNeeds(needs) >= 80) {
    pushDef('dyn_well_cared');
  }

  return list;
}

export function pruneMoodlets(
  moodlets: MoodletInstance[],
  currentTotalMinutes: number,
): MoodletInstance[] {
  return moodlets.filter(
    (m) => m.expiresAtSimMinute === null || currentTotalMinutes < m.expiresAtSimMinute,
  );
}

export function upsertMoodlet(
  existing: MoodletInstance[],
  defId: string,
  currentTotalMinutes: number,
  customDurationMins?: number,
): MoodletInstance[] {
  const def = MOODLET_BY_ID[defId];
  if (!def) return existing;
  const pruned = pruneMoodlets(existing, currentTotalMinutes);
  const duration = customDurationMins ?? def.durationSimMinutes;
  const expiresAtSimMinute = duration === null ? null : currentTotalMinutes + duration;

  const instance: MoodletInstance = {
    id: `mdl_${def.id}`,
    defId: def.id,
    label: def.label,
    source: def.source,
    emotion: def.emotion,
    strength: def.strength,
    icon: def.icon,
    expiresAtSimMinute,
  };

  const withoutSame = pruned.filter((m) => m.defId !== defId);
  return [instance, ...withoutSame].slice(0, 10);
}

export interface EvaluatedEmotionResult {
  emotion: EmotionType;
  intensity: EmotionIntensity;
  dominantScore: number;
  activeMoodlets: MoodletInstance[];
  timedMoodlets: MoodletInstance[];
  bucketScores: Partial<Record<EmotionType, number>>;
}

export function evaluateEmotionState(
  needs: SimNeeds,
  timedMoodlets: MoodletInstance[],
  currentTotalMinutes: number,
  environmentPenalty: number,
  bills: HouseholdBillsState,
  traits?: TraitId[],
): EvaluatedEmotionResult {
  const validTimed = pruneMoodlets(timedMoodlets, currentTotalMinutes).filter(
    (m) => m.expiresAtSimMinute !== null,
  );
  const dynamic = buildDynamicMoodlets(needs, environmentPenalty, bills, traits);
  const activeMoodlets = [...dynamic, ...validTimed];

  const bucketScores: Partial<Record<EmotionType, number>> = {};
  for (const mdl of activeMoodlets) {
    bucketScores[mdl.emotion] = (bucketScores[mdl.emotion] ?? 0) + mdl.strength;
  }

  // Critical physical survival overrides
  if (needs.energy < 20) {
    return {
      emotion: 'exhausted',
      intensity: 'normal',
      dominantScore: bucketScores.exhausted ?? 4,
      activeMoodlets,
      timedMoodlets: validTimed,
      bucketScores,
    };
  }

  let bestNegEmotion: EmotionType | null = null;
  let bestNegScore = 0;
  for (const neg of NEGATIVE_EMOTIONS) {
    const score = bucketScores[neg] ?? 0;
    if (score > bestNegScore) {
      bestNegScore = score;
      bestNegEmotion = neg;
    }
  }

  const happyScore = bucketScores.happy ?? 0;
  let bestTargetedEmotion: EmotionType | null = null;
  let bestTargetedBase = 0;
  for (const pos of TARGETED_POSITIVE_EMOTIONS) {
    const score = bucketScores[pos] ?? 0;
    if (score > bestTargetedBase) {
      bestTargetedBase = score;
      bestTargetedEmotion = pos;
    }
  }

  // Sims 4 signature rule: Happy moodlets boost the strongest targeted positive emotion!
  let bestPosEmotion: EmotionType | null = null;
  let bestPosScore = 0;
  if (bestTargetedEmotion && bestTargetedBase > 0) {
    bestPosEmotion = bestTargetedEmotion;
    bestPosScore = bestTargetedBase + happyScore;
  } else if (happyScore > 0) {
    bestPosEmotion = 'happy';
    bestPosScore = happyScore;
  }

  const hasCriticalSurvival =
    needs.hunger < 22 || needs.bladder < 20 || needs.hygiene < 20;

  if (
    bestNegEmotion &&
    (hasCriticalSurvival || bestNegScore > bestPosScore || (bestNegScore === bestPosScore && bestNegScore > 0))
  ) {
    return {
      emotion: bestNegEmotion,
      intensity: bestNegScore >= 4 ? 'very' : 'normal',
      dominantScore: bestNegScore,
      activeMoodlets,
      timedMoodlets: validTimed,
      bucketScores,
    };
  }

  if (bestPosEmotion && bestPosScore > 0) {
    return {
      emotion: bestPosEmotion,
      intensity: bestPosScore >= 4 ? 'very' : 'normal',
      dominantScore: bestPosScore,
      activeMoodlets,
      timedMoodlets: validTimed,
      bucketScores,
    };
  }

  const avg = getAverageNeeds(needs);
  if (avg >= 72) {
    return {
      emotion: 'happy',
      intensity: 'normal',
      dominantScore: 1,
      activeMoodlets,
      timedMoodlets: validTimed,
      bucketScores,
    };
  }
  if (avg >= 48) {
    return {
      emotion: 'fine',
      intensity: 'normal',
      dominantScore: 0,
      activeMoodlets,
      timedMoodlets: validTimed,
      bucketScores,
    };
  }

  return {
    emotion: 'uncomfortable',
    intensity: 'normal',
    dominantScore: 2,
    activeMoodlets,
    timedMoodlets: validTimed,
    bucketScores,
  };
}

export function getEmotionSkillMultiplier(
  emotion: EmotionType,
  intensity: EmotionIntensity,
  skillId: SkillId,
): number {
  const ideal = SKILLS_META[skillId]?.idealEmotion;
  if (!ideal || emotion !== ideal) return 1.0;
  return intensity === 'very' ? 1.4 : 1.25;
}

export function formatEmotionDisplay(
  emotion: EmotionType,
  intensity: EmotionIntensity,
  labelLookup: Record<EmotionType, { label: string }>,
): string {
  const base = labelLookup[emotion]?.label ?? 'Fine';
  if (
    intensity === 'very' &&
    emotion !== 'fine' &&
    emotion !== 'exhausted'
  ) {
    return `Very ${base}`;
  }
  return base;
}
