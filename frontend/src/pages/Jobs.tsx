import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Plus, Search, RefreshCcw, XCircle, Copy, TerminalSquare, CheckSquare, Trash2, ChevronLeft, ChevronRight, Folder, ListTree } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import api from '@/lib/api';

const createJobSchema = z.object({
  name: z.string().min(2, 'Job name is required'),
  jobType: z.enum(['IMMEDIATE', 'DELAYED', 'SCHEDULED', 'RECURRING', 'BATCH']),
  payload: z.string().refine(val => { try { JSON.parse(val); return true; } catch { return false; } }, 'Must be valid JSON'),
  priority: z.number().min(1).max(10).default(5),
  maxRetries: z.number().min(0).max(20).default(3),
  retryStrategy: z.enum(['FIXED', 'LINEAR', 'EXPONENTIAL']).default('EXPONENTIAL'),
  delayMs: z.number().optional(),
  cronExpression: z.string().optional(),
});

type CreateJobFormValues = z.infer<typeof createJobSchema>;

const STATUS_STYLES: Record<string, string> = {
  QUEUED: 'bg-blue-500/10 text-blue-400',
  SCHEDULED: 'bg-purple-500/10 text-purple-400',
  CLAIMED: 'bg-indigo-500/10 text-indigo-400',
  RUNNING: 'bg-amber-500/10 text-amber-400',
  COMPLETED: 'bg-green-500/10 text-green-400',
  FAILED: 'bg-red-500/10 text-red-400',
  CANCELLED: 'bg-gray-500/10 text-gray-400',
};

const PAGE_SIZE = 10;

