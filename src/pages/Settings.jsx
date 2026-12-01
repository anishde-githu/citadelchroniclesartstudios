import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, RotateCcw } from 'lucide-react';
import { DEFAULT_PREFERENCES, usePersonalization } from '../context/PersonalizationContext';
import { useToast } from '../components/ui';
import './Settings.css';

const CHOICES = [
  {
    key: 'appearance',
    title: 'Appearance',
    description: 'Choose a light or dark studio, or follow your device setting.',
    options: [
      ['dark', 'Dark Mode', 'An ink-dark canvas with warm gold highlights.'],
      ['light', 'Light Mode', 'The original warm-white Citadel experience.'],
      ['system', 'System Default', 'Follow your device appearance preference.'],
    ],
  },
  {
    key: 'accent',
    title: 'Accent colour',
    description: 'Change interface accents without altering artwork or brand imagery.',
    options: [
      ['gold', 'Classic Gold', 'The signature Citadel gold.'],
      ['champagne', 'Champagne Gold', 'A softer, warmer metallic accent.'],
      ['silver', 'Silver', 'A quiet, cool-toned highlight.'],
      ['bronze', 'Bronze', 'A deeper, earthy metallic accent.'],
    ],
  },
  {
    key: 'typography',
    title: 'Typography',
    description: 'Choose a type pairing for headings and supporting text.',
    options: [
      ['classic', 'Classic', 'Cormorant Garamond with Geist.'],
      ['modern', 'Modern', 'A clean Geist-led interface.'],
      ['elegant', 'Elegant', 'Literary headings with a serif reading face.'],
    ],
  },
  {
    key: 'textSize',
    title: 'Text size',
    description: 'Adjust the base reading size while keeping controls legible.',
    options: [
      ['small', 'Small', 'A more compact reading scale.'],
      ['default', 'Default', 'The standard Citadel reading scale.'],
      ['large', 'Large', 'More generous type for easier reading.'],
    ],
  },
  {
    key: 'animation',
    title: 'Animation',
    description: 'System reduced-motion preferences are always respected.',
    options: [
      ['full', 'Full Animations', 'Keep the studio’s full motion and transitions.'],
      ['reduced', 'Reduced Animations', 'Use shorter, quieter transitions.'],
      ['minimal', 'Minimal Motion', 'Keep essential feedback with very little motion.'],
    ],
  },
  {
    key: 'display',
    title: 'Display density',
    description: 'Adjust spacing in cards, lists and supporting interface areas.',
    options: [
      ['comfortable', 'Comfortable', 'More room between content and controls.'],
      ['compact', 'Compact', 'A tighter layout with the same artwork proportions.'],
    ],
  },
];

function ChoiceGroup({ setting, value, onChange }) {
  return (
    <fieldset className={`settings-choice-group settings-choice-group--${setting.key}`}>
      <legend>{setting.title}</legend>
      <p className="settings-description">{setting.description}</p>
      <div className="settings-choice-grid">
        {setting.options.map(([option, label, description]) => (
          <label className={`settings-choice${value === option ? ' is-selected' : ''}`} key={option}>
            <input
              type="radio"
              name={`personalization-${setting.key}`}
              value={option}
              checked={value === option}
              onChange={() => onChange(setting.key, option)}
            />
            <span className="settings-choice-indicator" aria-hidden="true">
              {value === option && <Check size={13} strokeWidth={2.2} />}
            </span>
            <span className="settings-choice-copy">
              <strong>{label}</strong>
              <small>{description}</small>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function PreferenceToggle({ checked, onChange, title, description }) {
  return (
    <label className="settings-toggle">
      <span className="settings-toggle-copy">
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="settings-toggle-control" aria-hidden="true" />
    </label>
  );
}

export default function Settings() {
  const { preferences, isSignedIn, updatePreferences } = usePersonalization();
  const notify = useToast();
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async (patch) => {
    setSaving(true);
    setStatus('');
    try {
      await updatePreferences(patch);
      setStatus(isSignedIn ? 'Your preferences are saved to your account.' : 'Your preferences are saved on this device.');
    } catch (error) {
      setStatus('Your changes could not be saved.');
      notify(error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    if (!window.confirm('Reset all personalisation settings to the original Citadel defaults?')) return;
    save(DEFAULT_PREFERENCES);
  };

  return (
    <main className="pp-page settings-page">
      <div className="settings-wrap">
        <header className="settings-header">
          <p className="settings-eyebrow">Your studio, your way</p>
          <h1>Personalisation</h1>
          <p>Make the Citadel experience feel like your own. Your choices never change the artwork.</p>
        </header>

        <div className="settings-save-state" role="status" aria-live="polite">
          <span className={`settings-save-dot${saving ? ' is-saving' : ''}`} aria-hidden="true" />
          {status || (isSignedIn
            ? 'Preferences sync with your account across your devices.'
            : 'Preferences are stored on this device. Sign in to sync them across devices.')}
          {!isSignedIn && <Link className="settings-sync-link" to="/login">Sign in</Link>}
        </div>

        <div className="settings-sections">
          {CHOICES.map((setting) => (
            <section className="settings-section" key={setting.key}>
              <ChoiceGroup setting={setting} value={preferences[setting.key]} onChange={(key, value) => save({ [key]: value })} />
            </section>
          ))}

          <section className="settings-section">
            <fieldset className="settings-choice-group">
              <legend>Navigation</legend>
              <p className="settings-description">Choose how the mobile navigation behaves.</p>
              <div className="settings-toggle-list">
                <PreferenceToggle
                  checked={preferences.showNavIcons}
                  onChange={(value) => save({ showNavIcons: value })}
                  title="Show navigation icons"
                  description="Display the small icons beside drawer links."
                />
                <PreferenceToggle
                  checked={preferences.rememberDrawerSection}
                  onChange={(value) => save({ rememberDrawerSection: value })}
                  title="Remember the last section"
                  description="Reopen the drawer at the last-used Explore or Your Space section."
                />
                <PreferenceToggle
                  checked={preferences.autoCloseDrawer}
                  onChange={(value) => save({ autoCloseDrawer: value })}
                  title="Close after selecting a destination"
                  description="Close the drawer after you follow a navigation link."
                />
                <PreferenceToggle
                  checked={preferences.showCartCount}
                  onChange={(value) => save({ showCartCount: value })}
                  title="Show saved-work count"
                  description="Display the current number of saved artworks beside Cart."
                />
              </div>
            </fieldset>
          </section>

          <section className="settings-section settings-language">
            <div>
              <h2>Language</h2>
              <p className="settings-description">More languages will be offered when translations are ready.</p>
            </div>
            <label className="settings-language-choice">
              <input
                type="radio"
                name="personalization-language"
                value="en"
                checked={preferences.language === 'en'}
                onChange={() => save({ language: 'en' })}
              />
              <span>English</span>
              <span className="settings-language-status">Available</span>
            </label>
          </section>
        </div>

        <footer className="settings-footer">
          <p>Reset returns appearance and layout to the original Citadel Chronicles defaults.</p>
          <button type="button" className="settings-reset-button" onClick={reset} disabled={saving}>
            <RotateCcw size={16} aria-hidden="true" />
            Reset to defaults
          </button>
        </footer>
      </div>
    </main>
  );
}
