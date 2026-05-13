import { useState, useEffect, useCallback } from 'react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export interface Notification {
  id: number;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'task' | 'reminder' | 'system';
}

const STORAGE_KEY = 'tuduyu_notifications';

function loadNotifications(): Notification[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultNotifications();
    return JSON.parse(raw);
  } catch {
    return getDefaultNotifications();
  }
}

function getDefaultNotifications(): Notification[] {
  return [
    {
      id: 1,
      title: 'Welcome to tuduyu',
      message: 'Start adding tasks to get organized. to do for you and yourself.',
      time: 'Just now',
      read: false,
      type: 'system',
    },
    {
      id: 2,
      title: 'Tip: Use the chatbot',
      message: 'Say "add Buy groceries in 2 hours" in Messages to create tasks fast.',
      time: 'Just now',
      read: false,
      type: 'reminder',
    },
  ];
}

function saveNotifications(notifs: Notification[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notifs));
}

interface NotificationRow {
  id: number;
  title: string;
  message: string;
  type: 'task' | 'reminder' | 'system';
  read: boolean;
  created_at: string;
}

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.max(0, Math.floor(diffMs / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function fromRow(row: NotificationRow): Notification {
  return {
    id: row.id,
    title: row.title,
    message: row.message,
    type: row.type,
    read: row.read,
    time: timeAgo(row.created_at),
  };
}

export function useNotifications(userId?: string) {
  const [notifications, setNotifications] = useState<Notification[]>(loadNotifications);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (isSupabaseConfigured) return;
    saveNotifications(notifications);
  }, [notifications]);

  useEffect(() => {
    if (!supabase) return;
    if (!userId) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    let mounted = true;

    async function loadCloudNotifications() {
      setLoading(true);
      const { data } = await supabase!
        .from('notifications')
        .select('id,title,message,type,read,created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (mounted) {
        setNotifications(((data || []) as NotificationRow[]).map(fromRow));
        setLoading(false);
      }
    }

    loadCloudNotifications();

    return () => {
      mounted = false;
    };
  }, [userId]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const addNotification = useCallback(async (title: string, message: string, type: 'task' | 'reminder' | 'system' = 'system') => {
    if (supabase && userId) {
      const { data, error } = await supabase
        .from('notifications')
        .insert({ user_id: userId, title, message, type, read: false })
        .select('id,title,message,type,read,created_at')
        .single();

      if (!error && data) {
        setNotifications(prev => [fromRow(data as NotificationRow), ...prev].slice(0, 50));
      }
      return;
    }

    const notif: Notification = {
      id: Date.now(),
      title,
      message,
      time: 'Just now',
      read: false,
      type,
    };
    setNotifications(prev => [notif, ...prev].slice(0, 50));
  }, [userId]);

  const markAsRead = useCallback(async (id: number) => {
    if (supabase && userId) {
      const { error } = await supabase.from('notifications').update({ read: true }).eq('id', id).eq('user_id', userId);
      if (error) return;
    }
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  }, [userId]);

  const markAllRead = useCallback(async () => {
    if (supabase && userId) {
      const { error } = await supabase.from('notifications').update({ read: true }).eq('user_id', userId);
      if (error) return;
    }
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, [userId]);

  const clearAll = useCallback(async () => {
    if (supabase && userId) {
      const { error } = await supabase.from('notifications').delete().eq('user_id', userId);
      if (error) return;
    }
    setNotifications([]);
  }, [userId]);

  return { notifications, unreadCount, addNotification, markAsRead, markAllRead, clearAll, loading };
}
