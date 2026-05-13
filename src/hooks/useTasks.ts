import { useState, useEffect, useCallback } from 'react';
import type { Task, TaskStatus } from '@/types';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

const STORAGE_KEY = 'tuduyu_tasks';

function getPriority(deadline: string): 'high' | 'medium' | 'low' {
  const now = new Date();
  const d = new Date(deadline);
  const diffHours = (d.getTime() - now.getTime()) / (1000 * 60 * 60);
  if (diffHours <= 24) return 'high';
  if (diffHours <= 72) return 'medium';
  return 'low';
}

function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Task[];
    return parsed.map(t => ({ ...t, priority: getPriority(t.deadline) }));
  } catch {
    return [];
  }
}

function saveTasks(tasks: Task[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

interface TaskRow {
  id: number;
  project_id: number | null;
  title: string;
  description: string | null;
  deadline: string;
  completed: boolean;
  status: TaskStatus;
  tags: string[] | null;
  progress: number;
  created_at: string;
}

function fromRow(row: TaskRow): Task {
  return {
    id: row.id,
    projectId: row.project_id,
    title: row.title,
    description: row.description || '',
    deadline: new Date(row.deadline).toISOString().slice(0, 16),
    completed: row.completed,
    priority: getPriority(row.deadline),
    status: row.status,
    tags: row.tags && row.tags.length > 0 ? row.tags : ['General'],
    progress: row.progress,
    createdAt: new Date(row.created_at).getTime(),
  };
}

export function useTasks(userId?: string) {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (isSupabaseConfigured) return;
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    if (!supabase) return;
    if (!userId) {
      setTasks([]);
      setLoading(false);
      return;
    }

    let mounted = true;

    async function loadCloudTasks() {
      setLoading(true);
      const { data } = await supabase!
        .from('tasks')
        .select('id,project_id,title,description,deadline,completed,status,tags,progress,created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (mounted) {
        setTasks(((data || []) as TaskRow[]).map(fromRow));
        setLoading(false);
      }
    }

    loadCloudTasks();

    return () => {
      mounted = false;
    };
  }, [userId]);

  const addTask = useCallback(async (title: string, description: string, deadline: string, tags: string[], projectId?: number | null) => {
    if (!title.trim() || !deadline) return false;
    const priority = getPriority(deadline);
    const newTask: Task = {
      id: Date.now(),
      projectId: projectId || null,
      title: title.trim(),
      description: description.trim(),
      deadline,
      completed: false,
      priority,
      status: 'todo',
      tags: tags.length > 0 ? tags : ['General'],
      progress: 0,
      createdAt: Date.now(),
    };

    if (supabase && userId) {
      const { data, error } = await supabase
        .from('tasks')
        .insert({
          user_id: userId,
          project_id: projectId || null,
          title: newTask.title,
          description: newTask.description,
          deadline: new Date(deadline).toISOString(),
          completed: false,
          status: 'todo',
          tags: newTask.tags,
          progress: 0,
        })
        .select('id,project_id,title,description,deadline,completed,status,tags,progress,created_at')
        .single();

      if (error || !data) return false;
      setTasks(prev => [fromRow(data as TaskRow), ...prev]);
      return true;
    }

    setTasks(prev => [newTask, ...prev]);
    return true;
  }, [userId]);

  const toggleComplete = useCallback(async (id: number) => {
    const current = tasks.find(t => t.id === id);
    if (!current) return;
    const nextCompleted = !current.completed;
    const patch = {
      completed: nextCompleted,
      status: nextCompleted ? 'done' as TaskStatus : 'todo' as TaskStatus,
      progress: nextCompleted ? 100 : current.progress,
    };

    if (supabase && userId) {
      const { error } = await supabase.from('tasks').update(patch).eq('id', id).eq('user_id', userId);
      if (error) return;
    }

    setTasks(prev =>
      prev.map(t =>
        t.id === id
          ? { ...t, completed: !t.completed, status: !t.completed ? 'done' : 'todo', progress: !t.completed ? 100 : t.progress }
        : t
      )
    );
  }, [tasks, userId]);

  const deleteTask = useCallback(async (id: number) => {
    if (supabase && userId) {
      const { error } = await supabase.from('tasks').delete().eq('id', id).eq('user_id', userId);
      if (error) return;
    }
    setTasks(prev => prev.filter(t => t.id !== id));
  }, [userId]);

  const moveTask = useCallback(async (id: number, newStatus: TaskStatus) => {
    const patch = {
      status: newStatus,
      completed: newStatus === 'done',
      progress: newStatus === 'done' ? 100 : newStatus === 'inprogress' ? Math.max(tasks.find(t => t.id === id)?.progress || 0, 25) : 0,
    };

    if (supabase && userId) {
      const { error } = await supabase.from('tasks').update(patch).eq('id', id).eq('user_id', userId);
      if (error) return;
    }

    setTasks(prev =>
      prev.map(t =>
        t.id === id
          ? { ...t, status: newStatus, completed: newStatus === 'done', progress: patch.progress }
          : t
      )
    );
  }, [tasks, userId]);

  const updateTask = useCallback(async (
    id: number,
    updates: Pick<Task, 'title' | 'description' | 'deadline' | 'tags'> & { projectId?: number | null }
  ) => {
    const cleanUpdates = {
      title: updates.title.trim(),
      description: updates.description.trim(),
      deadline: updates.deadline,
      tags: updates.tags.length > 0 ? updates.tags : ['General'],
      projectId: updates.projectId || null,
    };

    if (!cleanUpdates.title || !cleanUpdates.deadline) return false;

    if (supabase && userId) {
      const { error } = await supabase
        .from('tasks')
        .update({
          title: cleanUpdates.title,
          description: cleanUpdates.description,
          deadline: new Date(cleanUpdates.deadline).toISOString(),
          tags: cleanUpdates.tags,
          project_id: cleanUpdates.projectId,
        })
        .eq('id', id)
        .eq('user_id', userId);

      if (error) return false;
    }

    setTasks(prev =>
      prev.map(task =>
        task.id === id
          ? {
              ...task,
              ...cleanUpdates,
              priority: getPriority(cleanUpdates.deadline),
            }
          : task
      )
    );
    return true;
  }, [userId]);

  const clearAll = useCallback(async () => {
    if (supabase && userId) {
      const { error } = await supabase.from('tasks').delete().eq('user_id', userId);
      if (error) return;
    }
    setTasks([]);
  }, [userId]);

  const clearAllData = useCallback(async () => {
    if (supabase && userId) {
      await supabase.from('notifications').delete().eq('user_id', userId);
      await supabase.from('tasks').delete().eq('user_id', userId);
    }
    setTasks([]);
    localStorage.removeItem(STORAGE_KEY);
  }, [userId]);

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.completed).length,
    inProgress: tasks.filter(t => t.status === 'inprogress').length,
    highPriority: tasks.filter(t => t.priority === 'high' && !t.completed).length,
    progress: tasks.length > 0 ? Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100) : 0,
  };

  return { tasks, addTask, updateTask, toggleComplete, deleteTask, moveTask, clearAll, clearAllData, stats, loading };
}
