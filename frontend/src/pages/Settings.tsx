import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RefreshCcw, ListTree, Key, Server, Copy, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

export function Settings() {
  const [showApiKey, setShowApiKey] = useState(false);
  const mockApiKey = 'Coming Soon (Backend Auth Implementation Pending)';

  const copyApiKey = () => {
    navigator.clipboard.writeText(mockApiKey);
    toast.success('API key copied to clipboard');
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-2">Configure platform-wide defaults and integrations.</p>
      </div>

      {/* Queue Defaults */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ListTree className="h-4 w-4 text-primary" /> Queue Defaults
          </CardTitle>
          <CardDescription>Default settings applied to all newly created queues.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium">Default Priority</label>
              <input type="number" defaultValue={5} min={1} max={10} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Default Concurrency</label>
              <input type="number" defaultValue={10} min={1} max={200} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" />
            </div>
          </div>
          <Button size="sm" onClick={() => toast.success('Queue defaults saved')}>Save Queue Defaults</Button>
        </CardContent>
      </Card>

      {/* Retry Defaults */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCcw className="h-4 w-4 text-primary" /> Retry Defaults
          </CardTitle>
          <CardDescription>Default retry behavior for jobs that fail.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium">Max Retry Count</label>
              <input type="number" defaultValue={3} min={0} max={20} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Retry Strategy</label>
              <select className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" defaultValue="EXPONENTIAL">
                <option value="FIXED">Fixed Delay</option>
                <option value="LINEAR">Linear Backoff</option>
                <option value="EXPONENTIAL">Exponential Backoff</option>
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Retry Delay (ms)</label>
            <input type="number" defaultValue={1000} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" />
          </div>
          <Button size="sm" onClick={() => toast.success('Retry defaults saved')}>Save Retry Defaults</Button>
        </CardContent>
      </Card>

      {/* Worker Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="h-4 w-4 text-primary" /> Worker Configuration
          </CardTitle>
          <CardDescription>Global settings for the distributed worker fleet.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium">Heartbeat Interval (ms)</label>
              <input type="number" defaultValue={10000} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Worker Timeout (ms)</label>
              <input type="number" defaultValue={30000} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Poll Interval (ms)</label>
            <input type="number" defaultValue={500} className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" />
          </div>
          <Button size="sm" onClick={() => toast.success('Worker config saved')}>Save Worker Config</Button>
        </CardContent>
      </Card>

      {/* API Keys */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-4 w-4 text-primary" /> API Keys
          </CardTitle>
          <CardDescription>Use these keys to authenticate with the JobScheduler REST API.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 rounded-xl border border-white/10 bg-background/50">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-sm font-semibold">Production API Key</p>
                <p className="text-xs text-muted-foreground">Created Jan 1, 2026 · Never expires</p>
              </div>
              <span className="px-2 py-0.5 rounded-full text-xs bg-green-500/10 text-green-500 font-semibold">Active</span>
            </div>
            <div className="flex items-center gap-2 mt-3">
              <code className={`flex-1 p-2.5 bg-muted rounded-lg text-xs font-mono ${showApiKey ? '' : 'blur-sm select-none'}`}>
                {mockApiKey}
              </code>
              <Button variant="ghost" size="icon" onClick={() => setShowApiKey(!showApiKey)} title="Toggle visibility">
                {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
              <Button variant="ghost" size="icon" onClick={copyApiKey} title="Copy key">
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <Button variant="outline" size="sm">Generate New Key</Button>
        </CardContent>
      </Card>
    </div>
  );
}
