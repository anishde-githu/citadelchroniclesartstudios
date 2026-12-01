import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../services/supabase';
import { useAuth } from './AuthContext';

const STORAGE_KEY = 'citadel-personalization-v1';

export const DEFAULT_PREFERENCES = Object.freeze({
  appearance: 'light',
  accent: 'gold',
  typography: 'classic',
  textSize: 'default',
  animation: 'full',
  showNavIcons: true,
  rememberDrawerSection: false,
  autoCloseDrawer: true,
  showCartCount: true,
  display: 'comfortable',
  language: 'en',
});

const CHOICES = {
  appearance: ['dark', 'light', 'system'],
  accent: ['gold', 'champagne', 'silver', 'bronze'],
  typography: ['classic', 'modern', 'elegant'],
  textSize: ['small', 'default', 'large'],
  animation: ['full', 'reduced', 'minimal'],
  display: ['compact', 'comfortable'],
  language: ['en'],
};

function normalizePreferences(value) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const normalized = { ...DEFAULT_PREFERENCES };

  Object.keys(CHOICES).forEach((key) => {
    if (CHOICES[key].includes(source[key])) normalized[key] = source[key];
  });
  ['showNavIcons', 'rememberDrawerSection', 'autoCloseDrawer', 'showCartCount'].forEach((key) => {
    if (typeof source[key] === 'boolean') normalized[key] = source[key];
  });

  return normalized;
}

function readGuestPreferences() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? normalizePreferences(JSON.parse(saved)) : null;
  } catch (error) {
    console.warn('Unable to read saved appearance preferences.', error);
    return null;
  }
}

function removeGuestPreferences() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    throw new Error(`Unable to remove local preferences: ${error.message}`);
  }
}

const equalPreferences = (left, right) => JSON.stringify(left) === JSON.stringify(right);
const isDefaultPreferences = (value) => equalPreferences(value, DEFAULT_PREFERENCES);

const PersonalizationContext = createContext(null);

export function PersonalizationProvider({ children }) {
  const { user, profile } = useAuth();
  const [preferences, setPreferences] = useState(() => readGuestPreferences() || DEFAULT_PREFERENCES);
  const [syncConflict, setSyncConflict] = useState(null);
  const [syncError, setSyncError] = useState('');
  const [systemDark, setSystemDark] = useState(false);
  const preferencesRef = useRef(preferences);
  const resolvedUserRef = useRef(null);
  const persistenceRef = useRef(Promise.resolve());

  useEffect(() => {
    preferencesRef.current = preferences;
  }, [preferences]);

  useEffect(() => {
    if (!user?.id) {
      resolvedUserRef.current = null;
      const local = readGuestPreferences();
      const next = local || DEFAULT_PREFERENCES;
      preferencesRef.current = next;
      setPreferences(next);
      setSyncConflict(null);
      return;
    }

    if (!profile || resolvedUserRef.current === user.id) return;
    resolvedUserRef.current = user.id;

    const account = normalizePreferences(profile.preferences);
    const guest = readGuestPreferences();
    preferencesRef.current = account;
    setPreferences(account);

    if (guest && !isDefaultPreferences(guest) && !equalPreferences(guest, account)) {
      setSyncConflict({ account, guest });
    } else if (guest) {
      try {
        removeGuestPreferences();
      } catch (error) {
        console.warn(error.message);
      }
    }
  }, [user?.id, profile]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const updateSystemAppearance = () => setSystemDark(media.matches);
    updateSystemAppearance();
    media.addEventListener('change', updateSystemAppearance);
    return () => media.removeEventListener('change', updateSystemAppearance);
  }, []);

  const effectiveAppearance = preferences.appearance === 'system'
    ? (systemDark ? 'dark' : 'light')
    : preferences.appearance;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.appearance = effectiveAppearance;
    root.dataset.appearanceChoice = preferences.appearance;
    root.dataset.accent = preferences.accent;
    root.dataset.typography = preferences.typography;
    root.dataset.textSize = preferences.textSize;
    root.dataset.animation = preferences.animation;
    root.dataset.display = preferences.display;
    root.dataset.showNavIcons = String(preferences.showNavIcons);
  }, [effectiveAppearance, preferences]);

  const updatePreferences = useCallback(async (patch) => {
    const previous = preferencesRef.current;
    const next = normalizePreferences({ ...previous, ...patch });

    preferencesRef.current = next;
    setPreferences(next);

    if (user?.id && !isSupabaseConfigured) {
      if (preferencesRef.current === next) {
        preferencesRef.current = previous;
        setPreferences(previous);
      }
      throw new Error('Unable to sync preferences because the account service is not configured.');
    }

    if (user?.id) {
      const write = persistenceRef.current.catch(() => {}).then(async () => {
        const { error } = await supabase
          .from('profiles')
          .update({ preferences: next })
          .eq('id', user.id);
        if (error) throw new Error(`Unable to save preferences: ${error.message}`);
      });
      persistenceRef.current = write;
      try {
        await write;
      } catch (error) {
        if (preferencesRef.current === next) {
          preferencesRef.current = previous;
          setPreferences(previous);
        }
        throw error;
      }
      return next;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (error) {
      if (preferencesRef.current === next) {
        preferencesRef.current = previous;
        setPreferences(previous);
      }
      throw new Error(`Unable to save preferences in this browser: ${error.message}`);
    }
    return next;
  }, [user?.id]);

  const resolveSyncConflict = useCallback(async (choice) => {
    if (!syncConflict) return;
    if (choice === 'guest') {
      await updatePreferences(syncConflict.guest);
    } else {
      preferencesRef.current = syncConflict.account;
      setPreferences(syncConflict.account);
    }
    removeGuestPreferences();
    setSyncConflict(null);
    setSyncError('');
  }, [syncConflict, updatePreferences]);

  const handleResolveConflict = async (choice) => {
    setSyncError('');
    try {
      await resolveSyncConflict(choice);
    } catch (error) {
      setSyncError(error.message);
    }
  };

  const value = useMemo(() => ({
    preferences,
    effectiveAppearance,
    isSignedIn: Boolean(user?.id),
    updatePreferences,
    syncConflict,
    resolveSyncConflict,
  }), [preferences, effectiveAppearance, user?.id, updatePreferences, syncConflict, resolveSyncConflict]);

  return (
    <PersonalizationContext.Provider value={value}>
      {children}
      {syncConflict && (
        <div className="preference-sync-backdrop">
          <section className="preference-sync-dialog" role="dialog" aria-modal="true" aria-labelledby="preference-sync-title">
            <p className="settings-eyebrow">Welcome back</p>
            <h2 id="preference-sync-title">Choose your preferences</h2>
            <p>There are different settings on this device and in your account. Which would you like to use?</p>
            {syncError && <p className="preference-sync-error" role="alert">{syncError}</p>}
            <div className="preference-sync-actions">
              <button type="button" onClick={() => handleResolveConflict('guest')}>Keep device settings</button>
              <button type="button" onClick={() => handleResolveConflict('account')}>Use account settings</button>
            </div>
          </section>
        </div>
      )}
    </PersonalizationContext.Provider>
  );
}

export function usePersonalization() {
  const context = useContext(PersonalizationContext);
  if (!context) throw new Error('usePersonalization must be used within PersonalizationProvider');
  return context;
}
