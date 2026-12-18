import {
  ASPIRATIONS_BY_ID,
  WANT_TEMPLATES,
  type AspirationObjectiveDef,
} from '../data/traitsAndAspirations';
import type {
  AspirationId,
  AspirationState,
  EmotionType,
  NpcContact,
  NeighborHouseId,
  PlacedObject,
  RewardTraitId,
  SimCareerState,
  SimLifetimeStats,
  SimSkills,
  TraitId,
  WantInstance,
} from '../types/game';
import { countSkillsAtOrAbove } from './skills';

export interface ProgressionSnapshot {
  skills: SimSkills;
  traits: TraitId[];
  rewardTraits: RewardTraitId[];
  emotion: EmotionType;
  placedObjects: PlacedObject[];
  contacts: NpcContact[];
  unlockedHouseIds: NeighborHouseId[];
  career: SimCareerState | null;
  lifetimeStats: SimLifetimeStats;
}

export function createInitialLifetimeStats(): SimLifetimeStats {
  return {
    mealsCooked: 0,
    paintingsFinished: 0,
    paintingEarnings: 0,
    booksPublished: 0,
    appsPublished: 0,
    royaltiesEarned: 0,
    visitsHosted: 0,
    visitedHouseIds: [],
    upgradesInstalled: 0,
    promotionsEarned: 0,
    wantsCompleted: 0,
  };
}

export function createInitialAspirationState(
  activeId: AspirationId = 'master_chef',
): AspirationState {
  return {
    activeId,
    stageByAspiration: {
      master_chef: 0,
      painter_extraordinaire: 0,
      bestselling_author: 0,
      friend_of_sunnyside: 0,
      renaissance_sim: 0,
    },
    completedObjectiveIds: [],
    completedAspirationIds: [],
  };
}

export function getObjectiveCurrentValue(
  metric: AspirationObjectiveDef['metric'],
  snapshot: ProgressionSnapshot,
): number {
  switch (metric) {
    case 'cooking_level':
      return snapshot.skills.cooking.level;
    case 'painting_level':
      return snapshot.skills.painting.level;
    case 'writing_level':
      return snapshot.skills.writing.level;
    case 'programming_level':
      return snapshot.skills.programming.level;
    case 'charisma_level':
      return snapshot.skills.charisma.level;
    case 'handiness_level':
      return snapshot.skills.handiness.level;
    case 'fitness_level':
      return snapshot.skills.fitness.level;
    case 'meals_cooked':
      return snapshot.lifetimeStats.mealsCooked;
    case 'paintings_finished':
      return snapshot.lifetimeStats.paintingsFinished;
    case 'painting_earnings':
      return snapshot.lifetimeStats.paintingEarnings;
    case 'books_published':
      return snapshot.lifetimeStats.booksPublished;
    case 'royalties_earned':
      return snapshot.lifetimeStats.royaltiesEarned;
    case 'friends_count':
      return snapshot.contacts.filter((c) => c.relationship >= 35).length;
    case 'good_friends_count':
      return snapshot.contacts.filter((c) => c.relationship >= 65).length;
    case 'houses_unlocked':
      return new Set([
        ...snapshot.unlockedHouseIds,
        ...(snapshot.lifetimeStats.visitedHouseIds ?? []),
      ]).size;
    case 'visits_hosted':
      return snapshot.lifetimeStats.visitsHosted;
    case 'skills_at_3':
      return countSkillsAtOrAbove(snapshot.skills, 3);
    case 'skills_at_5':
      return countSkillsAtOrAbove(snapshot.skills, 5);
    case 'career_level':
      return snapshot.career?.level ?? 0;
    case 'own_easel':
      return snapshot.placedObjects.some((o) => !o.houseId && o.catalogId === 'studio_easel')
        ? 1
        : 0;
    case 'own_desk':
      return snapshot.placedObjects.some((o) => !o.houseId && o.catalogId === 'writer_desk')
        ? 1
        : 0;
    case 'upgrades_installed':
      return snapshot.lifetimeStats.upgradesInstalled;
  }
}

export function evaluateAspirationProgress(
  aspiration: AspirationState,
  snapshot: ProgressionSnapshot,
): {
  nextAspiration: AspirationState;
  spAwarded: number;
  newlyCompletedObjectives: string[];
  advancedStage: boolean;
  completedAspirationName: string | null;
  unlockedRewardTrait: RewardTraitId | null;
} {
  const def = ASPIRATIONS_BY_ID[aspiration.activeId];
  if (!def) {
    return {
      nextAspiration: aspiration,
      spAwarded: 0,
      newlyCompletedObjectives: [],
      advancedStage: false,
      completedAspirationName: null,
      unlockedRewardTrait: null,
    };
  }

  let stageIndex = aspiration.stageByAspiration[aspiration.activeId] ?? 0;
  const completedIds = new Set(aspiration.completedObjectiveIds);
  const completedAspirations = new Set(aspiration.completedAspirationIds);

  let spAwarded = 0;
  const newlyCompletedObjectives: string[] = [];
  let advancedStage = false;
  let completedAspirationName: string | null = null;
  let unlockedRewardTrait: RewardTraitId | null = null;

  while (stageIndex < def.stages.length) {
    const stage = def.stages[stageIndex];
    let allStageDone = true;

    for (const obj of stage.objectives) {
      if (completedIds.has(obj.id)) continue;
      const val = getObjectiveCurrentValue(obj.metric, snapshot);
      if (val >= obj.target) {
        completedIds.add(obj.id);
        newlyCompletedObjectives.push(obj.label);
        spAwarded += obj.spReward;
      } else {
        allStageDone = false;
      }
    }

    if (allStageDone) {
      stageIndex += 1;
      advancedStage = true;
      spAwarded += 100;
      if (stageIndex >= def.stages.length && !completedAspirations.has(def.id)) {
        completedAspirations.add(def.id);
        completedAspirationName = def.name;
        unlockedRewardTrait = def.bonusTraitId;
      }
    } else {
      break;
    }
  }

  return {
    nextAspiration: {
      ...aspiration,
      stageByAspiration: {
        ...aspiration.stageByAspiration,
        [aspiration.activeId]: stageIndex,
      },
      completedObjectiveIds: Array.from(completedIds),
      completedAspirationIds: Array.from(completedAspirations),
    },
    spAwarded,
    newlyCompletedObjectives,
    advancedStage,
    completedAspirationName,
    unlockedRewardTrait,
  };
}

