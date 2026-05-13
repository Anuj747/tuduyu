import { Plus } from 'lucide-react';
import type { Task, TaskStatus } from '@/types';
import TaskCard from './TaskCard';

interface KanbanBoardProps {
  tasks: Task[];
  searchQuery: string;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onMove: (id: number, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onAddClick: () => void;
}

export default function KanbanBoard({ tasks, searchQuery, onToggle, onDelete, onMove, onEdit, onAddClick }: KanbanBoardProps) {
  const columns: { id: TaskStatus; title: string; color: string; borderColor: string }[] = [
    { id: 'todo', title: 'To Do', color: 'text-purple', borderColor: 'border-t-purple' },
    { id: 'inprogress', title: 'In Progress', color: 'text-amberaccent', borderColor: 'border-t-amberaccent' },
    { id: 'done', title: 'Done', color: 'text-greenaccent', borderColor: 'border-t-greenaccent' },
  ];

  const getColumnTasks = (status: TaskStatus) => {
    return tasks
      .filter(t => t.status === status)
      .filter(t =>
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {columns.map(col => {
        const colTasks = getColumnTasks(col.id);
        return (
          <div
            key={col.id}
            className={`bg-surface/60 border border-subtle rounded-2xl flex flex-col ${col.borderColor} border-t-[3px] max-h-[calc(100vh-260px)]`}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-subtle/50 flex-shrink-0">
              <div className="flex items-center gap-2">
                <h3 className={`text-sm font-semibold ${col.color}`}>{col.title}</h3>
                <span className="text-xs font-mono-data text-mutedtext bg-elevated px-2 py-0.5 rounded-full">
                  {colTasks.length}
                </span>
              </div>
              <button
                onClick={onAddClick}
                className="w-7 h-7 rounded-lg bg-elevated border border-subtle flex items-center justify-center text-mutedtext hover:text-white hover:border-purple/50 transition-all"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Tasks */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-[200px]">
              {colTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <p className="text-xs text-mutedtext mb-2">No tasks here</p>
                  <button
                    onClick={onAddClick}
                className="flex items-center gap-1.5 text-xs font-medium text-purple hover:text-purple-light transition-colors"
                  >
                <Plus className="w-3.5 h-3.5" />
                Add task
                  </button>
                </div>
              ) : (
                colTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggle={onToggle}
                    onDelete={onDelete}
                    onMove={onMove}
                    onEdit={onEdit}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
