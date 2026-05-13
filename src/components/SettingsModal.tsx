import { useState, useEffect } from 'react';
import { X, Trash2, User, Palette, Database, Check } from 'lucide-react';
import { useTheme, THEME_MAP, type ThemeColor } from '@/hooks/useTheme';
import { isSupabaseConfigured } from '@/lib/supabase';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClearAll: () => void;
  onClearAllData: () => void;
  onUpdateUsername?: (name: string) => void;
  username: string;
  taskCount: number;
}

const themeLabels: Record<ThemeColor, string> = {
  purple: 'Purple',
  blue: 'Ocean Blue',
  red: 'Crimson',
  green: 'Emerald',
  orange: 'Sunset',
};

const themePreview: Record<ThemeColor, string> = {
  purple: 'from-purple-400 to-purple-600',
  blue: 'from-blue-400 to-blue-600',
  red: 'from-red-400 to-red-600',
  green: 'from-green-400 to-green-600',
  orange: 'from-orange-400 to-orange-600',
};

export default function SettingsModal({ isOpen, onClose, onClearAll, onClearAllData, onUpdateUsername, username, taskCount }: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<'general' | 'appearance' | 'data'>('general');
  const [confirmClear, setConfirmClear] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState(
    typeof Notification === 'undefined' ? 'unsupported' : Notification.permission
  );
  const { theme, setTheme } = useTheme();
  const [editName, setEditName] = useState(username);

  useEffect(() => {
    if (isOpen) setEditName(username);
  }, [isOpen, username]);

  if (!isOpen) return null;

  const handleClearTasks = () => {
    if (confirmClear) {
      onClearAll();
      setConfirmClear(false);
    } else {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
    }
  };

  const handleClearEverything = () => {
    if (window.confirm('This will delete ALL your tasks and log you out. Are you sure?')) {
      onClearAllData();
      onClose();
    }
  };

  const requestNotificationPermission = async () => {
    if (typeof Notification === 'undefined') return;
    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-surface border border-subtle rounded-2xl shadow-card-hover animate-scale-in overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-subtle">
          <h2 className="text-lg font-display font-bold text-white">Settings</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-elevated border border-subtle flex items-center justify-center text-mutedtext hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-subtle">
          {[
            { id: 'general' as const, label: 'General', icon: User },
            { id: 'appearance' as const, label: 'Appearance', icon: Palette },
            { id: 'data' as const, label: 'Data', icon: Database },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id ? 'text-white border-b-2 border-purple' : 'text-mutedtext hover:text-white'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6">
          {activeTab === 'general' && (
            <div className="space-y-6">
              <div className="flex items-center gap-4 p-4 bg-elevated rounded-xl border border-subtle">
                <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center text-void font-bold text-lg">
                  {username.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-mutedtext mb-1.5 uppercase font-mono-data tracking-wider">Display Name</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      className="flex-1 min-w-0 bg-surface border border-subtle rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-purple/50 transition-all"
                    />
                    <button
                      onClick={() => onUpdateUsername?.(editName)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold text-void bg-gradient-primary hover:shadow-glow-sm transition-all"
                    >
                      Save
                    </button>
                  </div>
                  <p className="text-[10px] text-mutedtext mt-1.5">{taskCount} tasks logged</p>
                </div>
              </div>
              <div>
                <h4 className="text-xs text-mutedtext font-mono-data uppercase tracking-wider mb-2">About</h4>
                <p className="text-sm text-mutedtext">tuduyu v1.0.0</p>
                <p className="text-xs text-mutedtext mt-1">
                  {isSupabaseConfigured ? 'Connected to Supabase backend.' : 'Local mode. Add Supabase env vars to sync.'}
                </p>
              </div>
              <div>
                <h4 className="text-xs text-mutedtext font-mono-data uppercase tracking-wider mb-3">Reminders</h4>
                <div className="p-4 bg-elevated rounded-xl border border-subtle">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-white">Browser Notifications</p>
                      <p className="text-xs text-mutedtext mt-1">
                        {notificationPermission === 'granted'
                          ? 'Enabled for due-today reminders.'
                          : notificationPermission === 'denied'
                          ? 'Blocked in browser settings.'
                          : notificationPermission === 'unsupported'
                          ? 'Not supported in this browser.'
                          : 'Optional desktop reminders while tuduyu is open.'}
                      </p>
                    </div>
                    {notificationPermission === 'default' && (
                      <button
                        onClick={requestNotificationPermission}
                        className="px-3 py-2 rounded-xl text-xs font-medium text-void bg-gradient-primary hover:shadow-glow-sm transition-all"
                      >
                        Enable
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-xs text-mutedtext font-mono-data uppercase tracking-wider mb-4">Color Theme</h4>
                <div className="grid grid-cols-3 gap-3">
                  {(Object.keys(THEME_MAP) as ThemeColor[]).map(color => (
                    <button
                      key={color}
                      onClick={() => setTheme(color)}
                      className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all duration-200 ${
                        theme === color
                          ? 'border-purple bg-purple/10'
                          : 'border-subtle bg-elevated hover:border-[#444]'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${themePreview[color]}`} />
                      <span className="text-[11px] text-mutedtext">{themeLabels[color]}</span>
                      {theme === color && (
                        <div className="w-4 h-4 rounded-full bg-purple flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs text-mutedtext font-mono-data uppercase tracking-wider mb-3">Preview</h4>
                <div className="p-4 bg-elevated rounded-xl border border-subtle space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full" style={{ background: THEME_MAP[theme].primary }} />
                    <span className="text-xs text-mutedtext">Primary</span>
                    <span className="text-xs font-mono-data text-white ml-auto">{THEME_MAP[theme].primary}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full" style={{ background: THEME_MAP[theme].accent }} />
                    <span className="text-xs text-mutedtext">Accent</span>
                    <span className="text-xs font-mono-data text-white ml-auto">{THEME_MAP[theme].accent}</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden bg-void">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: '60%',
                        background: `linear-gradient(90deg, ${THEME_MAP[theme].primary}, ${THEME_MAP[theme].accent})`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'data' && (
            <div className="space-y-4">
              <div className="p-4 bg-elevated rounded-xl border border-subtle">
                <div className="flex items-center gap-3 mb-4">
                  <Database className="w-5 h-5 text-purple" />
                  <div>
                    <p className="text-sm font-semibold text-white">{isSupabaseConfigured ? 'Supabase' : 'Local Storage'}</p>
                    <p className="text-xs text-mutedtext">
                      {isSupabaseConfigured ? 'Your data syncs through Supabase' : 'All data stored in your browser'}
                    </p>
                  </div>
                </div>
                <div className="text-xs text-mutedtext font-mono-data space-y-1">
                  <div className="flex justify-between"><span>Tasks:</span><span className="text-white">{taskCount}</span></div>
                </div>
              </div>

              <button
                onClick={handleClearTasks}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-all ${
                  confirmClear
                    ? 'bg-redaccent text-white'
                    : 'bg-elevated border border-subtle text-mutedtext hover:text-redaccent hover:border-redaccent/30'
                }`}
              >
                <Trash2 className="w-4 h-4" />
                {confirmClear ? 'Click again to confirm' : 'Clear All Tasks'}
              </button>

              <button
                onClick={handleClearEverything}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium bg-elevated border border-subtle text-mutedtext hover:text-redaccent hover:border-redaccent/30 transition-all"
              >
                <User className="w-4 h-4" />
                Reset Everything (Logout)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
