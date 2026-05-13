import { Bell, Check, Trash2, Clock, AlertCircle, Info } from 'lucide-react';
import type { Notification } from '@/hooks/useNotifications';

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
  unreadCount: number;
  onMarkRead: (id: number) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
}

export default function NotificationPanel({
  isOpen,
  onClose,
  notifications,
  unreadCount,
  onMarkRead,
  onMarkAllRead,
  onClearAll,
}: NotificationPanelProps) {
  if (!isOpen) return null;

  const typeIcons = {
    task: Clock,
    reminder: AlertCircle,
    system: Info,
  };

  const typeColors = {
    task: 'text-purple',
    reminder: 'text-amberaccent',
    system: 'text-mutedtext',
  };

  return (
    <>
      <div className="fixed inset-0 z-[55]" onClick={onClose} />
      <div className="absolute top-16 right-6 w-[360px] max-w-[calc(100vw-2rem)] bg-surface border border-subtle rounded-2xl shadow-card-hover z-[60] animate-scale-in overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-subtle">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-purple" />
            <h3 className="text-sm font-semibold text-white">Notifications</h3>
            {unreadCount > 0 && (
              <span className="text-[10px] bg-purple text-white px-1.5 py-0.5 rounded-full font-mono-data">
                {unreadCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            {unreadCount > 0 && (
              <button
                onClick={onMarkAllRead}
                className="text-[10px] text-mutedtext hover:text-white px-2 py-1 rounded transition-colors"
                title="Mark all read"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={onClearAll}
              className="text-[10px] text-mutedtext hover:text-redaccent px-2 py-1 rounded transition-colors"
              title="Clear all"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="max-h-[400px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Bell className="w-8 h-8 text-mutedtext mb-2" />
              <p className="text-xs text-mutedtext">No notifications</p>
            </div>
          ) : (
            notifications.map(notif => {
              const Icon = typeIcons[notif.type];
              return (
                <button
                  key={notif.id}
                  onClick={() => onMarkRead(notif.id)}
                  className={`w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-elevated/50 transition-colors border-b border-subtle/30 last:border-0 ${
                    !notif.read ? 'bg-elevated/20' : ''
                  }`}
                >
                  <div className={`mt-0.5 ${typeColors[notif.type]}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs ${!notif.read ? 'text-white font-medium' : 'text-mutedtext'}`}>
                      {notif.title}
                    </p>
                    <p className="text-[11px] text-mutedtext mt-0.5 line-clamp-2">{notif.message}</p>
                    <p className="text-[10px] text-mutedtext/60 mt-1 font-mono-data">{notif.time}</p>
                  </div>
                  {!notif.read && <div className="w-2 h-2 rounded-full bg-purple flex-shrink-0 mt-1.5" />}
                </button>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}
