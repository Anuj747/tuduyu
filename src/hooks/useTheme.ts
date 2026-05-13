import { useState, useEffect, useCallback } from 'react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export type ThemeColor = 'purple' | 'blue' | 'red' | 'green' | 'orange';

export interface ThemeConfig {
  primary: string;
  primaryGlow: string;
  primaryLight: string;
  accent: string;
  accentColor: string;
}

export const THEME_MAP: Record<ThemeColor, ThemeConfig> = {
  purple: {
    primary: '#A855F7',
    primaryGlow: '#7C3AED',
    primaryLight: '#C084FC',
    accent: '#EF4444',
    accentColor: 'text-redaccent',
  },
  blue: {
    primary: '#3B82F6',
    primaryGlow: '#2563EB',
    primaryLight: '#60A5FA',
    accent: '#F59E0B',
    accentColor: 'text-amberaccent',
  },
  red: {
    primary: '#EF4444',
    primaryGlow: '#DC2626',
    primaryLight: '#F87171',
    accent: '#A855F7',
    accentColor: 'text-purple',
  },
  green: {
    primary: '#22C55E',
    primaryGlow: '#16A34A',
    primaryLight: '#4ADE80',
    accent: '#3B82F6',
    accentColor: 'text-blue-500',
  },
  orange: {
    primary: '#F97316',
    primaryGlow: '#EA580C',
    primaryLight: '#FB923C',
    accent: '#EF4444',
    accentColor: 'text-redaccent',
  },
};

const THEME_KEY = 'tuduyu_theme';

function loadTheme(): ThemeColor {
  try {
    const saved = localStorage.getItem(THEME_KEY) as ThemeColor;
    return saved && THEME_MAP[saved] ? saved : 'purple';
  } catch {
    return 'purple';
  }
}

function applyThemeCss(config: ThemeConfig) {
  const root = document.documentElement;
  root.style.setProperty('--t-primary', config.primary);
  root.style.setProperty('--t-primary-glow', config.primaryGlow);
  root.style.setProperty('--t-primary-light', config.primaryLight);
  root.style.setProperty('--t-primary-15', `${config.primary}26`);
  root.style.setProperty('--t-primary-20', `${config.primary}33`);
  root.style.setProperty('--t-primary-30', `${config.primary}4D`);
  root.style.setProperty('--t-primary-40', `${config.primary}66`);
  root.style.setProperty('--t-accent', config.accent);
  root.style.setProperty('--t-accent-15', `${config.accent}26`);
  root.style.setProperty('--t-accent-20', `${config.accent}33`);
}

export function useTheme(userId?: string) {
  const [theme, setThemeState] = useState<ThemeColor>(loadTheme);

  useEffect(() => {
    if (!supabase || !userId) return;

    let mounted = true;

    async function loadCloudTheme() {
      const { data } = await supabase!
        .from('profiles')
        .select('theme')
        .eq('id', userId)
        .maybeSingle();

      const savedTheme = data?.theme as ThemeColor | undefined;
      if (mounted && savedTheme && THEME_MAP[savedTheme]) {
        setThemeState(savedTheme);
      }
    }

    loadCloudTheme();

    return () => {
      mounted = false;
    };
  }, [userId]);

  useEffect(() => {
    const config = THEME_MAP[theme];
    localStorage.setItem(THEME_KEY, theme);
    applyThemeCss(config);

    if (supabase && userId) {
      supabase.from('profiles').update({ theme }).eq('id', userId);
    }
  }, [theme, userId]);

  const setTheme = useCallback((newTheme: ThemeColor) => {
    if (isSupabaseConfigured && !supabase) return;
    setThemeState(newTheme);
  }, []);

  return { theme, setTheme, config: THEME_MAP[theme] };
}