export function Jobs() {
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [queues, setQueues] = useState<any[]>([]);
  const [selectedQueueId, setSelectedQueueId] = useState<string>('');
  const [jobs, setJobs] = useState<any[]>([]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showCreate, setShowCreate] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [logsJob, setLogsJob] = useState<any | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<any>({
    resolver: zodResolver(createJobSchema),
    defaultValues: { jobType: 'IMMEDIATE', payload: '{}', priority: 5, maxRetries: 3, retryStrategy: 'EXPONENTIAL' }
  });
  const jobType = watch('jobType');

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
      }
    };
    fetchProjects();
  }, []);

  useEffect(() => {
    if (!selectedProjectId) return;
    const fetchQueues = async () => {
      try {
        const res = await api.get(`/queues/${selectedProjectId}`);
        setQueues(res.data.data || []);
        if (res.data.data && res.data.data.length > 0) {
          setSelectedQueueId(res.data.data[0].id);
        } else {
          setSelectedQueueId('');
        }
      } catch (error) {
        setQueues([]);
        setSelectedQueueId('');
      }
    };
    fetchQueues();
  }, [selectedProjectId]);

  useEffect(() => {
    if (!selectedQueueId) {
      setJobs([]);
      return;
    }
    const fetchJobs = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/jobs/${selectedQueueId}`);
        setJobs(res.data.data || []);
      } catch (error) {
        toast.error('Failed to fetch jobs');
        setJobs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, [selectedQueueId]);

  const onCreateJob = async (data: any) => {
    if (!selectedQueueId) {
      toast.error('Please select a queue first');
      return;
    }
    try {
      await api.post('/jobs', {
        ...data,
        queueId: selectedQueueId,
        payload: JSON.parse(data.payload),
      });
      toast.success(`Job "${data.name}" created!`);
      setShowCreate(false);
      reset();
      
      // refresh jobs
      const res = await api.get(`/jobs/${selectedQueueId}`);
      setJobs(res.data.data || []);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create job');
    }
  };

  const handleRetry = async (job: any) => {
    toast.error('Retry job not implemented in backend yet');
  };

  const handleCancel = async (job: any) => {
    try {
      await api.post(`/jobs/${job.id}/cancel`);
      toast.info(`Job "${job.name || job.id}" cancelled`);
      setJobs(prev => prev.map(j => j.id === job.id ? { ...j, status: 'CANCELLED' } : j));
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to cancel job');
    }
  };

  const handleClone = (job: any) => {
    toast.error('Clone not implemented in backend yet');
  };

  const handleDelete = (id: string) => {
    toast.error('Delete job not implemented in backend yet');
    setDeleteConfirm(null);
  };

  const filtered = jobs
    .filter(j => statusFilter === 'ALL' || j.status === statusFilter)
    .filter(j => (j.id || '').toLowerCase().includes(search.toLowerCase()) || (j.status || '').toLowerCase().includes(search.toLowerCase()));

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1;
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Jobs</h1>
          <p className="text-muted-foreground mt-2">View, filter, and manage all asynchronous tasks.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-card border border-white/10 px-3 py-1.5 rounded-lg">
            <Folder className="w-4 h-4 text-muted-foreground" />
            <select 
              value={selectedProjectId} 
              onChange={e => setSelectedProjectId(e.target.value)}
              className="bg-transparent text-sm font-medium focus:outline-none min-w-[120px]"
            >
              {projects.length === 0 && <option value="">No projects</option>}
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2 bg-card border border-white/10 px-3 py-1.5 rounded-lg">
            <ListTree className="w-4 h-4 text-muted-foreground" />
            <select 
              value={selectedQueueId} 
              onChange={e => setSelectedQueueId(e.target.value)}
              className="bg-transparent text-sm font-medium focus:outline-none min-w-[120px]"
            >
              {queues.length === 0 && <option value="">No queues</option>}
              {queues.map(q => (
                <option key={q.id} value={q.id}>{q.name}</option>
              ))}
            </select>
          </div>
          <Button onClick={() => setShowCreate(true)} disabled={!selectedQueueId}><Plus className="w-4 h-4 mr-2" /> Create Job</Button>
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {['ALL', 'QUEUED', 'SCHEDULED', 'RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED'].map(s => (
          <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${statusFilter === s ? 'bg-primary text-white' : 'bg-white/5 text-muted-foreground hover:bg-white/10'}`}>
            {s}
          </button>
        ))}
      </div>

      {/* Create Job Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-card border border-white/10 rounded-2xl p-8 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-6">Create New Job</h2>
            <form onSubmit={handleSubmit(onCreateJob)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1 col-span-2">
                  <label className="text-sm font-medium">Job Name / Identifier</label>
                  <input {...register("name")} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" placeholder="e.g. send-weekly-report" />
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message as string}</p>}
                </div>
                <div className="space-y-1 col-span-2">
                  <label className="text-sm font-medium">Job Type</label>
                  <select {...register("jobType")} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm">
                    <option value="IMMEDIATE">Immediate</option>
                    <option value="DELAYED">Delayed</option>
                    <option value="SCHEDULED">Scheduled</option>
                    <option value="RECURRING">Recurring (Cron)</option>
                    <option value="BATCH">Batch</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium">Payload (JSON)</label>
                <textarea {...register("payload")} rows={4} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm font-mono" placeholder='{ "userId": "123", "action": "send" }' />
                {errors.payload && <p className="text-red-500 text-xs mt-1">{errors.payload.message as string}</p>}
              </div>

              {jobType === 'DELAYED' && (
                <div className="space-y-1">
                  <label className="text-sm font-medium">Delay (milliseconds)</label>
                  <input type="number" {...register("delayMs", { valueAsNumber: true })} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" placeholder="60000" />
                </div>
              )}

              {jobType === 'RECURRING' && (
                <div className="space-y-1">
                  <label className="text-sm font-medium">Cron Expression</label>
                  <input {...register("cronExpression")} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm font-mono" placeholder="0 9 * * MON-FRI" />
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-sm font-medium">Priority</label>
                  <input type="number" {...register("priority", { valueAsNumber: true })} min={1} max={10} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium">Max Retries</label>
                  <input type="number" {...register("maxRetries", { valueAsNumber: true })} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium">Retry Strategy</label>
                  <select {...register("retryStrategy")} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm">
                    <option value="FIXED">Fixed</option>
                    <option value="LINEAR">Linear</option>
                    <option value="EXPONENTIAL">Exponential</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="submit" className="flex-1">Create Job</Button>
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
            <h2 className="text-lg font-bold mb-2">Delete Job?</h2>
            <p className="text-sm text-muted-foreground mb-6">This will permanently delete this job record.</p>
            <div className="flex gap-3">
              <Button variant="destructive" className="flex-1" onClick={() => handleDelete(deleteConfirm)}>Delete</Button>
              <Button variant="outline" className="flex-1" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}

      {/* Logs Drawer */}
      {logsJob && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/50" onClick={() => setLogsJob(null)} />
          <div className="relative bg-card border-l border-white/10 w-full max-w-lg h-full overflow-y-auto p-6 shadow-2xl z-10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold">Execution Logs</h2>
              <button onClick={() => setLogsJob(null)} className="text-muted-foreground hover:text-foreground">✕</button>
            </div>
            <div className="space-y-2 text-xs font-mono">
              <p className="text-muted-foreground">Job ID: <span className="text-foreground">{logsJob.id}</span></p>
              <p className="text-muted-foreground">Status: <span className={STATUS_STYLES[logsJob.status] || 'text-white'}>{logsJob.status}</span></p>
              <p className="text-muted-foreground">Retry Count: <span className="text-foreground">{logsJob.retryCount || 0}</span></p>
              <p className="text-muted-foreground">Payload: <span className="text-foreground">{JSON.stringify(logsJob.payload)}</span></p>
              <div className="mt-4 bg-background rounded-lg p-4 space-y-1">
                <p className="text-muted-foreground">Logs feature requires worker connection</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Job Executions</CardTitle>
              <CardDescription>{filtered.length} jobs found for this queue</CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <input type="text" placeholder="Search jobs..." className="w-full pl-9 pr-4 py-2 text-sm border rounded-md border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-white/5 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-muted-foreground text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 text-left">Job ID</th>
                  <th className="px-4 py-3 text-left">Payload Type</th>
                  <th className="px-4 py-3 text-center">Priority</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Created</th>
                  <th className="px-4 py-3 text-center">Retries</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr><td colSpan={7} className="py-12 text-center text-muted-foreground">Loading jobs...</td></tr>
                ) : paginated.length === 0 ? (
                  <tr><td colSpan={7} className="py-12 text-center text-muted-foreground">
                    <CheckSquare className="mx-auto h-8 w-8 mb-3 opacity-40" />
                    No jobs found in this queue. Create one to get started.
                  </td></tr>
                ) : paginated.map(job => (
                  <tr key={job.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 font-medium font-mono text-xs max-w-[150px] truncate" title={job.id}>{job.id}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{job.payload ? 'JSON' : 'Empty'}</td>
                    <td className="px-4 py-3 text-center">{job.priority}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[job.status] || 'bg-gray-500/10 text-gray-400'}`}>{job.status}</span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(job.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-3 text-center">{job.retryCount || 0}</td>
                    <td className="px-4 py-3 text-right space-x-1">
                      <Button variant="ghost" size="icon" title="View Logs" onClick={() => setLogsJob(job)}><TerminalSquare className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" title="Retry" onClick={() => handleRetry(job)} disabled={job.status === 'RUNNING'}><RefreshCcw className="h-4 w-4 text-blue-500" /></Button>
                      <Button variant="ghost" size="icon" title="Clone" onClick={() => handleClone(job)}><Copy className="h-4 w-4 text-muted-foreground" /></Button>
                      <Button variant="ghost" size="icon" title="Cancel" onClick={() => handleCancel(job)} disabled={job.status === 'COMPLETED' || job.status === 'CANCELLED'}><XCircle className="h-4 w-4 text-destructive" /></Button>
                      <Button variant="ghost" size="icon" title="Delete" onClick={() => setDeleteConfirm(job.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground">Page {page} of {totalPages}</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}><ChevronLeft className="h-4 w-4" /></Button>
                <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}><ChevronRight className="h-4 w-4" /></Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
