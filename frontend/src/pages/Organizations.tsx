import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Building2, Plus, MoreVertical, Trash2, Edit2, Shield, UserPlus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const createOrgSchema = z.object({
  name: z.string().min(3, 'Organization name must be at least 3 characters'),
  billingEmail: z.string().email('Invalid email address'),
});

type CreateOrgFormValues = z.infer<typeof createOrgSchema>;

export function Organizations() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [organizations, setOrganizations] = useState([
    { id: '1', name: 'Acme Corp', members: 12, projects: 4, role: 'Owner' },
    { id: '2', name: 'Stark Industries', members: 45, projects: 18, role: 'Admin' },
  ]);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<CreateOrgFormValues>({
    resolver: zodResolver(createOrgSchema)
  });

  const onCreateOrg = async (data: CreateOrgFormValues) => {
    // Simulate API Call
    await new Promise(resolve => setTimeout(resolve, 800));
    setOrganizations(prev => [...prev, {
      id: Math.random().toString(36).slice(2, 9),
      name: data.name,
      members: 1,
      projects: 0,
      role: 'Owner'
    }]);
    setShowCreateModal(false);
    reset();
    toast.success('Organization created successfully');
  };

  const deleteOrg = (id: string) => {
    setOrganizations(prev => prev.filter(org => org.id !== id));
    toast.success('Organization deleted');
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Organizations</h1>
          <p className="text-muted-foreground mt-1">Manage your teams, billing, and access control.</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="gap-2">
          <Plus className="w-4 h-4" /> New Organization
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {organizations.map((org) => (
          <motion.div
            key={org.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="hover:border-primary/50 transition-colors group relative overflow-hidden h-full flex flex-col">
              <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold shadow-sm">
                    {org.name.charAt(0)}
                  </div>
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-red-500" onClick={() => deleteOrg(org.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <CardTitle className="mt-4">{org.name}</CardTitle>
                <CardDescription className="flex items-center gap-1 mt-1">
                  <Shield className="w-3 h-3" /> {org.role}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="grid grid-cols-2 gap-4 py-2 border-y border-white/5">
                  <div className="flex flex-col">
                    <span className="text-2xl font-bold">{org.members}</span>
                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Members</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-2xl font-bold">{org.projects}</span>
                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Projects</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-4 bg-white/5">
                <Button variant="secondary" className="w-full gap-2 text-sm">
                  <UserPlus className="w-4 h-4" /> Invite Members
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card border border-white/10 rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative z-50"
          >
            <div className="p-6 border-b border-white/10 flex items-center gap-3 bg-white/[0.02]">
              <div className="p-2 bg-primary/20 rounded-lg text-primary">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Create Organization</h2>
                <p className="text-sm text-muted-foreground mt-1">Set up a new workspace for your team.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit(onCreateOrg)} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Organization Name</label>
                <input 
                  {...register("name")} 
                  className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" 
                  placeholder="Acme Corp" 
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message as string}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">Billing Email</label>
                <input 
                  {...register("billingEmail")} 
                  className="w-full p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" 
                  placeholder="billing@acme.com" 
                />
                {errors.billingEmail && <p className="text-red-500 text-xs mt-1">{errors.billingEmail.message as string}</p>}
              </div>

              <div className="flex gap-3 pt-4 border-t border-white/10">
                <Button type="button" variant="ghost" className="flex-1" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating...' : 'Create Organization'}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
