import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertOctagon, RotateCcw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export function DLQ() {
  const [deadJobs, setDeadJobs] = useState<any[]>([
    { id: 'job-9f8d7c6b', queueId: 'email-notifications', reason: 'Connection timeout to SMTP server after 3 attempts', movedAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(), retryCount: 3 },
    { id: 'job-4a5b6c7d', queueId: 'video-processing', reason: 'Out of memory (OOMKilled)', movedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), retryCount: 5 },
  ]);

  const handleDelete = (id: string) => {
    setDeadJobs(prev => prev.filter(job => job.id !== id));
    toast.success('Job permanently deleted');
  };

  const handleRetry = (id: string) => {
    setDeadJobs(prev => prev.filter(job => job.id !== id));
    toast.success('Job pushed back to queue for retry');
  };

  const purgeQueue = () => {
    setDeadJobs([]);
    toast.success('Dead letter queue purged');
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dead Letter Queue</h1>
          <p className="text-muted-foreground mt-2">Manage jobs that have exceeded their maximum retry limits.</p>
        </div>
        <Button variant="destructive" onClick={purgeQueue}><Trash2 className="w-4 h-4 mr-2" /> Purge Queue</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Permanently Failed Jobs</CardTitle>
          <CardDescription>Review and manually retry or delete failed jobs.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-white/5">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Job ID</th>
                  <th className="px-4 py-3 font-medium">Original Queue</th>
                  <th className="px-4 py-3 font-medium">Failure Reason</th>
                  <th className="px-4 py-3 font-medium">Moved At</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {deadJobs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                      <AlertOctagon className="mx-auto h-8 w-8 mb-3 opacity-50" />
                      No jobs in the Dead Letter Queue.
                    </td>
                  </tr>
                ) : (
                  deadJobs.map((job) => (
                    <tr key={job.id}>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{job.id.substring(0, 8)}...</td>
                      <td className="px-4 py-3"><span className="px-2 py-1 bg-white/5 rounded text-xs">{job.queueId}</span></td>
                      <td className="px-4 py-3 text-red-400">{job.reason}</td>
                      <td className="px-4 py-3 text-muted-foreground">{new Date(job.movedAt).toLocaleString()}</td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="ghost" size="sm" title="Retry" onClick={() => handleRetry(job.id)} className="text-blue-500 hover:text-blue-400 hover:bg-blue-500/10"><RotateCcw className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="sm" title="Delete" onClick={() => handleDelete(job.id)} className="text-red-500 hover:text-red-400 hover:bg-red-500/10 ml-2"><Trash2 className="h-4 w-4" /></Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
