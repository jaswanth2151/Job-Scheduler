import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, ListTree, CheckSquare, Activity, 
  Settings, Bell, Users, Folder, AlertOctagon, 
  TerminalSquare, RefreshCcw, BarChart, User, LogOut 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import api from '@/lib/api';

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<{name: string, email: string} | null>(null);

  useEffect(() => {
    api.get('/auth/me').then(res => {
      setUser(res.data.data.user);
    }).catch(console.error);
  }, []);

  const initials = user?.name ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U';

  const handleLogout = () => {
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
    navigate('/');
  };

  const navigation = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Organizations', href: '/dashboard/organizations', icon: Users },
    { name: 'Projects', href: '/dashboard/projects', icon: Folder },
    { name: 'Queues', href: '/dashboard/queues', icon: ListTree },
    { name: 'Jobs', href: '/dashboard/jobs', icon: CheckSquare },
    { name: 'Workers', href: '/dashboard/workers', icon: Activity },
    { name: 'Dead Letter Queue', href: '/dashboard/dlq', icon: AlertOctagon },
    { name: 'Execution Logs', href: '/dashboard/logs', icon: TerminalSquare },
    { name: 'Retry History', href: '/dashboard/retries', icon: RefreshCcw },
    { name: 'Analytics', href: '/dashboard/analytics', icon: BarChart },
    { name: 'Notifications', href: '/dashboard/notifications', icon: Bell },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
    { name: 'Profile', href: '/dashboard/profile', icon: User },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-background relative">
      {/* Global Dashboard Ambient Glows */}
      <div className="absolute top-0 left-1/2 w-[800px] h-[600px] bg-primary/5 rounded-full blur-[150px] pointer-events-none -translate-x-1/2" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[150px] pointer-events-none" />

      {/* Sidebar */}
      <div className="hidden md:flex md:flex-shrink-0 relative z-20">
        <div className="flex flex-col w-64 border-r border-white/5 bg-card/40 backdrop-blur-2xl h-full">
          <div className="flex items-center h-16 px-6 border-b border-white/5 flex-shrink-0">
            <Activity className="w-6 h-6 text-primary mr-2 drop-shadow-[0_0_8px_rgba(37,99,235,0.5)]" />
            <span className="text-lg font-bold tracking-tight text-foreground/90">JobScheduler</span>
          </div>
          <div className="flex flex-col flex-grow px-4 py-4 overflow-y-auto">
            <nav className="flex-1 space-y-1">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href || 
                  (item.href !== '/dashboard' && location.pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={cn(
                      isActive
                        ? 'bg-primary/10 text-primary border border-primary/20 shadow-[0_0_15px_rgba(37,99,235,0.1)]'
                        : 'text-muted-foreground hover:bg-white/5 hover:text-foreground border border-transparent',
                      'group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200'
                    )}
                  >
                    <item.icon
                      className={cn(
                        isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground',
                        'mr-3 flex-shrink-0 h-4 w-4 transition-colors duration-200'
                      )}
                      aria-hidden="true"
                    />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="p-4 border-t border-white/5 flex-shrink-0">
            <button
              onClick={handleLogout}
              className="group flex items-center w-full px-3 py-2 text-sm font-medium rounded-lg text-muted-foreground hover:bg-red-500/10 hover:text-red-500 transition-all duration-200"
            >
              <LogOut className="mr-3 flex-shrink-0 h-4 w-4" aria-hidden="true" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-col flex-1 w-0 overflow-hidden relative z-10">
        {/* Top Bar */}
        <div className="flex flex-shrink-0 h-16 bg-card/40 backdrop-blur-xl border-b border-white/5 shadow-sm">
          <div className="flex justify-between flex-1 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center">
              <span className="text-sm text-muted-foreground hidden sm:block">
                {location.pathname.split('/').filter(Boolean).join(' / ')}
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <Link to="/dashboard/notifications" className="p-2 text-muted-foreground hover:text-primary transition-colors rounded-full hover:bg-primary/10">
                <Bell className="w-5 h-5" />
              </Link>
              <Link to="/dashboard/settings" className="p-2 text-muted-foreground hover:text-primary transition-colors rounded-full hover:bg-primary/10">
                <Settings className="w-5 h-5" />
              </Link>
              <Link to="/dashboard/profile" className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-[0_0_10px_rgba(37,99,235,0.3)] ring-2 ring-background hover:ring-primary transition-all" title={user?.name}>
                {initials}
              </Link>
            </div>
          </div>
        </div>

        <main className="flex-1 relative overflow-y-auto focus:outline-none">
          <div className="py-8 px-4 sm:px-6 md:px-8 max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
