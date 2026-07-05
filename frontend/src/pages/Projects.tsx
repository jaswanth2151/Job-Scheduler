import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Folder, Plus, Trash2, Settings, ListTree, CheckSquare } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import api from '@/lib/api';

const createProjectSchema = z.object({
  name: z.string().min(3, 'Project name must be at least 3 characters'),
  description: z.string().optional(),
});

type CreateProjectFormValues = z.infer<typeof createProjectSchema>;

export function Projects() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<CreateProjectFormValues>({
    resolver: zodResolver(createProjectSchema)
  });

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data.data);
    } catch (error) {
      toast.error('Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const onCreateProject = async (data: CreateProjectFormValues) => {
    try {
      await api.post('/projects', {
        name: data.name,
      });
      setShowCreateModal(false);
      reset();
      toast.success('Project created successfully');
      fetchProjects(); // Refresh the list
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create project');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground mt-1">Isolate resources, queues, and configuration per project.</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="gap-2">
          <Plus className="w-4 h-4" /> New Project
        </Button>
      </div>

      {loading ? (
        <div className="text-center text-muted-foreground py-12">Loading projects...</div>
      ) : projects.length === 0 ? (
        <div className="text-center text-muted-foreground py-12 bg-white/5 rounded-xl border border-white/5 mt-6">
          <Folder className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p>No projects found. Create one to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {projects.map((project) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="hover:border-primary/50 transition-colors group h-full flex flex-col">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-lg bg-primary/10 text-primary">
                        <Folder className="w-6 h-6" />
                      </div>
                      <div>
                        <CardTitle>{project.name}</CardTitle>
                        <CardDescription className="mt-1 text-xs">ID: {project.id}</CardDescription>
                      </div>
                    </div>
                    <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                        <Settings className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="flex items-center gap-6 p-4 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg">
                        <ListTree className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Queues</p>
                        <p className="text-xl font-bold">{project.queues?.length || 0}</p>
                      </div>
                    </div>
                    <div className="w-px h-12 bg-white/10" />
                    <div className="flex items-center gap-3 flex-1">
                      <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                        <CheckSquare className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Jobs (Mock)</p>
                        <p className="text-xl font-bold">0</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="pt-0">
                  <Button variant="ghost" className="w-full justify-between group/btn text-muted-foreground hover:text-foreground">
                    View Queues
                    <span className="transform translate-x-0 group-hover/btn:translate-x-1 transition-transform">→</span>
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card border border-white/10 rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative z-50"
          >
            <div className="p-6 border-b border-white/10 flex items-center gap-3 bg-white/[0.02]">
              <div className="p-2 bg-primary/20 rounded-lg text-primary">
                <Folder className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Create Project</h2>
                <p className="text-sm text-muted-foreground mt-1">Group your queues under a new project.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit(onCreateProject)} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Project Name</label>
                <input 
                  {...register("name")} 
                  className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" 
                  placeholder="Data Pipeline" 
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message as string}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">Description (Optional)</label>
                <textarea 
                  {...register("description")} 
                  className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm min-h-[100px]" 
                  placeholder="What is this project for?" 
                />
                {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message as string}</p>}
              </div>

              <div className="flex gap-3 pt-4 border-t border-white/10">
                <Button type="button" variant="ghost" className="flex-1" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating...' : 'Create Project'}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
