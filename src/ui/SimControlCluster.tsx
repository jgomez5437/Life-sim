import { useEffect, useState } from 'react';
import { Briefcase, FastForward, Pause, Play, Smartphone, X } from 'lucide-react';
import { PHONE_CASES_BY_ID } from '../data/phoneData';
import { getDayShortName } from '../engine/careers';
import { formatEmotionDisplay } from '../engine/emotions';
import { EMOTION_META, formatSimTime } from '../engine/simulation';
import { useGameStore } from '../store/gameStore';
import type { SimSpeed } from '../types/game';
import { ActionIcon } from './ActionIcon';

const SPEEDS: Array<{ value: SimSpeed; label: string }> = [
  { value: 0, label: 'Pause' },
  { value: 1, label: '1x' },
  { value: 3, label: '3x' },
  { value: 8, label: '8x' },
];

function formatMoodletRemaining(expiresAt: number | null, totalMinutes: number): string {
  if (expiresAt === null) return 'Active';
  const rem = Math.max(1, Math.ceil(expiresAt - totalMinutes));
  if (rem >= 60) {
    const hrs = Math.floor(rem / 60);
    const mins = rem % 60;
    return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
  }
  return `${rem}m`;
}

export function SimControlCluster() {
  const mode = useGameStore((s) => s.mode);
  const sim = useGameStore((s) => s.sim);
  const funds = useGameStore((s) => s.funds);
  const clock = useGameStore((s) => s.clock);
  const speed = useGameStore((s) => s.speed);
  const phoneOpen = useGameStore((s) => s.phoneOpen);
  const phoneCaseId = useGameStore((s) => s.phoneCaseId);
  const phoneHasBadge = useGameStore((s) => s.phoneHasBadge);
  const shiftPrompt = useGameStore((s) => s.shiftPrompt);
  const billsDue = useGameStore((s) => s.bills.amountDue);

  const setSpeed = useGameStore((s) => s.setSpeed);
  const focusCameraOnSim = useGameStore((s) => s.focusCameraOnSim);
  const togglePhone = useGameStore((s) => s.togglePhone);
  const [moodletsOpen, setMoodletsOpen] = useState(false);

  useEffect(() => {
    if (mode !== 'live' || phoneOpen) {
      setMoodletsOpen(false);
    }
  }, [mode, phoneOpen]);

  useEffect(() => {
    if (!moodletsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoodletsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [moodletsOpen]);

  if (mode !== 'live') return null;

  const emotion = EMOTION_META[sim.emotion] ?? EMOTION_META.fine;
  const emotionDisplay = formatEmotionDisplay(sim.emotion, sim.emotionIntensity, EMOTION_META);
  const phoneCase = PHONE_CASES_BY_ID[phoneCaseId] ?? PHONE_CASES_BY_ID.coastal_mint;
  const showBadge = !phoneOpen && (phoneHasBadge || Boolean(shiftPrompt) || billsDue > 0);
  const visibleMoodlets = sim.moodlets.slice(0, 4);
  const hiddenMoodletCount = Math.max(0, sim.moodlets.length - 4);

  return (
    <section className="sim-cluster hud-interactive" aria-label="Sim portrait, phone, and time controls">
      <button
        id="btn-open-phone"
        type="button"
        className={`phone-dock-btn glass-pill ${phoneOpen ? 'active' : ''}`}
        onClick={togglePhone}
        title="Open Maya's Smartphone"
        aria-label="Open Smartphone"
        aria-expanded={phoneOpen}
        style={{
          borderColor: phoneOpen ? phoneCase.accentColor : undefined,
        }}
      >
        <span
          className="phone-dock-bezel"
          style={{
            background: phoneCase.frameColor,
            boxShadow: `0 2px 8px ${phoneCase.frameColor}55`,
          }}
        >
          <Smartphone size={17} color="#ffffff" />
        </span>
        <span className="phone-dock-label">Phone</span>
        {showBadge && <span className="phone-badge-dot" aria-label="New notification" />}
      </button>

      <div className="sim-portrait-col">
        {sim.moodlets.length > 0 && (
          <div className="moodlet-strip" role="group" aria-label="Active moodlets">
            {visibleMoodlets.map((mdl, idx) => {
              const mdlMeta = EMOTION_META[mdl.emotion] ?? EMOTION_META.fine;
              return (
                <button
                  key={mdl.id}
                  id={`btn-moodlet-${idx}`}
                  type="button"
                  className="moodlet-chip"
                  style={{
                    borderColor: mdlMeta.color,
                    background: mdlMeta.bgTint,
                    color: mdlMeta.color,
                  }}
                  onClick={() => setMoodletsOpen((o) => !o)}
                  title={`${mdl.label}: +${mdl.strength} ${mdlMeta.label} (${mdl.source})`}
                  aria-expanded={moodletsOpen}
                >
                  <ActionIcon name={mdl.icon} size={11} />
                  <span className="moodlet-chip-str">+{mdl.strength}</span>
                </button>
              );
            })}
            {hiddenMoodletCount > 0 && (
              <button
                type="button"
                className="moodlet-chip moodlet-chip-more"
                onClick={() => setMoodletsOpen((o) => !o)}
                aria-expanded={moodletsOpen}
              >
                +{hiddenMoodletCount}
              </button>
            )}
          </div>
        )}

        <button
          id="btn-focus-sim"
          type="button"
          className="sim-portrait-card glass-pill"
          onClick={focusCameraOnSim}
          title={sim.awayAtWork ? 'Maya is currently at work' : 'Center camera on Maya'}
        >
          <div
            className={`sim-avatar ${sim.awayAtWork ? 'away-at-work' : ''}`}
            style={{
              background: `linear-gradient(155deg, ${emotion.bgTint}, rgba(255,255,255,0.8))`,
              border: `2px solid ${emotion.color}`,
            }}
          >
            {/* Stylized SVG portrait matching Maya's live 3D hairstyle, eye color, and outfit */}
            <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
              <circle cx="24" cy="43" r="14" fill={sim.appearance.topColor} />
              {sim.appearance.hairStyle === 'waves' && (
                <path
                  d="M11 22 C11 11, 37 11, 37 22 L38.5 36 C35 37.5, 32.5 36, 32 31 L16 31 C15.5 36, 13 37.5, 9.5 36 Z"
                  fill={sim.appearance.hairColor}
                />
              )}
              {sim.appearance.hairStyle === 'bob' && (
                <path
                  d="M11.5 22 C11.5 11.5, 36.5 11.5, 36.5 22 L37 30.5 C34.5 31.8, 32 31, 32 28 L16 28 C16 31, 13.5 31.8, 11 30.5 Z"
                  fill={sim.appearance.hairColor}
                />
              )}
              {sim.appearance.hairStyle === 'bun' && (
                <circle cx="24" cy="10.5" r="6" fill={sim.appearance.hairColor} />
              )}
              <circle cx="24" cy="23" r="10.5" fill={sim.appearance.skinColor} />
              <path
                d={
                  sim.appearance.hairStyle === 'pixie'
                    ? 'M13.5 21.5 C13.5 12, 34.5 12, 34.5 21.5 C31.5 16.8, 17.5 17.2, 13.5 21.5 Z'
                    : 'M13.5 22 C13.5 13, 34.5 13, 34.5 22 C31 18, 17 18, 13.5 22 Z'
                }
                fill={sim.appearance.hairColor}
              />
              <circle cx="20.2" cy="23.4" r="2" fill="#fbfaf8" />
              <circle cx="27.8" cy="23.4" r="2" fill="#fbfaf8" />
              <circle cx="20.2" cy="23.4" r="1.25" fill={sim.appearance.eyeColor} />
              <circle cx="27.8" cy="23.4" r="1.25" fill={sim.appearance.eyeColor} />
              <circle cx="20.7" cy="22.8" r="0.45" fill="#ffffff" />
              <circle cx="28.3" cy="22.8" r="0.45" fill="#ffffff" />
              <path
                d={
                  sim.emotion === 'uncomfortable' || sim.emotion === 'tense' || sim.emotion === 'exhausted'
                    ? 'M20.5 28.6 Q24 26.5 27.5 28.6'
                    : 'M20.5 27.2 Q24 30 27.5 27.2'
                }
                fill="none"
                stroke="#7a4c3e"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            {sim.awayAtWork && (
              <span className="avatar-work-pill" title="At Work">
                <Briefcase size={10} />
              </span>
            )}
          </div>

          <div className="sim-meta">
            <div className="sim-name-row">
              <span className="sim-name">{sim.name}</span>
              {sim.awayAtWork ? (
                <span className="emotion-badge work-status-badge">At Work</span>
              ) : (
                <span
                  className="emotion-badge"
                  style={{ background: emotion.bgTint, color: emotion.color }}
                >
                  {emotionDisplay}
                </span>
              )}
            </div>
            <div className="sim-funds-row">
              <span className="funds-value">§{funds.toLocaleString()}</span>
            </div>
          </div>
        </button>

        {moodletsOpen && (
          <div
            id="moodlet-popover"
            className="moodlet-popover glass-panel"
            role="dialog"
            aria-label="Moodlet Breakdown"
          >
            <div className="moodlet-pop-head">
              <div>
                <span className="moodlet-pop-eyebrow">Current Emotion</span>
                <div className="moodlet-pop-title" style={{ color: emotion.color }}>
                  {emotionDisplay}
                </div>
              </div>
              <button
                type="button"
                className="queue-cancel-btn"
                onClick={() => setMoodletsOpen(false)}
                aria-label="Close Moodlets"
              >
                <X size={13} />
              </button>
            </div>
            <div className="moodlet-pop-list">
              {sim.moodlets.length === 0 ? (
                <div className="moodlet-empty">Needs &amp; surroundings are balanced.</div>
              ) : (
                sim.moodlets.map((mdl) => {
                  const mdlMeta = EMOTION_META[mdl.emotion] ?? EMOTION_META.fine;
                  return (
                    <div
                      key={mdl.id}
                      className="moodlet-pop-item"
                      style={{ borderLeftColor: mdlMeta.color }}
                    >
                      <div
                        className="moodlet-pop-icon"
                        style={{ background: mdlMeta.bgTint, color: mdlMeta.color }}
                      >
                        <ActionIcon name={mdl.icon} size={14} />
                      </div>
                      <div className="moodlet-pop-copy">
                        <div className="moodlet-pop-row">
                          <span className="moodlet-pop-name">{mdl.label}</span>
                          <span className="moodlet-pop-time">
                            {formatMoodletRemaining(mdl.expiresAtSimMinute, clock.totalMinutes)}
                          </span>
                        </div>
                        <div className="moodlet-pop-src">{mdl.source}</div>
                        <div className="moodlet-pop-tag" style={{ color: mdlMeta.color }}>
                          +{mdl.strength} {mdlMeta.label}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      <div className="time-speed-card glass-pill">
        <div className="clock-row">
          <span className="clock-day">
            Day {clock.day} · {getDayShortName(clock.day)}
          </span>
          <span className="clock-time">{formatSimTime(clock.hour, clock.minute)}</span>
        </div>
        <div className="speed-row" role="group" aria-label="Simulation speed">
          {SPEEDS.map((s) => (
            <button
              key={s.value}
              id={`btn-speed-${s.value}`}
              type="button"
              className={`speed-btn ${speed === s.value ? 'active' : ''}`}
              onClick={() => setSpeed(s.value)}
              aria-label={`Set speed ${s.label}`}
            >
              {s.value === 0 ? (
                <Pause size={13} />
              ) : s.value === 1 ? (
                <Play size={13} />
              ) : s.value === 3 ? (
                <FastForward size={13} />
              ) : (
                '8x'
              )}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
