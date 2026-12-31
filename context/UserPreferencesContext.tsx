'use client';

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { THEME_COLOR } from '@/lib/design/tokens';

export type ThemePreference = 'dark' | 'light' | 'system';

interface UserPreferences {
  keepScreenAwake: boolean;
  theme: ThemePreference;
  autoHideBottomNav: boolean;
  /** Offline Mode: keep the songs on this device (Story 4.3.4, #360). */
  offlineLibrary: boolean;
}

interface UserPreferencesContextType {
  preferences: UserPreferences;
  setPreference: <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => void;
  resolvedTheme: 'dark' | 'light';
}

export const PREFERENCES_KEY = 'sacred-fire-songs-preferences';

export const DEFAULT_PREFERENCES: UserPreferences = {
  keepScreenAwake: true, // Enabled by default as requested for mobile convenience
  theme: 'dark', // Backward compatible — existing users stay on dark
  autoHideBottomNav: true,
  offlineLibrary: true,
};

const UserPreferencesContext = createContext<UserPreferencesContextType | undefined>(undefined);

function getSystemTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyThemeClass(resolved: 'dark' | 'light', animate = false) {
  const doc = document.documentElement;

  if (animate) {
    // Inject temporary transition styles for a smooth theme switch
    const style = document.createElement('style');
    style.setAttribute('data-theme-transition', '');
    style.textContent = '*, *::before, *::after { transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease, fill 0.3s ease, stroke 0.3s ease !important; }';
    document.head.appendChild(style);
    // Remove after transition completes
    setTimeout(() => style.remove(), 350);
  }

  if (resolved === 'dark') {
    doc.classList.add('dark');
  } else {
    doc.classList.remove('dark');
  }
}

function updateThemeColor(resolved: 'dark' | 'light') {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', THEME_COLOR[resolved]);
  }
}

export function UserPreferencesProvider({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    if (typeof window === 'undefined') return DEFAULT_PREFERENCES;

    const saved = localStorage.getItem(PREFERENCES_KEY);
    if (saved) {
      try {
        return { ...DEFAULT_PREFERENCES, ...JSON.parse(saved) };
      } catch (e) {
        console.error('Failed to parse user preferences:', e);
      }
    }
    return DEFAULT_PREFERENCES;
  });

  const [resolvedTheme, setResolvedTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window === 'undefined') return 'dark';
    return preferences.theme === 'system' ? getSystemTheme() : preferences.theme;
  });

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
  }, [preferences]);

  // Follow the other tabs: a stale copy here would write an old choice back with the next change (#360).
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== PREFERENCES_KEY || !event.newValue) return;
      try {
        setPreferences({ ...DEFAULT_PREFERENCES, ...JSON.parse(event.newValue) });
      } catch (e) {
        console.error('Failed to parse user preferences:', e);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Track whether this is the initial mount (skip animation) or a user toggle
  const hasMounted = useRef(false);

  // Apply theme class + listen for system changes
  useEffect(() => {
    const animate = hasMounted.current;
    hasMounted.current = true;

    const resolved = preferences.theme === 'system' ? getSystemTheme() : preferences.theme;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional sync of local state with props/route; refactor tracked separately (Epic 5.1 lint ratchet)
    setResolvedTheme(resolved);
    applyThemeClass(resolved, animate);
    updateThemeColor(resolved);

    if (preferences.theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = (e: MediaQueryListEvent) => {
        const newResolved = e.matches ? 'dark' : 'light';
        setResolvedTheme(newResolved);
        applyThemeClass(newResolved, true);
        updateThemeColor(newResolved);
      };
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
  }, [preferences.theme]);

  const setPreference = <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <UserPreferencesContext.Provider value={{ preferences, setPreference, resolvedTheme }}>
      {children}
    </UserPreferencesContext.Provider>
  );
}

export function useUserPreferences() {
  const context = useContext(UserPreferencesContext);
  if (context === undefined) {
    throw new Error('useUserPreferences must be used within a UserPreferencesProvider');
  }
  return context;
}
