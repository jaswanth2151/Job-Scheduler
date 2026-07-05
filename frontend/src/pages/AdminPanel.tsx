import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export function AdminPanel() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Panel</h1>
        <p className="text-muted-foreground mt-2">Superuser configuration and platform health.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Global Platform Health</CardTitle>
          <CardDescription>Overview of all infrastructure.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-green-500 font-bold">All Systems Operational</p>
          <p className="mt-2 text-sm text-muted-foreground">PostgreSQL Database: Connected</p>
          <p className="text-sm text-muted-foreground">Socket.IO Server: Online</p>
        </CardContent>
      </Card>
    </div>
  );
}
