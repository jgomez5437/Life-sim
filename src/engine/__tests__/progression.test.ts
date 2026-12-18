import { beforeEach, describe, expect, it } from 'vitest';
import { CATALOG_BY_ID } from '../../data/catalog';
import { createInitialBillsState, createInitialHandiness } from '../../data/householdData';
import { MAX_SKILL_LEVEL, SKILL_ORDER } from '../../data/skillsData';
import { createInitialClock, createInitialSim, STARTER_OBJECTS } from '../../data/starterLot';
import { useGameStore } from '../../store/gameStore';
import {
  createInitialAspirationState,
  createInitialLifetimeStats,
  getObjectiveCurrentValue,
} from '../aspirations';
import { evaluateEmotionState, formatEmotionDisplay, pruneMoodlets, upsertMoodlet } from '../emotions';
import { EMOTION_META } from '../simulation';
import {
  awardSkillXp,
  collectDailyRoyalties,
  createInitialSkills,
  createPaintingArt,
  createRoyaltyWork,
  getCombinedSkillMultiplier,
  getSkillMaxLevel,
  getSkillProgressPct,
} from '../skills';

describe('Milestone 5: Emotions 2.0, 7 Skills, Royalties, Aspirations, Rewards & Migration', () => {
  beforeEach(() => {
    useGameStore.getState().resetStarterLot();
  });

  it('stacks moodlets, applies Sims 4 Happy-boosting rule, prunes expired moodlets, and enforces critical survival overrides', () => {
    const bills = createInitialBillsState();
    const balancedNeeds = {
      hunger: 75,
      energy: 82,
      bladder: 78,
      hygiene: 84,
      fun: 72,
      social: 68,
    };

    // Inspired (+2) + Happy (+2) -> stacks to 4 -> Very Inspired!
    let moodlets = upsertMoodlet([], 'creative_flow', 500);
    moodlets = upsertMoodlet(moodlets, 'delicious_meal', 500);
    const eval1 = evaluateEmotionState(balancedNeeds, moodlets, 505, 0, bills, ['Creative']);
    expect(eval1.emotion).toBe('inspired');
    expect(eval1.intensity).toBe('very');
    expect(eval1.dominantScore).toBe(4);
    expect(formatEmotionDisplay(eval1.emotion, eval1.intensity, EMOTION_META)).toBe('Very Inspired');

    // Prune moodlets past expiry (delicious_meal expires after 180m, creative_flow after 200m)
    const afterExpiry = pruneMoodlets(moodlets, 710);
    expect(afterExpiry).toHaveLength(0);
    const evalAfter = evaluateEmotionState(balancedNeeds, moodlets, 710, 0, bills);
    expect(evalAfter.emotion).toBe('happy');
    expect(evalAfter.intensity).toBe('normal');

    // Critical energy (< 20) overrides even strong positive moodlets
    const exhaustedEval = evaluateEmotionState(
      { ...balancedNeeds, energy: 12 },
      moodlets,
      505,
      0,
      bills,
    );
    expect(exhaustedEval.emotion).toBe('exhausted');

    // Critical hunger (< 22) produces uncomfortable despite happy/inspired moodlets
    const starvingEval = evaluateEmotionState(
      { ...balancedNeeds, hunger: 14 },
      moodlets,
      505,
      0,
      bills,
    );
    expect(starvingEval.emotion).toBe('uncomfortable');
  });

  it('supports all 7 skills, emotion/trait/reward multipliers, level cap, and bidirectional Handiness sync', () => {
    expect(SKILL_ORDER).toHaveLength(7);
    const initial = createInitialSkills(1, 0);
    expect(initial.handiness.level).toBe(1);
    expect(initial.painting.level).toBe(0);

    // Very Inspired (1.4) * Creative (1.25) * Morning Sim at 9 AM (1.3) * Savant (1.25)
    const mult = getCombinedSkillMultiplier(
      'painting',
      'inspired',
      'very',
      ['Creative'],
      ['morning_sim', 'savant'],
      9,
    );
    expect(mult).toBeCloseTo(1.4 * 1.25 * 1.3 * 1.25, 2);

    // Caps cleanly at MAX_SKILL_LEVEL (10)
    const maxed = awardSkillXp(initial, 'cooking', 10000, 1);
    expect(maxed.newLevel).toBe(MAX_SKILL_LEVEL);
    expect(maxed.nextSkills.cooking.xp).toBe(0);

    // PR #4 repair/clean bidirectionally updates sim.skills.handiness
    const stove = useGameStore.getState().placedObjects.find((o) => o.catalogId === 'chefs_stove')!;
    useGameStore.setState((s) => ({
      placedObjects: s.placedObjects.map((o) =>
        o.instanceId === stove.instanceId ? { ...o, isBroken: true, durability: 0 } : o,
      ),
    }));
    expect(useGameStore.getState().enqueueRepairObject(stove.instanceId)).toBe(true);
    useGameStore.getState().beginPerformingActiveAction();
    useGameStore.getState().tickSimMinutes(40);

    const afterRepair = useGameStore.getState();
    expect(afterRepair.sim.skills.handiness.level).toBe(afterRepair.handiness.level);
    expect(afterRepair.sim.skills.handiness.xp).toBe(afterRepair.handiness.xp);
    expect(afterRepair.sim.skills.handiness.xp).toBeGreaterThan(0);
  });

  it('crafts 3D canvasArt on Artist Easel, sells paintings for Simoleons, and awards Expressionistic bonus', () => {
    const store = useGameStore.getState();
    store.startBuildItem('studio_easel');
    store.updateBuildGhost(5, 8);
    expect(store.confirmBuildPlacement()).toBe(true);

    const easel = useGameStore
      .getState()
      .placedObjects.find((o) => o.catalogId === 'studio_easel')!;
    expect(easel).toBeDefined();

    // Paint classic canvas
    expect(useGameStore.getState().enqueueObjectInteraction(easel.instanceId, 'paint_classic')).toBe(true);
    useGameStore.getState().beginPerformingActiveAction();
    useGameStore.getState().tickSimMinutes(35);

    let afterPaint = useGameStore.getState();
    const paintedEasel = afterPaint.placedObjects.find((o) => o.instanceId === easel.instanceId)!;
    expect(paintedEasel.canvasArt).toBeTruthy();
    const artValue = paintedEasel.canvasArt!.value;
    expect(artValue).toBeGreaterThan(0);
    expect(afterPaint.sim.lifetimeStats.paintingsFinished).toBe(1);
    expect(afterPaint.sim.skills.painting.xp + afterPaint.sim.skills.painting.level * 40).toBeGreaterThan(0);

    // Sell canvas from Easel
    const fundsBeforeSell = afterPaint.funds;
    expect(afterPaint.sellEaselPainting(easel.instanceId)).toBe(true);

    afterPaint = useGameStore.getState();
    expect(afterPaint.funds).toBe(fundsBeforeSell + artValue);
    expect(
      afterPaint.placedObjects.find((o) => o.instanceId === easel.instanceId)?.canvasArt ?? null,
    ).toBeNull();
    expect(afterPaint.sim.lifetimeStats.paintingEarnings).toBe(artValue);

    // Expressionistic +40% value bonus check
    const baseArt = createPaintingArt({
      style: 'impressionism',
      skillLevel: 6,
      emotion: 'inspired',
      intensity: 'very',
      traits: ['Creative'],
      rewardTraits: [],
      seed: 12,
    });
    const expArt = createPaintingArt({
      style: 'impressionism',
      skillLevel: 6,
      emotion: 'inspired',
      intensity: 'very',
      traits: ['Creative'],
      rewardTraits: ['expressionistic'],
      seed: 12,
    });
    expect(expArt.value).toBeGreaterThan(baseArt.value);
  });

  it('pays daily 10:00 AM book and indie app royalties for 7 days and applies Poetic/Entrepreneurial multipliers', () => {
    const book = createRoyaltyWork({
      id: 'roy_b1',
      kind: 'book',
      style: 'novel',
      skillLevel: 4,
      emotion: 'inspired',
      intensity: 'normal',
      traits: ['Creative'],
      rewardTraits: [],
      currentDay: 1,
      seed: 7,
    });
    const app = createRoyaltyWork({
      id: 'roy_a1',
      kind: 'app',
      skillLevel: 5,
      emotion: 'focused',
      intensity: 'normal',
      traits: ['Genius'],
      rewardTraits: [],
      currentDay: 1,
      seed: 3,
    });

    // Pure Poetic (1.5x books) + Entrepreneurial (1.25x all) multiplier check
    const baseDay = collectDailyRoyalties([book, app], []);
    const boostedDay = collectDailyRoyalties([book, app], ['poetic', 'entrepreneurial']);
    expect(baseDay.totalPaid).toBe(book.dailyPayout + app.dailyPayout);
    expect(boostedDay.totalPaid).toBe(
      Math.round(book.dailyPayout * 1.5 * 1.25) + Math.round(app.dailyPayout * 1.25),
    );

    // Wire royalty into live gameStore and verify 10 AM gate + 7-day expiry
    useGameStore.setState((s) => ({
      sim: {
        ...s.sim,
        royalties: [book],
        lastRoyaltyDay: 1,
      },
    }));
    const startFunds = useGameStore.getState().funds;

    // Advance to Day 2 9:00 AM -> no payout yet (before 10 AM)
    useGameStore.getState().tickSimMinutes(24 * 60);
    expect(useGameStore.getState().clock.day).toBe(2);
    expect(useGameStore.getState().clock.hour).toBe(9);
    expect(useGameStore.getState().sim.royalties[0].daysRemaining).toBe(7);

    // Advance 65 minutes -> Day 2 10:05 AM -> first daily payout!
    useGameStore.getState().tickSimMinutes(65);
    let state = useGameStore.getState();
    expect(state.funds).toBe(startFunds + book.dailyPayout);
    expect(state.sim.royalties[0].daysRemaining).toBe(6);
    expect(state.sim.lifetimeStats.royaltiesEarned).toBe(book.dailyPayout);

    // Advance 6 more days -> collects remaining 6 payouts and expires completely
    useGameStore.getState().tickSimMinutes(6 * 24 * 60);
    state = useGameStore.getState();
    expect(state.funds).toBe(startFunds + book.dailyPayout * 7);
    expect(state.sim.royalties).toHaveLength(0);
  });

  it('tracks Wants Pin/Dismiss, 5 Aspirations stage preservation on switch, Fresh Chef perk & Moodlet Solver', () => {
    const state0 = useGameStore.getState();
    expect(state0.sim.wants.length).toBe(3);

    const firstWant = state0.sim.wants[0];
    const secondWant = state0.sim.wants[1];
    state0.togglePinWant(firstWant.id);
    expect(useGameStore.getState().sim.wants[0].pinned).toBe(true);

    // Dismissing second Want swaps only that slot and keeps pinned first Want
    useGameStore.getState().dismissWant(secondWant.id);
    const wantsAfterDismiss = useGameStore.getState().sim.wants;
    expect(wantsAfterDismiss.some((w) => w.id === firstWant.id && w.pinned)).toBe(true);
    expect(wantsAfterDismiss.some((w) => w.id === secondWant.id)).toBe(false);

    // Switch aspiration to painter_extraordinaire & advance stage via state stats + easel ownership
    useGameStore.getState().setActiveAspiration('painter_extraordinaire');
    useGameStore.getState().startBuildItem('studio_easel');
    useGameStore.getState().updateBuildGhost(5, 8);
    useGameStore.getState().confirmBuildPlacement();

    const easel = useGameStore
      .getState()
      .placedObjects.find((o) => o.catalogId === 'studio_easel')!;
    useGameStore.getState().enqueueObjectInteraction(easel.instanceId, 'paint_classic');
    useGameStore.getState().beginPerformingActiveAction();
    useGameStore.getState().tickSimMinutes(35);

    let afterStage1 = useGameStore.getState();
    expect(afterStage1.sim.aspiration.stageByAspiration.painter_extraordinaire).toBe(1);
    expect(afterStage1.sim.satisfactionPoints).toBeGreaterThanOrEqual(175);

    // Switching to another aspiration and back preserves stage progress!
    afterStage1.setActiveAspiration('friend_of_sunnyside');
    useGameStore.getState().setActiveAspiration('painter_extraordinaire');
    expect(useGameStore.getState().sim.aspiration.stageByAspiration.painter_extraordinaire).toBe(1);

    // Rewards Store: Moodlet Solver refills all needs to 100 and deducts 250 SP
    useGameStore.setState((s) => ({
      sim: {
        ...s.sim,
        satisfactionPoints: 600,
        needs: { hunger: 35, energy: 40, bladder: 30, hygiene: 45, fun: 40, social: 50 },
      },
    }));
    expect(useGameStore.getState().buyRewardItem('moodlet_solver')).toBe(true);
    const afterSolver = useGameStore.getState();
    expect(afterSolver.sim.needs).toEqual({
      hunger: 100,
      energy: 100,
      bladder: 100,
      hygiene: 100,
      fun: 100,
      social: 100,
    });
    expect(afterSolver.sim.satisfactionPoints).toBe(350);

    // Fresh Chef skips dirty dish/trash spawns completely and grants gourmet_masterpiece
    useGameStore.setState((s) => ({
      sim: {
        ...s.sim,
        rewardTraits: ['fresh_chef'],
      },
    }));
    const stove = useGameStore.getState().placedObjects.find((o) => o.catalogId === 'chefs_stove')!;
    for (let i = 0; i < 4; i++) {
      expect(useGameStore.getState().enqueueObjectInteraction(stove.instanceId, 'cook_pasta')).toBe(true);
      useGameStore.getState().beginPerformingActiveAction();
      useGameStore.getState().tickSimMinutes(25);
    }
    const afterFreshChef = useGameStore.getState();
    expect(afterFreshChef.messes).toHaveLength(0);
    expect(afterFreshChef.sim.moodlets.some((m) => m.defId === 'gourmet_masterpiece')).toBe(true);
  });

  it('safely rehydrates and backfills legacy pre-Milestone-5 saved state', () => {
    const baseSim = createInitialSim();
    const legacyState: Record<string, unknown> = {
      wallMode: 'cutaway',
      graphicsQuality: 'high',
      freeWill: true,
      clock: createInitialClock(),
      funds: 1200,
      phoneCaseId: 'coastal_mint',
      contacts: [],
      socialFeed: [],
      unlockedHouseIds: [],
      career: null,
      bills: createInitialBillsState(),
      handiness: { ...createInitialHandiness(), level: 3, xp: 45 },
      messes: [],
      placedObjects: STARTER_OBJECTS.map((o) => ({ ...o })),
      sim: {
        id: baseSim.id,
        name: baseSim.name,
        traits: ['Bookworm', 'Loner', 'Creative'], // Legacy pre-M5 trait strings
        appearance: { ...baseSim.appearance },
        tileX: baseSim.tileX,
        tileZ: baseSim.tileZ,
        facingAngle: baseSim.facingAngle,
        needs: { ...baseSim.needs },
        emotion: 'happy',
        emotionBoost: null,
        pose: 'idle',
        activeObjectId: null,
        activeProp: null,
        awayAtWork: false,
        speechBubble: null,
        // Note: purposefully omitting emotionIntensity, moodlets, skills, rewardTraits, satisfactionPoints, aspiration, wants, royalties, lastRoyaltyDay, lifetimeStats
      },
    };

    const rehydrate = useGameStore.persist.getOptions().onRehydrateStorage?.(useGameStore.getState());
    rehydrate?.(legacyState as unknown as ReturnType<typeof useGameStore.getState>, undefined);

    const migrated = legacyState as unknown as ReturnType<typeof useGameStore.getState>;
    expect(migrated.soundEnabled).toBe(true);
    expect(migrated.sim.emotionIntensity).toBe('normal');
    expect(Array.isArray(migrated.sim.moodlets)).toBe(true);
    expect(migrated.sim.traits).toHaveLength(3);
    expect(migrated.sim.traits).toContain('Creative');
    expect(migrated.sim.skills.handiness).toEqual({ level: 3, xp: 45 });
    expect(migrated.sim.skills.painting).toEqual({ level: 0, xp: 0 });
    expect(migrated.sim.aspiration).toEqual(createInitialAspirationState('master_chef'));
    expect(migrated.sim.wants.length).toBe(3);
    expect(migrated.sim.royalties).toEqual([]);
    expect(migrated.sim.lifetimeStats).toEqual(createInitialLifetimeStats());
  });

  it('caps Handiness at Lv 5, computes 100% progress at cap, and applies trait skill multipliers to repair XP', () => {
    expect(getSkillMaxLevel('handiness')).toBe(5);
    expect(getSkillMaxLevel('painting')).toBe(10);
    expect(
      getSkillProgressPct(
        { ...createInitialSkills(), handiness: { level: 5, xp: 0 } },
        'handiness',
      ),
    ).toBe(100);

    const boostedMult = getCombinedSkillMultiplier(
      'handiness',
      'happy',
      'normal',
      ['Genius', 'Neat'],
      [],
      12,
    );
    const neutralMult = getCombinedSkillMultiplier(
      'handiness',
      'happy',
      'normal',
      ['Foodie', 'Cheerful'],
      [],
      12,
    );
    expect(boostedMult).toBeGreaterThan(neutralMult);

    // Compare store repair XP gain with neutral vs Genius/Neat traits
    useGameStore.getState().updateSimIdentity({ traits: ['Foodie', 'Cheerful', 'Romantic'] });
    const neutralStove = useGameStore
      .getState()
      .placedObjects.find((o) => o.catalogId === 'chefs_stove')!;
    useGameStore.setState((s) => ({
      placedObjects: s.placedObjects.map((o) =>
        o.instanceId === neutralStove.instanceId ? { ...o, isBroken: true, durability: 0 } : o,
      ),
    }));
    expect(useGameStore.getState().enqueueRepairObject(neutralStove.instanceId)).toBe(true);
    useGameStore.getState().beginPerformingActiveAction();
    useGameStore.getState().tickSimMinutes(40);
    const neutralAfter = useGameStore.getState().handiness;
    const neutralTotalXp = neutralAfter.level * 100 + neutralAfter.xp;

    useGameStore.getState().resetStarterLot();
    useGameStore.getState().updateSimIdentity({ traits: ['Genius', 'Neat', 'Creative'] });
    const boostedStove = useGameStore
      .getState()
      .placedObjects.find((o) => o.catalogId === 'chefs_stove')!;
    useGameStore.setState((s) => ({
      placedObjects: s.placedObjects.map((o) =>
        o.instanceId === boostedStove.instanceId ? { ...o, isBroken: true, durability: 0 } : o,
      ),
    }));
    expect(useGameStore.getState().enqueueRepairObject(boostedStove.instanceId)).toBe(true);
    useGameStore.getState().beginPerformingActiveAction();
    useGameStore.getState().tickSimMinutes(40);
    const boostedAfter = useGameStore.getState().handiness;
    const boostedTotalXp = boostedAfter.level * 100 + boostedAfter.xp;

    expect(boostedTotalXp).toBeGreaterThan(neutralTotalXp);
  });

  it('dismisses a want while paused and deals a different templateId immediately', () => {
    useGameStore.getState().setSpeed(0);
    const initialWants = useGameStore.getState().sim.wants;
    expect(initialWants.length).toBeGreaterThan(0);

    const dismissed = initialWants[0];
    useGameStore.getState().dismissWant(dismissed.id);

    const nextWants = useGameStore.getState().sim.wants;
    expect(nextWants.some((w) => w.id === dismissed.id)).toBe(false);
    const dealt = nextWants.find((w) => !initialWants.some((prev) => prev.id === w.id));
    expect(dealt).toBeDefined();
    expect(dealt!.templateId).not.toBe(dismissed.templateId);
  });

  it('persists visitedHouseIds for Neighbor house aspiration progress past midnight rollover', () => {
    expect(useGameStore.getState().enqueueKnockOnHouse('sagewood_cottage')).toBe(true);
    useGameStore.getState().beginPerformingActiveAction();
    useGameStore.getState().tickSimMinutes(30);

    const afterKnock = useGameStore.getState();
    expect(afterKnock.unlockedHouseIds).toContain('sagewood_cottage');
    expect(afterKnock.sim.lifetimeStats.visitedHouseIds).toContain('sagewood_cottage');

    // Return Maya home and advance past midnight (Day 1 -> Day 2)
    useGameStore.setState((s) => ({
      sim: { ...s.sim, tileX: 6, tileZ: 9 },
    }));
    useGameStore.getState().tickSimMinutes(18 * 60);

    const afterMidnight = useGameStore.getState();
    expect(afterMidnight.clock.day).toBeGreaterThan(afterKnock.clock.day);
    expect(afterMidnight.unlockedHouseIds).toEqual([]);
    expect(afterMidnight.sim.lifetimeStats.visitedHouseIds).toContain('sagewood_cottage');

    const housesCount = getObjectiveCurrentValue('houses_unlocked', {
      skills: afterMidnight.sim.skills,
      traits: afterMidnight.sim.traits,
      rewardTraits: afterMidnight.sim.rewardTraits,
      emotion: afterMidnight.sim.emotion,
      placedObjects: afterMidnight.placedObjects,
      contacts: afterMidnight.contacts,
      unlockedHouseIds: afterMidnight.unlockedHouseIds,
      career: afterMidnight.career,
      lifetimeStats: afterMidnight.sim.lifetimeStats,
    });
    expect(housesCount).toBe(1);
  });

  it('sellSelectedObject on an Easel with canvasArt refunds base + canvasArt value and credits paintingEarnings', () => {
    const store = useGameStore.getState();
    store.startBuildItem('studio_easel');
    store.updateBuildGhost(5, 8);
    expect(store.confirmBuildPlacement()).toBe(true);

    const easel = useGameStore
      .getState()
      .placedObjects.find((o) => o.catalogId === 'studio_easel')!;
    expect(easel).toBeDefined();

    expect(useGameStore.getState().enqueueObjectInteraction(easel.instanceId, 'paint_classic')).toBe(
      true,
    );
    useGameStore.getState().beginPerformingActiveAction();
    useGameStore.getState().tickSimMinutes(35);

    const beforeSell = useGameStore.getState();
    const paintedEasel = beforeSell.placedObjects.find((o) => o.instanceId === easel.instanceId)!;
    expect(paintedEasel.canvasArt).toBeTruthy();

    const canvasValue = paintedEasel.canvasArt!.value;
    const expectedRefund = Math.round(CATALOG_BY_ID.studio_easel.price * 0.8) + canvasValue;
    const fundsBefore = beforeSell.funds;
    const earningsBefore = beforeSell.sim.lifetimeStats.paintingEarnings;

    beforeSell.startMoveObject(paintedEasel.instanceId);
    expect(useGameStore.getState().sellSelectedObject()).toBe(true);

    const afterSell = useGameStore.getState();
    expect(afterSell.placedObjects.some((o) => o.instanceId === paintedEasel.instanceId)).toBe(false);
    expect(afterSell.funds).toBe(fundsBefore + expectedRefund);
    expect(afterSell.sim.lifetimeStats.paintingEarnings).toBe(earningsBefore + canvasValue);
  });
});
