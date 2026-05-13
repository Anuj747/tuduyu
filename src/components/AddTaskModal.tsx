import { useEffect, useState } from 'react';
import { X, Plus, Tag } from 'lucide-react';
import type { Project, Task } from '@/types';

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (title: string, description: string, deadline: string, tags: string[], projectId?: number | null) => Promise<boolean> | boolean;
  onUpdate?: (id: number, updates: Pick<Task, 'title' | 'description' | 'deadline' | 'tags'> & { projectId?: number | null }) => Promise<boolean> | boolean;
  projects: Project[];
  task?: Task | null;
}

const PRESET_TAGS = ['Design', 'Marketing', 'UI', 'Promotion', 'Branding', 'Campaign', 'Mobile', 'App', 'Social', 'Launch'];

export default function AddTaskModal({ isOpen, onClose, onAdd, onUpdate, projects, task }: AddTaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [projectId, setProjectId] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState('');
  const isEditing = !!task;

  useEffect(() => {
    if (!isOpen) return;

    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setDeadline(task.deadline);
      setProjectId(task.projectId ? String(task.projectId) : '');
      setSelectedTags(task.tags.filter(tag => tag !== 'General'));
      setCustomTag('');
      return;
    }

    setTitle('');
    setDescription('');
    setDeadline('');
    setProjectId('');
    setSelectedTags([]);
    setCustomTag('');
  }, [isOpen, task]);

  if (!isOpen) return null;

  const now = new Date();
  const defaultDeadline = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const defaultStr = defaultDeadline.toISOString().slice(0, 16);

  const handleAdd = async () => {
    const dl = deadline || defaultStr;
    const selectedProject = projects.find(project => String(project.id) === projectId);
    const mergedTags = [
      ...selectedTags.filter(tag => tag !== selectedProject?.name),
    ];
    const tags = mergedTags.length > 0 ? mergedTags : ['General'];
    const success = task && onUpdate
      ? await onUpdate(task.id, { title, description, deadline: dl, tags, projectId: selectedProject?.id || null })
      : await onAdd(title, description, dl, tags, selectedProject?.id || null);
    if (success) {
      setTitle('');
      setDescription('');
      setDeadline('');
      setProjectId('');
      setSelectedTags([]);
      setCustomTag('');
      onClose();
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const addCustomTag = () => {
    if (customTag.trim() && !selectedTags.includes(customTag.trim())) {
      setSelectedTags(prev => [...prev, customTag.trim()]);
      setCustomTag('');
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-surface border border-subtle rounded-2xl shadow-card-hover animate-scale-in overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-subtle">
          <h2 className="text-lg font-display font-bold text-white">{isEditing ? 'Edit Task' : 'New Task'}</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-elevated border border-subtle flex items-center justify-center text-mutedtext hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* Title */}
          <div>
            <label className="text-xs text-mutedtext font-mono-data uppercase tracking-wider mb-1.5 block">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="What needs to get done?"
              className="w-full bg-elevated border border-subtle rounded-xl px-4 py-3 text-sm text-white placeholder-mutedtext focus:outline-none focus:border-purple/50 transition-all"
              autoFocus
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-xs text-mutedtext font-mono-data uppercase tracking-wider mb-1.5 block">
              Description
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Add some details..."
              rows={3}
              className="w-full bg-elevated border border-subtle rounded-xl px-4 py-3 text-sm text-white placeholder-mutedtext focus:outline-none focus:border-purple/50 transition-all resize-none"
            />
          </div>

          {/* Deadline */}
          <div>
            <label className="text-xs text-mutedtext font-mono-data uppercase tracking-wider mb-1.5 block">
              Deadline
            </label>
            <input
              type="datetime-local"
              value={deadline}
              onChange={e => setDeadline(e.target.value)}
              className="w-full bg-elevated border border-subtle rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-purple/50 transition-all"
            />
          </div>

          {/* Project */}
          <div>
            <label className="text-xs text-mutedtext font-mono-data uppercase tracking-wider mb-1.5 block">
              Project
            </label>
            <select
              value={projectId}
              onChange={e => setProjectId(e.target.value)}
              className="w-full bg-elevated border border-subtle rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-purple/50 transition-all"
            >
              <option value="">No project / normal task</option>
              {projects.map(project => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          {/* Tags */}
          <div>
            <label className="text-xs text-mutedtext font-mono-data uppercase tracking-wider mb-1.5 block">
              Extra Tags
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {PRESET_TAGS.map(tag => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`text-xs px-3 py-1.5 rounded-lg border transition-all duration-200 ${
                    selectedTags.includes(tag)
                      ? 'bg-purple/20 border-purple/40 text-purple'
                      : 'bg-elevated border-subtle text-mutedtext hover:text-white hover:border-[#444]'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={customTag}
                onChange={e => setCustomTag(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addCustomTag()}
                placeholder="Custom tag..."
                className="flex-1 bg-elevated border border-subtle rounded-xl px-4 py-2 text-xs text-white placeholder-mutedtext focus:outline-none focus:border-purple/50 transition-all"
              />
              <button
                onClick={addCustomTag}
                className="px-3 py-2 rounded-xl bg-elevated border border-subtle text-mutedtext hover:text-white hover:border-purple/50 transition-all"
              >
                <Tag className="w-3.5 h-3.5" />
              </button>
            </div>
            {selectedTags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {selectedTags.map(tag => (
                  <span
                    key={tag}
                    className="text-[10px] px-2 py-0.5 rounded-md bg-purple/10 text-purple border border-purple/20 flex items-center gap-1"
                  >
                    {tag}
                    <button onClick={() => toggleTag(tag)} className="hover:text-white">
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-subtle">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm text-mutedtext hover:text-white bg-elevated border border-subtle hover:border-[#444] transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleAdd}
            className="px-6 py-2.5 rounded-xl text-sm font-semibold text-void bg-gradient-primary hover:shadow-glow-sm transition-all"
          >
            <Plus className="w-4 h-4 inline mr-1.5 -mt-0.5" />
            {isEditing ? 'Save Changes' : 'Add Task'}
          </button>
        </div>
      </div>
    </div>
  );
}
