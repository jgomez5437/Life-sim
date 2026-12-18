import { useMemo, useState } from 'react';
import {
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  Heart,
  Pin,
  PinOff,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Star,
  Trophy,
  User,
} from 'lucide-react';
import { MAX_SKILL_LEVEL, SKILL_ORDER, SKILLS_META } from '../data/skillsData';
import {
  ASPIRATIONS_BY_ID,
  ASPIRATIONS_DATA,
  REWARD_STORE_ITEMS,
  REWARD_TRAIT_META,
  TRAITS_DATA,
} from '../data/traitsAndAspirations';
import { getObjectiveCurrentValue } from '../engine/aspirations';
import { evaluateEmotionState, formatEmotionDisplay } from '../engine/emotions';
import { getEnvironmentMessPenalty } from '../engine/household';
import { getSkillMaxLevel, getSkillProgressPct } from '../engine/skills';
import { EMOTION_META, NEED_KEYS, NEED_LABELS } from '../engine/simulation';
import { useGameStore } from '../store/gameStore';
import { ActionIcon } from './ActionIcon';

type DrawerTab = 'needs' | 'skills' | 'aspiration' | 'simology';

function getNeedColor(value: number): string {
  if (value >= 60) return '#22b871';
  if (value >= 30) return '#f2a124';
  return '#e65545';
}

