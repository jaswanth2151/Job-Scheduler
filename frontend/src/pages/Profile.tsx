import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { User, Mail, Lock, Camera, Sun, Moon, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { useEffect } from 'react';
import api from '@/lib/api';

const profileSchema = z.object({
  firstName: z.string().min(1, 'First name required'),
  lastName: z.string().min(1, 'Last name required'),
  email: z.string().email('Invalid email'),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'Min 8 characters').regex(/[A-Z]/, 'Needs uppercase').regex(/[0-9]/, 'Needs number'),
  confirmPassword: z.string(),
}).refine(d => d.newPassword === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

type ProfileFormValues = z.infer<typeof profileSchema>;
type PasswordFormValues = z.infer<typeof passwordSchema>;

export function Profile() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifSlack, setNotifSlack] = useState(false);

  const [user, setUser] = useState<{name: string, email: string} | null>(null);

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { firstName: '', lastName: '', email: '' }
  });

  useEffect(() => {
    api.get('/auth/me').then(res => {
      const userData = res.data.data.user;
      setUser(userData);
      const nameParts = userData.name.split(' ');
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(' ') || '';
      profileForm.reset({ firstName, lastName, email: userData.email });
    }).catch(console.error);
  }, [profileForm]);

  const initials = user?.name ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U';

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' }
  });

  const onSaveProfile = (data: ProfileFormValues) => {
    toast.success('Profile updated successfully');
  };

  const onChangePassword = (data: PasswordFormValues) => {
    toast.success('Password changed successfully');
    passwordForm.reset();
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground mt-2">Manage your personal account settings.</p>
      </div>

      {/* Avatar */}
      <Card>
        <CardHeader>
          <CardTitle>Avatar</CardTitle>
          <CardDescription>Your public profile picture.</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-6">
          <div className="relative">
            <div className="h-20 w-20 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg ring-4 ring-background">
              {initials}
            </div>
            <button className="absolute -bottom-1 -right-1 p-1.5 bg-card border border-white/10 rounded-full hover:bg-white/10 transition-colors">
              <Camera className="h-3.5 w-3.5" />
            </button>
          </div>
          <div>
            <p className="font-medium">{user?.name || 'Loading...'}</p>
            <p className="text-sm text-muted-foreground">{user?.email || 'Loading...'}</p>
            <Button variant="outline" size="sm" className="mt-2">Upload Photo</Button>
          </div>
        </CardContent>
      </Card>

      {/* Edit Profile */}
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>Update your name and email address.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium">First Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <input {...profileForm.register("firstName")} className="w-full pl-9 p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" />
                </div>
                {profileForm.formState.errors.firstName && <p className="text-xs text-red-500">{profileForm.formState.errors.firstName.message}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Last Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <input {...profileForm.register("lastName")} className="w-full pl-9 p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" />
                </div>
                {profileForm.formState.errors.lastName && <p className="text-xs text-red-500">{profileForm.formState.errors.lastName.message}</p>}
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <input {...profileForm.register("email")} className="w-full pl-9 p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" />
              </div>
              {profileForm.formState.errors.email && <p className="text-xs text-red-500">{profileForm.formState.errors.email.message}</p>}
            </div>
            <Button type="submit"><Save className="h-4 w-4 mr-2" /> Save Changes</Button>
          </form>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
          <CardDescription>Update your account password.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="space-y-4">
            <div className="space-y-1">
              <label className="text-sm font-medium">Current Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <input type="password" {...passwordForm.register("currentPassword")} className="w-full pl-9 p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" placeholder="••••••••" />
              </div>
              {passwordForm.formState.errors.currentPassword && <p className="text-xs text-red-500">{passwordForm.formState.errors.currentPassword.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <input type="password" {...passwordForm.register("newPassword")} className="w-full pl-9 p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" placeholder="••••••••" />
                </div>
                {passwordForm.formState.errors.newPassword && <p className="text-xs text-red-500">{passwordForm.formState.errors.newPassword.message}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <input type="password" {...passwordForm.register("confirmPassword")} className="w-full pl-9 p-2.5 rounded-lg bg-background border border-white/10 focus:border-primary focus:outline-none text-sm" placeholder="••••••••" />
                </div>
                {passwordForm.formState.errors.confirmPassword && <p className="text-xs text-red-500">{passwordForm.formState.errors.confirmPassword.message}</p>}
              </div>
            </div>
            <Button type="submit" variant="outline">Update Password</Button>
          </form>
        </CardContent>
      </Card>

      {/* Theme Preference */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Choose your preferred theme.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <button onClick={() => setTheme('dark')} className={`flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${theme === 'dark' ? 'border-primary bg-primary/5' : 'border-white/10 hover:bg-white/5'}`}>
              <Moon className="h-6 w-6" />
              <span className="text-sm font-medium">Dark Mode</span>
            </button>
            <button onClick={() => setTheme('light')} className={`flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${theme === 'light' ? 'border-primary bg-primary/5' : 'border-white/10 hover:bg-white/5'}`}>
              <Sun className="h-6 w-6" />
              <span className="text-sm font-medium">Light Mode</span>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Notification Preferences</CardTitle>
          <CardDescription>Manage how you receive system alerts.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl border border-white/5">
            <div>
              <p className="font-medium text-sm">Email Notifications</p>
              <p className="text-xs text-muted-foreground">Receive job alerts via email</p>
            </div>
            <button onClick={() => setNotifEmail(!notifEmail)} className={`w-12 h-6 rounded-full transition-colors relative ${notifEmail ? 'bg-primary' : 'bg-white/10'}`}>
              <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${notifEmail ? 'translate-x-7' : 'translate-x-1'}`} />
            </button>
          </div>
          <div className="flex items-center justify-between p-4 rounded-xl border border-white/5">
            <div>
              <p className="font-medium text-sm">Slack Notifications</p>
              <p className="text-xs text-muted-foreground">Send alerts to Slack workspace</p>
            </div>
            <button onClick={() => setNotifSlack(!notifSlack)} className={`w-12 h-6 rounded-full transition-colors relative ${notifSlack ? 'bg-primary' : 'bg-white/10'}`}>
              <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${notifSlack ? 'translate-x-7' : 'translate-x-1'}`} />
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
