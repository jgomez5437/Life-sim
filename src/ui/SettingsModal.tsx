import { RotateCcw, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { useGameStore } from '../store/gameStore';

export function SettingsModal({ onClose }: { onClose: () => void }) {
  const resetStarterLot = useGameStore((s) => s.resetStarterLot);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const setGraphicsQuality = useGameStore((s) => s.setGraphicsQuality);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const setSoundEnabled = useGameStore((s) => s.setSoundEnabled);

  const handleReset = () => {
    resetStarterLot();
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="settings-modal-title" className="modal-title">
            Controls &amp; Graphics
          </h2>
          <button type="button" className="queue-cancel-btn" onClick={onClose} aria-label="Close">
            <X size={15} />
          </button>
        </div>

        <div className="settings-section">
          <div className="settings-section-head">
            <Sparkles size={14} />
            <span>Graphics Quality</span>
          </div>
          <div className="quality-segment" role="group" aria-label="Graphics Quality">
            <button
              id="btn-quality-high"
              type="button"
              className={`quality-option ${graphicsQuality === 'high' ? 'active' : ''}`}
              onClick={() => setGraphicsQuality('high')}
            >
              <span className="quality-name">High Fidelity</span>
              <span className="quality-desc">2048px shadows, crisp DPR, drifting clouds</span>
            </button>
            <button
              id="btn-quality-balanced"
              type="button"
              className={`quality-option ${graphicsQuality === 'balanced' ? 'active' : ''}`}
              onClick={() => setGraphicsQuality('balanced')}
            >
              <span className="quality-name">Balanced Mobile</span>
              <span className="quality-desc">1024px shadows, battery-friendly DPR</span>
            </button>
          </div>
        </div>

        <div className="settings-section">
          <div className="settings-section-head">
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span>Audio &amp; Feedback</span>
          </div>
          <button
            id="btn-toggle-sound"
            type="button"
            className={`quality-option ${soundEnabled ? 'active' : ''}`}
            style={{
              width: '100%',
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
            onClick={() => setSoundEnabled(!soundEnabled)}
          >
            <span className="quality-name">Sound Effects</span>
            <span className="quality-desc">
              {soundEnabled ? 'On · Gentle UI & milestone chimes' : 'Muted'}
            </span>
          </button>
        </div>

        <ul className="guide-list">
          <li>
            <strong>Emotions &amp; Moodlets:</strong> Stack positive and negative Moodlets!
            Happy boosts targeted emotions (<em>Very Inspired</em>, <em>Very Focused</em>) for
            faster skill learning and special Pie Menu actions. Tap any Moodlet chip to inspect.
          </li>
          <li>
            <strong>7 Skills &amp; Hobbies:</strong> Practice Cooking, Painting (Artist Easel),
            Writing &amp; Programming (Coastal Desk), Fitness (Yoga Mat), Charisma (Guitar &amp;
            Socials), and Handiness (Lv 1–10). Finished canvases display in 3D and sell for
            Simoleons; published books &amp; apps pay 7-day 10:00 AM royalties!
          </li>
          <li>
            <strong>Wants, Aspirations &amp; Rewards:</strong> Open the bottom-right Simology
            drawer for Wants, 5 multi-stage Aspirations, and the Rewards Store (spend SP on
            Mood Potions &amp; permanent Reward Traits).
          </li>
          <li>
            <strong>Style &amp; Identity Studio:</strong> Tap the Bedroom Dresser or Mirror to
            customize Maya’s hairstyle, outfits, name, 3 Personality Traits, and Aspiration.
          </li>
          <li>
            <strong>Camera &amp; Controls:</strong> Drag with 1 finger to pan, pinch/twist to
            zoom &amp; orbit, and tap any furniture, neighbor house, or Maya to act!
          </li>
          <li>
            <strong>Build &amp; Buy:</strong> Pick new items from the bottom dock (including
            Hobby Easels, Laptop Desks, Yoga Mats, and Guitars) or move/rotate/sell items.
          </li>
        </ul>

        <div className="modal-actions">
          <button
            id="btn-reset-lot"
            type="button"
            className="btn-danger"
            onClick={handleReset}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <RotateCcw size={14} />
            <span>Reset Starter Lot</span>
          </button>
          <button type="button" className="btn-primary" onClick={onClose}>
            Resume Playing
          </button>
        </div>
      </div>
    </div>
  );
}
