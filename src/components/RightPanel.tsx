import { useState } from 'react';
import { Plus, Flame } from 'lucide-react';
import type { Task } from '@/types';
import { format, isSameDay, isBefore, startOfMonth, endOfMonth, eachDayOfInterval, getDay } from 'date-fns';

interface RightPanelProps {
  tasks: Task[];
  onAddClick: () => void;
}

function DonutChart({ tasks }: { tasks: Task[] }) {
  const todo = tasks.filter(t => t.status === 'todo').length;
  const inProg = tasks.filter(t => t.status === 'inprogress').length;
  const done = tasks.filter(t => t.status === 'done').length;
  const total = todo + inProg + done || 1;

  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const todoOffset = circumference - (todo / total) * circumference;
  const inProgOffset = circumference - (inProg / total) * circumference;
  const doneOffset = circumference - (done / total) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-28 h-28">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
          {/* Background ring */}
          <circle cx="40" cy="40" r={radius} fill="none" stroke="#1A1A1A" strokeWidth="10" />
          {/* Done segment - green */}
          <circle
            cx="40" cy="40" r={radius} fill="none" stroke="#22C55E" strokeWidth="10"
            strokeDasharray={circumference}
            strokeDashoffset={doneOffset}
            strokeLinecap="round"
            className="transition-all duration-1000"
          />
          {/* In Progress segment - amber */}
          <circle
            cx="40" cy="40" r={radius} fill="none" stroke="#F59E0B" strokeWidth="10"
            strokeDasharray={circumference}
            strokeDashoffset={inProgOffset}
            strokeLinecap="round"
            className="transition-all duration-1000"
            style={{ transform: `rotate(${(done / total) * 360}deg)`, transformOrigin: 'center' }}
          />
          {/* Todo segment - purple */}
          <circle
            cx="40" cy="40" r={radius} fill="none" stroke="#A855F7" strokeWidth="10"
            strokeDasharray={circumference}
            strokeDashoffset={todoOffset}
            strokeLinecap="round"
            className="transition-all duration-1000"
            style={{ transform: `rotate(${((done + inProg) / total) * 360}deg)`, transformOrigin: 'center' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-display font-bold text-white">
            {Math.round((done / total) * 100)}%
          </span>
          <span className="text-[10px] text-mutedtext font-mono-data">Done</span>
        </div>
      </div>
      {/* Legend */}
      <div className="flex items-center gap-3 mt-3">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-purple" />
          <span className="text-[10px] text-mutedtext font-mono-data">To Do {todo}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amberaccent" />
          <span className="text-[10px] text-mutedtext font-mono-data">In Progress {inProg}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-greenaccent" />
          <span className="text-[10px] text-mutedtext font-mono-data">Done {done}</span>
        </div>
      </div>
    </div>
  );
}

function MiniCalendar({ tasks }: { tasks: Task[] }) {
  const [currentDate] = useState(new Date());
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDay = getDay(monthStart);

  const taskDates = tasks.map(t => new Date(t.deadline));
  const hasTask = (day: Date) => taskDates.some(d => isSameDay(d, day));
  const isHighTask = (day: Date) => tasks.some(t => isSameDay(new Date(t.deadline), day) && t.priority === 'high');

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
          {format(currentDate, 'MMMM yyyy')}
        </h4>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
          <span key={d} className="text-[10px] text-mutedtext font-mono-data py-1">{d}</span>
        ))}
        {Array.from({ length: startDay }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {days.map(day => {
          const isToday = isSameDay(day, new Date());
          const taskOnDay = hasTask(day);
          const highOnDay = isHighTask(day);
          const isPast = isBefore(day, new Date()) && !isToday;

          return (
            <div
              key={day.toISOString()}
              className={`relative w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-mono-data cursor-default transition-colors ${
                isToday
                  ? 'bg-gradient-primary text-void font-bold'
                  : isPast
                  ? 'text-mutedtext/40'
                  : taskOnDay
                  ? highOnDay
                    ? 'bg-redaccent/20 text-redaccent'
                    : 'bg-purple/15 text-purple'
                  : 'text-mutedtext hover:text-white'
              }`}
            >
              {format(day, 'd')}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function UpcomingDeadlines({ tasks }: { tasks: Task[] }) {
  const upcoming = tasks
    .filter(t => !t.completed)
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 4);

  return (
    <div>
      <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">Upcoming</h4>
      <div className="space-y-2">
        {upcoming.length === 0 ? (
          <p className="text-xs text-mutedtext">No upcoming deadlines</p>
        ) : (
          upcoming.map(task => (
            <div key={task.id} className="flex items-center gap-2.5 p-2 rounded-lg bg-elevated/50 border border-subtle/50">
              <div className={`w-1.5 h-8 rounded-full ${task.priority === 'high' ? 'bg-redaccent' : task.priority === 'medium' ? 'bg-amberaccent' : 'bg-greenaccent'}`} />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-white truncate">{task.title}</p>
                <p className="text-[10px] text-mutedtext font-mono-data">
                  {format(new Date(task.deadline), 'MMM d, h:mm a')}
                </p>
              </div>
              {task.priority === 'high' && <Flame className="w-3 h-3 text-redaccent flex-shrink-0" />}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function RightPanel({ tasks, onAddClick }: RightPanelProps) {
  return (
    <div className="w-[280px] flex-shrink-0 space-y-4 hidden xl:block">
      {/* Quick Add */}
      <button
        onClick={onAddClick}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-primary text-void font-semibold text-sm hover:shadow-glow transition-all duration-300"
      >
        <Plus className="w-4 h-4" />
        New Task
      </button>

      {/* Overall Progress Donut */}
      <div className="bg-surface border border-subtle rounded-2xl p-5">
        <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">Overall Progress</h4>
        <DonutChart tasks={tasks} />
      </div>

      {/* Mini Calendar */}
      <div className="bg-surface border border-subtle rounded-2xl p-5">
        <MiniCalendar tasks={tasks} />
      </div>

      {/* Upcoming Deadlines */}
      <div className="bg-surface border border-subtle rounded-2xl p-5">
        <UpcomingDeadlines tasks={tasks} />
      </div>
    </div>
  );
}
