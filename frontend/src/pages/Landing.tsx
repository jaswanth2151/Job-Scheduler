import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Activity, Zap, Shield, Terminal, ArrowRight, Code } from 'lucide-react';

export function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col text-foreground overflow-x-hidden selection:bg-primary/30">
      {/* Navbar */}
      <nav className="flex items-center justify-between p-4 max-w-7xl w-full mx-auto relative z-50">
        <div className="flex items-center space-x-2">
          <Activity className="h-6 w-6 text-primary shadow-primary drop-shadow-[0_0_10px_rgba(37,99,235,0.8)]" />
          <span className="font-extrabold text-xl tracking-tighter text-white">JobScheduler</span>
        </div>
        <div className="space-x-4 flex items-center">
          <Button variant="ghost" asChild size="sm" className="hover:text-primary hover:bg-white/5 transition-all hidden md:flex">
            <Link to="/login">Sign In</Link>
          </Button>
          <Button asChild size="sm" className="rounded-full px-5 shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:shadow-[0_0_30px_rgba(37,99,235,0.6)] transition-all bg-primary hover:bg-primary/90 text-white font-semibold">
            <Link to="/signup">Get Started <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center px-4 relative z-10 w-full max-w-6xl mx-auto">
        
        {/* Ambient background glows */}
        <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[150px] pointer-events-none -z-10 -translate-x-1/2 -translate-y-1/4" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-700/10 rounded-full blur-[120px] pointer-events-none -z-10 translate-x-1/4 translate-y-1/4" />

        {/* Hero Section (Side-by-Side) */}
        <div className="flex flex-col lg:flex-row items-center justify-between w-full pt-10 lg:pt-16 pb-12 gap-10">
          
          {/* Left Column: Text */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex-1 space-y-6 text-left max-w-xl"
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
              The engine for <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-200 to-primary">
                background jobs.
              </span>
            </h1>
            
            <p className="text-lg text-muted-foreground/90 max-w-lg leading-relaxed">
              Atomic locking, infinite horizontal scalability, and real-time observability. JobScheduler is the most reliable way to run your async workflows.
            </p>
          </motion.div>

          {/* Right Column: Hero Image */}
          <motion.div
            initial={{ opacity: 0, x: 40, rotate: 2 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
            className="flex-1 relative w-full flex justify-center lg:justify-end"
          >
            {/* Soft under-glow for image */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100%] h-[100%] bg-gradient-to-tr from-primary/20 to-blue-600/20 blur-3xl rounded-full -z-10" />
            
            <img 
              src="/hero-icons.png" 
              alt="Application Workflow" 
              className="w-full max-w-sm lg:max-w-md xl:max-w-lg object-contain drop-shadow-2xl animate-in fade-in zoom-in duration-1000" 
              style={{ filter: "drop-shadow(0 15px 25px rgba(0,0,0,0.5))" }}
            />
          </motion.div>
        </div>

        {/* Feature Highlights Grid */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.8 }}
          className="w-full mt-12 mb-20"
        >
          <div className="text-center mb-10 space-y-3">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Engineered for Reliability</h2>
            <p className="text-sm text-muted-foreground max-w-xl mx-auto">Everything you need to orchestrate complex background tasks without the operational overhead.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="group p-6 rounded-2xl bg-gradient-to-b from-white/5 to-white/[0.02] border border-white/10 hover:border-primary/50 transition-all duration-500 overflow-hidden relative">
              <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110 duration-500">
                <Zap className="w-24 h-24 text-primary" />
              </div>
              <div className="relative z-10">
                <div className="h-10 w-10 bg-primary/20 rounded-xl flex items-center justify-center mb-4 border border-primary/30">
                  <Zap className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-lg font-bold mb-2 text-white">Ultra-Fast Processing</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">Built on raw SQL primitives to squeeze every ounce of performance out of PostgreSQL. Process thousands of jobs concurrently.</p>
              </div>
            </div>

            <div className="group p-6 rounded-2xl bg-gradient-to-b from-white/5 to-white/[0.02] border border-white/10 hover:border-primary/50 transition-all duration-500 overflow-hidden relative">
              <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110 duration-500">
                <Shield className="w-24 h-24 text-primary" />
              </div>
              <div className="relative z-10">
                <div className="h-10 w-10 bg-primary/20 rounded-xl flex items-center justify-center mb-4 border border-primary/30">
                  <Shield className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-lg font-bold mb-2 text-white">Atomic Execution</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">Guaranteed exactly-once execution. Our engine uses FOR UPDATE SKIP LOCKED to ensure workers never process the same job twice.</p>
              </div>
            </div>

            <div className="group p-6 rounded-2xl bg-gradient-to-b from-white/5 to-white/[0.02] border border-white/10 hover:border-primary/50 transition-all duration-500 overflow-hidden relative">
              <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110 duration-500">
                <Terminal className="w-24 h-24 text-primary" />
              </div>
              <div className="relative z-10">
                <div className="h-10 w-10 bg-primary/20 rounded-xl flex items-center justify-center mb-4 border border-primary/30">
                  <Terminal className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-lg font-bold mb-2 text-white">Live Observability</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">Real-time metrics streamed directly to your dashboard via WebSockets. Monitor queues, active workers, and DLQs instantly.</p>
              </div>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="w-full py-8 border-t border-white/10 bg-background relative z-10">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-xs text-muted-foreground">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <Activity className="h-5 w-5 text-primary" />
            <span className="font-semibold text-white">JobScheduler Inc.</span>
            <span className="mx-2 text-white/20">|</span>
            <span>© 2026 All rights reserved.</span>
          </div>
          <div className="flex space-x-6 font-medium">
            <a href="#" className="hover:text-white transition-colors">Documentation</a>
            <a href="#" className="hover:text-white transition-colors">API Reference</a>
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
