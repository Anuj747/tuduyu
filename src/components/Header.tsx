import { useState, useEffect } from 'react';
import { Search, Bell, Calendar, LogIn, Sun, Moon } from 'lucide-react';
import { format } from 'date-fns';
import NotificationPanel from './NotificationPanel';
import type { Notification } from '@/hooks/useNotifications';
import { useTheme as useNextTheme } from 'next-themes';

interface HeaderProps {
  onSearch: (query: string) => void;
  username: string;
  initial: string;
  isLoggedIn: boolean;
  notifications: Notification[];
  unreadCount: number;
  onMarkRead: (id: number) => void;
  onMarkAllRead: () => void;
  onClearNotifs: () => void;
}

export default function Header({
  onSearch,
  username,
  initial,
  isLoggedIn,
  notifications,
  unreadCount,
  onMarkRead,
  onMarkAllRead,
  onClearNotifs,
}: HeaderProps) {
  const [search, setSearch] = useState('');
  const [showNotifs, setShowNotifs] = useState(false);
  const { theme, setTheme } = useNextTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    onSearch(e.target.value);
  };

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-subtle bg-void/80 backdrop-blur-xl sticky top-0 z-30">
      {/* Left: Search */}
      <div className="flex-1 min-w-0 flex items-center">
        <div className="relative w-full max-w-[300px] hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mutedtext" />
          <input
            type="text"
            value={search}
            onChange={handleSearch}
            placeholder="Search tasks..."
            className="w-full bg-surface border border-subtle rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-mutedtext focus:outline-none focus:border-purple/50 transition-all duration-200"
          />
        </div>
      </div>

      {/* Right: Date, Theme, Notifications, Avatar */}
      <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0 ml-4">
        {/* Date */}
        <div className="hidden lg:flex items-center gap-2 text-xs text-mutedtext">
          <Calendar className="w-3.5 h-3.5" />
          <span className="font-mono-data">{format(new Date(), 'MMM d, yyyy')}</span>
        </div>

        {/* Theme Toggle */}
        {mounted && (
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="relative w-9 h-9 rounded-xl bg-surface border border-subtle flex items-center justify-center text-mutedtext hover:text-white transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        )}

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifs(!showNotifs)}
            className="relative w-9 h-9 rounded-xl bg-surface border border-subtle flex items-center justify-center text-mutedtext hover:text-white transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-redaccent text-white text-[9px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          <NotificationPanel
            isOpen={showNotifs}
            onClose={() => setShowNotifs(false)}
            notifications={notifications}
            unreadCount={unreadCount}
            onMarkRead={id => { onMarkRead(id); }}
            onMarkAllRead={onMarkAllRead}
            onClearAll={onClearNotifs}
          />
        </div>

        {/* Avatar */}
        <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center text-void font-bold text-sm cursor-default">
          {initial}
        </div>
      </div>
    </header>
  );
}
