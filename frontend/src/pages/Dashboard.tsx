import { Activity, CheckSquare, ListTree, Server, AlertOctagon, BarChart } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { LineChart, Line, AreaChart, Area, BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useState, useEffect } from 'react';
import api from '@/lib/api';

const COLORS = ['#10b981', '#ef4444'];

export function Dashboard() {
  const [stats, setStats] = useState({
    totalJobs: 0,
    completedJobs: 0,
    failedJobs: 0,
    activeWorkers: 0,
    activeQueues: 0,
    successRate: '0.00',
    failureRate: '0.00'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/analytics');
        setStats(res.data.data);
      } catch (error) {
        console.error('Failed to fetch analytics', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAnalytics();
    const interval = setInterval(fetchAnalytics, 10000); // refresh every 10s
    return () => clearInterval(interval);
  }, []);

  const successData = stats.totalJobs > 0 ? [
    { name: 'Success', value: parseFloat(stats.successRate) },
    { name: 'Failure', value: parseFloat(stats.failureRate) },
  ] : [];

  // Note: Backend doesn't currently provide time-series data for these, using empty arrays to avoid mock data
  const timeSeriesData: any[] = [];
  const workerData: any[] = [];

  if (loading) {
    return <div className="text-center py-12 text-muted-foreground">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-2">Real-time metrics and system health across your platform.</p>
      </div>

      {/* Primary Metrics */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4 lg:grid-cols-6">
        <MetricCard title="Running Jobs" value={0 /* Need running endpoint */} icon={<Activity className="text-blue-500 w-4 h-4" />} />
        <MetricCard title="Total Jobs" value={stats.totalJobs} icon={<CheckSquare className="text-yellow-500 w-4 h-4" />} />
        <MetricCard title="Active Workers" value={stats.activeWorkers} icon={<Server className="text-green-500 w-4 h-4" />} />
        <MetricCard title="Success Rate" value={`${stats.successRate}%`} icon={<BarChart className="text-primary w-4 h-4" />} />
        <MetricCard title="Throughput" value="N/A" icon={<ListTree className="text-purple-500 w-4 h-4" />} />
        <MetricCard title="DLQ Count" value={0 /* Need DLQ endpoint */} icon={<AlertOctagon className="text-red-500 w-4 h-4" />} />
      </div>

      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        <MetricCard title="Completed Jobs" value={stats.completedJobs.toLocaleString()} />
        <MetricCard title="Failed Jobs" value={stats.failedJobs.toLocaleString()} />
        <MetricCard title="Active Queues" value={stats.activeQueues} />
        <MetricCard title="Avg Execution" value="N/A" />
      </div>

      {/* Analytics Charts */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Jobs Per Minute</CardTitle>
            <CardDescription>Total jobs processed over the last 30 minutes. (Requires Time-Series Backend)</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {timeSeriesData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timeSeriesData}>
                  <defs>
                    <linearGradient id="colorJobs" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.3} />
                  <XAxis dataKey="time" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', background: '#1f2937', color: '#fff' }} />
                  <Area type="monotone" dataKey="jobs" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorJobs)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm border border-dashed border-white/10 rounded-lg">No time-series data available</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Queue Throughput (k/min)</CardTitle>
            <CardDescription>Data processing velocity across all queues. (Requires Time-Series Backend)</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {timeSeriesData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.3} />
                  <XAxis dataKey="time" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', background: '#1f2937', color: '#fff' }} />
                  <Line type="monotone" dataKey="throughput" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm border border-dashed border-white/10 rounded-lg">No time-series data available</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Worker Utilization (%)</CardTitle>
            <CardDescription>Real-time resource usage per active worker.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {workerData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RechartsBarChart data={workerData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#374151" opacity={0.3} />
                  <XAxis type="number" domain={[0, 100]} stroke="#6b7280" fontSize={12} />
                  <YAxis dataKey="worker" type="category" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} width={100} />
                  <Tooltip cursor={{ fill: '#374151', opacity: 0.2 }} contentStyle={{ borderRadius: '8px', border: 'none', background: '#1f2937', color: '#fff' }} />
                  <Bar dataKey="util" fill="#10b981" radius={[0, 4, 4, 0]} />
                </RechartsBarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm border border-dashed border-white/10 rounded-lg">No active workers with metrics</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Success vs Failure Rate</CardTitle>
            <CardDescription>Historical execution reliability over the last 24h.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center relative">
            {successData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={successData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                      {successData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', background: '#1f2937', color: '#fff' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-3xl font-bold text-green-500">{stats.successRate}%</span>
                  <span className="text-xs text-muted-foreground">Success</span>
                </div>
              </>
            ) : (
              <div className="h-full w-full flex items-center justify-center text-muted-foreground text-sm border border-dashed border-white/10 rounded-lg">No jobs completed yet</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon }: { title: string, value: string | number, icon?: React.ReactNode }) {
  return (
    <Card className="bg-card/40 backdrop-blur-sm border-white/5">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 pt-4">
        <CardTitle className="text-xs font-medium text-muted-foreground">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent className="px-4 pb-4">
        <div className="text-xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}
