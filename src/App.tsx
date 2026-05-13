import { useState, useCallback, useEffect } from 'react';
import { useTasks } from '@/hooks/useTasks';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { useNotifications } from '@/hooks/useNotifications';
import { useProjects } from '@/hooks/useProjects';
import type { Task, ToastMessage } from '@/types';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import StatsCards from '@/components/StatsCards';
import KanbanBoard from '@/components/KanbanBoard';
import RightPanel from '@/components/RightPanel';
import AddTaskModal from '@/components/AddTaskModal';
import LoginModal from '@/components/LoginModal';
import SettingsModal from '@/components/SettingsModal';
import AnalyticsView from '@/components/AnalyticsView';
import CalendarView from '@/components/CalendarView';
import ProjectsView from '@/components/ProjectsView';
import MessagesView from '@/components/MessagesView';
import ToastContainer from '@/components/Toast';
import EmptyWorkspace from '@/components/EmptyWorkspace';
import FloatingAIBtn from '@/components/FloatingAIBtn';
import { supabase } from '@/lib/supabase';
import { ThemeProvider } from 'next-themes';

export default function App() {
  const { user, login, logout, displayName, initial, isLoggedIn } = useAuth();
  const { tasks, addTask, updateTask, toggleComplete, deleteTask, moveTask, clearAll, clearAllData, stats } = useTasks(user?.id);
  const { projects, addProject } = useProjects(user?.id);
  useTheme(user?.id);
  const { notifications, unreadCount, addNotification, markAsRead, markAllRead, clearAll: clearNotifs } = useNotifications(user?.id);

  const [activeView, setActiveView] = useState('board');
  const [searchQuery, setSearchQuery] = useState('');
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProjectCreatorOpen, setIsProjectCreatorOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Auto-collapse sidebar on narrow screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setSidebarCollapsed(true);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const addToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const openNewTaskModal = useCallback(() => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  }, []);

  useEffect(() => {
    if (tasks.length === 0) return;

    const todayKey = new Date().toISOString().slice(0, 10);
    const storageKey = user?.id ? `tuduyu_due_reminders_${user.id}_${todayKey}` : `tuduyu_due_reminders_${todayKey}`;
    const savedIds = new Set(
      (() => {
        try {
          return JSON.parse(localStorage.getItem(storageKey) || '[]') as number[];
        } catch {
          return [];
        }
      })()
    );

    const dueToday = tasks.filter(task => {
      const taskDay = new Date(task.deadline).toISOString().slice(0, 10);
      return taskDay === todayKey && task.status === 'todo' && !task.completed && !savedIds.has(task.id);
    });

    if (dueToday.length === 0) return;

    dueToday.forEach(task => {
      addNotification('Due today', `"${task.title}" is due today and has not been started.`, 'reminder');

      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('tuduyu reminder', {
          body: `${task.title} is due today and has not been started.`,
        });
      }
    });

    const nextIds = new Set([...Array.from(savedIds), ...dueToday.map(task => task.id)]);
    localStorage.setItem(storageKey, JSON.stringify(Array.from(nextIds)));
  }, [addNotification, tasks, user?.id]);

  const handleAddTask = async (title: string, description: string, deadline: string, tags: string[], projectId?: number | null) => {
    if (!title.trim()) {
      addToast('Yo, type something first 🔥', 'error');
      return false;
    }
    const success = await addTask(title, description, deadline, tags, projectId);
    if (success) {
      addToast('Task locked in 🔒', 'success');
      addNotification('New task added', `\`${title}\` has been added.`, 'task');
    }
    return success;
  };

  const handleUpdateTask = async (
    id: number,
    updates: Pick<Task, 'title' | 'description' | 'deadline' | 'tags'> & { projectId?: number | null }
  ) => {
    const success = await updateTask(id, updates);
    if (success) {
      addToast('Task updated', 'success');
      setEditingTask(null);
    }
    return success;
  };

  const handleDelete = async (id: number) => {
    await deleteTask(id);
    addToast('Task deleted', 'info');
  };

  const handleLogin = async (emailOrUsername: string, password?: string, username?: string) => {
    const result = await login(emailOrUsername, password, username);
    if (result.ok) {
      addToast(`Welcome, ${username || emailOrUsername}! 🎉`, 'success');
      setIsLoginModalOpen(false);
    }
    return result;
  };

  const handleLogout = async () => {
    await logout();
    addToast('Logged out', 'info');
  };

  const handleClearAll = async () => {
    await clearAll();
    addToast('All tasks cleared', 'info');
  };

  const handleClearAllData = async () => {
    await clearAllData();
    await logout();
    await clearNotifs();
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('tuduyu_chat_')) {
        localStorage.removeItem(key);
      }
    });
    addToast('All data reset', 'info');
  };

  const handleUpdateUsername = async (newName: string) => {
    if (!newName.trim()) return;
    try {
      if (supabase && user?.id) {
        await supabase.auth.updateUser({ data: { name: newName.trim() } });
        await supabase.from('profiles').update({ name: newName.trim() }).eq('id', user.id);
      } else {
        localStorage.setItem('tuduyu_guest_name', newName.trim());
      }
      addToast('Name updated! Reloading...', 'success');
      setTimeout(() => window.location.reload(), 1000);
    } catch (err) {
      addToast('Failed to update name', 'error');
    }
  };

  const sidebarWidth = sidebarCollapsed ? 64 : 200;

  return (
    <ThemeProvider attribute="class" defaultTheme="dark">
    <div className="min-h-screen bg-void flex relative overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: `radial-gradient(circle, #fff 1px, transparent 1px)`, backgroundSize: '24px 24px' }}
        />
        <div
          className="absolute w-[500px] h-[500px] rounded-full blur-[120px] opacity-20"
          style={{ background: 'radial-gradient(circle, var(--t-primary)40 0%, transparent 70%)', top: '-10%', left: '20%', animation: 'float-purple 12s ease-in-out infinite' }}
        />
        <div
          className="absolute w-[400px] h-[400px] rounded-full blur-[100px] opacity-15"
          style={{ background: 'radial-gradient(circle, var(--t-accent)30 0%, transparent 70%)', bottom: '10%', right: '10%', animation: 'float-red 15s ease-in-out infinite' }}
        />
        <div className="absolute bottom-0 left-0 right-0 h-[200px]" style={{ background: 'linear-gradient(to top, var(--bg-fade) 0%, transparent 100%)' }} />
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      <AddTaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onAdd={handleAddTask}
        onUpdate={handleUpdateTask}
        projects={projects}
        task={editingTask}
      />
      <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} onLogin={handleLogin} />
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onClearAll={handleClearAll}
        onClearAllData={handleClearAllData}
        username={displayName}
        taskCount={tasks.length}
        onUpdateUsername={handleUpdateUsername}
      />
      <FloatingAIBtn 
        onClick={() => setActiveView('messages')} 
        isVisible={activeView !== 'messages'} 
      />

      <Sidebar
        activeView={activeView}
        onChangeView={setActiveView}
        isLoggedIn={isLoggedIn}
        username={displayName}
        onLoginClick={() => setIsLoginModalOpen(true)}
        onLogout={handleLogout}
        onSettingsClick={() => setIsSettingsOpen(true)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <div
        className="flex-1 min-h-screen relative z-10 transition-all duration-300"
        style={{ marginLeft: sidebarWidth }}
      >
        <Header
          onSearch={setSearchQuery}
          username={displayName}
          initial={initial}
          isLoggedIn={isLoggedIn}
          notifications={notifications}
          unreadCount={unreadCount}
          onMarkRead={markAsRead}
          onMarkAllRead={markAllRead}
          onClearNotifs={clearNotifs}
        />

        {/* Tagline Banner - responsive */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-subtle/50 bg-surface/30 backdrop-blur-sm">
          <p className="text-[10px] sm:text-xs text-mutedtext font-mono-data tracking-wider text-center truncate">
            <span className="text-purple">tudu</span>
            <span className="text-white">yu</span>
            <span className="text-mutedtext mx-1.5 sm:mx-2">—</span>
            <span className="italic">to do for you and yourself</span>
          </p>
        </div>

        <main className="p-4 sm:p-6 space-y-4 sm:space-y-6 max-w-[1600px] mx-auto">
          {(activeView === 'dashboard' || activeView === 'board') && (
            <StatsCards
              total={stats.total}
              completed={stats.completed}
              inProgress={stats.inProgress}
              highPriority={stats.highPriority}
            />
          )}

          {activeView === 'board' && (
            <div className="flex gap-6">
              <div className="flex-1 min-w-0">
                {tasks.length === 0 && projects.length === 0 && (
                  <EmptyWorkspace
                    onAddTask={openNewTaskModal}
                    onAddProject={() => {
                      setActiveView('projects');
                      setIsProjectCreatorOpen(true);
                    }}
                    onOpenAssistant={() => setActiveView('messages')}
                  />
                )}
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base sm:text-lg font-display font-bold text-white">Task Board</h2>
                  <button
                    onClick={openNewTaskModal}
                    className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-void bg-gradient-primary hover:shadow-glow-sm transition-all"
                  >
                    <span className="hidden sm:inline">+ New Task</span>
                    <span className="sm:hidden">+ Add</span>
                  </button>
                </div>
                <KanbanBoard
                  tasks={tasks}
                  searchQuery={searchQuery}
                  onToggle={toggleComplete}
                  onDelete={handleDelete}
                  onMove={moveTask}
                  onEdit={task => {
                    setEditingTask(task);
                    setIsTaskModalOpen(true);
                  }}
                  onAddClick={openNewTaskModal}
                />
              </div>
              <RightPanel tasks={tasks} onAddClick={openNewTaskModal} />
            </div>
          )}

          {activeView === 'dashboard' && (
            <div className="flex gap-6">
              <div className="flex-1 min-w-0 space-y-6">
                <AnalyticsView tasks={tasks} stats={stats} />
              </div>
              <RightPanel tasks={tasks} onAddClick={openNewTaskModal} />
            </div>
          )}

          {activeView === 'analytics' && (
            <div className="flex gap-6">
              <div className="flex-1 min-w-0">
                <AnalyticsView tasks={tasks} stats={stats} />
              </div>
              <RightPanel tasks={tasks} onAddClick={openNewTaskModal} />
            </div>
          )}

          {activeView === 'calendar' && <CalendarView tasks={tasks} />}

          {activeView === 'projects' && (
            <ProjectsView
              tasks={tasks}
              projects={projects}
              onAddProject={addProject}
              startCreating={isProjectCreatorOpen}
              onStartCreatingChange={setIsProjectCreatorOpen}
            />
          )}

          {activeView === 'messages' && (
            <MessagesView
              key={user?.id || 'guest'}
              tasks={tasks}
              stats={stats}
              onAddTask={handleAddTask}
              onDeleteTask={handleDelete}
              userId={user?.id}
            />
          )}
        </main>

        <footer className="px-4 sm:px-6 py-4 sm:py-6 border-t border-subtle/50 mt-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-display font-bold text-white">
                tudu<span className="text-gradient-primary">yu</span>
              </span>
              <span className="text-[9px] sm:text-[10px] text-mutedtext">2025</span>
            </div>
            <p className="text-[9px] sm:text-xs text-mutedtext italic truncate ml-4">to do for you and yourself</p>
          </div>
        </footer>
      </div>
    </div>
    </ThemeProvider>
  );
}
