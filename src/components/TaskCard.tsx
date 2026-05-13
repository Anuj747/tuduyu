import { Check, Trash2, Flame, MessageSquare, Paperclip, Calendar, GripVertical, Pencil, ArrowLeft, ArrowRight } from 'lucide-react';
import type { Task } from '@/types';
import { format } from 'date-fns';

interface TaskCardProps {
  task: Task;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onMove: (id: number, status: 'todo' | 'inprogress' | 'done') => void;
  onEdit: (task: Task) => void;
}

export default function TaskCard({ task, onToggle, onDelete, onMove, onEdit }: TaskCardProps) {
  const priorityStyles = {
    high: { bg: 'bg-redaccent/10', text: 'text-redaccent', border: 'border-redaccent/20', bar: 'bg-redaccent' },
    medium: { bg: 'bg-amberaccent/10', text: 'text-amberaccent', border: 'border-amberaccent/20', bar: 'bg-amberaccent' },
    low: { bg: 'bg-greenaccent/10', text: 'text-greenaccent', border: 'border-greenaccent/20', bar: 'bg-greenaccent' },
  };

  const p = priorityStyles[task.priority];
  const statusActionStyles = {
    todo: 'text-purple border-purple/30 hover:bg-purple/10',
    inprogress: 'text-amberaccent border-amberaccent/30 hover:bg-amberaccent/10',
    done: 'text-greenaccent border-greenaccent/30 hover:bg-greenaccent/10',
  };

  const tagColors: Record<string, string> = {
    Design: 'bg-purple/10 text-purple border-purple/20',
    Marketing: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    UI: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
    Promotion: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    Branding: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    Guidelines: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
    Campaign: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    Launch: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    Mobile: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    App: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
    Social: 'bg-lime-500/10 text-lime-400 border-lime-500/20',
    Banner: 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20',
  };

  const defaultTagStyle = 'bg-subtle text-mutedtext border-subtle';

  return (
    <div
      className={`group relative bg-elevated border ${p.border} rounded-xl p-4 hover:border-[#444] transition-all duration-300 hover:shadow-card animate-slide-in`}
    >
      {/* Drag handle */}
      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
        <GripVertical className="w-4 h-4 text-mutedtext cursor-grab" />
      </div>

      {/* Top row: Checkbox + Priority */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onToggle(task.id)}
            className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all duration-200 ${
              task.completed
                ? 'bg-gradient-primary border-transparent'
                : 'border-subtle hover:border-purple'
            }`}
          >
            {task.completed && <Check className="w-3 h-3 text-void" />}
          </button>
          {task.priority === 'high' && (
            <Flame className="w-4 h-4 text-redaccent" />
          )}
        </div>
        <span className={`text-[10px] font-mono-data uppercase tracking-wider px-2 py-0.5 rounded ${p.bg} ${p.text}`}>
          {task.priority}
        </span>
      </div>

      {/* Title */}
      <h3
        className={`text-sm font-semibold text-white mb-1 leading-snug ${
          task.completed ? 'line-through opacity-50' : ''
        }`}
      >
        {task.title}
      </h3>

      {/* Description */}
      <p className="text-xs text-mutedtext mb-3 line-clamp-2">{task.description}</p>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {task.tags.map(tag => (
          <span
            key={tag}
            className={`text-[10px] px-2 py-0.5 rounded-md border ${tagColors[tag] || defaultTagStyle}`}
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-[10px] text-mutedtext mb-1">
          <span className="font-mono-data">Progress</span>
          <span className="font-mono-data">{task.progress}%</span>
        </div>
        <div className="h-1.5 bg-void rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${p.bar} transition-all duration-700`}
            style={{ width: `${task.progress}%` }}
          />
        </div>
      </div>

      {/* Status actions */}
      <div className="flex items-center gap-2 mb-3">
        {task.status === 'todo' && (
          <button
            onClick={() => onMove(task.id, 'inprogress')}
            className={`flex-1 py-1.5 rounded-lg border text-[11px] font-medium transition-colors ${statusActionStyles.todo}`}
          >
            Start
          </button>
        )}
        {task.status === 'inprogress' && (
          <button
            onClick={() => onMove(task.id, 'done')}
            className={`flex-1 py-1.5 rounded-lg border text-[11px] font-medium transition-colors ${statusActionStyles.inprogress}`}
          >
            Complete
          </button>
        )}
        {task.status === 'done' && (
          <button
            onClick={() => onMove(task.id, 'todo')}
            className={`flex-1 py-1.5 rounded-lg border text-[11px] font-medium transition-colors ${statusActionStyles.done}`}
          >
            Reopen
          </button>
        )}
      </div>

      {/* Bottom row: Date, comments, files, actions */}
      <div className="flex items-center justify-between pt-2 border-t border-subtle/50">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-[10px] text-mutedtext">
            <Calendar className="w-3 h-3" />
            <span className="font-mono-data">{format(new Date(task.deadline), 'MMM d')}</span>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-mutedtext">
            <MessageSquare className="w-3 h-3" />
            <span className="font-mono-data">{Math.floor(Math.random() * 5)}</span>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-mutedtext">
            <Paperclip className="w-3 h-3" />
            <span className="font-mono-data">{Math.floor(Math.random() * 3)}</span>
          </div>
        </div>

        {/* Status move buttons + delete */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {task.status !== 'todo' && (
            <button
              onClick={() => onMove(task.id, 'todo')}
            className="p-1 rounded text-mutedtext hover:text-purple bg-subtle hover:bg-elevated transition-colors"
            title="Move left"
            >
            <ArrowLeft className="w-3 h-3" />
            </button>
          )}
          {task.status !== 'inprogress' && task.status !== 'done' && (
            <button
              onClick={() => onMove(task.id, 'inprogress')}
            className="p-1 rounded text-mutedtext hover:text-amberaccent bg-subtle hover:bg-elevated transition-colors"
              title="Move to In Progress"
            >
            <ArrowRight className="w-3 h-3" />
            </button>
          )}
          {task.status !== 'done' && (
            <button
              onClick={() => onMove(task.id, 'done')}
            className="p-1 rounded text-mutedtext hover:text-greenaccent bg-subtle hover:bg-elevated transition-colors"
              title="Move to Done"
            >
            <Check className="w-3 h-3" />
            </button>
          )}
          <button
            onClick={() => onEdit(task)}
            className="text-mutedtext hover:text-purple transition-colors ml-1"
            title="Edit task"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="text-mutedtext hover:text-redaccent transition-colors ml-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