export function NeedsPanel() {
  const mode = useGameStore((s) => s.mode);
  const sim = useGameStore((s) => s.sim);
  const clockTotal = useGameStore((s) => s.clock.totalMinutes);
  const placedObjects = useGameStore((s) => s.placedObjects);
  const messes = useGameStore((s) => s.messes);
  const bills = useGameStore((s) => s.bills);
  const contacts = useGameStore((s) => s.contacts);
  const unlockedHouseIds = useGameStore((s) => s.unlockedHouseIds);
  const career = useGameStore((s) => s.career);

  const enqueueBestForNeed = useGameStore((s) => s.enqueueBestForNeed);
  const setActiveAspiration = useGameStore((s) => s.setActiveAspiration);
  const togglePinWant = useGameStore((s) => s.togglePinWant);
  const dismissWant = useGameStore((s) => s.dismissWant);
  const buyRewardItem = useGameStore((s) => s.buyRewardItem);

  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<DrawerTab>('needs');
  const [aspSubView, setAspSubView] = useState<'goals' | 'store'>('goals');

  const snapshot = useMemo(
    () => ({
      skills: sim.skills,
      traits: sim.traits,
      rewardTraits: sim.rewardTraits,
      emotion: sim.emotion,
      placedObjects,
      contacts,
      unlockedHouseIds,
      career,
      lifetimeStats: sim.lifetimeStats,
    }),
    [
      sim.skills,
      sim.traits,
      sim.rewardTraits,
      sim.emotion,
      placedObjects,
      contacts,
      unlockedHouseIds,
      career,
      sim.lifetimeStats,
    ],
  );

  const emotionBreakdown = useMemo(() => {
    const envPenalty = getEnvironmentMessPenalty(placedObjects, messes, {
      x: sim.tileX,
      z: sim.tileZ,
    });
    return evaluateEmotionState(
      sim.needs,
      sim.moodlets,
      clockTotal,
      envPenalty,
      bills,
      sim.traits,
    );
  }, [placedObjects, messes, sim.tileX, sim.tileZ, sim.needs, sim.moodlets, clockTotal, bills, sim.traits]);

  if (mode !== 'live') return null;

  const { needs } = sim;
  const lowestValue = Math.min(...NEED_KEYS.map((k) => needs[k]));
  const activeAspirationDef = ASPIRATIONS_BY_ID[sim.aspiration.activeId] ?? ASPIRATIONS_DATA[0];
  const currentStageIdx = Math.min(
    activeAspirationDef.stages.length - 1,
    sim.aspiration.stageByAspiration[activeAspirationDef.id] ?? 0,
  );
  const currentStage = activeAspirationDef.stages[currentStageIdx];
  const isAspCompleted = sim.aspiration.completedAspirationIds.includes(activeAspirationDef.id);
  const emotionDisplay = formatEmotionDisplay(sim.emotion, sim.emotionIntensity, EMOTION_META);
  const emotionMeta = EMOTION_META[sim.emotion] ?? EMOTION_META.fine;

  return (
    <section className="needs-anchor hud-interactive" aria-label="Sim Needs and Simology">
      {expanded && (
        <div
          className={`needs-drawer glass-panel ${activeTab !== 'needs' ? 'needs-drawer--wide' : ''}`}
          id="needs-drawer"
        >
          <div className="drawer-tabs" role="tablist" aria-label="Simology Panels">
            <button
              id="tab-drawer-needs"
              type="button"
              role="tab"
              aria-selected={activeTab === 'needs'}
              className={`drawer-tab-btn ${activeTab === 'needs' ? 'active' : ''}`}
              onClick={() => setActiveTab('needs')}
              title="Needs"
            >
              <Heart size={12} />
              <span>Needs</span>
            </button>
            <button
              id="tab-drawer-skills"
              type="button"
              role="tab"
              aria-selected={activeTab === 'skills'}
              className={`drawer-tab-btn ${activeTab === 'skills' ? 'active' : ''}`}
              onClick={() => setActiveTab('skills')}
              title="Skills"
            >
              <Star size={12} />
              <span>Skills</span>
            </button>
            <button
              id="tab-drawer-aspiration"
              type="button"
              role="tab"
              aria-selected={activeTab === 'aspiration'}
              className={`drawer-tab-btn ${activeTab === 'aspiration' ? 'active' : ''}`}
              onClick={() => setActiveTab('aspiration')}
              title="Wants, Aspirations & Rewards Store"
            >
              <Trophy size={12} />
              <span>Goals</span>
            </button>
            <button
              id="tab-drawer-simology"
              type="button"
              role="tab"
              aria-selected={activeTab === 'simology'}
              className={`drawer-tab-btn ${activeTab === 'simology' ? 'active' : ''}`}
              onClick={() => setActiveTab('simology')}
              title="Traits, Royalties & Stats"
            >
              <User size={12} />
              <span>Simology</span>
            </button>
          </div>

          {activeTab === 'needs' && (
            <div className="drawer-tab-body">
              <div className="needs-drawer-header">
                <span className="needs-drawer-title">Needs</span>
                <span className="needs-drawer-hint">Tap bar to auto-solve</span>
              </div>

              {NEED_KEYS.map((key) => {
                const val = Math.round(needs[key]);
                const barColor = getNeedColor(val);
                return (
                  <button
                    key={key}
                    id={`btn-need-${key}`}
                    type="button"
                    className="need-row-btn"
                    onClick={() => enqueueBestForNeed(key)}
                    title={`Auto-restore ${NEED_LABELS[key]}`}
                  >
                    <span className="need-row-label">{NEED_LABELS[key]}</span>
                    <div className="need-bar-track">
                      <div
                        className="need-bar-fill"
                        style={{ width: `${val}%`, background: barColor }}
                      />
                    </div>
                    <span className="need-row-val">{val}</span>
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'skills' && (
            <div className="drawer-tab-body drawer-scroll">
              <div className="needs-drawer-header">
                <span className="needs-drawer-title">7 Life Skills</span>
                <span className="needs-drawer-hint">Lv 1–{MAX_SKILL_LEVEL} Mastery</span>
              </div>

              <div className="skill-list">
                {SKILL_ORDER.map((skillId) => {
                  const meta = SKILLS_META[skillId];
                  const maxLv = getSkillMaxLevel(skillId);
                  const prog = sim.skills[skillId] ?? { level: 0, xp: 0 };
                  const pct = getSkillProgressPct(sim.skills, skillId);
                  const idealMeta = EMOTION_META[meta.idealEmotion] ?? EMOTION_META.fine;
                  const nextUnlock =
                    prog.level < maxLv ? meta.unlocks.find((u) => u.level > prog.level) : undefined;

                  return (
                    <div key={skillId} className="skill-row-card">
                      <div className="skill-row-top">
                        <span
                          className="skill-icon-badge"
                          style={{ background: `${meta.accentColor}22`, color: meta.accentColor }}
                        >
                          <ActionIcon name={meta.icon} size={13} />
                        </span>
                        <div className="skill-title-wrap">
                          <span className="skill-name">{meta.label}</span>
                          <span
                            className="skill-ideal-tag"
                            style={{ background: idealMeta.bgTint, color: idealMeta.color }}
                          >
                            {idealMeta.label} boost
                          </span>
                        </div>
                        <span className="skill-level-pill">
                          Lv {prog.level}/{maxLv}
                        </span>
                      </div>
                      <div className="skill-bar-track">
                        <div
                          className="skill-bar-fill"
                          style={{ width: `${pct}%`, background: meta.accentColor }}
                        />
                      </div>
                      <div className="skill-unlock-hint">
                        {prog.level >= maxLv
                          ? 'Mastered!'
                          : nextUnlock
                            ? `Next (Lv ${nextUnlock.level}): ${nextUnlock.text}`
                            : 'Keep practicing to master!'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'aspiration' && (
            <div className="drawer-tab-body drawer-scroll">
              <div className="asp-top-bar">
                <div className="sp-balance-pill">
                  <Sparkles size={12} />
                  <span>★ {sim.satisfactionPoints.toLocaleString()} SP</span>
                </div>
                <div className="asp-subview-pills">
                  <button
                    type="button"
                    className={`asp-sub-btn ${aspSubView === 'goals' ? 'active' : ''}`}
                    onClick={() => setAspSubView('goals')}
                  >
                    Wants &amp; Goals
                  </button>
                  <button
                    id="btn-rewards-store-toggle"
                    type="button"
                    className={`asp-sub-btn ${aspSubView === 'store' ? 'active' : ''}`}
                    onClick={() => setAspSubView('store')}
                  >
                    <ShoppingBag size={11} />
                    <span>Rewards</span>
                  </button>
                </div>
              </div>

              {aspSubView === 'goals' ? (
                <>
                  {/* Dynamic Wants */}
                  <div className="drawer-section-label">Active Wants</div>
                  <div className="wants-list">
                    {sim.wants.map((w) => {
                      const wEmo = w.emotionTag ? EMOTION_META[w.emotionTag] : null;
                      return (
                        <div
                          key={w.id}
                          className={`want-card ${w.pinned ? 'pinned' : ''}`}
                          style={wEmo ? { borderLeftColor: wEmo.color } : undefined}
                        >
                          <div
                            className="want-icon"
                            style={
                              wEmo
                                ? { background: wEmo.bgTint, color: wEmo.color }
                                : undefined
                            }
                          >
                            <ActionIcon name={w.icon} size={13} />
                          </div>
                          <div className="want-copy">
                            <div className="want-head">
                              <span className="want-label">{w.label}</span>
                              <span className="want-sp">+{w.spReward} SP</span>
                            </div>
                            <span className="want-hint">{w.hint}</span>
                          </div>
                          <div className="want-actions">
                            <button
                              type="button"
                              className={`want-act-btn ${w.pinned ? 'pinned' : ''}`}
                              onClick={() => togglePinWant(w.id)}
                              title={w.pinned ? 'Unpin Want' : 'Pin Want'}
                              aria-label={w.pinned ? `Unpin ${w.label}` : `Pin ${w.label}`}
                            >
                              {w.pinned ? <PinOff size={11} /> : <Pin size={11} />}
                            </button>
                            <button
                              type="button"
                              className="want-act-btn"
                              onClick={() => dismissWant(w.id)}
                              title="Reroll Want"
                              aria-label={`Dismiss ${w.label}`}
                            >
                              <RefreshCw size={11} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* 5-Aspiration Switcher + Active Stage */}
                  <div className="drawer-section-label" style={{ marginTop: 4 }}>
                    Aspiration Path
                  </div>
                  <div className="asp-switcher">
                    {ASPIRATIONS_DATA.map((asp) => {
                      const active = asp.id === activeAspirationDef.id;
                      const done = sim.aspiration.completedAspirationIds.includes(asp.id);
                      return (
                        <button
                          key={asp.id}
                          id={`btn-asp-${asp.id}`}
                          type="button"
                          className={`asp-pill-btn ${active ? 'active' : ''}`}
                          style={active ? { borderColor: asp.accentColor, color: asp.accentColor } : undefined}
                          onClick={() => setActiveAspiration(asp.id)}
                          title={`${asp.name}: ${asp.tagline}`}
                        >
                          <ActionIcon name={asp.icon} size={11} />
                          {done && <Check size={10} />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="asp-card">
                    <div className="asp-card-head">
                      <span className="asp-name" style={{ color: activeAspirationDef.accentColor }}>
                        {activeAspirationDef.name}
                      </span>
                      <span className="asp-stage-tag">
                        {isAspCompleted ? 'Completed!' : currentStage.title}
                      </span>
                    </div>

                    <div className="asp-objectives">
                      {currentStage.objectives.map((obj) => {
                        const done = sim.aspiration.completedObjectiveIds.includes(obj.id);
                        const cur = done
                          ? obj.target
                          : Math.min(obj.target, getObjectiveCurrentValue(obj.metric, snapshot));
                        const pct = Math.max(0, Math.min(100, Math.round((cur / obj.target) * 100)));

                        return (
                          <div key={obj.id} className={`asp-obj-row ${done ? 'done' : ''}`}>
                            <div className="asp-obj-top">
                              <span className="asp-obj-label">
                                {done ? '✓ ' : ''}
                                {obj.label}
                              </span>
                              <span className="asp-obj-num">
                                {cur}/{obj.target} · +{obj.spReward} SP
                              </span>
                            </div>
                            <div className="asp-obj-track">
                              <div
                                className="asp-obj-fill"
                                style={{
                                  width: `${pct}%`,
                                  background: done ? '#22b871' : activeAspirationDef.accentColor,
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="asp-bonus-preview">
                      <Award size={12} color={activeAspirationDef.accentColor} />
                      <span>
                        <strong>{activeAspirationDef.bonusTraitLabel}:</strong>{' '}
                        {activeAspirationDef.bonusTraitSummary}
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <div id="rewards-store-panel" className="rewards-store-list">
                  {REWARD_STORE_ITEMS.map((item) => {
                    const owned =
                      item.kind === 'trait' &&
                      item.traitId !== undefined &&
                      sim.rewardTraits.includes(item.traitId);
                    const canAfford = sim.satisfactionPoints >= item.costSp;

                    return (
                      <div key={item.id} className={`reward-card ${owned ? 'owned' : ''}`}>
                        <div
                          className="reward-icon"
                          style={{ background: `${item.accentColor}22`, color: item.accentColor }}
                        >
                          <ActionIcon name={item.icon} size={13} />
                        </div>
                        <div className="reward-copy">
                          <div className="reward-title-row">
                            <span className="reward-name">{item.name}</span>
                            <span className="reward-kind-badge">
                              {item.kind === 'potion' ? 'Potion' : 'Trait'}
                            </span>
                          </div>
                          <p className="reward-desc">{item.description}</p>
                        </div>
                        <button
                          id={`btn-reward-${item.id}`}
                          type="button"
                          className={`reward-buy-btn ${owned ? 'owned' : ''}`}
                          disabled={owned || !canAfford}
                          onClick={() => buyRewardItem(item.id)}
                        >
                          {owned ? 'Owned' : `★ ${item.costSp}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'simology' && (
            <div className="drawer-tab-body drawer-scroll">
              <div className="simology-hero">
                <div>
                  <div className="simology-name">{sim.name}</div>
                  <div className="simology-sp-sub">
                    Satisfaction: ★ {sim.satisfactionPoints.toLocaleString()} SP
                  </div>
                </div>
                <span
                  className="emotion-badge"
                  style={{ background: emotionMeta.bgTint, color: emotionMeta.color }}
                >
                  {emotionDisplay}
                </span>
              </div>

              <div className="drawer-section-label">Personality Traits</div>
              <div className="simology-traits">
                {sim.traits.map((tId) => {
                  const tr = TRAITS_DATA[tId];
                  if (!tr) return null;
                  return (
                    <div key={tId} className="simology-trait-card">
                      <span
                        className="simology-trait-ico"
                        style={{ background: `${tr.accentColor}20`, color: tr.accentColor }}
                      >
                        <ActionIcon name={tr.icon} size={12} />
                      </span>
                      <div>
                        <div className="simology-trait-name">{tr.label}</div>
                        <div className="simology-trait-sum">{tr.summary}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {sim.rewardTraits.length > 0 && (
                <>
                  <div className="drawer-section-label">Reward Traits</div>
                  <div className="simology-reward-pills">
                    {sim.rewardTraits.map((rt) => {
                      const rm = REWARD_TRAIT_META[rt];
                      return (
                        <span
                          key={rt}
                          className="simology-reward-pill"
                          title={rm?.summary}
                        >
                          <Award size={11} />
                          <span>{rm?.label ?? rt}</span>
                        </span>
                      );
                    })}
                  </div>
                </>
              )}

              <div className="drawer-section-label">
                Published Works &amp; Royalties ({sim.royalties.length})
              </div>
              {sim.royalties.length === 0 ? (
                <div className="simology-empty-note">
                  Write books or ship Indie Apps on a Coastal Laptop Desk to collect 7-day
                  10:00 AM royalties.
                </div>
              ) : (
                <div className="royalty-list">
                  {sim.royalties.map((r) => (
                    <div key={r.id} className="royalty-row">
                      <div className="royalty-title">
                        {r.kind === 'book' ? '📖' : '💻'} {r.title}
                      </div>
                      <div className="royalty-meta">
                        +§{r.dailyPayout}/day · {r.daysRemaining}d left
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {Object.keys(emotionBreakdown.bucketScores).length > 0 && (
                <>
                  <div className="drawer-section-label">Mood Breakdown</div>
                  <div className="mood-score-pills">
                    {(Object.entries(emotionBreakdown.bucketScores) as Array<[keyof typeof EMOTION_META, number]>)
                      .sort((a, b) => b[1] - a[1])
                      .map(([emo, score]) => {
                        const meta = EMOTION_META[emo];
                        return (
                          <span
                            key={emo}
                            className="mood-score-pill"
                            style={{ background: meta.bgTint, color: meta.color }}
                          >
                            {meta.label}: +{score}
                          </span>
                        );
                      })}
                  </div>
                </>
              )}

              <div className="drawer-section-label">Lifetime Milestones</div>
              <div className="stats-grid-compact">
                <div className="stat-mini-box">
                  <span className="stat-mini-val">{sim.lifetimeStats.mealsCooked}</span>
                  <span className="stat-mini-lbl">Meals</span>
                </div>
                <div className="stat-mini-box">
                  <span className="stat-mini-val">{sim.lifetimeStats.paintingsFinished}</span>
                  <span className="stat-mini-lbl">Canvases</span>
                </div>
                <div className="stat-mini-box">
                  <span className="stat-mini-val">
                    {sim.lifetimeStats.booksPublished + sim.lifetimeStats.appsPublished}
                  </span>
                  <span className="stat-mini-lbl">Works</span>
                </div>
                <div className="stat-mini-box">
                  <span className="stat-mini-val">§{sim.lifetimeStats.royaltiesEarned}</span>
                  <span className="stat-mini-lbl">Royalties</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <button
        id="btn-needs-toggle"
        type="button"
        className="needs-collapsed-btn glass-pill"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        aria-controls="needs-drawer"
      >
        <div className="needs-mini-bars" aria-hidden="true">
          {NEED_KEYS.map((key) => (
            <div key={key} className="need-mini-track">
              <div
                className="need-mini-fill"
                style={{
                  height: `${Math.max(10, Math.round(needs[key]))}%`,
                  background: getNeedColor(needs[key]),
                }}
              />
            </div>
          ))}
        </div>
        <div className="needs-collapsed-label">
          <span className="needs-title-sm">Needs</span>
          <span className="needs-sub-sm">
            {lowestValue < 28 ? 'Low Alert!' : expanded ? 'Collapse' : 'Simology'}
          </span>
        </div>
        {expanded ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
      </button>
    </section>
  );
}
