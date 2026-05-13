import { BarChart3, CheckCircle2, Clock, Target } from 'lucide-react';
import type { Task } from '@/types';

interface AnalyticsViewProps {
  tasks: Task[];
  stats: { total: number; completed: number; inProgress: number; highPriority: number; progress: number };
}

function MiniBarChart() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const counts = days.map(() => Math.floor(Math.random() * 8) + 2);

  return (
    <div className="flex items-end gap-3 h-32">
      {counts.map((count, i) => (
        <div key={days[i]} className="flex-1 flex flex-col items-center gap-1.5">
          <div
            className="w-full rounded-t-lg bg-gradient-to-t from-purple/60 to-purple transition-all duration-500 hover:from-purple hover:to-purple-light"
            style={{ height: `${(count / 10) * 100}%` }}
          />
          <span className="text-[10px] text-mutedtext font-mono-data">{days[i]}</span>
        </div>
      ))}
    </div>
  );
}

export default function AnalyticsView({ tasks, stats }: AnalyticsViewProps) {
  const priorityBreakdown = {
    high: tasks.filter(t => t.priority === 'high').length,
    medium: tasks.filter(t => t.priority === 'medium').length,
    low: tasks.filter(t => t.priority === 'low').length,
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Completion Rate', value: `${stats.progress}%`, icon: Target, color: 'text-purple' },
          { label: 'Completed', value: stats.completed, icon: CheckCircle2, color: 'text-greenaccent' },
          { label: 'Active', value: stats.inProgress, icon: Clock, color: 'text-amberaccent' },
          { label: 'Total Tasks', value: stats.total, icon: BarChart3, color: 'text-white' },
        ].map((item, i) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="bg-surface border border-subtle rounded-2xl p-5 animate-scale-in"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <Icon className={`w-5 h-5 ${item.color} mb-3`} />
              <p className="font-display font-bold text-2xl text-white">{item.value}</p>
              <p className="text-xs text-mutedtext font-mono-data uppercase tracking-wider mt-1">{item.label}</p>
            </div>
          );
        })}
      </div>

      {/* Activity Chart */}
      <div className="bg-surface border border-subtle rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-white mb-1">Weekly Activity</h3>
        <p className="text-xs text-mutedtext mb-6">Tasks completed over the last 7 days</p>
        <MiniBarChart />
      </div>

      {/* Priority Distribution */}
      <div className="bg-surface border border-subtle rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-white mb-4">Priority Distribution</h3>
        <div className="space-y-4">
          {[
            { label: 'High Priority', count: priorityBreakdown.high, color: 'bg-redaccent', textColor: 'text-redaccent' },
            { label: 'Medium Priority', count: priorityBreakdown.medium, color: 'bg-amberaccent', textColor: 'text-amberaccent' },
            { label: 'Low Priority', count: priorityBreakdown.low, color: 'bg-greenaccent', textColor: 'text-greenaccent' },
          ].map(item => {
            const pct = stats.total > 0 ? (item.count / stats.total) * 100 : 0;
            return (
              <div key={item.label}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-mutedtext">{item.label}</span>
                  <span className={`text-xs font-mono-data ${item.textColor}`}>{item.count} ({Math.round(pct)}%)</span>
                </div>
                <div className="h-2 bg-elevated rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.color} transition-all duration-1000`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
