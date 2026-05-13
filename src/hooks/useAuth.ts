import { useState, useEffect, useCallback } from 'react';
import type { User } from '@/types';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

const AUTH_KEY = 'tuduyu_user';

export type LoginResult =
  | { ok: true }
  | { ok: false; reason: 'check-email' | 'invalid-password' | 'failed' };

function loadUser(): User | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

function saveUser(user: User | null) {
  if (user) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(AUTH_KEY);
  }
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(loadUser);
  const [showLogin, setShowLogin] = useState(false);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!supabase) return;

    let mounted = true;

    async function loadSession() {
      const { data } = await supabase!.auth.getSession();
      const authUser = data.session?.user;

      if (!authUser) {
        if (mounted) {
          setUser(null);
          setLoading(false);
        }
        return;
      }

      const profile = await getOrCreateProfile(authUser.id, authUser.email || '');
      if (mounted) {
        setUser({
          id: authUser.id,
          email: authUser.email,
          username: profile?.username || authUser.email || 'User',
          createdAt: profile ? new Date(profile.created_at).getTime() : Date.now(),
        });
        setLoading(false);
      }
    }

    loadSession();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const authUser = session?.user;
      if (!authUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      getOrCreateProfile(authUser.id, authUser.email || '').then(profile => {
        setUser({
          id: authUser.id,
          email: authUser.email,
          username: profile?.username || authUser.email || 'User',
          createdAt: profile ? new Date(profile.created_at).getTime() : Date.now(),
        });
        setLoading(false);
      });
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (isSupabaseConfigured) return;
    saveUser(user);
    if (user) setShowLogin(false);
  }, [user]);

  const login = useCallback(async (emailOrUsername: string, password?: string, username?: string): Promise<LoginResult> => {
    const trimmed = emailOrUsername.trim();
    if (!trimmed) return { ok: false, reason: 'failed' };

    if (supabase) {
      if (!password || password.length < 6) return { ok: false, reason: 'invalid-password' };

      const email = trimmed;
      const profileName = username?.trim() || email.split('@')[0] || 'User';
      let result = await supabase.auth.signInWithPassword({ email, password });

      if (result.error) {
        const signUp = await supabase.auth.signUp({
          email,
          password,
          options: { data: { username: profileName } },
        });
        if (signUp.error || !signUp.data.user) return { ok: false, reason: 'failed' };
        await upsertProfile(signUp.data.user.id, profileName);
        if (!signUp.data.session) return { ok: false, reason: 'check-email' };
        result = await supabase.auth.signInWithPassword({ email, password });
      }

      const authUser = result.data.user;
      if (!authUser) return { ok: false, reason: 'failed' };
      const profile = await getOrCreateProfile(authUser.id, authUser.email || '', profileName);
      setUser({
        id: authUser.id,
        email: authUser.email,
        username: profile?.username || profileName,
        createdAt: profile ? new Date(profile.created_at).getTime() : Date.now(),
      });
      setShowLogin(false);
      return { ok: true };
    }

    const newUser: User = {
      username: trimmed,
      createdAt: Date.now(),
    };
    setUser(newUser);
    return { ok: true };
  }, []);

  const logout = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    localStorage.removeItem(AUTH_KEY);
  }, []);

  const displayName = user?.username || 'Guest';
  const initial = displayName.charAt(0).toUpperCase();

  const isLoggedIn = !!user;

  return { user, login, logout, displayName, initial, isLoggedIn, showLogin, setShowLogin, loading };
}

async function getOrCreateProfile(id: string, email: string, fallbackName?: string) {
  if (!supabase) return null;

  const existing = await supabase
    .from('profiles')
    .select('username, created_at')
    .eq('id', id)
    .maybeSingle();

  if (existing.data) return existing.data;

  const username = fallbackName || email.split('@')[0] || 'User';
  const created = await supabase
    .from('profiles')
    .insert({ id, username })
    .select('username, created_at')
    .single();

  return created.data;
}

async function upsertProfile(id: string, username: string) {
  if (!supabase) return;
  await supabase.from('profiles').upsert({ id, username }, { onConflict: 'id' });
}
