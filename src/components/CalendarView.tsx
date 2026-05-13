import { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay, isToday, addMonths, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import type { Task } from '@/types';

interface CalendarViewProps {
  tasks: Task[];
}

export default function CalendarView({ tasks }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDay = getDay(monthStart);

  const getTasksForDate = (date: Date) =>
    tasks.filter(t => isSameDay(new Date(t.deadline), date));

  const selectedTasks = selectedDate ? getTasksForDate(selectedDate) : [];
  const maxTasksInDay = Math.max(1, ...days.map(day => getTasksForDate(day).length));

  const getDayIntensity = (date: Date) => {
    const dayTasks = getTasksForDate(date);
    if (dayTasks.length === 0) return 'bg-elevated/40 border-subtle text-mutedtext hover:bg-elevated';

    const completed = dayTasks.filter(t => t.completed).length;
    const ratio = dayTasks.length / maxTasksInDay;
    const completionRatio = completed / dayTasks.length;

    if (dayTasks.some(t => t.priority === 'high' && !t.completed)) {
      return ratio > 0.65
        ? 'bg-redaccent/40 border-redaccent/60 text-white hover:bg-redaccent/50'
        : 'bg-redaccent/20 border-redaccent/35 text-redaccent hover:bg-redaccent/30';
    }

    if (completionRatio >= 0.8) {
      return ratio > 0.65
        ? 'bg-greenaccent/40 border-greenaccent/60 text-white hover:bg-greenaccent/50'
        : 'bg-greenaccent/20 border-greenaccent/35 text-greenaccent hover:bg-greenaccent/30';
    }

    if (ratio > 0.65) return 'bg-purple/40 border-purple/60 text-white hover:bg-purple/50';
    if (ratio > 0.3) return 'bg-purple/25 border-purple/40 text-purple-light hover:bg-purple/35';
    return 'bg-purple/12 border-purple/25 text-purple hover:bg-purple/20';
  };

  return (
    <div className="flex flex-col xl:flex-row gap-6">
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-display font-bold text-white">
            {format(currentMonth, 'MMMM yyyy')}
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="w-8 h-8 rounded-lg bg-surface border border-subtle flex items-center justify-center text-mutedtext hover:text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              className="w-8 h-8 rounded-lg bg-surface border border-subtle flex items-center justify-center text-mutedtext hover:text-white transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="bg-surface border border-subtle rounded-2xl p-4 sm:p-5 max-w-3xl">
          <div className="grid grid-cols-7 gap-1 text-center mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <span key={d} className="text-[11px] text-mutedtext font-mono-data py-2">{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: startDay }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {days.map(day => {
              const dayTasks = getTasksForDate(day);
              const hasTask = dayTasks.length > 0;
              const isSelected = selectedDate && isSameDay(day, selectedDate);

              return (
                <button
                  key={day.toISOString()}
                  onClick={() => setSelectedDate(day)}
                  title={`${format(day, 'MMM d')}: ${dayTasks.length} task${dayTasks.length === 1 ? '' : 's'}`}
                  className={`h-10 sm:h-12 rounded-lg border flex flex-col items-center justify-center gap-0.5 transition-all ${
                    isToday(day)
                      ? 'bg-gradient-primary border-transparent text-void font-bold'
                    : isSelected
                      ? 'bg-white/10 border-white/30 text-white'
                      : getDayIntensity(day)
                  }`}
                >
                  <span className="text-sm">{format(day, 'd')}</span>
                  {hasTask && !isToday(day) && (
                    <span className="text-[9px] leading-none font-mono-data opacity-80">{dayTasks.length}</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-5 text-[10px] text-mutedtext font-mono-data">
            <span>Light</span>
            <div className="w-4 h-4 rounded border border-purple/25 bg-purple/12" />
            <div className="w-4 h-4 rounded border border-purple/40 bg-purple/25" />
            <div className="w-4 h-4 rounded border border-purple/60 bg-purple/40" />
            <span>Heavy</span>
            <span className="ml-2 text-greenaccent">mostly done</span>
            <span className="text-redaccent">urgent</span>
          </div>
        </div>
      </div>

      {/* Day Detail Panel */}
      <div className="w-full xl:w-[300px] flex-shrink-0">
        <div className="bg-surface border border-subtle rounded-2xl p-5">
          <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">
            {selectedDate ? format(selectedDate, 'EEEE, MMM d') : 'Select a date'}
          </h4>
          {selectedTasks.length === 0 ? (
            <p className="text-xs text-mutedtext">No tasks for this date</p>
          ) : (
            <div className="space-y-2">
              {selectedTasks.map(task => (
                <div
                  key={task.id}
                  className={`p-3 rounded-xl border ${
                    task.priority === 'high'
                      ? 'bg-redaccent/5 border-redaccent/20'
                      : task.priority === 'medium'
                      ? 'bg-amberaccent/5 border-amberaccent/20'
                      : 'bg-greenaccent/5 border-greenaccent/20'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {task.priority === 'high' && <Flame className="w-3 h-3 text-redaccent" />}
                    <p className="text-xs text-white font-medium">{task.title}</p>
                  </div>
                  <p className="text-[10px] text-mutedtext mt-1">{task.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
