import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { Project } from '@/types';

const STORAGE_KEY = 'tuduyu_projects';

interface ProjectRow {
  id: number;
  name: string;
  created_at: string;
}

function loadProjects(): Project[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) as Project[] : [];
  } catch {
    return [];
  }
}

function saveProjects(projects: Project[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

function fromRow(row: ProjectRow): Project {
  return {
    id: row.id,
    name: row.name,
    createdAt: new Date(row.created_at).getTime(),
  };
}

export function useProjects(userId?: string) {
  const [projects, setProjects] = useState<Project[]>(loadProjects);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (isSupabaseConfigured) return;
    saveProjects(projects);
  }, [projects]);

  useEffect(() => {
    if (!supabase) return;
    if (!userId) {
      setProjects([]);
      setLoading(false);
      return;
    }

    let mounted = true;

    async function loadCloudProjects() {
      setLoading(true);
      const { data } = await supabase!
        .from('projects')
        .select('id,name,created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (mounted) {
        setProjects(((data || []) as ProjectRow[]).map(fromRow));
        setLoading(false);
      }
    }

    loadCloudProjects();

    return () => {
      mounted = false;
    };
  }, [userId]);

  const addProject = useCallback(async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return false;
    if (supabase && !userId) return false;

    if (supabase && userId) {
      const { data, error } = await supabase
        .from('projects')
        .insert({ user_id: userId, name: trimmed })
        .select('id,name,created_at')
        .single();

      if (error || !data) return false;
      setProjects(prev => [fromRow(data as ProjectRow), ...prev]);
      return true;
    }

    if (projects.some(project => project.name.toLowerCase() === trimmed.toLowerCase())) {
      return false;
    }

    setProjects(prev => [{ id: Date.now(), name: trimmed, createdAt: Date.now() }, ...prev]);
    return true;
  }, [projects, userId]);

  const renameProject = useCallback(async (id: number, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return false;

    if (supabase && userId) {
      const { error } = await supabase
        .from('projects')
        .update({ name: trimmed })
        .eq('id', id)
        .eq('user_id', userId);
      if (error) return false;
    }

    setProjects(prev => prev.map(p => (p.id === id ? { ...p, name: trimmed } : p)));
    return true;
  }, [userId]);

  const deleteProject = useCallback(async (id: number) => {
    if (supabase && userId) {
      const { error } = await supabase.from('projects').delete().eq('id', id).eq('user_id', userId);
      if (error) return false;
    }
    setProjects(prev => prev.filter(p => p.id !== id));
    return true;
  }, [userId]);

  return { projects, addProject, renameProject, deleteProject, loading };
}
