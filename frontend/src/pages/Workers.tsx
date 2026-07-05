import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Activity, Server, RefreshCw, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

export function Workers() {
  const [workers, setWorkers] = useState<any[]>([
    { id: 'worker-a1b2c3d4', status: 'ACTIVE', currentJobs: 4, concurrencyLimit: 10, cpuUsage: 45.2, memoryUsage: 1024.5, lastSeen: new Date().toISOString() },
    { id: 'worker-e5f6g7h8', status: 'IDLE', currentJobs: 0, concurrencyLimit: 5, cpuUsage: 2.1, memoryUsage: 256.0, lastSeen: new Date(Date.now() - 5000).toISOString() },
    { id: 'worker-i9j0k1l2', status: 'OFFLINE', currentJobs: 0, concurrencyLimit: 20, cpuUsage: 0, memoryUsage: 0, lastSeen: new Date(Date.now() - 1000 * 60 * 5).toISOString() },
  ]);

  const handleRestart = (id: string) => {
    toast.success(`Worker ${id.split('-')[1]} restarted successfully`);
  };

  const getStatusColor = (status: string) => {
    if (status === 'ACTIVE') return 'text-green-500 bg-green-500/10';
    if (status === 'IDLE') return 'text-yellow-500 bg-yellow-500/10';
    return 'text-red-500 bg-red-500/10';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Workers</h1>
        <p className="text-muted-foreground mt-2">Monitor worker nodes and their system health.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {workers.length === 0 ? (
          <div className="col-span-full border border-border rounded-lg bg-card p-12 text-center flex flex-col items-center">
            <Server className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />
            <h3 className="text-lg font-medium">No Active Workers</h3>
            <p className="text-muted-foreground mt-1">Start a worker node to see it appear here.</p>
          </div>
        ) : (
          workers.map(worker => (
            <Card key={worker.id}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium font-mono truncate">{worker.id.split('-')[0]}</CardTitle>
                <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold ${getStatusColor(worker.status)}`}>
                  {worker.status}
                </span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{worker.currentJobs} / {worker.concurrencyLimit}</div>
                <p className="text-xs text-muted-foreground mt-1">Active Jobs</p>
                
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-2"><Activity className="h-3 w-3"/> CPU Usage</span>
                    <span className="font-medium">{(worker.cpuUsage || 0).toFixed(1)}%</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-2"><Server className="h-3 w-3"/> Memory</span>
                    <span className="font-medium">{(worker.memoryUsage || 0).toFixed(1)} MB</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-2">Last Seen</span>
                    <span className="font-medium">{new Date(worker.lastSeen).toLocaleTimeString()}</span>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleRestart(worker.id)} className="gap-2">
                    <RefreshCw className="h-3 w-3" /> Restart
                  </Button>
                  <Button variant="secondary" size="sm" className="gap-2">
                    <Eye className="h-3 w-3" /> View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
