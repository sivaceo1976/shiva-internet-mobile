import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { formatBilingual, LanguageMode, STRINGS, StringKey } from './translations';
import { loadLanguageMode, saveLanguageMode } from '../services/storage';

interface LanguageContextValue {
  mode: LanguageMode;
  setMode: (mode: LanguageMode) => void;
  cycleMode: () => void;
  t: (key: StringKey) => string;
  ta: (key: StringKey) => string;
  en: (key: StringKey) => string;
  label: (key: StringKey) => { primary: string; secondary?: string };
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const MODE_ORDER: LanguageMode[] = ['both', 'ta', 'en'];

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<LanguageMode>('both');

  useEffect(() => {
    let mounted = true;
    loadLanguageMode().then((saved) => {
      if (mounted && saved) setModeState(saved);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const setMode = useCallback((next: LanguageMode) => {
    setModeState(next);
    void saveLanguageMode(next);
  }, []);

  const cycleMode = useCallback(() => {
    setModeState((prev) => {
      const idx = MODE_ORDER.indexOf(prev);
      const next = MODE_ORDER[(idx + 1) % MODE_ORDER.length];
      void saveLanguageMode(next);
      return next;
    });
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      mode,
      setMode,
      cycleMode,
      t: (key) => formatBilingual(STRINGS[key], mode),
      ta: (key) => STRINGS[key].ta,
      en: (key) => STRINGS[key].en,
      label: (key) => {
        const entry: { ta: string; en: string } = STRINGS[key];
        if (mode === 'ta') return { primary: entry.ta };
        if (mode === 'en') return { primary: entry.en };
        return {
          primary: entry.ta,
          secondary: entry.en !== entry.ta ? entry.en : undefined,
        };
      },
    }),
    [mode, setMode, cycleMode],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
