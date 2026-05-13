import {
  LayoutDashboard,
  Columns3,
  BarChart3,
  Calendar,
  FolderKanban,
  MessageSquare,
  Settings,
  LogOut,
  LogIn,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface SidebarProps {
  activeView: string;
  onChangeView: (view: string) => void;
  isLoggedIn: boolean;
  username: string;
  onLoginClick: () => void;
  onLogout: () => void;
  onSettingsClick: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export default function Sidebar({
  activeView,
  onChangeView,
  isLoggedIn,
  onLoginClick,
  onLogout,
  onSettingsClick,
  collapsed,
  onToggleCollapse,
}: SidebarProps) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'board', label: 'Board', icon: Columns3 },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
  ];

  return (
    <aside
      className={`fixed left-0 top-0 h-screen z-40 bg-surface/95 backdrop-blur-xl border-r border-subtle flex flex-col transition-all duration-300 ${
        collapsed ? 'w-[64px]' : 'w-[200px]'
      }`}
    >
      {/* Logo */}
      <div className="h-14 flex items-center gap-2.5 px-3 border-b border-subtle overflow-hidden">
        <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center flex-shrink-0">
          <span className="text-void font-bold text-sm">t</span>
        </div>
        {!collapsed && (
          <div className="leading-tight min-w-0">
            <span className="font-display font-bold text-sm text-white block truncate">
              tudu<span className="text-gradient-primary">yu</span>
            </span>
          </div>
        )}
      </div>

      {/* Toggle button - hidden when collapsed, sits flush inside */}
      {!collapsed && (
        <div className="flex justify-end px-2 -mt-3 relative z-50">
          <button
            onClick={onToggleCollapse}
            className="w-5 h-5 rounded-full bg-elevated border border-subtle flex items-center justify-center text-mutedtext hover:text-white hover:border-purple/50 transition-all shadow-md"
            title="Collapse sidebar"
          >
            <ChevronLeft className="w-3 h-3" />
          </button>
        </div>
      )}

      {collapsed && (
        <div className="flex justify-center py-2">
          <button
            onClick={onToggleCollapse}
            className="w-5 h-5 rounded-full bg-elevated border border-subtle flex items-center justify-center text-mutedtext hover:text-white hover:border-purple/50 transition-all shadow-md"
            title="Expand sidebar"
          >
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Main Nav */}
      <nav className="flex-1 py-2 px-2 space-y-0.5 overflow-y-auto">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                collapsed ? 'justify-center' : ''
              } ${
                isActive
                  ? 'bg-elevated text-white'
                  : 'text-mutedtext hover:text-white hover:bg-elevated/50'
              }`}
              title={collapsed ? item.label : undefined}
            >
              <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${isActive ? 'text-purple' : ''}`} />
              {!collapsed && <span className="whitespace-nowrap truncate text-xs">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Bottom Nav */}
      <div className="py-2 px-2 space-y-0.5 border-t border-subtle">
        <button
          onClick={onSettingsClick}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-mutedtext hover:text-white hover:bg-elevated/50 transition-all duration-200 ${
            collapsed ? 'justify-center' : ''
          }`}
          title={collapsed ? 'Settings' : undefined}
        >
          <Settings className="w-[18px] h-[18px] flex-shrink-0" />
          {!collapsed && <span className="whitespace-nowrap text-xs">Settings</span>}
        </button>
        {isLoggedIn ? (
          <button
            onClick={onLogout}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-mutedtext hover:text-redaccent hover:bg-redaccent/5 transition-all duration-200 ${
              collapsed ? 'justify-center' : ''
            }`}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut className="w-[18px] h-[18px] flex-shrink-0" />
            {!collapsed && <span className="whitespace-nowrap text-xs">Logout</span>}
          </button>
        ) : (
          <button
            onClick={onLoginClick}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-mutedtext hover:text-purple hover:bg-purple/5 transition-all duration-200 ${
              collapsed ? 'justify-center' : ''
            }`}
            title={collapsed ? 'Login' : undefined}
          >
            <LogIn className="w-[18px] h-[18px] flex-shrink-0" />
            {!collapsed && <span className="whitespace-nowrap text-xs">Login</span>}
          </button>
        )}
      </div>
    </aside>
  );
}
