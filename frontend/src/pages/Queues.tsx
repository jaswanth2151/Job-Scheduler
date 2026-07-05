import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Plus, Play, Pause, Archive, Trash2, Search, ListTree, Edit, Folder } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import api from '@/lib/api';

const createQueueSchema = z.object({
  name: z.string().min(2, 'Queue name is required').regex(/^[a-z0-9-]+$/, 'Use lowercase letters, numbers, hyphens only'),
  description: z.string().optional(),
  priority: z.number().min(1).max(10).default(5),
  concurrencyLimit: z.number().min(1).max(200).default(10),
  maxRetries: z.number().min(0).max(20).default(3),
  retryStrategy: z.enum(['FIXED', 'LINEAR', 'EXPONENTIAL']).default('EXPONENTIAL'),
});

type CreateQueueFormValues = z.infer<typeof createQueueSchema>;

export function Queues() {
  const [queues, setQueues] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingQueues, setLoadingQueues] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<any>({
    resolver: zodResolver(createQueueSchema),
    defaultValues: { priority: 5, concurrencyLimit: 10, maxRetries: 3, retryStrategy: 'EXPONENTIAL' }
  });

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get('/projects');
        setProjects(res.data.data);
        if (res.data.data.length > 0) {
          setSelectedProjectId(res.data.data[0].id);
        }
      } catch (error) {
        toast.error('Failed to fetch projects');
      } finally {
        setLoadingProjects(false);
      }
    };
    fetchProjects();
  }, []);

  useEffect(() => {
    if (!selectedProjectId) return;
    const fetchQueues = async () => {
      setLoadingQueues(true);
      try {
        const res = await api.get(`/queues/${selectedProjectId}`);
        setQueues(res.data.data || []);
      } catch (error) {
        toast.error('Failed to fetch queues');
        setQueues([]);
      } finally {
        setLoadingQueues(false);
      }
    };
    fetchQueues();
  }, [selectedProjectId]);

  const onCreateQueue = async (data: any) => {
    if (!selectedProjectId) {
      toast.error('Please select a project first');
      return;
    }
    try {
      await api.post('/queues', {
        ...data,
        projectId: selectedProjectId
      });
      toast.success(`Queue "${data.name}" created successfully!`);
      setShowCreate(false);
      reset();
      
      // Refresh queues
      const res = await api.get(`/queues/${selectedProjectId}`);
      setQueues(res.data.data || []);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create queue');
    }
  };

  const handleTogglePause = async (queue: any) => {
    try {
      await api.patch(`/queues/${queue.id}`, { isPaused: !queue.isPaused });
      setQueues(prev => prev.map(q => q.id === queue.id ? { ...q, isPaused: !q.isPaused } : q));
      toast.success(`Queue "${queue.name}" ${queue.isPaused ? 'resumed' : 'paused'}`);
    } catch (error) {
      toast.error('Failed to update queue status');
    }
  };

  const handleDelete = async (id: string) => {
    toast.error('Queue deletion not implemented in backend yet');
    setDeleteConfirm(null);
  };

  const filtered = queues.filter(q => q.name.toLowerCase().includes(search.toLowerCase()));

  if (loadingProjects) {
    return <div className="text-center py-12 text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Queues</h1>
          <p className="text-muted-foreground mt-2">Manage job queues, concurrency, and retry policies.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-card border border-white/10 px-3 py-1.5 rounded-lg">
            <Folder className="w-4 h-4 text-muted-foreground" />
            <select 
              value={selectedProjectId} 
              onChange={e => setSelectedProjectId(e.target.value)}
              className="bg-transparent text-sm font-medium focus:outline-none min-w-[150px]"
            >
              {projects.length === 0 && <option value="">No projects found</option>}
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <Button onClick={() => setShowCreate(true)} disabled={!selectedProjectId}><Plus className="w-4 h-4 mr-2" /> Create Queue</Button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Queues" value={queues.length} />
        <StatCard label="Active Queues" value={queues.filter(q => !q.isPaused).length} />
        <StatCard label="Total Waiting" value={0} /> {/* Need job endpoints to populate */}
        <StatCard label="Total Running" value={0} />
      </div>

      {/* Create Queue Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-card border border-white/10 rounded-2xl p-8 w-full max-w-lg shadow-2xl">
            <h2 className="text-xl font-bold mb-6">Create New Queue</h2>
            <form onSubmit={handleSubmit(onCreateQueue)} className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm font-medium">Queue Name</label>
                <input {...register("name")} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" placeholder="email-notifications" />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message as string}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Description</label>
                <input {...register("description")} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" placeholder="Optional description..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium">Priority (1–10)</label>
                  <input type="number" {...register("priority", { valueAsNumber: true })} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium">Concurrency</label>
                  <input type="number" {...register("concurrencyLimit", { valueAsNumber: true })} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium">Max Retries</label>
                  <input type="number" {...register("maxRetries", { valueAsNumber: true })} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium">Retry Strategy</label>
                  <select {...register("retryStrategy")} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm">
                    <option value="FIXED">Fixed Delay</option>
                    <option value="LINEAR">Linear Backoff</option>
                    <option value="EXPONENTIAL">Exponential Backoff</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="submit" className="flex-1">Create Queue</Button>
                <Button type="button" variant="outline" className="flex-1" onClick={() => { setShowCreate(false); reset(); }}>Cancel</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Dialog */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-card border border-white/10 rounded-2xl p-8 w-full max-w-sm shadow-2xl text-center">
            <Trash2 className="mx-auto h-10 w-10 text-red-500 mb-4" />
            <h2 className="text-lg font-bold mb-2">Delete Queue?</h2>
            <p className="text-sm text-muted-foreground mb-6">This action is irreversible. All jobs in this queue will be lost.</p>
            <div className="flex gap-3">
              <Button variant="destructive" className="flex-1" onClick={() => handleDelete(deleteConfirm)}>Delete</Button>
              <Button variant="outline" className="flex-1" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All Queues</CardTitle>
              <CardDescription>Overview of all queues for the selected project.</CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <input type="text" placeholder="Search queues..." className="w-full pl-9 pr-4 py-2 text-sm border rounded-md border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-white/5 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-muted-foreground text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 text-left">Queue Name</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-center">Priority</th>
                  <th className="px-4 py-3 text-center">Concurrency</th>
                  <th className="px-4 py-3 text-center">Waiting</th>
                  <th className="px-4 py-3 text-center">Running</th>
                  <th className="px-4 py-3 text-center">Completed</th>
                  <th className="px-4 py-3 text-center">Failed</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loadingQueues ? (
                  <tr><td colSpan={9} className="py-12 text-center text-muted-foreground">Loading queues...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={9} className="py-12 text-center text-muted-foreground">
                    <ListTree className="mx-auto h-8 w-8 mb-3 opacity-40" />
                    No queues found.
                  </td></tr>
                ) : filtered.map(queue => (
                  <tr key={queue.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 font-medium font-mono text-sm">{queue.name}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${queue.isPaused ? 'bg-yellow-500/10 text-yellow-500' : 'bg-green-500/10 text-green-500'}`}>
                        {queue.isPaused ? '⏸ Paused' : '▶ Active'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">{queue.priority}</td>
                    <td className="px-4 py-3 text-center">{queue.concurrencyLimit}</td>
                    <td className="px-4 py-3 text-center text-yellow-500 font-medium">0</td>
                    <td className="px-4 py-3 text-center text-blue-500 font-medium">0</td>
                    <td className="px-4 py-3 text-center text-green-500 font-medium">0</td>
                    <td className="px-4 py-3 text-center text-red-500 font-medium">0</td>
                    <td className="px-4 py-3 text-right space-x-1">
                      <Button variant="ghost" size="icon" title={queue.isPaused ? "Resume" : "Pause"} onClick={() => handleTogglePause(queue)}>
                        {queue.isPaused ? <Play className="h-4 w-4 text-green-500" /> : <Pause className="h-4 w-4 text-yellow-500" />}
                      </Button>
                      <Button variant="ghost" size="icon" title="Edit"><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" title="Archive"><Archive className="h-4 w-4 text-muted-foreground" /></Button>
                      <Button variant="ghost" size="icon" title="Delete" onClick={() => setDeleteConfirm(queue.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-white/5 bg-card/40 p-4">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}
