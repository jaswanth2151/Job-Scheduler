import { Activity, Shield, Zap } from 'lucide-react';

export function Features() {
  return (
    <div className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Platform Features</h2>
          <p className="mt-4 max-w-2xl text-xl text-muted-foreground mx-auto">
            Built for scale, engineered for reliability.
          </p>
        </div>

        <div className="mt-20">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="pt-6">
              <div className="flow-root bg-card rounded-lg px-6 pb-8 border border-border h-full shadow-sm">
                <div className="-mt-6">
                  <div>
                    <span className="inline-flex items-center justify-center p-3 bg-primary rounded-md shadow-lg">
                      <Zap className="h-6 w-6 text-primary-foreground" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-8 text-lg font-medium tracking-tight">Atomic Locking</h3>
                  <p className="mt-5 text-base text-muted-foreground">
                    Strict exactly-once delivery semantics using PostgreSQL SKIP LOCKED. Never execute the same job twice.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <div className="flow-root bg-card rounded-lg px-6 pb-8 border border-border h-full shadow-sm">
                <div className="-mt-6">
                  <div>
                    <span className="inline-flex items-center justify-center p-3 bg-primary rounded-md shadow-lg">
                      <Shield className="h-6 w-6 text-primary-foreground" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-8 text-lg font-medium tracking-tight">Dead Letter Queue</h3>
                  <p className="mt-5 text-base text-muted-foreground">
                    Automatically route permanently failed jobs to a DLQ after exhausting linear or exponential backoff retries.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <div className="flow-root bg-card rounded-lg px-6 pb-8 border border-border h-full shadow-sm">
                <div className="-mt-6">
                  <div>
                    <span className="inline-flex items-center justify-center p-3 bg-primary rounded-md shadow-lg">
                      <Activity className="h-6 w-6 text-primary-foreground" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-8 text-lg font-medium tracking-tight">Real-time Telemetry</h3>
                  <p className="mt-5 text-base text-muted-foreground">
                    Monitor worker node CPU, Memory, and Queue throughput instantly via Socket.IO WebSocket connections.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
