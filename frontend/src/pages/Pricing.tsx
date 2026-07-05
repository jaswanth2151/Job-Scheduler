import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Check, X } from 'lucide-react';

export function Pricing() {
  return (
    <div className="min-h-screen bg-background text-foreground py-24 px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Simple, transparent pricing</h1>
        <p className="mt-4 text-xl text-muted-foreground">Everything you need to run background jobs reliably at scale.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        <div className="border border-border bg-card p-8 rounded-2xl shadow-sm">
          <h3 className="text-2xl font-bold">Developer</h3>
          <p className="mt-4 text-muted-foreground">Perfect for side projects and small startups.</p>
          <div className="mt-6 flex items-baseline text-5xl font-extrabold">
            $0<span className="ml-1 text-xl font-medium text-muted-foreground">/mo</span>
          </div>
          <ul className="mt-8 space-y-4">
            <li className="flex items-center"><Check className="h-5 w-5 text-green-500 mr-3"/> 10,000 jobs per month</li>
            <li className="flex items-center"><Check className="h-5 w-5 text-green-500 mr-3"/> 1 Worker Node</li>
            <li className="flex items-center text-muted-foreground"><X className="h-5 w-5 mr-3"/> Priority Support</li>
          </ul>
          <Button className="w-full mt-8" asChild><Link to="/signup">Start for free</Link></Button>
        </div>

        <div className="border border-primary bg-card p-8 rounded-2xl shadow-lg relative">
          <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4">
            <span className="bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider py-1 px-3 rounded-full">Most Popular</span>
          </div>
          <h3 className="text-2xl font-bold">Pro</h3>
          <p className="mt-4 text-muted-foreground">For scaling teams that need robust reliability.</p>
          <div className="mt-6 flex items-baseline text-5xl font-extrabold">
            $49<span className="ml-1 text-xl font-medium text-muted-foreground">/mo</span>
          </div>
          <ul className="mt-8 space-y-4">
            <li className="flex items-center"><Check className="h-5 w-5 text-green-500 mr-3"/> Unlimited jobs</li>
            <li className="flex items-center"><Check className="h-5 w-5 text-green-500 mr-3"/> Auto-scaling Workers</li>
            <li className="flex items-center"><Check className="h-5 w-5 text-green-500 mr-3"/> Priority Support</li>
          </ul>
          <Button className="w-full mt-8" variant="default" asChild><Link to="/signup">Upgrade to Pro</Link></Button>
        </div>
      </div>
    </div>
  );
}
