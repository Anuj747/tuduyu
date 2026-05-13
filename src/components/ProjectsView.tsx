import { FolderKanban, Plus, Clock, CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Project, Task } from '@/types';

interface ProjectsViewProps {
  tasks: Task[];
  projects: Project[];
  onAddProject: (name: string) => Promise<boolean> | boolean;
  startCreating?: boolean;
  onStartCreatingChange?: (creating: boolean) => void;
}

export default function ProjectsView({ tasks, projects, onAddProject, startCreating = false, onStartCreatingChange }: ProjectsViewProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (startCreating) setIsCreating(true);
  }, [startCreating]);

  const setCreating = (creating: boolean) => {
    setIsCreating(creating);
    onStartCreatingChange?.(creating);
  };

  // Group tasks by tag as "projects"
  const tagGroups: Record<string, Task[]> = {};
  tasks.forEach(t => {
    t.tags.forEach(tag => {
      if (!tagGroups[tag]) tagGroups[tag] = [];
      tagGroups[tag].push(t);
    });
  });

  const projectCards = [
    ...projects.map(project => {
      const projectTasks = tasks.filter(task =>
        task.projectId === project.id ||
        (!task.projectId && task.tags.some(tag => tag.toLowerCase() === project.name.toLowerCase()))
      );
      return {
        name: project.name,
        tasks: projectTasks,
        total: projectTasks.length,
        completed: projectTasks.filter(t => t.completed).length,
        progress: projectTasks.length > 0 ? Math.round((projectTasks.filter(t => t.completed).length / projectTasks.length) * 100) : 0,
      };
    }),
    ...Object.entries(tagGroups)
      .filter(([name]) => !projects.some(project => project.name.toLowerCase() === name.toLowerCase()))
      .map(([name, projectTasks]) => ({
    name,
    tasks: projectTasks,
    total: projectTasks.length,
    completed: projectTasks.filter(t => t.completed).length,
    progress: projectTasks.length > 0 ? Math.round((projectTasks.filter(t => t.completed).length / projectTasks.length) * 100) : 0,
      })),
  ];

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const success = await onAddProject(projectName);
    if (!success) {
      setError('Use a unique project name.');
      return;
    }

    setProjectName('');
    setCreating(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-display font-bold text-white">Projects</h2>
        <button
          onClick={() => setCreating(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-void bg-gradient-primary hover:shadow-glow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      {isCreating && (
        <form onSubmit={handleCreateProject} className="bg-surface border border-subtle rounded-2xl p-5 max-w-md space-y-3">
          <div>
            <label className="text-xs text-mutedtext font-mono-data uppercase tracking-wider mb-1.5 block">
              Project Name
            </label>
            <input
              type="text"
              value={projectName}
              onChange={e => setProjectName(e.target.value)}
              placeholder="Example: Launch, Design, Study"
              className="w-full bg-elevated border border-subtle rounded-xl px-4 py-3 text-sm text-white placeholder-mutedtext focus:outline-none focus:border-purple/50 transition-all"
              autoFocus
            />
          </div>
          {error && <p className="text-xs text-redaccent">{error}</p>}
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setCreating(false);
                setProjectName('');
                setError('');
              }}
              className="px-4 py-2 rounded-xl text-sm text-mutedtext hover:text-white bg-elevated border border-subtle hover:border-[#444] transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-semibold text-void bg-gradient-primary hover:shadow-glow-sm transition-all"
            >
              Create
            </button>
          </div>
        </form>
      )}

      {projectCards.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <FolderKanban className="w-12 h-12 text-mutedtext mb-4" />
          <p className="text-white font-medium">No projects yet</p>
          <p className="text-mutedtext text-sm mt-1">Add tasks with tags to create projects</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projectCards.map(project => (
            <div
              key={project.name}
              className="bg-surface border border-subtle rounded-2xl p-5 hover:border-[#333] transition-all duration-300"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-purple/10 flex items-center justify-center">
                  <FolderKanban className="w-5 h-5 text-purple" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">{project.name}</h3>
                  <p className="text-xs text-mutedtext">{project.total} tasks</p>
                </div>
              </div>

              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-1.5 text-xs text-mutedtext">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{project.total - project.completed} remaining</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-greenaccent">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{project.completed} done</span>
                </div>
              </div>

              <div className="h-1.5 bg-elevated rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-purple to-purple-glow transition-all duration-700"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
              <p className="text-[10px] text-mutedtext font-mono-data mt-2 text-right">{project.progress}%</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
