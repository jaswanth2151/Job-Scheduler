import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TerminalSquare, Search, ChevronLeft, ChevronRight, CheckCircle2, XCircle, Clock } from 'lucide-react';

const mockLogs: any[] = [];

const STATUS_STYLES: Record<string, string> = {
  COMPLETED: 'bg-green-500/10 text-green-400',
  RUNNING: 'bg-amber-500/10 text-amber-400',
  FAILED: 'bg-red-500/10 text-red-400',
};

const PAGE_SIZE = 5;

export function ExecutionLogs() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = mockLogs
    .filter(l => statusFilter === 'ALL' || l.status === statusFilter)
    .filter(l => l.jobName.toLowerCase().includes(search.toLowerCase()) || l.id.toLowerCase().includes(search.toLowerCase()));

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Execution Logs</h1>
        <p className="text-muted-foreground mt-2">Detailed records of every job execution attempt.</p>
      </div>

      <div className="flex gap-2">
        {['ALL', 'COMPLETED', 'RUNNING', 'FAILED'].map(s => (
          <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${statusFilter === s ? 'bg-primary text-white' : 'bg-white/5 text-muted-foreground hover:bg-white/10'}`}>
            {s}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All Executions</CardTitle>
              <CardDescription>{filtered.length} records found</CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <input type="text" placeholder="Search by job name or ID..." className="w-full pl-9 pr-4 py-2 text-sm border rounded-md border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-white/5 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-muted-foreground text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 text-left">Execution ID</th>
                  <th className="px-4 py-3 text-left">Job</th>
                  <th className="px-4 py-3 text-left">Worker</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Started</th>
                  <th className="px-4 py-3 text-left">Duration</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {paginated.length === 0 ? (
                  <tr><td colSpan={7} className="py-12 text-center text-muted-foreground">
                    <TerminalSquare className="mx-auto h-8 w-8 mb-3 opacity-40" />
                    No execution logs found.
                  </td></tr>
                ) : paginated.map(log => (
                  <>
                    <tr key={log.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{log.id}</td>
                      <td className="px-4 py-3 font-medium">{log.jobName}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{log.worker}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[log.status]}`}>
                          {log.status === 'COMPLETED' && <CheckCircle2 className="h-3 w-3" />}
                          {log.status === 'FAILED' && <XCircle className="h-3 w-3" />}
                          {log.status === 'RUNNING' && <Clock className="h-3 w-3" />}
                          {log.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(log.startedAt).toLocaleString()}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{log.durationMs ? `${(log.durationMs / 1000).toFixed(1)}s` : '—'}</td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="ghost" size="sm" onClick={() => setExpanded(expanded === log.id ? null : log.id)}>
                          {expanded === log.id ? 'Hide' : 'View'}
                        </Button>
                      </td>
                    </tr>
                    {expanded === log.id && (
                      <tr key={`${log.id}-expanded`} className="bg-muted/30">
                        <td colSpan={7} className="px-6 py-4">
                          <div className="space-y-3">
                            {log.error && (
                              <div>
                                <p className="text-xs font-semibold text-red-400 mb-1">Error</p>
                                <pre className="text-xs bg-red-500/10 text-red-300 p-3 rounded-lg overflow-x-auto">{log.error}</pre>
                              </div>
                            )}
                            {log.output && (
                              <div>
                                <p className="text-xs font-semibold text-green-400 mb-1">Output</p>
                                <pre className="text-xs bg-green-500/10 text-green-300 p-3 rounded-lg overflow-x-auto">{JSON.stringify(JSON.parse(log.output), null, 2)}</pre>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>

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
