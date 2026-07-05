import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Building, Folder, ListTree, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import api from '@/lib/api';

const orgSchema = z.object({
  name: z.string().min(2, "Organization Name is required"),
  description: z.string().optional()
});

const projSchema = z.object({
  name: z.string().min(2, "Project Name is required"),
  description: z.string().optional()
});

const queueSchema = z.object({
  name: z.string().min(2, "Queue Name is required"),
  priority: z.number().min(1).max(10).default(5),
  concurrency: z.number().min(1).max(100).default(10),
});

export function Onboarding() {
  const [step, setStep] = useState(1);
  const [orgId, setOrgId] = useState<string | null>(null);
  const [projId, setProjId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const orgForm = useForm({ resolver: zodResolver(orgSchema), defaultValues: { name: '', description: '' } });
  const projForm = useForm({ resolver: zodResolver(projSchema), defaultValues: { name: '', description: '' } });
  const queueForm = useForm({ resolver: zodResolver(queueSchema), defaultValues: { name: '', priority: 5, concurrency: 10 } });

  const onSubmitOrg = async (data: any) => {
    setLoading(true);
    try {
      const res = await api.post('/organizations', data);
      setOrgId(res.data.data.id);
      setStep(2);
      toast.success("Organization created!");
    } catch (e) {
      toast.error("Failed to create organization");
    } finally {
      setLoading(false);
    }
  };

  const onSubmitProj = async (data: any) => {
    setLoading(true);
    try {
      const res = await api.post(`/organizations/${orgId}/projects`, data);
      setProjId(res.data.data.id);
      setStep(3);
      toast.success("Project created!");
    } catch (e) {
      toast.error("Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  const onSubmitQueue = async (data: any) => {
    setLoading(true);
    try {
      await api.post(`/projects/${projId}/queues`, data);
      toast.success("Setup complete!");
      navigate('/dashboard');
    } catch (e) {
      toast.error("Failed to create queue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute top-0 w-full h-[500px] bg-primary/10 rounded-full blur-[150px] -translate-y-1/2 pointer-events-none" />

      <div className="w-full max-w-xl p-8 relative z-10">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold tracking-tight mb-4">Welcome aboard</h1>
          <p className="text-muted-foreground">Let's get your environment set up in 3 easy steps.</p>
          
          <div className="flex items-center justify-center space-x-4 mt-8">
            <StepIndicator current={step} target={1} icon={<Building className="w-5 h-5" />} label="Organization" />
            <div className={`h-1 w-16 rounded ${step > 1 ? 'bg-primary' : 'bg-white/10'}`} />
            <StepIndicator current={step} target={2} icon={<Folder className="w-5 h-5" />} label="Project" />
            <div className={`h-1 w-16 rounded ${step > 2 ? 'bg-primary' : 'bg-white/10'}`} />
            <StepIndicator current={step} target={3} icon={<ListTree className="w-5 h-5" />} label="Queue" />
          </div>
        </div>

        <div className="bg-card/50 backdrop-blur-xl border border-white/5 rounded-2xl p-8 shadow-2xl">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <form onSubmit={orgForm.handleSubmit(onSubmitOrg)} className="space-y-6">
                  <div>
                    <h2 className="text-xl font-semibold mb-1">Create an Organization</h2>
                    <p className="text-sm text-muted-foreground mb-6">Organizations represent your company or team.</p>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Organization Name</label>
                    <input {...orgForm.register("name")} className="w-full p-3 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none" placeholder="Acme Corp" />
                    {orgForm.formState.errors.name && <p className="text-xs text-red-500">{String(orgForm.formState.errors.name.message)}</p>}
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Description (Optional)</label>
                    <textarea {...orgForm.register("description")} className="w-full p-3 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none h-24" placeholder="Main organization for our internal tools..." />
                  </div>

                  <Button type="submit" disabled={loading} className="w-full">
                    {loading ? "Saving..." : "Continue to Project"} <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </form>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <form onSubmit={projForm.handleSubmit(onSubmitProj)} className="space-y-6">
                  <div>
                    <h2 className="text-xl font-semibold mb-1">Create a Project</h2>
                    <p className="text-sm text-muted-foreground mb-6">Projects contain the queues that will process your jobs.</p>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Project Name</label>
                    <input {...projForm.register("name")} className="w-full p-3 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none" placeholder="Data Pipeline" />
                    {projForm.formState.errors.name && <p className="text-xs text-red-500">{String(projForm.formState.errors.name.message)}</p>}
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Description (Optional)</label>
                    <textarea {...projForm.register("description")} className="w-full p-3 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none h-24" placeholder="Handles data extraction and processing tasks..." />
                  </div>

                  <Button type="submit" disabled={loading} className="w-full">
                    {loading ? "Saving..." : "Continue to Queue"} <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </form>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <form onSubmit={queueForm.handleSubmit(onSubmitQueue)} className="space-y-6">
                  <div>
                    <h2 className="text-xl font-semibold mb-1">Create your first Queue</h2>
                    <p className="text-sm text-muted-foreground mb-6">Queues manage the distribution of jobs to workers.</p>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Queue Name</label>
                    <input {...queueForm.register("name")} className="w-full p-3 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none" placeholder="high-priority-tasks" />
                    {queueForm.formState.errors.name && <p className="text-xs text-red-500">{String(queueForm.formState.errors.name.message)}</p>}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Priority (1-10)</label>
                      <input type="number" {...queueForm.register("priority", { valueAsNumber: true })} className="w-full p-3 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Concurrency</label>
                      <input type="number" {...queueForm.register("concurrency", { valueAsNumber: true })} className="w-full p-3 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none" />
                    </div>
                  </div>

                  <Button type="submit" disabled={loading} className="w-full bg-green-600 hover:bg-green-700">
                    {loading ? "Finishing..." : "Finish Setup"} <CheckCircle2 className="w-4 h-4 ml-2" />
                  </Button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function StepIndicator({ current, target, icon, label }: { current: number, target: number, icon: any, label: string }) {
  const isCompleted = current > target;
  const isCurrent = current === target;
  
  return (
    <div className="flex flex-col items-center">
      <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-colors ${isCompleted ? 'bg-primary text-white' : isCurrent ? 'bg-primary/20 text-primary border-2 border-primary' : 'bg-white/5 text-muted-foreground'}`}>
        {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : icon}
      </div>
      <span className={`text-xs font-medium ${isCurrent ? 'text-primary' : 'text-muted-foreground'}`}>{label}</span>
    </div>
  );
}
