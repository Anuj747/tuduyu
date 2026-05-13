import { Layers, CheckCircle2, Timer, Flame } from 'lucide-react';

interface StatsCardsProps {
  total: number;
  completed: number;
  inProgress: number;
  highPriority: number;
}

export default function StatsCards({ total, completed, inProgress, highPriority }: StatsCardsProps) {
  const cards = [
    {
      label: 'Total',
      sublabel: 'Tasks',
      value: total,
      icon: Layers,
      textColor: 'text-white',
      iconBg: 'bg-purple/15',
      iconColor: 'text-purple',
    },
    {
      label: 'Done',
      sublabel: 'Completed',
      value: completed,
      icon: CheckCircle2,
      textColor: 'text-greenaccent',
      iconBg: 'bg-greenaccent/15',
      iconColor: 'text-greenaccent',
    },
    {
      label: 'Active',
      sublabel: 'In Progress',
      value: inProgress,
      icon: Timer,
      textColor: 'text-amberaccent',
      iconBg: 'bg-amberaccent/15',
      iconColor: 'text-amberaccent',
    },
    {
      label: 'Urgent',
      sublabel: 'High Priority',
      value: highPriority,
      icon: Flame,
      textColor: 'text-redaccent',
      iconBg: 'bg-redaccent/15',
      iconColor: 'text-redaccent',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {cards.map((card, i) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="group relative bg-surface border border-subtle rounded-2xl p-4 sm:p-5 hover:border-[#333] transition-all duration-300 hover:shadow-card animate-scale-in"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <div className="flex items-center gap-2.5 mb-3">
              <div className={`w-9 h-9 rounded-xl ${card.iconBg} flex items-center justify-center flex-shrink-0`}>
                <Icon className={`w-4 h-4 ${card.iconColor}`} />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] text-mutedtext font-mono-data uppercase tracking-wider block truncate">
                  {card.label}
                </span>
                <span className="text-[9px] text-mutedtext/60 font-mono-data uppercase tracking-wider hidden sm:block truncate">
                  {card.sublabel}
                </span>
              </div>
            </div>
            <p className={`font-display font-bold text-2xl sm:text-3xl ${card.textColor}`}>
              {card.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}