let wantSeq = 1;

export function generateWants(
  snapshot: Pick<ProgressionSnapshot, 'emotion' | 'traits' | 'placedObjects'>,
  existingWants: WantInstance[],
  seed = 1,
  excludeTemplateIds?: string[],
): WantInstance[] {
  const kept = existingWants.slice(0, 3);
  if (kept.length >= 3) return kept;

  const hasEasel = snapshot.placedObjects.some((o) => !o.houseId && o.catalogId === 'studio_easel');
  const hasDesk = snapshot.placedObjects.some((o) => !o.houseId && o.catalogId === 'writer_desk');

  const usedTemplates = new Set(kept.map((w) => w.templateId));
  if (excludeTemplateIds) {
    for (const id of excludeTemplateIds) usedTemplates.add(id);
  }

  // Filter templates relevant to Maya's current state
  const eligible = WANT_TEMPLATES.filter((t) => {
    if (usedTemplates.has(t.templateId)) return false;
    if (t.requiredEmotion && t.requiredEmotion !== snapshot.emotion) return false;
    if (t.requiredTraits && !t.requiredTraits.some((tr) => snapshot.traits.includes(tr))) {
      return false;
    }
    if (t.matchKind === 'buy_catalog' && t.matchTarget === 'studio_easel' && hasEasel) return false;
    if (t.matchKind === 'buy_catalog' && t.matchTarget === 'writer_desk' && hasDesk) return false;
    if (t.matchKind === 'craft' && t.matchTarget === 'painting' && !hasEasel) return false;
    if (t.matchKind === 'craft' && t.matchTarget === 'book' && !hasDesk) return false;
    if (t.matchTarget === 'practice_coding' && !hasDesk) return false;
    return true;
  });

  // Prioritize emotion/trait matches first, then deterministic rotation
  const scored = eligible.map((t, idx) => {
    let weight = ((seed + idx * 7) % 11);
    if (t.emotionTag === snapshot.emotion) weight += 18;
    if (t.requiredTraits?.some((tr) => snapshot.traits.includes(tr))) weight += 14;
    if (t.requiredEmotion === snapshot.emotion) weight += 24;
    return { t, weight };
  });
  scored.sort((a, b) => b.weight - a.weight);

  const result = [...kept];
  for (const { t } of scored) {
    if (result.length >= 3) break;
    wantSeq += 1;
    result.push({
      id: `want_${t.templateId}_${wantSeq}`,
      templateId: t.templateId,
      label: t.label,
      hint: t.hint,
      icon: t.icon,
      spReward: t.spReward,
      emotionTag: t.emotionTag,
      pinned: false,
      matchKind: t.matchKind,
      matchTarget: t.matchTarget,
      matchMinLevel: t.matchMinLevel,
    });
  }

  return result;
}

export type WantEvent =
  | { kind: 'interaction'; interactionId: string }
  | { kind: 'craft'; craftType: 'painting' | 'book' | 'app' }
  | { kind: 'social_any' }
  | { kind: 'buy_catalog'; catalogId: string }
  | { kind: 'clean_or_repair' }
  | { kind: 'skill_level'; skillId: string; level: number };

export function checkCompletedWants(
  wants: WantInstance[],
  event: WantEvent,
): {
  completedWants: WantInstance[];
  remainingWants: WantInstance[];
  spAwarded: number;
} {
  const completedWants: WantInstance[] = [];
  const remainingWants: WantInstance[] = [];
  let spAwarded = 0;

  for (const want of wants) {
    let matched = false;
    if (want.matchKind === 'interaction' && event.kind === 'interaction') {
      matched = want.matchTarget === event.interactionId;
      // Also let yoga satisfy stretch want
      if (
        !matched &&
        want.matchTarget === 'power_stretch' &&
        (event.interactionId === 'energizing_yoga' || event.interactionId === 'mindful_stretch')
      ) {
        matched = true;
      }
      if (
        !matched &&
        want.matchTarget === 'journal_sketch' &&
        event.interactionId === 'practice_writing'
      ) {
        matched = true;
      }
    } else if (want.matchKind === 'craft' && event.kind === 'craft') {
      matched = want.matchTarget === event.craftType;
    } else if (want.matchKind === 'social_any' && event.kind === 'social_any') {
      matched = true;
    } else if (want.matchKind === 'buy_catalog' && event.kind === 'buy_catalog') {
      matched = want.matchTarget === event.catalogId;
    } else if (want.matchKind === 'clean_or_repair' && event.kind === 'clean_or_repair') {
      matched = true;
    } else if (want.matchKind === 'skill_level' && event.kind === 'skill_level') {
      matched =
        want.matchTarget === event.skillId &&
        event.level >= (want.matchMinLevel ?? 1);
    }

    if (matched) {
      completedWants.push(want);
      spAwarded += want.spReward;
    } else {
      remainingWants.push(want);
    }
  }

  return { completedWants, remainingWants, spAwarded };
}
