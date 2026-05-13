import { Bot, FolderPlus, Plus } from 'lucide-react';

interface EmptyWorkspaceProps {
  onAddTask: () => void;
  onAddProject: () => void;
  onOpenAssistant: () => void;
}

export default function EmptyWorkspace({ onAddTask, onAddProject, onOpenAssistant }: EmptyWorkspaceProps) {
  const actions = [
    {
      label: 'Create task',
      helper: 'Capture what needs doing.',
      icon: Plus,
      onClick: onAddTask,
    },
    {
      label: 'Create project',
      helper: 'Group work by focus.',
      icon: FolderPlus,
      onClick: onAddProject,
    },
    {
      label: 'Try assistant',
      helper: 'Add tasks by typing.',
      icon: Bot,
      onClick: onOpenAssistant,
    },
  ];

  return (
    <div className="bg-surface border border-subtle rounded-2xl p-5 sm:p-6 mb-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <p className="text-[10px] text-purple font-mono-data uppercase tracking-wider mb-2">Start light</p>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-white">Build today around one clear thing.</h2>
          <p className="text-sm text-mutedtext mt-2 max-w-xl">
            Add a task, place it in a project when it belongs somewhere, then move it through the board as work becomes real.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:w-[520px] gap-3">
          {actions.map(action => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                onClick={action.onClick}
                className="text-left bg-elevated border border-subtle rounded-xl p-4 hover:border-purple/40 hover:bg-purple/5 transition-all"
              >
                <Icon className="w-4 h-4 text-purple mb-3" />
                <p className="text-sm font-semibold text-white">{action.label}</p>
                <p className="text-xs text-mutedtext mt-1">{action.helper}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

