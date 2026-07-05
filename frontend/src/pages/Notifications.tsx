import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, CheckCircle2, XCircle, AlertTriangle, Info, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const mockNotifications: any[] = [];

const ICON_MAP: Record<string, any> = {
  success: <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />,
  error: <XCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />,
  warning: <AlertTriangle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />,
  info: <Info className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />,
};

export function Notifications() {
  const [notifications, setNotifications] = useState(mockNotifications);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    toast.success('All notifications marked as read');
  };

  const clearAll = () => {
    setNotifications([]);
    toast.info('All notifications cleared');
  };

  const markRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const deleteNotif = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const displayed = filter === 'unread' ? notifications.filter(n => !n.read) : notifications;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground mt-2">{unreadCount} unread notifications</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={markAllRead}>Mark all read</Button>
          <Button variant="ghost" size="sm" onClick={clearAll}>Clear all</Button>
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setFilter('all')} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${filter === 'all' ? 'bg-primary text-white' : 'bg-white/5 text-muted-foreground hover:bg-white/10'}`}>All ({notifications.length})</button>
        <button onClick={() => setFilter('unread')} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${filter === 'unread' ? 'bg-primary text-white' : 'bg-white/5 text-muted-foreground hover:bg-white/10'}`}>Unread ({unreadCount})</button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {displayed.length === 0 ? (
            <div className="py-16 text-center">
              <Bell className="mx-auto h-10 w-10 text-muted-foreground opacity-40 mb-4" />
              <p className="text-muted-foreground">No notifications found.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {displayed.map(n => (
                <div key={n.id} onClick={() => markRead(n.id)}
                  className={`flex items-start gap-4 p-4 rounded-xl border transition-all cursor-pointer group ${n.read ? 'border-white/5 bg-transparent' : 'border-primary/20 bg-primary/5'}`}>
                  {ICON_MAP[n.type]}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className={`text-sm font-semibold ${n.read ? 'text-foreground' : 'text-foreground'}`}>{n.title}</p>
                      {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />}
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">{n.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">{n.time}</p>
                  </div>
                  <button onClick={e => { e.stopPropagation(); deleteNotif(n.id); }} className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:text-red-500">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
